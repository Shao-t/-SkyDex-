#!/usr/bin/env node
// airline-data.js 一致性檢查。用法：node scripts/check-data.js [airline-data.js 路徑]
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const file = process.argv[2] || path.join(__dirname, "..", "airline-data.js");
const STATUSES = new Set(["ACTIVE", "SEASONAL", "SCHEDULED", "SUSPENDED"]);
// status 為 null、尚待人工確認的航線（畫面上視為 ACTIVE）。確認後請填值並從這裡移除。
const PENDING_STATUS = new Set(["AF:CDG-DXB", "AF:CDG-RUH", "AF:CDG-TLV", "AF:CDG-BEY"]);
const FLIGHT_NO = /^([A-Z]{2}|[A-Z]\d|\d[A-Z])\d{1,4}[A-Z]?$/;

const errors = [];
const fail = message => errors.push(message);

const sandbox = { console: { ...console, error: (...args) => fail(`載入時錯誤：${args.join(" ")}`) } };
sandbox.window = sandbox;
try {
  vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
} catch (error) {
  console.error(`無法載入 ${file}: ${error.stack || error}`);
  process.exit(1);
}
const { AIRLINE_DATA, AIRLINE_META, AIRPORT_MASTER, REGION_LABELS } = sandbox;

const validCoords = c => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite)
  && Math.abs(c[0]) <= 90 && Math.abs(c[1]) <= 180;
const sameCoords = (a, b) => validCoords(a) && validCoords(b)
  && Math.abs(a[0] - b[0]) < 1e-4 && Math.abs(a[1] - b[1]) < 1e-4;

for (const [code, airport] of Object.entries(AIRPORT_MASTER)) {
  if (!validCoords(airport.coords)) fail(`主檔 ${code}: 座標不合法 ${JSON.stringify(airport.coords)}`);
  if (!(airport.region in REGION_LABELS)) fail(`主檔 ${code}: region ${airport.region} 不在 REGION_LABELS`);
}

for (const [airline, meta] of Object.entries(AIRLINE_META)) {
  const hub = AIRPORT_MASTER[meta.hub];
  if (!hub) fail(`${airline}: hub ${meta.hub} 不在機場主檔`);
  else if (!sameCoords(meta.hubCoords, hub.coords)) fail(`${airline}: hubCoords 與主檔 ${meta.hub} 不一致`);
}

let routeCount = 0;
for (const [airline, routes] of Object.entries(AIRLINE_DATA)) {
  if (!AIRLINE_META[airline]) fail(`${airline}: 缺少 AIRLINE_META`);
  const seen = new Set();
  for (const route of routes) {
    routeCount += 1;
    const id = `${airline}:${route.origin}-${route.iata}`;
    const key = `${route.origin}:${route.iata}`;
    if (seen.has(key)) fail(`${id}: origin+iata 重複`);
    seen.add(key);

    const patterns = route.servicePatterns || [];
    const codes = [route.origin, route.iata, ...(route.stops || []), ...patterns.flatMap(p => p.stops || [])];
    for (const code of codes) if (!AIRPORT_MASTER[code]) fail(`${id}: 機場 ${code} 不在主檔`);

    if (!validCoords(route.coords)) fail(`${id}: 座標不合法`);
    else if (AIRPORT_MASTER[route.iata] && !sameCoords(route.coords, AIRPORT_MASTER[route.iata].coords)) fail(`${id}: 座標與主檔不一致`);

    for (const flight of [...(route.flightNumbers || []), ...patterns.flatMap(p => p.flightNumbers || [])]) {
      if (!FLIGHT_NO.test(flight)) fail(`${id}: 航班號格式錯誤 ${JSON.stringify(flight)}`);
    }
    if (!(route.region in REGION_LABELS)) fail(`${id}: region ${route.region} 不在 REGION_LABELS`);
    if (!STATUSES.has(route.status) && !(route.status === null && PENDING_STATUS.has(id))) fail(`${id}: status ${JSON.stringify(route.status)} 不合法`);
    for (const p of patterns) if (p.status != null && !STATUSES.has(p.status)) fail(`${id}: servicePatterns status ${p.status} 不合法`);
    // 東航（MU）分組包含上海航空（FM）
    if (route.airline !== airline && !(airline === "MU" && route.airline === "FM")) fail(`${id}: airline 欄位 ${route.airline} 與分組不符`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  console.error(`\n檢查失敗：${errors.length} 項`);
  process.exit(1);
}
console.log(`檢查通過：${Object.keys(AIRLINE_DATA).length} 家、${routeCount} 條航線、${Object.keys(AIRPORT_MASTER).length} 個機場`);
