// SkyDex ZED 備援：航司清單、都會機場、大圓距離分區，以及備援航線搜尋。
// 航司只用顏色圓點 + 名稱 + IATA 識別，不使用任何航空公司標誌。
(function () {
  "use strict";

  const ZED_PROFILE_KEY = "skydex_zed_profile_v1";
  const ZED_RESULT_CAP = 20;
  const KM_PER_MILE = 1.609344;
  // 標準 ZED 分區（statute miles）：1 1–450、2 451–750、3 751–1600、4 1601–3200、
  // 5 3201–4080、6 4081–5000、7 5001–6100、8 6101–7100、9 7101 以上。
  const ZED_ZONE_MAX_MILES = [450, 750, 1600, 3200, 4080, 5000, 6100, 7100, Infinity];
  const ZED_OK_STATUS = new Set(["ACTIVE", "SEASONAL", "SCHEDULED"]);
  const ZED_LOADS_URL = "https://www.stafftraveler.com/";

  // metroOnly：代碼本身不是機場，搜尋時一律展開成組內機場。
  // 代碼同時是機場（TPE、SHA、BKK）時，單獨輸入該代碼只代表那一座機場；鄰近機場開關再開啟同組。
  const ZED_METROS = [
    { id: "TPE", metroOnly: false, zh: "台北", en: "Taipei", aliases: ["taipei", "台北市"], airports: ["TPE", "TSA"] },
    { id: "TYO", metroOnly: true, zh: "東京", en: "Tokyo", aliases: ["tokyo", "tyo"], airports: ["HND", "NRT"] },
    { id: "OSA", metroOnly: true, zh: "大阪", en: "Osaka", aliases: ["osaka", "osa"], airports: ["KIX", "ITM"] },
    { id: "SEL", metroOnly: true, zh: "首爾", en: "Seoul", aliases: ["seoul", "sel"], airports: ["ICN", "GMP"] },
    { id: "SHA", metroOnly: false, zh: "上海", en: "Shanghai", aliases: ["shanghai"], airports: ["PVG", "SHA"] },
    { id: "GBA", metroOnly: true, zh: "粵港澳", en: "Greater Bay", aliases: ["gba", "greater bay", "大灣區"], airports: ["HKG", "MFM", "SZX"] },
    { id: "LON", metroOnly: true, zh: "倫敦", en: "London", aliases: ["london", "lon"], airports: ["LHR", "LGW", "STN", "LCY"] },
    { id: "NYC", metroOnly: true, zh: "紐約", en: "New York", aliases: ["new york", "nyc"], airports: ["JFK", "EWR", "LGA"] },
    { id: "PAR", metroOnly: true, zh: "巴黎", en: "Paris", aliases: ["paris", "par"], airports: ["CDG", "ORY"] },
    { id: "BKK", metroOnly: false, zh: "曼谷", en: "Bangkok", aliases: ["bangkok"], airports: ["BKK", "DMK"] },
  ];
  const ZED_ALLIANCES = ["SkyTeam", "Star Alliance", "oneworld"];

  const zedState = {
    active: false,
    nearby: true,
    oneStop: true,
    fromToken: "",
    toToken: "",
    fromAirports: [],
    toAirports: [],
    results: [],
    total: 0,
    notice: "empty",
    selected: null,
    drawerExpanded: false,
    suggestSide: null,
    suggestIndex: 0,
    suggestItems: [],
  };
  window.zedState = zedState;

  let zedRenderer = null;
  let zedLayer = null;
  let zedNetworkCache = { key: "", network: null };

  function sd() { return window.SKYDEX || {}; }
  function sdMap() { return sd().map || null; }
  function airlineIds() {
    if (sd().airlineIds) return sd().airlineIds.slice();
    return Object.keys(window.AIRLINE_META || {});
  }
  function metaOf(id) { return (window.AIRLINE_META || {})[id] || {}; }
  function lang() { return sd().lang || "zh"; }

  function zedCoord(iata) {
    const master = window.AIRPORT_MASTER || {};
    const hubs = sd().hubs || {};
    return master[iata]?.coords || hubs[iata] || null;
  }
  function zedCityEn(code) { return sd().cityEn?.[code] || ""; }
  function zedFold(value) { return String(value || "").trim().toLowerCase().replace(/\s+/g, " "); }
  function zedFoldCode(value) {
    return zedFold(value).replace(/\s+/g, "").replace(/（/g, "(").replace(/）/g, ")");
  }
  function zedUnique(list) {
    const seen = new Set();
    return list.filter(item => {
      if (!item || seen.has(item)) return false;
      seen.add(item);
      return true;
    });
  }
  function zedKnown(codes) { return zedUnique(codes).filter(code => zedCoord(code)); }
  function zedMetroById(id) { return ZED_METROS.find(m => m.id === id) || null; }
  function zedMetroOnly(id) {
    const metro = zedMetroById(id);
    return Boolean(metro && metro.metroOnly);
  }
  function zedMetroKey(iata) {
    const metro = ZED_METROS.find(m => m.airports.includes(iata));
    return metro ? metro.id : iata;
  }
  function zedMetroLabel(metro) {
    const codes = zedKnown(metro.airports);
    if (!metro.metroOnly) return codes.join(" / ");
    if (!codes.length) return metro.id;
    return `${metro.id} (${codes.join("/")})`;
  }
  function zedHaversineKm(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function zedZoneOfMiles(miles) {
    const n = Math.max(0, Number(miles) || 0);
    for (let i = 0; i < ZED_ZONE_MAX_MILES.length; i += 1) {
      if (n <= ZED_ZONE_MAX_MILES[i]) return i + 1;
    }
    return 9;
  }
  function zedStatusRank(status) {
    if (status === "ACTIVE") return 0;
    if (status === "SEASONAL") return 1;
    if (status === "SCHEDULED") return 2;
    return 9;
  }
  function zedSafeColor(value) {
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(String(value || "")) ? value : "#9CA3AF";
  }
  function zedStrokeColor(value) {
    const hex = zedSafeColor(value).replace("#", "");
    const full = hex.length === 3 ? hex.split("").map(c => c + c).join("") : hex.slice(0, 6);
    const r = parseInt(full.slice(0, 2), 16) || 0;
    const g = parseInt(full.slice(2, 4), 16) || 0;
    const b = parseInt(full.slice(4, 6), 16) || 0;
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (lum >= 0.38) return `#${full}`;
    const mix = c => Math.round(c + (255 - c) * 0.52);
    const h = n => n.toString(16).padStart(2, "0");
    return `#${h(mix(r))}${h(mix(g))}${h(mix(b))}`;
  }
  function zedColor(id) {
    return (typeof PK_COLOR_OVERRIDES !== "undefined" && PK_COLOR_OVERRIDES[id]) || metaOf(id).color;
  }
  function zedAirlineName(id) {
    const meta = metaOf(id);
    if (lang() === "en") return meta.commercialName || meta.fullName || meta.shortName || id;
    return meta.shortName || meta.commercialName || id;
  }
  function zedIsMobile() { return window.matchMedia("(max-width: 768px)").matches; }

  // ── 本機航司清單 ──────────────────────────────────────────────
  function zedLoadProfile() {
    try {
      const raw = JSON.parse(localStorage.getItem(ZED_PROFILE_KEY) || "null");
      if (!raw || raw.configured !== true || !Array.isArray(raw.airlines)) return { configured: false, airlines: [] };
      const known = new Set(airlineIds());
      const airlines = zedUnique(raw.airlines.map(code => String(code || "").toUpperCase()).filter(code => known.has(code)));
      return { configured: true, airlines };
    } catch (e) {
      return { configured: false, airlines: [] };
    }
  }
  function zedSaveProfile(airlines) {
    const order = airlineIds();
    const known = new Set(order);
    const unique = zedUnique((airlines || []).map(code => String(code || "").toUpperCase()).filter(code => known.has(code)));
    unique.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    try { localStorage.setItem(ZED_PROFILE_KEY, JSON.stringify({ v: 1, configured: true, airlines: unique })); } catch (e) { /* 儲存被封鎖時仍可在本次使用 */ }
    return unique;
  }
  function zedClearProfile() {
    try { localStorage.removeItem(ZED_PROFILE_KEY); } catch (e) { /* 儲存被封鎖時無法清掉清單 */ }
  }
  // 還沒自訂過時搜尋全部航司，之後新增的航司也會自動納入。
  function zedEffectiveAirlines() {
    const profile = zedLoadProfile();
    return profile.configured ? profile.airlines : airlineIds();
  }
  function zedAirlinesInAlliance(name) {
    return airlineIds().filter(id => metaOf(id).alliance === name);
  }

  // ── 機場／都會解析 ────────────────────────────────────────────
  function zedMatchMetroLabel(raw) {
    const folded = zedFoldCode(raw);
    if (!folded) return null;
    return ZED_METROS.find(metro => {
      const labels = [metro.zh, metro.en, zedMetroLabel(metro), ...(metro.aliases || [])];
      if (metro.metroOnly) labels.push(metro.id);
      return labels.some(label => zedFoldCode(label) === folded);
    }) || null;
  }
  function zedMatchCityToken(raw) {
    const q = zedFold(raw);
    if (q.length < 2) return "";
    const master = window.AIRPORT_MASTER || {};
    const codes = Object.keys(master);
    for (let i = 0; i < codes.length; i += 1) {
      const code = codes[i];
      if (zedFold(master[code].city) === q || zedFold(zedCityEn(code)) === q) return code;
    }
    return "";
  }
  function zedTokenForMetro(metro) {
    if (metro.metroOnly) return metro.id;
    return zedKnown(metro.airports).join("/");
  }
  function zedParseToToken(raw) {
    const text = String(raw || "").trim();
    if (!text) return "";
    const metro = zedMatchMetroLabel(text);
    if (metro) return zedTokenForMetro(metro);
    const codes = [...text.toUpperCase().matchAll(/[A-Z]{3}/g)].map(match => match[0]);
    const known = zedUnique(codes).filter(code => zedCoord(code) || zedMetroOnly(code));
    if (known.length === 1) return known[0];
    if (known.length > 1) return known.join("/");
    return zedMatchCityToken(text);
  }
  function zedExpandToken(token, nearby) {
    const parts = String(token || "").split("/").map(part => part.trim().toUpperCase()).filter(Boolean);
    let airports = [];
    parts.forEach(part => {
      if (zedMetroOnly(part)) {
        airports.push(...zedMetroById(part).airports);
        return;
      }
      if (!zedCoord(part)) return;
      airports.push(part);
      if (nearby) {
        const metro = ZED_METROS.find(item => item.airports.includes(part));
        if (metro) airports.push(...metro.airports);
      }
    });
    airports = zedKnown(airports);
    return { token: String(token || ""), airports, label: zedLabelFor(token, airports) };
  }
  function zedLabelFor(token, airports) {
    if (!token || !airports.length) return "";
    const metro = ZED_METROS.find(item => item.id === token || zedTokenForMetro(item) === token);
    if (metro) {
      const known = zedKnown(metro.airports);
      if (known.length === airports.length && known.every(code => airports.includes(code)) && known.length > 1) return zedMetroLabel(metro);
    }
    const grouped = ZED_METROS.find(item => {
      const known = zedKnown(item.airports);
      return known.length > 1 && known.length === airports.length && known.every(code => airports.includes(code));
    });
    if (grouped && airports.length > 1) return zedMetroLabel(grouped);
    if (airports.length === 1) {
      const code = airports[0];
      const city = cityName(code, window.AIRPORT_MASTER?.[code]?.city);
      return city && city !== code ? `${code} ${city}` : code;
    }
    return airports.join(" / ");
  }
  function zedSuggestions(query) {
    const raw = String(query || "").trim();
    const q = zedFold(raw);
    const items = [];
    if (!q) {
      ZED_METROS.forEach(metro => {
        const known = zedKnown(metro.airports);
        if (!known.length) return;
        items.push({
          kind: "metro",
          token: zedTokenForMetro(metro),
          title: zedMetroLabel(metro),
          subtitle: `${t("zedMetroTag")} · ${lang() === "en" ? metro.en : metro.zh}`,
          rank: 0,
        });
      });
      return items;
    }
    ZED_METROS.forEach(metro => {
      const known = zedKnown(metro.airports);
      if (!known.length) return;
      const idHit = metro.id.toLowerCase().startsWith(q) || zedTokenForMetro(metro).toLowerCase().startsWith(q);
      const nameHit = metro.zh.includes(raw) || zedFold(metro.en).includes(q) || (metro.aliases || []).some(alias => zedFold(alias).includes(q));
      if (!idHit && !nameHit) return;
      items.push({
        kind: "metro",
        token: zedTokenForMetro(metro),
        title: zedMetroLabel(metro),
        subtitle: `${t("zedMetroTag")} · ${lang() === "en" ? metro.en : metro.zh}`,
        rank: idHit ? 0 : 1,
      });
    });
    const master = window.AIRPORT_MASTER || {};
    Object.keys(master).forEach(code => {
      const cityZh = master[code].city || "";
      const cityEn = zedCityEn(code);
      const iataHit = code.toLowerCase().startsWith(q);
      const cityHit = q.length >= 2 && (zedFold(cityZh).includes(q) || zedFold(cityEn).includes(q));
      if (!iataHit && !cityHit) return;
      items.push({
        kind: "airport",
        token: code,
        title: code,
        subtitle: cityName(code, cityZh),
        rank: code.toLowerCase() === q ? -1 : iataHit ? 2 : 4,
      });
    });
    items.sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title));
    const seen = new Set();
    return items.filter(item => {
      const key = `${item.kind}:${item.token}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 8);
  }

  // ── 航網與搜尋 ────────────────────────────────────────────────
  function zedPatternStatus(route, pattern) {
    const status = pattern.status || route.status || "ACTIVE";
    const shown = displayStatus(status, patternEffectiveDate(pattern, route));
    if (shown === "SUSPENDED") return "SUSPENDED";
    if (shown === "SEASONAL") return "SEASONAL";
    if (shown === "SCHEDULED") return "SCHEDULED";
    return "ACTIVE";
  }
  function zedBuildNetwork(ids) {
    const adj = new Map();
    const via = [];
    const viaSeen = new Map();

    function remember(from, to, edge) {
      if (!adj.has(from)) adj.set(from, new Map());
      const tos = adj.get(from);
      if (!tos.has(to)) tos.set(to, []);
      const list = tos.get(to);
      const idx = list.findIndex(item => item.airline === edge.airline);
      if (idx < 0) list.push(edge);
      else if (zedStatusRank(edge.status) < zedStatusRank(list[idx].status) || (edge.status === list[idx].status && edge.km < list[idx].km)) list[idx] = edge;
    }
    function addUndirected(a, b, edge) {
      remember(a, b, { airline: edge.airline, status: edge.status, km: edge.km, from: a, to: b });
      remember(b, a, { airline: edge.airline, status: edge.status, km: edge.km, from: b, to: a });
    }

    ids.forEach(id => {
      const routes = (window.AIRLINE_DATA || {})[id] || [];
      routes.forEach(route => {
        const origin = route.origin;
        const dest = route.iata;
        if (!zedCoord(origin) || !zedCoord(dest) || origin === dest) return;
        routeServicePatterns(route).forEach(pattern => {
          const status = zedPatternStatus(route, pattern);
          if (!ZED_OK_STATUS.has(status)) return;
          const stops = (pattern.stops || []).filter(Boolean);
          const pure = pattern.nonstop !== false && stops.length === 0;
          if (pure) {
            addUndirected(origin, dest, {
              airline: id,
              status,
              km: zedHaversineKm(zedCoord(origin), zedCoord(dest)),
            });
            return;
          }
          // 中停不算直飛。恰好一站的已公布航段，在兩端都落在搜尋範圍時列為 1 轉。
          if (stops.length !== 1 || !zedCoord(stops[0]) || stops[0] === origin || stops[0] === dest) return;
          const km = zedHaversineKm(zedCoord(origin), zedCoord(stops[0])) + zedHaversineKm(zedCoord(stops[0]), zedCoord(dest));
          [
            { from: origin, via: stops[0], to: dest },
            { from: dest, via: stops[0], to: origin },
          ].forEach(leg => {
            const key = `${id}|${leg.from}|${leg.via}|${leg.to}`;
            const prev = viaSeen.get(key);
            if (prev && (zedStatusRank(prev.status) < zedStatusRank(status) || (prev.status === status && prev.km <= km))) return;
            viaSeen.set(key, { airline: id, from: leg.from, via: leg.via, to: leg.to, status, km });
          });
        });
      });
    });
    viaSeen.forEach(item => via.push(item));
    return { adj, via };
  }
  function zedNetwork(ids) {
    const key = ids.join(",");
    if (zedNetworkCache.key === key && zedNetworkCache.network) return zedNetworkCache.network;
    const network = zedBuildNetwork(ids);
    zedNetworkCache = { key, network };
    return network;
  }
  function zedIdentical(a, b) {
    if (a.length !== b.length) return false;
    const set = new Set(b);
    return a.every(code => set.has(code));
  }
  function zedAllSameMetro(from, to) {
    return from.every(a => to.every(b => zedMetroKey(a) === zedMetroKey(b)));
  }
  function zedDecorate(result) {
    const miles = Math.max(1, Math.round(result.km / KM_PER_MILE));
    const km = Math.round(result.km);
    return {
      ...result,
      km,
      miles,
      zone: zedZoneOfMiles(miles),
      seasonal: result.statuses.includes("SEASONAL"),
      scheduled: result.statuses.includes("SCHEDULED"),
      id: `${result.kind}|${result.airlines.join("+")}|${result.path.join(">")}`,
    };
  }
  function zedSearchRoutes(fromAirports, toAirports, options = {}) {
    const from = zedKnown(fromAirports || []);
    const to = zedKnown(toAirports || []);
    const airlines = options.airlines || zedEffectiveAirlines();
    const oneStop = options.oneStop !== false;
    if (!from.length || !to.length) return { notice: "empty", results: [], total: 0 };
    if (!airlines.length) return { notice: "noairline", results: [], total: 0 };
    if (zedIdentical(from, to)) return { notice: "same", results: [], total: 0 };

    const fromSet = new Set(from);
    const toSet = new Set(to);
    const network = zedNetwork(airlines);
    const results = [];
    const seen = new Set();
    function push(result) {
      if (result.path.some((code, index) => index > 0 && code === result.path[index - 1])) return;
      if (new Set(result.path).size !== result.path.length) return;
      const key = `${result.airlines.join("+")}|${result.path.join(">")}`;
      if (seen.has(key)) return;
      seen.add(key);
      results.push(zedDecorate(result));
    }

    from.forEach(a => {
      const tos = network.adj.get(a);
      if (!tos) return;
      tos.forEach((edges, b) => {
        if (!toSet.has(b) || b === a) return;
        edges.forEach(edge => push({
          kind: "direct",
          airlines: [edge.airline],
          path: [a, b],
          km: edge.km,
          statuses: [edge.status],
          cross: false,
        }));
      });
    });

    const allowConnect = oneStop && !zedAllSameMetro(from, to);
    if (allowConnect) {
      from.forEach(a => {
        const mids = network.adj.get(a);
        if (!mids) return;
        mids.forEach((edges1, hub) => {
          if (fromSet.has(hub) || toSet.has(hub)) return;
          if (from.some(code => zedMetroKey(code) === zedMetroKey(hub))) return;
          if (to.some(code => zedMetroKey(code) === zedMetroKey(hub))) return;
          const seconds = network.adj.get(hub);
          if (!seconds) return;
          seconds.forEach((edges2, b) => {
            if (!toSet.has(b) || b === a) return;
            edges1.forEach(e1 => {
              edges2.forEach(e2 => {
                push({
                  kind: "connect",
                  airlines: [e1.airline, e2.airline],
                  path: [a, hub, b],
                  km: e1.km + e2.km,
                  statuses: [e1.status, e2.status],
                  cross: e1.airline !== e2.airline,
                });
              });
            });
          });
        });
      });
      network.via.forEach(leg => {
        if (!fromSet.has(leg.from) || !toSet.has(leg.to)) return;
        if (from.some(code => zedMetroKey(code) === zedMetroKey(leg.via))) return;
        if (to.some(code => zedMetroKey(code) === zedMetroKey(leg.via))) return;
        push({
          kind: "connect",
          airlines: [leg.airline],
          path: [leg.from, leg.via, leg.to],
          km: leg.km,
          statuses: [leg.status],
          cross: false,
        });
      });
    }

    results.sort((a, b) => {
      const da = a.kind === "direct" ? 0 : 1;
      const db = b.kind === "direct" ? 0 : 1;
      return da - db || a.km - b.km || a.id.localeCompare(b.id);
    });
    return {
      notice: results.length ? "ok" : "none",
      results: results.slice(0, ZED_RESULT_CAP),
      total: results.length,
    };
  }

  // ── 地圖 ──────────────────────────────────────────────────────
  function zedNormalizeArc(points) {
    if (!Array.isArray(points) || !points.length) return [];
    const unwrapped = [[points[0][0], points[0][1]]];
    for (let i = 1; i < points.length; i += 1) {
      let lng = points[i][1];
      const prev = unwrapped[i - 1][1];
      while (lng - prev > 180) lng -= 360;
      while (prev - lng > 180) lng += 360;
      unwrapped.push([points[i][0], lng]);
    }
    return unwrapped;
  }
  function zedMapPath(iatas) {
    const raw = iatas.map(iata => ({ iata, coords: zedCoord(iata) })).filter(point => point.coords);
    return raw.map((point, index) => {
      if (index === 0) return mapCoord(point.coords, point.iata);
      const previous = raw[index - 1];
      return mapRouteCoord({ iata: point.iata, coords: point.coords, origin: previous.iata }, "JX");
    });
  }
  function zedEnsureRenderer() {
    if (!zedRenderer) zedRenderer = L.canvas({ padding: 0.5, tolerance: 4 });
    return zedRenderer;
  }
  function zedClearMap() {
    const map = sdMap();
    if (zedLayer && map && map.hasLayer(zedLayer)) map.removeLayer(zedLayer);
    zedLayer = null;
  }
  function zedDisposeRenderer() {
    if (!zedRenderer) return;
    try { zedRenderer.remove(); } catch (e) { /* renderer 可能尚未掛上地圖 */ }
    zedRenderer = null;
  }
  function zedArcPoints(path) {
    const points = zedMapPath(path);
    const arc = [];
    for (let i = 1; i < points.length; i += 1) {
      const segment = routeArc(points[i - 1], points[i]);
      arc.push(...(arc.length ? segment.slice(1) : segment));
    }
    return zedNormalizeArc(arc);
  }
  function zedFit(points, maxZoom) {
    const map = sdMap();
    if (!map || !points.length) return;
    const mobile = zedIsMobile();
    map.fitBounds(points, {
      paddingTopLeft: mobile ? [28, 220] : [36, 88],
      paddingBottomRight: mobile ? [28, zedState.drawerExpanded ? 280 : 120] : [420, 64],
      maxZoom: maxZoom || 5,
      animate: true,
    });
  }
  function zedRenderMap(options = {}) {
    const map = sdMap();
    if (!map || !zedState.active) return;
    zedClearMap();
    const layers = [];
    const airports = new Set();
    const ordered = zedState.results.slice().sort((a, b) => {
      if (a.id === zedState.selected) return 1;
      if (b.id === zedState.selected) return -1;
      return 0;
    });
    ordered.forEach(result => {
      result.path.forEach(code => airports.add(code));
      const selected = result.id === zedState.selected;
      const dashed = result.kind !== "direct";
      for (let i = 1; i < result.path.length; i += 1) {
        const arc = zedArcPoints([result.path[i - 1], result.path[i]]);
        if (arc.length < 2) continue;
        const color = selected ? "#F6C84A" : zedStrokeColor(zedColor(result.airlines[Math.min(i - 1, result.airlines.length - 1)]));
        const line = L.polyline(arc, {
          renderer: zedEnsureRenderer(),
          color,
          weight: selected ? 3.4 : 1.7,
          opacity: selected ? 0.95 : (zedState.selected ? 0.28 : 0.62) * (dashed ? 0.6 : 1),
          dashArray: null,
          interactive: true,
          lineCap: "round",
        });
        line.on("click", event => {
          L.DomEvent.stopPropagation(event);
          zedSelectResult(result.id, { fit: true, collapse: true });
        });
        layers.push(line);
      }
    });
    const selectedPath = new Set((zedState.results.find(item => item.id === zedState.selected) || {}).path || []);
    airports.forEach(code => {
      const coord = zedMapPath([code])[0];
      if (!coord) return;
      const onSelected = selectedPath.has(code);
      layers.push(L.circleMarker(coord, {
        renderer: zedEnsureRenderer(),
        radius: onSelected ? 5.5 : 3.5,
        color: onSelected ? "#F6C84A" : "#F5F5F7",
        fillColor: onSelected ? "#F6C84A" : "#F5F5F7",
        fillOpacity: 0.95,
        stroke: false,
        interactive: false,
      }));
      if (!zedState.selected || selectedPath.has(code)) {
        layers.push(L.marker(coord, {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            className: "route-stop-marker-wrap",
            html: `<span class="route-stop-marker">${escHtml(code)}</span>`,
            iconSize: [1, 1],
            iconAnchor: [0, 0],
          }),
        }));
      }
    });
    zedLayer = L.layerGroup(layers).addTo(map);
    if (options.fit === false) return;
    if (options.fit === "selected" && zedState.selected) {
      const picked = zedState.results.find(item => item.id === zedState.selected);
      if (picked) zedFit(zedMapPath(picked.path), 6);
      return;
    }
    const bounds = [];
    zedState.results.forEach(result => bounds.push(...zedMapPath(result.path)));
    if (bounds.length) zedFit(bounds, 5);
  }

  // ── 結果面板 ──────────────────────────────────────────────────
  function zedNoticeText() {
    if (zedState.notice === "same") return t("zedSameMetro");
    if (zedState.notice === "noairline") return t("zedNoAirline");
    if (zedState.notice === "none") return t("zedNoResult");
    if (zedState.notice === "ok") {
      return zedState.total > zedState.results.length
        ? fmt("zedResultCapped", { n: zedState.results.length, total: zedState.total })
        : fmt("zedResultCount", { n: zedState.results.length });
    }
    return t("zedEmptyPrompt");
  }
  function zedCarrierHtml(result) {
    const unique = zedUnique(result.airlines);
    return unique.map(id => {
      const color = zedSafeColor(zedColor(id));
      return `<span class="zed-carrier"><i class="zed-dot" style="background:${color}"></i><span>${escHtml(zedAirlineName(id))}</span><b>${escHtml(id)}</b></span>`;
    }).join(`<span class="zed-carrier-join">+</span>`);
  }
  function zedCardHtml(result) {
    const kind = result.kind === "direct" ? t("zedDirect") : t("zedOneStopBadge");
    const route = result.path.join(" → ");
    const tags = [];
    if (result.cross) tags.push(`<span class="zed-tag cross">${escHtml(t("zedCross"))}</span>`);
    if (result.seasonal) tags.push(`<span class="zed-tag">${escHtml(t("zedSeasonalTag"))}</span>`);
    if (result.scheduled) tags.push(`<span class="zed-tag">${escHtml(t("zedScheduledTag"))}</span>`);
    const active = result.id === zedState.selected ? " active" : "";
    return `<article class="zed-card${active}" data-zed-id="${escHtml(result.id)}" tabindex="0" role="button">
      <div class="zed-card-top">
        <span class="zed-kind">${escHtml(kind)}</span>
        <a class="zed-loads" href="${ZED_LOADS_URL}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(fmt("zedCheckLoadsAria", { route }))}">${escHtml(t("zedCheckLoads"))} ↗</a>
      </div>
      <div class="zed-carriers">${zedCarrierHtml(result)}</div>
      <div class="zed-route"><span>${escHtml(route)}</span><span class="zed-zone">${escHtml(fmt("zedZone", { n: result.zone }))}</span></div>
      <div class="zed-meta"><span>${escHtml(fmt("zedMilesKm", { mi: result.miles.toLocaleString(), km: result.km.toLocaleString() }))}</span>${tags.join("")}</div>
    </article>`;
  }
  function zedRenderPanel() {
    const scope = document.getElementById("zed-panel-scope");
    const body = document.getElementById("zed-panel-body");
    if (scope) scope.textContent = zedNoticeText();
    if (!body) return;
    if (zedState.notice !== "ok") {
      body.innerHTML = `<p class="zed-empty">${escHtml(zedNoticeText())}</p>`;
      return;
    }
    body.innerHTML = zedState.results.map(zedCardHtml).join("");
  }
  function zedMarkSelected() {
    document.querySelectorAll(".zed-card").forEach(card => {
      card.classList.toggle("active", card.dataset.zedId === zedState.selected);
    });
  }
  function zedSelectResult(id, options = {}) {
    if (!zedState.results.some(item => item.id === id)) return;
    zedState.selected = id;
    zedMarkSelected();
    zedRenderMap({ fit: options.fit ? "selected" : false });
    if (options.collapse && zedIsMobile()) setZedDrawer(false);
  }
  function zedRunSearch(options = {}) {
    if (!zedState.active) return;
    const found = zedSearchRoutes(zedState.fromAirports, zedState.toAirports, {
      airlines: zedEffectiveAirlines(),
      oneStop: zedState.oneStop,
    });
    zedState.results = found.results;
    zedState.total = found.total;
    zedState.notice = found.notice;
    if (!zedState.results.some(item => item.id === zedState.selected)) {
      zedState.selected = zedState.results[0]?.id || null;
    }
    zedRenderPanel();
    zedRenderMap({ fit: options.fit !== false });
    zedSyncUrl();
  }

  // ── 搜尋列 ────────────────────────────────────────────────────
  function zedInput(side) { return document.getElementById(side === "from" ? "zed-from" : "zed-to"); }
  function zedRecomputeFromTokens(force) {
    const from = zedExpandToken(zedState.fromToken, zedState.nearby);
    const to = zedExpandToken(zedState.toToken, zedState.nearby);
    zedState.fromAirports = from.airports;
    zedState.toAirports = to.airports;
    const fromInput = zedInput("from");
    const toInput = zedInput("to");
    if (fromInput && (force || document.activeElement !== fromInput) && (from.label || !from.token)) fromInput.value = from.label;
    if (toInput && (force || document.activeElement !== toInput) && (to.label || !to.token)) toInput.value = to.label;
  }
  function zedCommitSide(side, options = {}) {
    const input = zedInput(side);
    if (!input) return;
    const previous = side === "from" ? zedState.fromToken : zedState.toToken;
    const shown = zedExpandToken(previous, zedState.nearby).label;
    // 欄位若仍是目前 token 展開後的標籤，不要把「TPE / TSA」重新解析成另一個 token。
    const token = shown && input.value.trim() === shown ? previous : zedParseToToken(input.value);
    if (side === "from") zedState.fromToken = token;
    else zedState.toToken = token;
    zedRecomputeFromTokens();
    const expanded = zedExpandToken(token, zedState.nearby);
    if (expanded.airports.length) input.value = expanded.label;
    if (!zedState.suggestSide || zedState.suggestSide === side) zedHideSuggest();
    if (options.search !== false && zedState.active && token !== previous) zedRunSearch({ fit: true });
  }
  function zedHideSuggest() {
    const box = document.getElementById("zed-suggest");
    zedState.suggestSide = null;
    zedState.suggestItems = [];
    if (!box) return;
    box.hidden = true;
    box.innerHTML = "";
    zedInput("from")?.setAttribute("aria-expanded", "false");
    zedInput("to")?.setAttribute("aria-expanded", "false");
  }
  function zedShowSuggest(side) {
    const input = zedInput(side);
    const box = document.getElementById("zed-suggest");
    if (!input || !box) return;
    const items = zedSuggestions(input.value);
    zedState.suggestSide = side;
    zedState.suggestItems = items;
    if (zedState.suggestIndex >= items.length) zedState.suggestIndex = 0;
    input.setAttribute("aria-expanded", "true");
    (side === "from" ? zedInput("to") : zedInput("from"))?.setAttribute("aria-expanded", "false");
    if (!items.length) {
      box.innerHTML = `<div class="zed-suggest-empty">${escHtml(t("zedSuggestEmpty"))}</div>`;
    } else {
      box.innerHTML = items.map((item, index) => `<button type="button" class="zed-suggest-item${index === zedState.suggestIndex ? " active" : ""}" data-zed-suggest="${index}">
        <span class="code">${escHtml(item.title)}</span>
        <span class="meta">${escHtml(item.subtitle || "")}</span>
      </button>`).join("");
    }
    box.hidden = false;
  }
  function zedSelectSuggestion(item) {
    const side = zedState.suggestSide;
    if (!side || !item) return;
    if (side === "from") zedState.fromToken = item.token;
    else zedState.toToken = item.token;
    zedRecomputeFromTokens();
    const input = zedInput(side);
    if (input) input.value = side === "from"
      ? zedExpandToken(zedState.fromToken, zedState.nearby).label
      : zedExpandToken(zedState.toToken, zedState.nearby).label;
    zedHideSuggest();
    if (zedState.active) zedRunSearch({ fit: true });
  }
  function zedSwap() {
    zedCommitSide("from", { search: false });
    zedCommitSide("to", { search: false });
    const token = zedState.fromToken;
    zedState.fromToken = zedState.toToken;
    zedState.toToken = token;
    zedRecomputeFromTokens(true);
    if (zedState.active) zedRunSearch({ fit: true });
  }
  function zedSyncPills() {
    const nearby = document.getElementById("zed-nearby-btn");
    const oneStop = document.getElementById("zed-onestop-btn");
    if (nearby) {
      nearby.setAttribute("aria-pressed", String(zedState.nearby));
      nearby.classList.toggle("on", zedState.nearby);
    }
    if (oneStop) {
      oneStop.setAttribute("aria-pressed", String(zedState.oneStop));
      oneStop.classList.toggle("on", zedState.oneStop);
    }
    zedUpdateProfilePill();
  }
  function zedUpdateProfilePill() {
    const pill = document.getElementById("zed-profile-btn");
    if (pill) pill.textContent = fmt("zedMyZed", { n: zedEffectiveAirlines().length });
  }

  // ── 成就圖鑑 ZED 分頁 ─────────────────────────────────────────
  function renderZedProfileTab() {
    const grid = document.getElementById("zed-airline-grid");
    const count = document.getElementById("zed-profile-count");
    if (!grid) return;
    const selected = new Set(zedEffectiveAirlines());
    grid.innerHTML = airlineIds().map(id => {
      const on = selected.has(id);
      const color = zedSafeColor(zedColor(id));
      return `<button type="button" class="zed-airline-card${on ? " on" : ""}" data-zed-airline="${escHtml(id)}" aria-pressed="${on}">
        <i class="zed-dot" style="background:${color}"></i>
        <span class="zed-airline-copy"><span class="zed-airline-name">${escHtml(zedAirlineName(id))}</span><span class="zed-airline-code">${escHtml(id)}</span></span>
        <svg class="zed-tick" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.2l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>`;
    }).join("");
    if (count) count.textContent = fmt("zedSelectedLocal", { n: selected.size });
    document.querySelectorAll("[data-zed-alliance]").forEach(btn => {
      const key = btn.dataset.zedAlliance;
      if (key === "all" || key === "clear") {
        btn.classList.remove("on");
        return;
      }
      const members = zedAirlinesInAlliance(key);
      btn.classList.toggle("on", members.length > 0 && members.every(id => selected.has(id)));
    });
    zedUpdateProfilePill();
  }
  function zedToggleAirline(id) {
    const current = new Set(zedEffectiveAirlines());
    if (current.has(id)) current.delete(id);
    else current.add(id);
    zedSaveProfile([...current]);
    renderZedProfileTab();
    document.querySelector(`[data-zed-airline="${id}"]`)?.focus();
  }
  function zedToggleAlliance(name) {
    const members = zedAirlinesInAlliance(name);
    const current = new Set(zedEffectiveAirlines());
    const allOn = members.length > 0 && members.every(id => current.has(id));
    members.forEach(id => { if (allOn) current.delete(id); else current.add(id); });
    zedSaveProfile([...current]);
    renderZedProfileTab();
  }
  function zedApplyAndOpen() {
    closeAchievementGallery();
    if (zedState.active) zedRunSearch({ fit: true });
    else enterZedMode();
  }

  // ── 模式與網址 ────────────────────────────────────────────────
  function zedSyncUrl() {
    const url = new URL(location.href);
    if (zedState.active) {
      url.searchParams.set("zed", "1");
      if (zedState.fromToken) url.searchParams.set("from", zedState.fromToken);
      else url.searchParams.delete("from");
      if (zedState.toToken) url.searchParams.set("to", zedState.toToken);
      else url.searchParams.delete("to");
      if (!zedState.nearby) url.searchParams.set("near", "0");
      else url.searchParams.delete("near");
      if (!zedState.oneStop) url.searchParams.set("stop", "0");
      else url.searchParams.delete("stop");
      url.searchParams.delete("compare");
      url.searchParams.delete("airline");
      url.searchParams.delete("region");
    } else if (!sd().pkActive) {
      url.searchParams.delete("zed");
      url.searchParams.delete("from");
      url.searchParams.delete("to");
      url.searchParams.delete("near");
      url.searchParams.delete("stop");
      if (sd().airline) url.searchParams.set("airline", sd().airline);
    } else {
      url.searchParams.delete("zed");
      url.searchParams.delete("from");
      url.searchParams.delete("to");
      url.searchParams.delete("near");
      url.searchParams.delete("stop");
    }
    history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }
  function setZedDrawer(expanded) {
    zedState.drawerExpanded = !!expanded;
    document.getElementById("zed-panel")?.classList.toggle("expanded", zedState.drawerExpanded);
    document.body.classList.toggle("zed-drawer-expanded", zedState.drawerExpanded && zedIsMobile());
    if (typeof syncLayoutVars === "function") syncLayoutVars();
  }
  function enterZedMode(options = {}) {
    if (sd().pkActive && typeof exitPkMode === "function") exitPkMode({ restore: false });
    closeRoutePopup();
    hideInfoCard();
    clearSelectedAirport();
    closeFilterPanel();
    closeAirlinePicker();
    zedState.active = true;
    if (options.from != null) zedState.fromToken = String(options.from).toUpperCase();
    if (options.to != null) zedState.toToken = String(options.to).toUpperCase();
    if (options.nearby != null) zedState.nearby = !!options.nearby;
    if (options.oneStop != null) zedState.oneStop = !!options.oneStop;
    document.body.classList.add("zed-mode");
    document.body.classList.remove("pk-mode", "pk-drawer-expanded");
    document.getElementById("zed-chrome")?.removeAttribute("hidden");
    const panel = document.getElementById("zed-panel");
    panel?.removeAttribute("hidden");
    panel?.setAttribute("aria-hidden", "false");
    panel?.classList.remove("collapsed");
    document.getElementById("zed-collapse-btn")?.setAttribute("aria-expanded", "true");
    document.getElementById("zed-entry-btn")?.setAttribute("aria-pressed", "true");
    if (typeof pkHideSingleAirlineLayers === "function") pkHideSingleAirlineLayers();
    setZedDrawer(!zedIsMobile());
    zedSyncPills();
    zedRecomputeFromTokens(true);
    zedSyncUrl();
    zedRunSearch({ fit: true });
    if (typeof syncLayoutVars === "function") syncLayoutVars();
  }
  function exitZedMode(options = {}) {
    if (!zedState.active && !document.body.classList.contains("zed-mode")) return;
    zedState.active = false;
    zedClearMap();
    zedDisposeRenderer();
    zedHideSuggest();
    document.body.classList.remove("zed-mode", "zed-drawer-expanded");
    document.getElementById("zed-chrome")?.setAttribute("hidden", "");
    const panel = document.getElementById("zed-panel");
    panel?.setAttribute("hidden", "");
    panel?.setAttribute("aria-hidden", "true");
    panel?.classList.remove("expanded", "collapsed");
    document.getElementById("zed-entry-btn")?.setAttribute("aria-pressed", "false");
    zedSyncUrl();
    if (options.restore !== false && sdMap() && !sd().myFlights && !sd().pkActive) {
      showAirline(sd().airline);
      updateUI();
    }
    if (typeof syncLayoutVars === "function") syncLayoutVars();
  }
  function toggleZedMode() {
    if (zedState.active) exitZedMode();
    else enterZedMode();
  }
  function bootZedFromUrl() {
    const params = new URLSearchParams(location.search);
    if (params.get("zed") !== "1") return false;
    enterZedMode({
      from: params.get("from") || "",
      to: params.get("to") || "",
      nearby: params.get("near") !== "0",
      oneStop: params.get("stop") !== "0",
    });
    return true;
  }
  function openZedProfile() {
    openAchievementGallery("zed");
  }

  function zedBindSearch() {
    ["from", "to"].forEach(side => {
      const input = zedInput(side);
      if (!input) return;
      input.addEventListener("focus", () => {
        if (zedIsMobile()) setZedDrawer(false);
        zedState.suggestIndex = 0;
        zedShowSuggest(side);
      });
      input.addEventListener("input", () => {
        zedState.suggestIndex = 0;
        zedShowSuggest(side);
      });
      input.addEventListener("blur", () => {
        // 點選建議時 mousedown 會 preventDefault，焦點留在輸入框，不會誤提交。
        if (document.activeElement === input) return;
        zedCommitSide(side);
      });
      input.addEventListener("keydown", event => {
        const items = zedState.suggestItems || [];
        if (event.key === "ArrowDown") {
          event.preventDefault();
          if (zedState.suggestSide !== side) zedShowSuggest(side);
          else zedState.suggestIndex = Math.min(Math.max(items.length - 1, 0), zedState.suggestIndex + 1);
          zedShowSuggest(side);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          zedState.suggestIndex = Math.max(0, zedState.suggestIndex - 1);
          zedShowSuggest(side);
        } else if (event.key === "Enter") {
          event.preventDefault();
          if (zedState.suggestSide === side && items.length) zedSelectSuggestion(items[zedState.suggestIndex] || items[0]);
          else zedCommitSide(side);
        } else if (event.key === "Escape") {
          zedHideSuggest();
        }
      });
    });
    const suggest = document.getElementById("zed-suggest");
    suggest?.addEventListener("mousedown", event => event.preventDefault());
    suggest?.addEventListener("click", event => {
      const btn = event.target.closest("[data-zed-suggest]");
      if (!btn) return;
      zedSelectSuggestion(zedState.suggestItems[Number(btn.dataset.zedSuggest)]);
    });
    document.addEventListener("click", event => {
      if (!event.target.closest("#zed-search")) zedHideSuggest();
    });
  }

  function initZedMode() {
    document.getElementById("zed-entry-btn")?.addEventListener("click", toggleZedMode);
    document.getElementById("zed-exit-btn")?.addEventListener("click", () => exitZedMode());
    document.getElementById("zed-swap-btn")?.addEventListener("click", zedSwap);
    document.getElementById("zed-nearby-btn")?.addEventListener("click", () => {
      zedState.nearby = !zedState.nearby;
      zedSyncPills();
      zedRecomputeFromTokens(true);
      if (zedState.active) zedRunSearch({ fit: true });
    });
    document.getElementById("zed-onestop-btn")?.addEventListener("click", () => {
      zedState.oneStop = !zedState.oneStop;
      zedSyncPills();
      if (zedState.active) zedRunSearch({ fit: true });
    });
    document.getElementById("zed-profile-btn")?.addEventListener("click", openZedProfile);
    document.getElementById("zed-apply-btn")?.addEventListener("click", zedApplyAndOpen);
    document.getElementById("zed-alliance-row")?.addEventListener("click", event => {
      const btn = event.target.closest("[data-zed-alliance]");
      if (!btn) return;
      const key = btn.dataset.zedAlliance;
      if (key === "all") {
        zedClearProfile();
        renderZedProfileTab();
      } else if (key === "clear") {
        zedSaveProfile([]);
        renderZedProfileTab();
      } else {
        zedToggleAlliance(key);
      }
    });
    document.getElementById("zed-airline-grid")?.addEventListener("click", event => {
      const btn = event.target.closest("[data-zed-airline]");
      if (!btn) return;
      zedToggleAirline(btn.dataset.zedAirline);
    });
    const body = document.getElementById("zed-panel-body");
    body?.addEventListener("click", event => {
      if (event.target.closest("a")) return;
      const card = event.target.closest(".zed-card");
      if (!card) return;
      zedSelectResult(card.dataset.zedId, { fit: true, collapse: true });
    });
    body?.addEventListener("keydown", event => {
      const card = event.target.closest(".zed-card");
      if (!card || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      zedSelectResult(card.dataset.zedId, { fit: true, collapse: true });
    });
    document.getElementById("zed-collapse-btn")?.addEventListener("click", event => {
      event.stopPropagation();
      const panel = document.getElementById("zed-panel");
      if (!panel) return;
      const collapsed = panel.classList.toggle("collapsed");
      event.currentTarget.setAttribute("aria-expanded", String(!collapsed));
    });
    const toggleDrawer = () => { if (zedIsMobile()) setZedDrawer(!zedState.drawerExpanded); };
    document.getElementById("zed-panel-header")?.addEventListener("click", event => {
      if (!event.target.closest("#zed-collapse-btn")) toggleDrawer();
    });
    document.getElementById("zed-panel-handle")?.addEventListener("click", toggleDrawer);
    window.matchMedia("(max-width: 768px)").addEventListener("change", event => {
      if (zedState.active) setZedDrawer(!event.matches);
    });
    zedBindSearch();
    zedUpdateProfilePill();
    zedSyncPills();
  }

  window.initZedMode = initZedMode;
  window.bootZedFromUrl = bootZedFromUrl;
  window.enterZedMode = enterZedMode;
  window.exitZedMode = exitZedMode;
  window.renderZedProfileTab = renderZedProfileTab;
  window.openZedProfile = openZedProfile;
  window.zedApi = {
    parseToken: zedParseToToken,
    expandToken: zedExpandToken,
    search: zedSearchRoutes,
    zoneOfMiles: zedZoneOfMiles,
    loadProfile: zedLoadProfile,
    effectiveAirlines: zedEffectiveAirlines,
  };
})();
