// airline-data.js
// Production-ready unified schema
// Last updated: 2026-09-22 (American Airlines international passenger network)
// Schema version: 2.0
//
// Wave 3: Phnom Penh airport-code migration, non-stop/stopover modelling,
// flight-number corrections, and confirmed Kaohsiung–Seoul route additions.
//
// Optional route fields used when needed:
//   nonstop: boolean,      true = direct sector; false = intermediate stop(s)
//   stops: string[],       ordered IATA codes of intermediate airports
//   servicePatterns: [{ flightNumbers:string[], nonstop:boolean, stops:string[] }]
//                    use when one route object contains mixed operating patterns.

window.REGION_LABELS = {
  NORTHEAST_ASIA: "東北亞",
  SOUTHEAST_ASIA: "東南亞",
  CHINA: "中國大陸",
  TAIWAN: "台灣",
  HONGKONG_MACAU: "港澳",
  NORTH_AMERICA: "北美洲",
  EUROPE: "歐洲",
  OCEANIA: "大洋洲",
  MIDDLE_EAST: "中東",
  AFRICA: "非洲",
  CENTRAL_ASIA: "中亞",
  SOUTH_ASIA: "南亞",
  SOUTH_AMERICA: "南美洲",
  JAPAN: "日本",
  PHILIPPINES: "菲律賓",
};

window.AIRLINE_META = {
  JX: { legalName:"星宇航空股份有限公司", commercialName:"STARLUX Airlines", shortName:"星宇航空", fullName:"STARLUX Airlines", hub:"TPE", alliance:"Independent", color:"#9c6c4c", colorDim:"rgba(156,108,76,0.35)", hubCoords:[25.0797,121.2342] },
  BR: { legalName:"長榮航空股份有限公司", commercialName:"EVA Air", shortName:"長榮航空", fullName:"EVA Air", hub:"TPE", alliance:"Star Alliance", color:"#00a86b", colorDim:"rgba(0,168,107,0.35)", hubCoords:[25.0797,121.2342] },
  CI: { legalName:"中華航空股份有限公司", commercialName:"China Airlines", shortName:"中華航空", fullName:"China Airlines", hub:"TPE", alliance:"SkyTeam", color:"#003087", colorDim:"rgba(0,48,135,0.35)", hubCoords:[25.0797,121.2342] },
  MU: { legalName:"中國東方航空股份有限公司", commercialName:"China Eastern Airlines", shortName:"中國東方航空", fullName:"China Eastern Airlines", hub:"PVG", alliance:"SkyTeam", color:"#d10000", colorDim:"rgba(209,0,0,0.35)", hubCoords:[31.1443,121.8083] },
  GK: { legalName:"捷星日本航空股份有限公司", commercialName:"Jetstar Japan", shortName:"捷星日本航空", fullName:"Jetstar Japan", hub:"NRT", alliance:"Independent", color:"#FF6600", colorDim:"rgba(255,102,0,0.35)", hubCoords:[35.772,140.3929] },
  EY: { legalName:"阿提哈德航空", commercialName:"Etihad Airways", shortName:"阿提哈德航空", fullName:"Etihad Airways", hub:"AUH", alliance:"Independent", color:"#BD8B13", colorDim:"rgba(189,139,19,0.35)", hubCoords:[24.433,54.6511] },
  IT: { legalName:"台灣虎航股份有限公司", commercialName:"Tigerair Taiwan", shortName:"台灣虎航", fullName:"Tigerair Taiwan", hub:"TPE", alliance:"Independent", color:"#F6A800", colorDim:"rgba(246,168,0,0.35)", hubCoords:[25.0797,121.2342] },
  KE: { legalName:"大韓航空", commercialName:"Korean Air", shortName:"大韓航空", fullName:"Korean Air", hub:"ICN", alliance:"SkyTeam", color:"#5B9BD5", colorDim:"rgba(91,155,213,0.35)", hubCoords:[37.4602,126.4407] },
  MF: { legalName:"廈門航空有限公司", commercialName:"XiamenAir", shortName:"廈門航空", fullName:"XiamenAir", hub:"XMN", alliance:"SkyTeam", color:"#0072BC", colorDim:"rgba(0,114,188,0.35)", hubCoords:[24.544,118.1277] },
  TK: { legalName:"土耳其航空", commercialName:"Turkish Airlines", shortName:"土耳其航空", fullName:"Turkish Airlines", hub:"IST", alliance:"Star Alliance", color:"#E30A17", colorDim:"rgba(227,10,23,0.35)", hubCoords:[41.2753,28.7519] },
  CX: { legalName:"國泰航空有限公司", commercialName:"Cathay Pacific", shortName:"國泰航空", fullName:"Cathay Pacific", hub:"HKG", alliance:"oneworld", color:"#006564", colorDim:"rgba(0,101,100,0.35)", hubCoords:[22.308,113.9185] },
  AF: { legalName:"法國航空公司", commercialName:"Air France", shortName:"法國航空", fullName:"Air France", hub:"CDG", alliance:"SkyTeam", color:"#002157", colorDim:"rgba(0,33,87,0.35)", hubCoords:[49.0097,2.5479] },
  KL: { legalName:"荷蘭皇家航空", commercialName:"KLM Royal Dutch Airlines", shortName:"荷蘭皇家航空", fullName:"KLM Royal Dutch Airlines", hub:"AMS", alliance:"SkyTeam", color:"#00A1DE", colorDim:"rgba(0,161,222,0.35)", hubCoords:[52.3086,4.7639] },
  NH: { legalName:"全日本空輸株式會社", commercialName:"All Nippon Airways", shortName:"全日空", fullName:"All Nippon Airways", hub:"HND", alliance:"Star Alliance", color:"#005BAC", colorDim:"rgba(0,91,172,0.35)", hubCoords:[35.5494,139.7798] },
  JL: { legalName:"日本航空株式会社", commercialName:"Japan Airlines", shortName:"日本航空", fullName:"Japan Airlines", hub:"HND", alliance:"oneworld", color:"#CC0000", colorDim:"rgba(204,0,0,0.35)", hubCoords:[35.5494,139.7798] },
  VN: { legalName:"越南國家航空公司", commercialName:"Vietnam Airlines", shortName:"越南航空", fullName:"Vietnam Airlines", hub:"HAN", alliance:"SkyTeam", color:"#0072BC", colorDim:"rgba(0,114,188,0.35)", hubCoords:[21.2212,105.8072] },
  TG: { legalName:"Thai Airways International Public Company Limited", commercialName:"Thai Airways International", shortName:"泰國航空", fullName:"Thai Airways International", hub:"BKK", alliance:"Star Alliance", color:"#5C2D91", colorDim:"rgba(92,45,145,0.35)", hubCoords:[13.69,100.7501] },
  AA: { legalName:"American Airlines, Inc.", commercialName:"American Airlines", shortName:"美國航空", fullName:"American Airlines", hub:"DFW", alliance:"oneworld", color:"#C8102E", colorDim:"rgba(200,16,46,0.35)", hubCoords:[32.8998,-97.0403] },
  MM: { legalName:"樂桃航空株式會社", commercialName:"Peach Aviation", shortName:"樂桃航空", fullName:"Peach Aviation", hub:"KIX", alliance:"Independent", color:"#E4007F", colorDim:"rgba(228,0,127,0.35)", hubCoords:[34.4347,135.244] },
  VJ: { legalName:"越捷航空股份公司", commercialName:"Vietjet Air", shortName:"越捷航空", fullName:"Vietjet Air", hub:"HAN", alliance:"Independent", color:"#EC1C24", colorDim:"rgba(236,28,36,0.35)", hubCoords:[21.2212,105.8072] },
  VZ: { legalName:"泰越捷航空", commercialName:"Thai Vietjet Air", shortName:"泰越捷航空", fullName:"Thai Vietjet Air", hub:"BKK", alliance:"Independent", color:"#D9822B", colorDim:"rgba(217,130,43,0.35)", hubCoords:[13.69,100.7501] },
};

window.AIRPORT_MASTER = {
  ACC: { city:"阿克拉", airportName:"Kotoka International Airport", country:"Ghana", coords:[5.6052,-0.1668], region:"AFRICA" },
  ADD: { city:"阿迪斯阿貝巴", airportName:"Addis Ababa Bole International Airport", country:"Ethiopia", coords:[8.9779,38.7993], region:"AFRICA" },
  ADL: { city:"阿德雷德", airportName:"Adelaide Airport", country:"Australia", coords:[-34.945,138.5306], region:"OCEANIA" },
  AER: { city:"索契", airportName:"Sochi International Airport", country:"Russia", coords:[43.4499,39.9566], region:"EUROPE" },
  AGP: { city:"馬拉加", airportName:"Malaga Airport", country:"Spain", coords:[36.6749,-4.4991], region:"EUROPE" },
  AKJ: { city:"旭川", airportName:"Asahikawa Airport", country:"Japan", coords:[43.6708,142.4477], region:"JAPAN" },
  AKL: { city:"奧克蘭", airportName:"Auckland Airport", country:"New Zealand", coords:[-37.0082,174.785], region:"OCEANIA" },
  ALA: { city:"阿拉木圖", airportName:"Almaty International Airport", country:"Kazakhstan", coords:[43.3521,77.0405], region:"CENTRAL_ASIA" },
  ALG: { city:"阿爾及爾", airportName:"Houari Boumediene Airport", country:"Algeria", coords:[36.691,3.2154], region:"AFRICA" },
  AMD: { city:"阿默達巴德", airportName:"Sardar Vallabhbhai Patel International Airport", country:"India", coords:[23.0772,72.6347], region:"SOUTH_ASIA" },
  AMM: { city:"安曼", airportName:"Queen Alia International Airport", country:"Jordan", coords:[31.7226,35.9932], region:"MIDDLE_EAST" },
  AMS: { city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE" },
  AOJ: { city:"青森", airportName:"Aomori Airport", country:"Japan", coords:[40.7347,140.691], region:"JAPAN" },
  ARN: { city:"斯德哥爾摩", airportName:"Stockholm Arlanda Airport", country:"Sweden", coords:[59.6519,17.9186], region:"EUROPE" },
  ASM: { city:"阿斯馬拉", airportName:"Asmara International Airport", country:"Eritrea", coords:[15.2919,38.9107], region:"AFRICA" },
  ATH: { city:"雅典", airportName:"Athens International Airport", country:"Greece", coords:[37.9364,23.9445], region:"EUROPE" },
  ATL: { city:"亞特蘭大", airportName:"Hartsfield-Jackson Atlanta International Airport", country:"USA", coords:[33.6407,-84.4277], region:"NORTH_AMERICA" },
  AUH: { city:"阿布達比", airportName:"Zayed International Airport", country:"UAE", coords:[24.433,54.6511], region:"MIDDLE_EAST" },
  AXT: { city:"秋田", airportName:"Akita Airport", country:"Japan", coords:[39.6156,140.2186], region:"JAPAN" },
  AYT: { city:"安塔利亞", airportName:"Antalya Airport", country:"Turkiye", coords:[36.8987,30.8005], region:"EUROPE" },
  BAH: { city:"巴林", airportName:"Bahrain International Airport", country:"Bahrain", coords:[26.2708,50.6336], region:"MIDDLE_EAST" },
  BCN: { city:"巴塞隆納", airportName:"Josep Tarradellas Barcelona-El Prat Airport", country:"Spain", coords:[41.2974,2.0833], region:"EUROPE" },
  BEY: { city:"貝魯特", airportName:"Beirut-Rafic Hariri International Airport", country:"Lebanon", coords:[33.8209,35.4884], region:"MIDDLE_EAST" },
  BKI: { city:"亞庇", airportName:"Kota Kinabalu International Airport", country:"Malaysia", coords:[5.9372,116.0512], region:"SOUTHEAST_ASIA" },
  BKK: { city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA" },
  CEI: { city:"清萊", airportName:"Mae Fah Luang-Chiang Rai International Airport", country:"Thailand", coords:[19.9523,99.8829], region:"SOUTHEAST_ASIA" },
  BLR: { city:"班加羅爾", airportName:"Kempegowda International Airport", country:"India", coords:[13.1986,77.7066], region:"SOUTH_ASIA" },
  BNE: { city:"布里斯班", airportName:"Brisbane Airport", country:"Australia", coords:[-27.3842,153.1175], region:"OCEANIA" },
  BOM: { city:"孟買", airportName:"Chhatrapati Shivaji Maharaj International Airport", country:"India", coords:[19.0896,72.8656], region:"SOUTH_ASIA" },
  BOS: { city:"波士頓", airportName:"Boston Logan International Airport", country:"USA", coords:[42.3656,-71.0096], region:"NORTH_AMERICA" },
  BRU: { city:"布魯塞爾", airportName:"Brussels Airport", country:"Belgium", coords:[50.9014,4.4844], region:"EUROPE" },
  BUD: { city:"布達佩斯", airportName:"Budapest Ferenc Liszt International Airport", country:"Hungary", coords:[47.4369,19.2556], region:"EUROPE" },
  CAI: { city:"開羅", airportName:"Cairo International Airport", country:"Egypt", coords:[30.1219,31.4056], region:"AFRICA" },
  CAN: { city:"廣州", airportName:"Guangzhou Baiyun International Airport", country:"China", coords:[23.3924,113.2988], region:"CHINA" },
  CCJ: { city:"科澤科德", airportName:"Calicut International Airport", country:"India", coords:[11.1367,75.9553], region:"SOUTH_ASIA" },
  CCU: { city:"加爾各答", airportName:"Netaji Subhas Chandra Bose International Airport", country:"India", coords:[22.6547,88.4467], region:"SOUTH_ASIA" },
  CDG: { city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE" },
  CEB: { city:"宿霧", airportName:"Mactan-Cebu International Airport", country:"Philippines", coords:[10.3157,123.9789], region:"PHILIPPINES" },
  CGO: { city:"鄭州", airportName:"Zhengzhou Xinzheng International Airport", country:"China", coords:[34.5197,113.8409], region:"CHINA" },
  CGK: { city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA" },
  CGQ: { city:"長春", airportName:"Changchun Longjia International Airport", country:"China", coords:[43.9962,125.685], region:"CHINA" },
  CHC: { city:"基督城", airportName:"Christchurch Airport", country:"New Zealand", coords:[-43.4894,172.5322], region:"OCEANIA" },
  CJJ: { city:"清州", airportName:"Cheongju International Airport", country:"South Korea", coords:[36.7166,127.4992], region:"NORTHEAST_ASIA" },
  CJU: { city:"濟州", airportName:"Jeju International Airport", country:"South Korea", coords:[33.5113,126.493], region:"NORTHEAST_ASIA" },
  CLT: { city:"夏洛特", airportName:"Charlotte Douglas International Airport", country:"USA", coords:[35.2144,-80.9473], region:"NORTH_AMERICA" },
  CMB: { city:"可倫坡", airportName:"Bandaranaike International Airport", country:"Sri Lanka", coords:[7.1808,79.8842], region:"SOUTH_ASIA" },
  CMN: { city:"卡薩布蘭卡", airportName:"Mohammed V International Airport", country:"Morocco", coords:[33.3675,-7.59], region:"AFRICA" },
  CKG: { city:"重慶", airportName:"Chongqing Jiangbei International Airport", country:"China", coords:[29.7192,106.6417], region:"CHINA" },
  CNX: { city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA" },
  COK: { city:"科欽", airportName:"Cochin International Airport", country:"India", coords:[10.152,76.4019], region:"SOUTH_ASIA" },
  CPH: { city:"哥本哈根", airportName:"Copenhagen Airport", country:"Denmark", coords:[55.6181,12.6561], region:"EUROPE" },
  CRK: { city:"克拉克", airportName:"Clark International Airport", country:"Philippines", coords:[15.1858,120.5601], region:"PHILIPPINES" },
  CSX: { city:"長沙", airportName:"Changsha Huanghua International Airport", country:"China", coords:[28.1892,113.2196], region:"CHINA" },
  CTS: { city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN" },
  CNS: { city:"凱恩斯", airportName:"Cairns Airport", country:"Australia", coords:[-16.8858,145.7553], region:"OCEANIA" },
  CXR: { city:"芽莊", airportName:"Cam Ranh International Airport", country:"Vietnam", coords:[11.9982,109.2192], region:"SOUTHEAST_ASIA" },
  CTU: { city:"成都雙流", airportName:"Chengdu Shuangliu International Airport", country:"China", coords:[30.5785,103.9471], region:"CHINA" },
  DAC: { city:"達卡", airportName:"Hazrat Shahjalal International Airport", country:"Bangladesh", coords:[23.8433,90.3978], region:"SOUTH_ASIA" },
  DAD: { city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA" },
  DAM: { city:"大馬士革", airportName:"Damascus International Airport", country:"Syria", coords:[33.4115,36.5156], region:"MIDDLE_EAST" },
  DBB: { city:"阿拉曼", airportName:"El Alamein International Airport", country:"Egypt", coords:[30.9245,28.4614], region:"AFRICA" },
  DEL: { city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA" },
  DFW: { city:"達拉斯", airportName:"Dallas/Fort Worth International Airport", country:"USA", coords:[32.8998,-97.0403], region:"NORTH_AMERICA" },
  DIG: { city:"迪慶", airportName:"Diqing Shangri-La Airport", country:"China", coords:[27.7936,99.6772], region:"CHINA" },
  DLC: { city:"大連", airportName:"Dalian Zhoushuizi International Airport", country:"China", coords:[38.9656,121.5386], region:"CHINA" },
  DLU: { city:"大理", airportName:"Dali Fengyi Airport", country:"China", coords:[25.6494,100.3192], region:"CHINA" },
  DMM: { city:"達曼", airportName:"King Fahd International Airport", country:"Saudi Arabia", coords:[26.4712,49.7979], region:"MIDDLE_EAST" },
  DOH: { city:"杜哈", airportName:"Hamad International Airport", country:"Qatar", coords:[25.2731,51.6081], region:"MIDDLE_EAST" },
  DPS: { city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA" },
  DUB: { city:"都柏林", airportName:"Dublin Airport", country:"Ireland", coords:[53.4213,-6.2701], region:"EUROPE" },
  DUS: { city:"杜塞道夫", airportName:"Dusseldorf Airport", country:"Germany", coords:[51.2895,6.7668], region:"EUROPE" },
  DWC: { city:"杜拜", airportName:"Al Maktoum International Airport", country:"UAE", coords:[24.8964,55.1614], region:"MIDDLE_EAST" },
  DXB: { city:"杜拜", airportName:"Dubai International Airport", country:"UAE", coords:[25.2532,55.3657], region:"MIDDLE_EAST" },
  DYG: { city:"張家界", airportName:"Zhangjiajie Hehua International Airport", country:"China", coords:[29.1028,110.443], region:"CHINA" },
  ELQ: { city:"卡西姆", airportName:"Prince Naif bin Abdulaziz International Airport", country:"Saudi Arabia", coords:[26.3028,43.7743], region:"MIDDLE_EAST" },
  EVN: { city:"葉里溫", airportName:"Zvartnots International Airport", country:"Armenia", coords:[40.1473,44.3959], region:"CENTRAL_ASIA" },
  EZE: { city:"布宜諾斯艾利斯", airportName:"Ministro Pistarini International Airport", country:"Argentina", coords:[-34.8222,-58.5358], region:"SOUTH_AMERICA" },
  FCO: { city:"羅馬", airportName:"Leonardo da Vinci-Fiumicino Airport", country:"Italy", coords:[41.8003,12.2389], region:"EUROPE" },
  FBM: { city:"盧本巴希", airportName:"Lubumbashi International Airport", country:"DR Congo", coords:[-11.5913,27.5309], region:"AFRICA" },
  FKS: { city:"福島", airportName:"Fukushima Airport", country:"Japan", coords:[37.2269,140.4281], region:"JAPAN" },
  FOC: { city:"福州", airportName:"Fuzhou Changle International Airport", country:"China", coords:[25.9352,119.663], region:"CHINA" },
  FRA: { city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE" },
  FUK: { city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN" },
  GAJ: { city:"山形", airportName:"Yamagata Airport", country:"Japan", coords:[38.4119,140.371], region:"JAPAN" },
  GAY: { city:"加雅", airportName:"Gaya Airport", country:"India", coords:[24.7443,84.9512], region:"SOUTH_ASIA" },
  GMP: { city:"首爾金浦", airportName:"Gimpo International Airport", country:"South Korea", coords:[37.5583,126.7906], region:"NORTHEAST_ASIA" },
  GUM: { city:"關島", airportName:"Antonio B. Won Pat International Airport", country:"Guam", coords:[13.4834,144.796], region:"OCEANIA" },
  GVA: { city:"日內瓦", airportName:"Geneva Airport", country:"Switzerland", coords:[46.237,6.1089], region:"EUROPE" },
  GYD: { city:"巴庫", airportName:"Heydar Aliyev International Airport", country:"Azerbaijan", coords:[40.4675,50.0467], region:"CENTRAL_ASIA" },
  HAK: { city:"海口", airportName:"Haikou Meilan International Airport", country:"China", coords:[19.9349,110.459], region:"CHINA" },
  HAN: { city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA" },
  HBE: { city:"阿拉曼", airportName:"Borg El Arab International Airport", country:"Egypt", coords:[30.9187,29.6964], region:"AFRICA" },
  HET: { city:"呼和浩特", airportName:"Hohhot Baita International Airport", country:"China", coords:[40.8514,111.8241], region:"CHINA" },
  HFE: { city:"合肥", airportName:"Hefei Xinqiao International Airport", country:"China", coords:[31.9878,116.9769], region:"CHINA" },
  HGH: { city:"杭州", airportName:"Hangzhou Xiaoshan International Airport", country:"China", coords:[30.2295,120.4344], region:"CHINA" },
  HIJ: { city:"廣島", airportName:"Hiroshima Airport", country:"Japan", coords:[34.4366,132.9194], region:"JAPAN" },
  HIN: { city:"晉州／泗川", airportName:"Sacheon Airport", country:"South Korea", coords:[35.0885,128.0708], region:"NORTHEAST_ASIA" },
  HKD: { city:"函館", airportName:"Hakodate Airport", country:"Japan", coords:[41.77,140.822], region:"JAPAN" },
  HKG: { city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU" },
  HKT: { city:"普吉島", airportName:"Phuket International Airport", country:"Thailand", coords:[8.1132,98.3169], region:"SOUTHEAST_ASIA" },
  HDY: { city:"合艾", airportName:"Hat Yai International Airport", country:"Thailand", coords:[6.9332,100.3929], region:"SOUTHEAST_ASIA" },
  HNA: { city:"花卷", airportName:"Iwate Hanamaki Airport", country:"Japan", coords:[39.4286,141.135], region:"JAPAN" },
  HND: { city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN" },
  HNL: { city:"檀香山", airportName:"Daniel K. Inouye International Airport", country:"USA", coords:[21.3245,-157.9251], region:"NORTH_AMERICA" },
  HRE: { city:"哈拉雷", airportName:"Robert Gabriel Mugabe International Airport", country:"Zimbabwe", coords:[-17.9318,31.0928], region:"AFRICA" },
  HRB: { city:"哈爾濱", airportName:"Harbin Taiping International Airport", country:"China", coords:[45.6234,126.25], region:"CHINA" },
  HSG: { city:"佐賀", airportName:"Saga Airport", country:"Japan", coords:[33.1497,130.302], region:"JAPAN" },
  HSA: { city:"土耳其斯坦", airportName:"Hazret Sultan International Airport", country:"Kazakhstan", coords:[43.3131,68.5499], region:"CENTRAL_ASIA" },
  HYD: { city:"海得拉巴", airportName:"Rajiv Gandhi International Airport", country:"India", coords:[17.2403,78.4294], region:"SOUTH_ASIA" },
  IAD: { city:"華盛頓", airportName:"Washington Dulles International Airport", country:"USA", coords:[38.9531,-77.4565], region:"NORTH_AMERICA" },
  IAH: { city:"休士頓", airportName:"George Bush Intercontinental Airport", country:"USA", coords:[29.9902,-95.3368], region:"NORTH_AMERICA" },
  IBR: { city:"茨城", airportName:"Ibaraki Airport", country:"Japan", coords:[36.1813,140.4147], region:"JAPAN" },
  ICN: { city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA" },
  ISB: { city:"伊斯蘭馬巴德", airportName:"Islamabad International Airport", country:"Pakistan", coords:[33.5491,72.8264], region:"SOUTH_ASIA" },
  ISG: { city:"石垣島", airportName:"New Ishigaki Airport", country:"Japan", coords:[24.3964,124.245], region:"JAPAN" },
  IST: { city:"伊斯坦堡", airportName:"Istanbul Airport", country:"Turkiye", coords:[41.2753,28.7519], region:"EUROPE" },
  IZO: { city:"出雲", airportName:"Izumo Enmusubi Airport", country:"Japan", coords:[35.4136,132.89], region:"JAPAN" },
  JAI: { city:"齋浦爾", airportName:"Jaipur International Airport", country:"India", coords:[26.8242,75.8122], region:"SOUTH_ASIA" },
  JED: { city:"吉達", airportName:"King Abdulaziz International Airport", country:"Saudi Arabia", coords:[21.6796,39.1565], region:"MIDDLE_EAST" },
  JFK: { city:"紐約", airportName:"John F. Kennedy International Airport", country:"USA", coords:[40.6413,-73.7781], region:"NORTH_AMERICA" },
  JMK: { city:"米科諾斯", airportName:"Mykonos International Airport", country:"Greece", coords:[37.4351,25.3481], region:"EUROPE" },
  JMJ: { city:"瀾滄", airportName:"Lancang Jingmai Airport", country:"China", coords:[22.4158,99.7864], region:"CHINA" },
  JNB: { city:"約翰尼斯堡", airportName:"O. R. Tambo International Airport", country:"South Africa", coords:[-26.1392,28.246], region:"AFRICA" },
  JTR: { city:"聖托里尼", airportName:"Santorini International Airport", country:"Greece", coords:[36.3992,25.4793], region:"EUROPE" },
  KBL: { city:"喀布爾", airportName:"Kabul International Airport", country:"Afghanistan", coords:[34.5659,69.2123], region:"SOUTH_ASIA" },
  KBV: { city:"喀比", airportName:"Krabi International Airport", country:"Thailand", coords:[8.0958,98.9862], region:"SOUTHEAST_ASIA" },
  KCZ: { city:"高知", airportName:"Kochi Ryoma Airport", country:"Japan", coords:[33.546,133.6693], region:"JAPAN" },
  KHH: { city:"高雄", airportName:"Kaohsiung International Airport", country:"Taiwan", coords:[22.5771,120.35], region:"TAIWAN" },
  KHI: { city:"喀拉蚩", airportName:"Jinnah International Airport", country:"Pakistan", coords:[24.9065,67.1608], region:"SOUTH_ASIA" },
  KIJ: { city:"新潟", airportName:"Niigata Airport", country:"Japan", coords:[37.9558,139.1206], region:"JAPAN" },
  KIX: { city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN" },
  KMG: { city:"昆明", airportName:"Kunming Changshui International Airport", country:"China", coords:[25.1019,102.9292], region:"CHINA" },
  KKC: { city:"孔敬", airportName:"Khon Kaen Airport", country:"Thailand", coords:[16.4666,102.7837], region:"SOUTHEAST_ASIA" },
  KMI: { city:"宮崎", airportName:"Miyazaki Airport", country:"Japan", coords:[31.8772,131.4486], region:"JAPAN" },
  KMJ: { city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN" },
  KMQ: { city:"小松", airportName:"Komatsu Airport", country:"Japan", coords:[36.3946,136.4065], region:"JAPAN" },
  KNO: { city:"棉蘭", airportName:"Kualanamu International Airport", country:"Indonesia", coords:[3.6422,98.8853], region:"SOUTHEAST_ASIA" },
  KOJ: { city:"鹿兒島", airportName:"Kagoshima Airport", country:"Japan", coords:[31.8034,130.7195], region:"JAPAN" },
  KPO: { city:"浦項慶州", airportName:"Pohang Gyeongju Airport", country:"South Korea", coords:[35.9878,129.4203], region:"NORTHEAST_ASIA" },
  KRK: { city:"克拉科夫", airportName:"John Paul II Krakow-Balice International Airport", country:"Poland", coords:[50.0777,19.7848], region:"EUROPE" },
  KTM: { city:"加德滿都", airportName:"Tribhuvan International Airport", country:"Nepal", coords:[27.6966,85.3591], region:"SOUTH_ASIA" },
  KUL: { city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA" },
  KWI: { city:"科威特", airportName:"Kuwait International Airport", country:"Kuwait", coords:[29.2266,47.9689], region:"MIDDLE_EAST" },
  KWJ: { city:"光州", airportName:"Gwangju Airport", country:"South Korea", coords:[35.1264,126.809], region:"NORTHEAST_ASIA" },
  KZN: { city:"喀山", airportName:"Kazan International Airport", country:"Russia", coords:[55.6062,49.2787], region:"EUROPE" },
  LAS: { city:"拉斯維加斯", airportName:"Harry Reid International Airport", country:"USA", coords:[36.084,-115.1537], region:"NORTH_AMERICA" },
  LAX: { city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA" },
  LED: { city:"聖彼得堡", airportName:"Pulkovo Airport", country:"Russia", coords:[59.8003,30.2625], region:"EUROPE" },
  LGW: { city:"倫敦蓋威克", airportName:"London Gatwick Airport", country:"UK", coords:[51.1481,-0.1903], region:"EUROPE" },
  LHE: { city:"拉合爾", airportName:"Allama Iqbal International Airport", country:"Pakistan", coords:[31.5216,74.4036], region:"SOUTH_ASIA" },
  LHR: { city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE" },
  LPQ: { city:"琅勃拉邦", airportName:"Luang Prabang International Airport", country:"Laos", coords:[19.8973,102.1608], region:"SOUTHEAST_ASIA" },
  LIS: { city:"里斯本", airportName:"Humberto Delgado Airport", country:"Portugal", coords:[38.7813,-9.1359], region:"EUROPE" },
  LUX: { city:"盧森堡", airportName:"Luxembourg Airport", country:"Luxembourg", coords:[49.6266,6.2115], region:"EUROPE" },
  MAA: { city:"清奈", airportName:"Chennai International Airport", country:"India", coords:[12.9941,80.1709], region:"SOUTH_ASIA" },
  MAD: { city:"馬德里", airportName:"Adolfo Suarez Madrid-Barajas Airport", country:"Spain", coords:[40.4839,-3.568], region:"EUROPE" },
  MAN: { city:"曼徹斯特", airportName:"Manchester Airport", country:"UK", coords:[53.3537,-2.275], region:"EUROPE" },
  MCT: { city:"馬斯喀特", airportName:"Muscat International Airport", country:"Oman", coords:[23.5933,58.2844], region:"MIDDLE_EAST" },
  MDL: { city:"曼德勒", airportName:"Mandalay International Airport", country:"Myanmar", coords:[21.7022,95.978], region:"SOUTHEAST_ASIA" },
  MED: { city:"麥地那", airportName:"Prince Mohammad bin Abdulaziz International Airport", country:"Saudi Arabia", coords:[24.5534,39.7051], region:"MIDDLE_EAST" },
  MEL: { city:"墨爾本", airportName:"Melbourne Airport", country:"Australia", coords:[-37.669,144.841], region:"OCEANIA" },
  MFM: { city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU" },
  MLE: { city:"馬累", airportName:"Velana International Airport", country:"Maldives", coords:[4.1919,73.529], region:"SOUTH_ASIA" },
  MNL: { city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES" },
  MRS: { city:"馬賽", airportName:"Marseille Provence Airport", country:"France", coords:[43.4367,5.215], region:"EUROPE" },
  MSJ: { city:"三澤", airportName:"Misawa Airport", country:"Japan", coords:[40.7032,141.368], region:"JAPAN" },
  MUC: { city:"慕尼黑", airportName:"Munich Airport", country:"Germany", coords:[48.3537,11.775], region:"EUROPE" },
  MXP: { city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE" },
  MYJ: { city:"松山(日本)", airportName:"Matsuyama Airport", country:"Japan", coords:[33.8272,132.6997], region:"JAPAN" },
  NBO: { city:"奈洛比", airportName:"Jomo Kenyatta International Airport", country:"Kenya", coords:[-1.3192,36.9278], region:"AFRICA" },
  NCE: { city:"尼斯", airportName:"Nice Cote d'Azur Airport", country:"France", coords:[43.6584,7.2159], region:"EUROPE" },
  NGO: { city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN" },
  NGS: { city:"長崎", airportName:"Nagasaki Airport", country:"Japan", coords:[32.9169,129.9147], region:"JAPAN" },
  NHA: { city:"芽莊", airportName:"Cam Ranh International Airport", country:"Vietnam", coords:[11.9982,109.2192], region:"SOUTHEAST_ASIA" },
  NGB: { city:"寧波", airportName:"Ningbo Lishe International Airport", country:"China", coords:[29.8267,121.4619], region:"CHINA" },
  NKG: { city:"南京", airportName:"Nanjing Lukou International Airport", country:"China", coords:[31.742,118.8622], region:"CHINA" },
  NRT: { city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN" },
  OIT: { city:"大分", airportName:"Oita Airport", country:"Japan", coords:[33.4794,131.7369], region:"JAPAN" },
  OSL: { city:"奧斯陸", airportName:"Oslo Airport, Gardermoen", country:"Norway", coords:[60.1939,11.1004], region:"EUROPE" },
  OKA: { city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN" },
  OKJ: { city:"岡山", airportName:"Okayama Momotaro Airport", country:"Japan", coords:[34.7569,133.8551], region:"JAPAN" },
  OKI: { city:"隱岐", airportName:"Oki Airport", country:"Japan", coords:[36.1784,133.3236], region:"JAPAN" },
  ONT: { city:"安大略", airportName:"Ontario International Airport", country:"USA", coords:[34.056,-117.6012], region:"NORTH_AMERICA" },
  ORD: { city:"芝加哥", airportName:"O'Hare International Airport", country:"USA", coords:[41.9742,-87.9073], region:"NORTH_AMERICA" },
  ORY: { city:"巴黎", airportName:"Paris-Orly Airport", country:"France", coords:[48.7233,2.3794], region:"EUROPE" },
  OTP: { city:"布加勒斯特", airportName:"Henri Coanda International Airport", country:"Romania", coords:[44.5711,26.085], region:"EUROPE" },
  PEK: { city:"北京首都", airportName:"Beijing Capital International Airport", country:"China", coords:[40.0799,116.6031], region:"CHINA" },
  PEN: { city:"檳城", airportName:"Penang International Airport", country:"Malaysia", coords:[5.2971,100.2769], region:"SOUTHEAST_ASIA" },
  PER: { city:"伯斯", airportName:"Perth Airport", country:"Australia", coords:[-31.9403,115.9672], region:"OCEANIA" },
  PEW: { city:"白沙瓦", airportName:"Bacha Khan International Airport", country:"Pakistan", coords:[33.9939,71.5145], region:"SOUTH_ASIA" },
  PHX: { city:"鳳凰城", airportName:"Phoenix Sky Harbor International Airport", country:"USA", coords:[33.4342,-112.0116], region:"NORTH_AMERICA" },
  PKX: { city:"北京大興", airportName:"Beijing Daxing International Airport", country:"China", coords:[39.5098,116.4105], region:"CHINA" },
  PMI: { city:"帕爾馬", airportName:"Palma de Mallorca Airport", country:"Spain", coords:[39.5517,2.7388], region:"EUROPE" },
  KTI: { city:"金邊", airportName:"Techo International Airport", country:"Cambodia", coords:[11.3629,104.9166], region:"SOUTHEAST_ASIA" },
  PQC: { city:"富國島", airportName:"Phu Quoc International Airport", country:"Vietnam", coords:[10.1698,103.9931], region:"SOUTHEAST_ASIA" },
  PRG: { city:"布拉格", airportName:"Vaclav Havel Airport Prague", country:"Czech Republic", coords:[50.1008,14.26], region:"EUROPE" },
  PUS: { city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA" },
  PVG: { city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA" },
  RGN: { city:"仰光", airportName:"Yangon International Airport", country:"Myanmar", coords:[16.9073,96.1332], region:"SOUTHEAST_ASIA" },
  RMQ: { city:"台中", airportName:"Taichung International Airport", country:"Taiwan", coords:[24.2647,120.6222], region:"TAIWAN" },
  ROR: { city:"帛琉", airportName:"Roman Tmetuchl International Airport", country:"Palau", coords:[7.3673,134.5444], region:"OCEANIA" },
  RSU: { city:"麗水", airportName:"Yeosu Airport", country:"South Korea", coords:[34.8422,127.6169], region:"NORTHEAST_ASIA" },
  RUH: { city:"利雅得", airportName:"King Khalid International Airport", country:"Saudi Arabia", coords:[24.9578,46.6989], region:"MIDDLE_EAST" },
  SDJ: { city:"仙台", airportName:"Sendai Airport", country:"Japan", coords:[38.1397,140.917], region:"JAPAN" },
  SEA: { city:"西雅圖", airportName:"Seattle-Tacoma International Airport", country:"USA", coords:[47.4502,-122.3088], region:"NORTH_AMERICA" },
  SFO: { city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA" },
  SAI: { city:"暹粒吳哥", airportName:"Siem Reap-Angkor International Airport", country:"Cambodia", coords:[13.3692,104.223], region:"SOUTHEAST_ASIA" },
  SGN: { city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA" },
  SHA: { city:"上海虹橋", airportName:"Shanghai Hongqiao International Airport", country:"China", coords:[31.1979,121.3363], region:"CHINA" },
  SHE: { city:"瀋陽", airportName:"Shenyang Taoxian International Airport", country:"China", coords:[41.6398,123.4833], region:"CHINA" },
  SHI: { city:"下地島", airportName:"Shimoji-shima Airport", country:"Japan", coords:[24.8267,125.1447], region:"JAPAN" },
  SHM: { city:"南紀白濱", airportName:"Nanki-Shirahama Airport", country:"Japan", coords:[33.6622,135.364], region:"JAPAN" },
  SIN: { city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA" },
  SLL: { city:"塞拉萊", airportName:"Salalah International Airport", country:"Oman", coords:[17.0387,54.0913], region:"MIDDLE_EAST" },
  SQJ: { city:"三明", airportName:"Sanming Shaxian Airport", country:"China", coords:[26.4263,117.8336], region:"CHINA" },
  SUB: { city:"泗水", airportName:"Juanda International Airport", country:"Indonesia", coords:[-7.3798,112.787], region:"SOUTHEAST_ASIA" },
  SVO: { city:"莫斯科", airportName:"Sheremetyevo International Airport", country:"Russia", coords:[55.9726,37.4146], region:"EUROPE" },
  SYD: { city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA" },
  SZX: { city:"深圳", airportName:"Shenzhen Bao'an International Airport", country:"China", coords:[22.6393,113.8107], region:"CHINA" },
  TAE: { city:"大邱", airportName:"Daegu International Airport", country:"South Korea", coords:[35.8942,128.6589], region:"NORTHEAST_ASIA" },
  TAK: { city:"高松", airportName:"Takamatsu Airport", country:"Japan", coords:[34.2142,134.016], region:"JAPAN" },
  TAO: { city:"青島", airportName:"Qingdao Jiaodong International Airport", country:"China", coords:[36.3614,120.3747], region:"CHINA" },
  TAS: { city:"塔什干", airportName:"Tashkent International Airport", country:"Uzbekistan", coords:[41.2579,69.2811], region:"CENTRAL_ASIA" },
  TBS: { city:"第比利斯", airportName:"Tbilisi International Airport", country:"Georgia", coords:[41.6693,44.9547], region:"CENTRAL_ASIA" },
  TFU: { city:"成都天府", airportName:"Chengdu Tianfu International Airport", country:"China", coords:[30.3128,104.4417], region:"CHINA" },
  TKS: { city:"德島阿波舞", airportName:"Tokushima Awaodori Airport", country:"Japan", coords:[34.1328,134.606], region:"JAPAN" },
  TOY: { city:"富山", airportName:"Toyama Airport", country:"Japan", coords:[36.6483,137.1875], region:"JAPAN" },
  TLV: { city:"特拉維夫", airportName:"Ben Gurion International Airport", country:"Israel", coords:[32.0114,34.8867], region:"MIDDLE_EAST" },
  TNN: { city:"台南", airportName:"Tainan International Airport", country:"Taiwan", coords:[22.9504,120.206], region:"TAIWAN" },
  TPE: { city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN" },
  UBP: { city:"烏汶", airportName:"Ubon Ratchathani Airport", country:"Thailand", coords:[15.2513,104.8702], region:"SOUTHEAST_ASIA" },
  UTH: { city:"烏隆", airportName:"Udon Thani International Airport", country:"Thailand", coords:[17.3864,102.7882], region:"SOUTHEAST_ASIA" },
  TRV: { city:"特里凡得瑯", airportName:"Thiruvananthapuram International Airport", country:"India", coords:[8.4821,76.92], region:"SOUTH_ASIA" },
  TSA: { city:"台北松山", airportName:"Taipei Songshan Airport", country:"Taiwan", coords:[25.0694,121.5515], region:"TAIWAN" },
  TSN: { city:"天津", airportName:"Tianjin Binhai International Airport", country:"China", coords:[39.1244,117.3462], region:"CHINA" },
  TTJ: { city:"鳥取", airportName:"Tottori Sand Dunes Conan Airport", country:"Japan", coords:[35.5306,134.1667], region:"JAPAN" },
  TUN: { city:"突尼斯", airportName:"Tunis-Carthage International Airport", country:"Tunisia", coords:[36.851,10.2272], region:"AFRICA" },
  UBN: { city:"烏蘭巴托", airportName:"Ulaanbaatar Chinggis Khaan International Airport", country:"Mongolia", coords:[47.6469,106.8198], region:"CENTRAL_ASIA" },
  UEO: { city:"久米島", airportName:"Kumejima Airport", country:"Japan", coords:[26.3634,126.7138], region:"JAPAN" },
  URC: { city:"烏魯木齊", airportName:"Urumqi Tianshan International Airport", country:"China", coords:[43.9071,87.4742], region:"CHINA" },
  UKB: { city:"神戶", airportName:"Kobe Airport", country:"Japan", coords:[34.6328,135.2238], region:"JAPAN" },
  ULN: { city:"烏蘭巴托", airportName:"Chinggis Khaan International Airport", country:"Mongolia", coords:[47.6469,106.8167], region:"CENTRAL_ASIA" },
  USN: { city:"蔚山", airportName:"Ulsan Airport", country:"South Korea", coords:[35.5935,129.3517], region:"NORTHEAST_ASIA" },
  VCE: { city:"威尼斯", airportName:"Venice Marco Polo Airport", country:"Italy", coords:[45.5053,12.3519], region:"EUROPE" },
  VIE: { city:"維也納", airportName:"Vienna International Airport", country:"Austria", coords:[48.1103,16.5697], region:"EUROPE" },
  VTE: { city:"萬象", airportName:"Wattay International Airport", country:"Laos", coords:[17.9883,102.563], region:"SOUTHEAST_ASIA" },
  WAW: { city:"華沙", airportName:"Warsaw Chopin Airport", country:"Poland", coords:[52.1657,20.9671], region:"EUROPE" },
  WEH: { city:"威海", airportName:"Weihai Dashuibo International Airport", country:"China", coords:[37.1873,122.2286], region:"CHINA" },
  WNZ: { city:"溫州", airportName:"Wenzhou Longwan International Airport", country:"China", coords:[27.9122,120.852], region:"CHINA" },
  WUH: { city:"武漢", airportName:"Wuhan Tianhe International Airport", country:"China", coords:[30.7838,114.2081], region:"CHINA" },
  XIY: { city:"西安", airportName:"Xi'an Xianyang International Airport", country:"China", coords:[34.4471,108.7516], region:"CHINA" },
  XMN: { city:"廈門", airportName:"Xiamen Gaoqi International Airport", country:"China", coords:[24.544,118.1277], region:"CHINA" },
  YGJ: { city:"米子", airportName:"Yonago Kitaro Airport", country:"Japan", coords:[35.4922,133.2364], region:"JAPAN" },
  YNJ: { city:"延吉", airportName:"Yanji Chaoyangchuan International Airport", country:"China", coords:[42.8828,129.4512], region:"CHINA" },
  YNT: { city:"煙台", airportName:"Yantai Penglai International Airport", country:"China", coords:[37.666,120.9744], region:"CHINA" },
  YVR: { city:"溫哥華", airportName:"Vancouver International Airport", country:"Canada", coords:[49.1967,-123.1815], region:"NORTH_AMERICA" },
  YYC: { city:"卡加利", airportName:"Calgary International Airport", country:"Canada", coords:[51.1139,-114.0203], region:"NORTH_AMERICA" },
  YYZ: { city:"多倫多", airportName:"Toronto Pearson International Airport", country:"Canada", coords:[43.6777,-79.6248], region:"NORTH_AMERICA" },
  ZNZ: { city:"尚吉巴", airportName:"Abeid Amani Karume International Airport", country:"Tanzania", coords:[-6.222,39.2249], region:"AFRICA" },
  ZRH: { city:"蘇黎世", airportName:"Zurich Airport", country:"Switzerland", coords:[47.4582,8.5481], region:"EUROPE" },
  // ─── AF 新增機場 ─────────────────────────────────────────────────────────
  EWR: { city:"紐約紐華克", airportName:"Newark Liberty International Airport", country:"USA", coords:[40.6895,-74.1745], region:"NORTH_AMERICA" },
  DEN: { city:"丹佛", airportName:"Denver International Airport", country:"USA", coords:[39.8561,-104.6737], region:"NORTH_AMERICA" },
  DTW: { city:"底特律", airportName:"Detroit Metropolitan Wayne County Airport", country:"USA", coords:[42.2162,-83.3554], region:"NORTH_AMERICA" },
  MSP: { city:"明尼阿波利斯", airportName:"Minneapolis-Saint Paul International Airport", country:"USA", coords:[44.8848,-93.2223], region:"NORTH_AMERICA" },
  MIA: { city:"邁阿密", airportName:"Miami International Airport", country:"USA", coords:[25.7959,-80.287], region:"NORTH_AMERICA" },
  MCO: { city:"奧蘭多", airportName:"Orlando International Airport", country:"USA", coords:[28.4312,-81.3081], region:"NORTH_AMERICA" },
  RDU: { city:"羅利達勒姆", airportName:"Raleigh-Durham International Airport", country:"USA", coords:[35.8776,-78.7875], region:"NORTH_AMERICA" },
  YUL: { city:"蒙特婁", airportName:"Montréal-Trudeau International Airport", country:"Canada", coords:[45.4706,-73.7408], region:"NORTH_AMERICA" },
  YOW: { city:"渥太華", airportName:"Ottawa International Airport", country:"Canada", coords:[45.3225,-75.6692], region:"NORTH_AMERICA" },
  YQB: { city:"魁北克市", airportName:"Québec City Jean Lesage International Airport", country:"Canada", coords:[46.7911,-71.3933], region:"NORTH_AMERICA" },
  MEX: { city:"墨西哥城", airportName:"Mexico City International Airport", country:"Mexico", coords:[19.4363,-99.0721], region:"NORTH_AMERICA" },
  SJO: { city:"聖荷西", airportName:"Juan Santamaría International Airport", country:"Costa Rica", coords:[9.9939,-84.2088], region:"NORTH_AMERICA" },
  PUJ: { city:"蓬塔卡納", airportName:"Punta Cana International Airport", country:"Dominican Republic", coords:[18.5674,-68.3634], region:"NORTH_AMERICA" },
  GIG: { city:"里約熱內盧", airportName:"Rio de Janeiro/Galeão International Airport", country:"Brazil", coords:[-22.8099,-43.2506], region:"SOUTH_AMERICA" },
  FOR: { city:"福塔雷薩", airportName:"Pinto Martins International Airport", country:"Brazil", coords:[-3.7763,-38.5326], region:"SOUTH_AMERICA" },
  SSA: { city:"薩爾瓦多", airportName:"Salvador-Deputado Luís Eduardo Magalhães International Airport", country:"Brazil", coords:[-12.9086,-38.3225], region:"SOUTH_AMERICA" },
  GRU: { city:"聖保羅", airportName:"São Paulo/Guarulhos International Airport", country:"Brazil", coords:[-23.4356,-46.4731], region:"SOUTH_AMERICA" },
  SCL: { city:"聖地牙哥", airportName:"Arturo Merino Benítez International Airport", country:"Chile", coords:[-33.393,-70.7858], region:"SOUTH_AMERICA" },
  BOG: { city:"波哥大", airportName:"El Dorado International Airport", country:"Colombia", coords:[4.7016,-74.1469], region:"SOUTH_AMERICA" },
  PTY: { city:"巴拿馬城", airportName:"Tocumen International Airport", country:"Panama", coords:[9.0714,-79.3835], region:"NORTH_AMERICA" },
  LIM: { city:"利馬", airportName:"Jorge Chávez International Airport", country:"Peru", coords:[-12.0219,-77.1143], region:"SOUTH_AMERICA" },
  CAY: { city:"開雲", airportName:"Cayenne-Félix Eboué Airport", country:"French Guiana", coords:[4.8198,-52.3619], region:"SOUTH_AMERICA" },
  PPT: { city:"帕皮提", airportName:"Faa'a International Airport", country:"French Polynesia", coords:[-17.5567,-149.6114], region:"OCEANIA" },
  ABJ: { city:"阿必尚", airportName:"Félix-Houphouët-Boigny International Airport", country:"Côte d'Ivoire", coords:[5.2614,-3.9263], region:"AFRICA" },
  ABV: { city:"阿布賈", airportName:"Nnamdi Azikiwe International Airport", country:"Nigeria", coords:[9.0068,7.2632], region:"AFRICA" },
  JRO: { city:"吉力馬札羅", airportName:"Kilimanjaro International Airport", country:"Tanzania", coords:[-3.4294,37.0745], region:"AFRICA" },
  BZV: { city:"布拉薩", airportName:"Maya-Maya Airport", country:"Republic of the Congo", coords:[-4.2517,15.253], region:"AFRICA" },
  FIH: { city:"金夏沙", airportName:"N'djili Airport", country:"DR Congo", coords:[-4.3858,15.4446], region:"AFRICA" },
  PNR: { city:"黑角", airportName:"Antonio Agostinho-Neto International Airport", country:"Republic of the Congo", coords:[-4.816,11.8866], region:"AFRICA" },
  DLA: { city:"杜阿拉", airportName:"Douala International Airport", country:"Cameroon", coords:[4.0061,9.7195], region:"AFRICA" },
  NSI: { city:"雅溫得", airportName:"Yaoundé Nsimalen International Airport", country:"Cameroon", coords:[3.7226,11.5533], region:"AFRICA" },
  NDJ: { city:"恩賈梅納", airportName:"N'Djamena International Airport", country:"Chad", coords:[12.1337,15.034], region:"AFRICA" },
  SSG: { city:"馬拉博", airportName:"Malabo International Airport", country:"Equatorial Guinea", coords:[3.7553,8.7087], region:"AFRICA" },
  COO: { city:"柯多努", airportName:"Cadjehoun Airport", country:"Benin", coords:[6.3572,2.3843], region:"AFRICA" },
  LBV: { city:"利伯維爾", airportName:"Libreville Leon M'ba International Airport", country:"Gabon", coords:[0.4586,9.4123], region:"AFRICA" },
  LFW: { city:"洛美", airportName:"Lomé-Tokoin International Airport", country:"Togo", coords:[6.1656,1.2545], region:"AFRICA" },
  RUN: { city:"聖但尼", airportName:"Roland Garros Airport", country:"Réunion", coords:[-20.8871,55.5103], region:"AFRICA" },
  PTP: { city:"皮特爾角城", airportName:"Pointe-à-Pitre International Airport", country:"Guadeloupe", coords:[16.2653,-61.5318], region:"NORTH_AMERICA" },
  FDF: { city:"法蘭西堡", airportName:"Martinique Aimé Césaire International Airport", country:"Martinique", coords:[14.5908,-61.0032], region:"NORTH_AMERICA" },

  AXA: { city:"安圭拉", airportName:"Clayton J Lloyd International Airport", country:"Anguilla", coords:[18.2048,-63.055099], region:"NORTH_AMERICA" },
  ANU: { city:"聖約翰", airportName:"V.C. Bird International Airport", country:"Antigua and Barbuda", coords:[17.1367,-61.792702], region:"NORTH_AMERICA" },
  BIM: { city:"比米尼", airportName:"South Bimini Airport", country:"Bahamas", coords:[25.6998996735,-79.2647018433], region:"NORTH_AMERICA" },
  FPO: { city:"自由港", airportName:"Grand Bahama International Airport", country:"Bahamas", coords:[26.5587005615,-78.695602417], region:"NORTH_AMERICA" },
  GHB: { city:"總督港", airportName:"Governor's Harbour Airport", country:"Bahamas", coords:[25.2847003937,-76.3310012817], region:"NORTH_AMERICA" },
  GGT: { city:"大埃克蘇馬", airportName:"Exuma International Airport", country:"Bahamas", coords:[23.5625991821,-75.8779983521], region:"NORTH_AMERICA" },
  MHH: { city:"馬什港", airportName:"Leonard M Thompson International Airport", country:"Bahamas", coords:[26.5114,-77.083503], region:"NORTH_AMERICA" },
  NAS: { city:"拿騷", airportName:"Lynden Pindling International Airport", country:"Bahamas", coords:[25.0389995575,-77.46620178219999], region:"NORTH_AMERICA" },
  ELH: { city:"北伊柳塞拉", airportName:"North Eleuthera Airport", country:"Bahamas", coords:[25.474899292,-76.6835021973], region:"NORTH_AMERICA" },
  BZE: { city:"貝里斯市", airportName:"Philip S. W. Goldson International Airport", country:"Belize", coords:[17.539100646972656,-88.30819702148438], region:"NORTH_AMERICA" },
  BDA: { city:"百慕達", airportName:"L.F. Wade International International Airport", country:"Bermuda", coords:[32.36399841308594,-64.67870330810547], region:"NORTH_AMERICA" },
  EIS: { city:"托爾托拉", airportName:"Terrance B. Lettsome International Airport", country:"British Virgin Islands", coords:[18.444799423217773,-64.54299926757812], region:"NORTH_AMERICA" },
  YHZ: { city:"哈利法克斯", airportName:"Halifax / Stanfield International Airport", country:"Canada", coords:[44.8807983398,-63.5085983276], region:"NORTH_AMERICA" },
  GCM: { city:"大開曼", airportName:"Owen Roberts International Airport", country:"Cayman Islands", coords:[19.292800903299998,-81.3576965332], region:"NORTH_AMERICA" },
  BAQ: { city:"巴蘭基亞", airportName:"Ernesto Cortissoz International Airport", country:"Colombia", coords:[10.8896,-74.7808], region:"SOUTH_AMERICA" },
  CLO: { city:"卡利", airportName:"Alfonso Bonilla Aragon International Airport", country:"Colombia", coords:[3.54322,-76.3816], region:"SOUTH_AMERICA" },
  MDE: { city:"麥德林", airportName:"Jose Maria Córdova International Airport", country:"Colombia", coords:[6.16454,-75.4231], region:"SOUTH_AMERICA" },
  LIR: { city:"賴比瑞亞", airportName:"Daniel Oduber Quiros International Airport", country:"Costa Rica", coords:[10.5933,-85.544403], region:"NORTH_AMERICA" },
  CMW: { city:"卡馬圭", airportName:"Ignacio Agramonte International Airport", country:"Cuba", coords:[21.420299530029297,-77.84750366210938], region:"NORTH_AMERICA" },
  HOG: { city:"奧爾金", airportName:"Frank Pais International Airport", country:"Cuba", coords:[20.785600662231445,-76.31510162353516], region:"NORTH_AMERICA" },
  SNU: { city:"聖克拉拉", airportName:"Abel Santamaria Airport", country:"Cuba", coords:[22.49220085144043,-79.943603515625], region:"NORTH_AMERICA" },
  SCU: { city:"古巴聖地牙哥", airportName:"Antonio Maceo International Airport", country:"Cuba", coords:[19.96980094909668,-75.83540344238281], region:"NORTH_AMERICA" },
  VRA: { city:"瓦拉德羅", airportName:"Juan Gualberto Gomez International Airport", country:"Cuba", coords:[23.034400939941406,-81.435302734375], region:"NORTH_AMERICA" },
  DOM: { city:"多米尼克", airportName:"Douglas-Charles Airport", country:"Dominica", coords:[15.547,-61.299999], region:"NORTH_AMERICA" },
  LRM: { city:"拉羅馬納", airportName:"Casa De Campo International Airport", country:"Dominican Republic", coords:[18.450700759887695,-68.91179656982422], region:"NORTH_AMERICA" },
  POP: { city:"普拉塔港", airportName:"Gregorio Luperon International Airport", country:"Dominican Republic", coords:[19.75790023803711,-70.56999969482422], region:"NORTH_AMERICA" },
  STI: { city:"聖地牙哥", airportName:"Cibao International Airport", country:"Dominican Republic", coords:[19.406099319458008,-70.60469818115234], region:"NORTH_AMERICA" },
  SDQ: { city:"聖多明哥", airportName:"Las Américas International Airport", country:"Dominican Republic", coords:[18.42970085144,-69.668899536133], region:"NORTH_AMERICA" },
  SAL: { city:"聖薩爾瓦多", airportName:"Monseñor Óscar Arnulfo Romero International Airport", country:"El Salvador", coords:[13.4409,-89.055702], region:"NORTH_AMERICA" },
  GND: { city:"格瑞那達", airportName:"Point Salines International Airport", country:"Grenada", coords:[12.004199981689453,-61.78620147705078], region:"NORTH_AMERICA" },
  GUA: { city:"瓜地馬拉市", airportName:"La Aurora Airport", country:"Guatemala", coords:[14.5833,-90.527496], region:"NORTH_AMERICA" },
  CAP: { city:"海地角", airportName:"Cap Haitien International Airport", country:"Haiti", coords:[19.733,-72.194702], region:"NORTH_AMERICA" },
  XPL: { city:"科馬亞瓜", airportName:"Coronel Enrique Soto Cano Air Base", country:"Honduras", coords:[14.3824,-87.621201], region:"NORTH_AMERICA" },
  RTB: { city:"羅阿坦", airportName:"Juan Manuel Galvez International Airport", country:"Honduras", coords:[16.316799,-86.523003], region:"NORTH_AMERICA" },
  SAP: { city:"聖佩德羅蘇拉", airportName:"Ramón Villeda Morales International Airport", country:"Honduras", coords:[15.4526,-87.923599], region:"NORTH_AMERICA" },
  KEF: { city:"雷克雅維克", airportName:"Keflavik International Airport", country:"Iceland", coords:[63.985000610352,-22.605600357056], region:"EUROPE" },
  KIN: { city:"京斯敦", airportName:"Norman Manley International Airport", country:"Jamaica", coords:[17.935699462890625,-76.7874984741211], region:"NORTH_AMERICA" },
  MBJ: { city:"蒙特哥貝", airportName:"Sangster International Airport", country:"Jamaica", coords:[18.503700256347656,-77.91339874267578], region:"NORTH_AMERICA" },
  OCJ: { city:"奧喬里奧斯", airportName:"Boscobel Aerodrome", country:"Jamaica", coords:[18.404199600219727,-76.96900177001953], region:"NORTH_AMERICA" },
  ACA: { city:"阿卡普爾科", airportName:"General Juan N Alvarez International Airport", country:"Mexico", coords:[16.757099151611328,-99.75399780273438], region:"NORTH_AMERICA" },
  AGU: { city:"阿瓜斯卡連特斯", airportName:"Jesús Terán Paredo International Airport", country:"Mexico", coords:[21.705601,-102.318001], region:"NORTH_AMERICA" },
  CUU: { city:"奇瓦瓦", airportName:"General Roberto Fierro Villalobos International Airport", country:"Mexico", coords:[28.702899932900003,-105.964996338], region:"NORTH_AMERICA" },
  CZM: { city:"科蘇梅爾", airportName:"Cozumel International Airport", country:"Mexico", coords:[20.52239990234375,-86.92559814453125], region:"NORTH_AMERICA" },
  DGO: { city:"杜蘭戈", airportName:"General Guadalupe Victoria International Airport", country:"Mexico", coords:[24.1242008209,-104.527999878], region:"NORTH_AMERICA" },
  GDL: { city:"瓜達拉哈拉", airportName:"Don Miguel Hidalgo Y Costilla International Airport", country:"Mexico", coords:[20.521799087524414,-103.31099700927734], region:"NORTH_AMERICA" },
  HMO: { city:"埃莫西約", airportName:"General Ignacio P. Garcia International Airport", country:"Mexico", coords:[29.095899581900003,-111.047996521], region:"NORTH_AMERICA" },
  HUX: { city:"瓦圖爾科", airportName:"Bahías de Huatulco International Airport", country:"Mexico", coords:[15.7753,-96.262604], region:"NORTH_AMERICA" },
  ZIH: { city:"伊斯塔帕／芝華塔尼歐", airportName:"Ixtapa Zihuatanejo International Airport", country:"Mexico", coords:[17.601600647,-101.460998535], region:"NORTH_AMERICA" },
  BJX: { city:"萊昂", airportName:"Del Bajío International Airport", country:"Mexico", coords:[20.9935,-101.481003], region:"NORTH_AMERICA" },
  LTO: { city:"洛雷托", airportName:"Loreto International Airport", country:"Mexico", coords:[25.989200592041016,-111.3479995727539], region:"NORTH_AMERICA" },
  ZLO: { city:"曼薩尼約", airportName:"Playa De Oro International Airport", country:"Mexico", coords:[19.144800186199998,-104.558998108], region:"NORTH_AMERICA" },
  MZT: { city:"馬薩特蘭", airportName:"General Rafael Buelna International Airport", country:"Mexico", coords:[23.1613998413,-106.26599884], region:"NORTH_AMERICA" },
  MID: { city:"梅里達", airportName:"Licenciado Manuel Crescencio Rejon Int Airport", country:"Mexico", coords:[20.937000274699997,-89.657699585], region:"NORTH_AMERICA" },
  MTY: { city:"蒙特雷", airportName:"General Mariano Escobedo International Airport", country:"Mexico", coords:[25.7784996033,-100.107002258], region:"NORTH_AMERICA" },
  MLM: { city:"莫雷利亞", airportName:"General Francisco J. Mujica International Airport", country:"Mexico", coords:[19.849899292,-101.025001526], region:"NORTH_AMERICA" },
  OAX: { city:"瓦哈卡", airportName:"Xoxocotlán International Airport", country:"Mexico", coords:[16.9999008179,-96.726600647], region:"NORTH_AMERICA" },
  PXM: { city:"埃斯孔迪多港", airportName:"Puerto Escondido International Airport", country:"Mexico", coords:[15.8769,-97.089103], region:"NORTH_AMERICA" },
  PVR: { city:"巴亞爾塔港", airportName:"Licenciado Gustavo Díaz Ordaz International Airport", country:"Mexico", coords:[20.680099487304688,-105.25399780273438], region:"NORTH_AMERICA" },
  QRO: { city:"克雷塔羅", airportName:"Querétaro Intercontinental Airport", country:"Mexico", coords:[20.6173,-100.185997], region:"NORTH_AMERICA" },
  SJD: { city:"洛斯卡沃斯", airportName:"Los Cabos International Airport", country:"Mexico", coords:[23.15180015563965,-109.72100067138672], region:"NORTH_AMERICA" },
  SLP: { city:"聖路易波托西", airportName:"Ponciano Arriaga International Airport", country:"Mexico", coords:[22.254299163800003,-100.930999756], region:"NORTH_AMERICA" },
  TAM: { city:"坦皮科", airportName:"General Francisco Javier Mina International Airport", country:"Mexico", coords:[22.2964000702,-97.8658981323], region:"NORTH_AMERICA" },
  TRC: { city:"托雷翁", airportName:"Francisco Sarabia International Airport", country:"Mexico", coords:[25.568300247199996,-103.411003113], region:"NORTH_AMERICA" },
  TQO: { city:"圖盧姆", airportName:"Tulum International Airport", country:"Mexico", coords:[20.1721,-87.6603], region:"NORTH_AMERICA" },
  VER: { city:"韋拉克魯斯", airportName:"General Heriberto Jara International Airport", country:"Mexico", coords:[19.1459007263,-96.1873016357], region:"NORTH_AMERICA" },
  ZCL: { city:"薩卡特卡斯", airportName:"General Leobardo C. Ruiz International Airport", country:"Mexico", coords:[22.8971004486,-102.68699646], region:"NORTH_AMERICA" },
  MGA: { city:"馬拿瓜", airportName:"Augusto C. Sandino (Managua) International Airport", country:"Nicaragua", coords:[12.141500473022461,-86.16819763183594], region:"NORTH_AMERICA" },
  SKB: { city:"聖克里斯多福", airportName:"Robert L. Bradshaw International Airport", country:"Saint Kitts and Nevis", coords:[17.311199188232422,-62.71870040893555], region:"NORTH_AMERICA" },
  UVF: { city:"聖露西亞", airportName:"Hewanorra International Airport", country:"Saint Lucia", coords:[13.7332,-60.952599], region:"NORTH_AMERICA" },
  SVD: { city:"聖文森", airportName:"Argyle International Airport", country:"Saint Vincent and the Grenadines", coords:[13.156695,-61.149945], region:"NORTH_AMERICA" },
  PLS: { city:"普羅維登西亞萊斯", airportName:"Providenciales Airport", country:"Turks and Caicos Islands", coords:[21.77359962463379,-72.26589965820312], region:"NORTH_AMERICA" },
  XSC: { city:"南凱科斯", airportName:"South Caicos Airport", country:"Turks and Caicos Islands", coords:[21.515699386599998,-71.528503418], region:"NORTH_AMERICA" },
  MVD: { city:"蒙特維多", airportName:"Carrasco International /General C L Berisso Airport", country:"Uruguay", coords:[-34.838402,-56.0308], region:"SOUTH_AMERICA" },
  MAR: { city:"馬拉開波", airportName:"La Chinita International Airport", country:"Venezuela", coords:[10.5582084656,-71.7278594971], region:"SOUTH_AMERICA" },
  PHL: { city:"費城", airportName:"Philadelphia International Airport", country:"USA", coords:[39.8744,-75.2424], region:"NORTH_AMERICA" },
};

window.AIRLINE_DATA = {

  AF: [],
  KL: [],
  NH: [],
  VN: [],

  // ─── 泰國航空 TG（2026-09 航網；冬季航點標示為 SEASONAL）──────────────
  TG: [
    { iata:"CNX", city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HKT", city:"普吉島", airportName:"Phuket International Airport", country:"Thailand", coords:[8.1132,98.3169], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KKC", city:"孔敬", airportName:"Khon Kaen Airport", country:"Thailand", coords:[16.4666,102.7837], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CEI", city:"清萊", airportName:"Mae Fah Luang-Chiang Rai International Airport", country:"Thailand", coords:[19.9523,99.8829], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HDY", city:"合艾", airportName:"Hat Yai International Airport", country:"Thailand", coords:[6.9332,100.3929], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"UTH", city:"烏隆", airportName:"Udon Thani International Airport", country:"Thailand", coords:[17.3864,102.7882], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KBV", city:"喀比", airportName:"Krabi International Airport", country:"Thailand", coords:[8.0958,98.9862], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"UBP", city:"烏汶", airportName:"Ubon Ratchathani Airport", country:"Thailand", coords:[15.2513,104.8702], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"DAC", city:"達卡", airportName:"Hazrat Shahjalal International Airport", country:"Bangladesh", coords:[23.8433,90.3978], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"RGN", city:"仰光", airportName:"Yangon International Airport", country:"Myanmar", coords:[16.9073,96.1332], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"FRA", city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"DPS", city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"VTE", city:"萬象", airportName:"Wattay International Airport", country:"Laos", coords:[17.9883,102.563], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PEK", city:"北京首都", airportName:"Beijing Capital International Airport", country:"China", coords:[40.0799,116.6031], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"BOM", city:"孟買", airportName:"Chhatrapati Shivaji Maharaj International Airport", country:"India", coords:[19.0896,72.8656], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MEL", city:"墨爾本", airportName:"Melbourne Airport", country:"Australia", coords:[-37.669,144.841], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KTM", city:"加德滿都", airportName:"Tribhuvan International Airport", country:"Nepal", coords:[27.6966,85.3591], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KTI", city:"金邊", airportName:"Techo International Airport", country:"Cambodia", coords:[11.3629,104.9166], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CAN", city:"廣州", airportName:"Guangzhou Baiyun International Airport", country:"China", coords:[23.3924,113.2988], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MXP", city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"ARN", city:"斯德哥爾摩", airportName:"Stockholm Arlanda Airport", country:"Sweden", coords:[59.6519,17.9186], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"BRU", city:"布魯塞爾", airportName:"Brussels Airport", country:"Belgium", coords:[50.9014,4.4844], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PER", city:"伯斯", airportName:"Perth Airport", country:"Australia", coords:[-31.9403,115.9672], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"ZRH", city:"蘇黎世", airportName:"Zurich Airport", country:"Switzerland", coords:[47.4582,8.5481], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"BLR", city:"班加羅爾", airportName:"Kempegowda International Airport", country:"India", coords:[13.1986,77.7066], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CCU", city:"加爾各答", airportName:"Netaji Subhas Chandra Bose International Airport", country:"India", coords:[22.6547,88.4467], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MUC", city:"慕尼黑", airportName:"Munich Airport", country:"Germany", coords:[48.3537,11.775], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KMG", city:"昆明", airportName:"Kunming Changshui International Airport", country:"China", coords:[25.1019,102.9292], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"AMD", city:"阿默達巴德", airportName:"Sardar Vallabhbhai Patel International Airport", country:"India", coords:[23.0772,72.6347], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"IST", city:"伊斯坦堡", airportName:"Istanbul Airport", country:"Turkiye", coords:[41.2753,28.7519], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["TG648","TG649"], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KHH", city:"高雄", airportName:"Kaohsiung International Airport", country:"Taiwan", coords:[22.5771,120.35], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"OSL", city:"奧斯陸", airportName:"Oslo Airport, Gardermoen", country:"Norway", coords:[60.1939,11.1004], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CMB", city:"可倫坡", airportName:"Bandaranaike International Airport", country:"Sri Lanka", coords:[7.1808,79.8842], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PEN", city:"檳城", airportName:"Penang International Airport", country:"Malaysia", coords:[5.2971,100.2769], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CPH", city:"哥本哈根", airportName:"Copenhagen Airport", country:"Denmark", coords:[55.6181,12.6561], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CDG", city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"AMS", city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"TFU", city:"成都天府", airportName:"Chengdu Tianfu International Airport", country:"China", coords:[30.3128,104.4417], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MAA", city:"清奈", airportName:"Chennai International Airport", country:"India", coords:[12.9941,80.1709], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HYD", city:"海得拉巴", airportName:"Rajiv Gandhi International Airport", country:"India", coords:[17.2403,78.4294], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"LHE", city:"拉合爾", airportName:"Allama Iqbal International Airport", country:"Pakistan", coords:[31.5216,74.4036], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KHI", city:"喀拉蚩", airportName:"Jinnah International Airport", country:"Pakistan", coords:[24.9065,67.1608], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"ISB", city:"伊斯蘭馬巴德", airportName:"Islamabad International Airport", country:"Pakistan", coords:[33.5491,72.8264], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"GAY", city:"加雅", airportName:"Gaya Airport", country:"India", coords:[24.7443,84.9512], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"SEASONAL" },
    { iata:"SAI", city:"暹粒吳哥", airportName:"Siem Reap-Angkor International Airport", country:"Cambodia", coords:[13.3692,104.223], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"SEASONAL" },
    { iata:"DAD", city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"SEASONAL" },
    { iata:"XMN", city:"廈門", airportName:"Xiamen Gaoqi International Airport", country:"China", coords:[24.544,118.1277], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"BKK", airline:"TG", alliance:"Star Alliance", status:"SEASONAL" },
  ],

  // ─── 美國航空 AA（135 個非美國航點；排除 SJU/STT/STX）──────────────────
  AA: [
    { iata:"AXA", city:"安圭拉", airportName:"Clayton J Lloyd International Airport", country:"Anguilla", coords:[18.2048,-63.055099], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ANU", city:"聖約翰", airportName:"V.C. Bird International Airport", country:"Antigua and Barbuda", coords:[17.1367,-61.792702], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"EZE", city:"布宜諾斯艾利斯", airportName:"Ministro Pistarini International Airport", country:"Argentina", coords:[-34.8222,-58.5358], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"AUA", city:"阿魯巴", airportName:"Queen Beatrix International Airport", country:"Aruba", coords:[12.5014,-70.0152], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BNE", city:"布里斯班", airportName:"Brisbane Airport", country:"Australia", coords:[-27.3842,153.1175], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"VIE", city:"維也納", airportName:"Vienna International Airport", country:"Austria", coords:[48.1103,16.5697], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SCHEDULED", effectiveDate:"2027-05-06" },
    { iata:"BIM", city:"比米尼", airportName:"South Bimini Airport", country:"Bahamas", coords:[25.6998996735,-79.2647018433], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"FPO", city:"自由港", airportName:"Grand Bahama International Airport", country:"Bahamas", coords:[26.5587005615,-78.695602417], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GHB", city:"總督港", airportName:"Governor's Harbour Airport", country:"Bahamas", coords:[25.2847003937,-76.3310012817], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GGT", city:"大埃克蘇馬", airportName:"Exuma International Airport", country:"Bahamas", coords:[23.5625991821,-75.8779983521], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MHH", city:"馬什港", airportName:"Leonard M Thompson International Airport", country:"Bahamas", coords:[26.5114,-77.083503], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"NAS", city:"拿騷", airportName:"Lynden Pindling International Airport", country:"Bahamas", coords:[25.0389995575,-77.46620178219999], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ELH", city:"北伊柳塞拉", airportName:"North Eleuthera Airport", country:"Bahamas", coords:[25.474899292,-76.6835021973], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BGI", city:"布里奇敦", airportName:"Grantley Adams International Airport", country:"Barbados", coords:[13.0746,-59.4925], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BZE", city:"貝里斯市", airportName:"Philip S. W. Goldson International Airport", country:"Belize", coords:[17.539100646972656,-88.30819702148438], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BDA", city:"百慕達", airportName:"L.F. Wade International International Airport", country:"Bermuda", coords:[32.36399841308594,-64.67870330810547], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GIG", city:"里約熱內盧", airportName:"Rio de Janeiro/Galeão International Airport", country:"Brazil", coords:[-22.8099,-43.2506], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GRU", city:"聖保羅", airportName:"São Paulo/Guarulhos International Airport", country:"Brazil", coords:[-23.4356,-46.4731], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"EIS", city:"托爾托拉", airportName:"Terrance B. Lettsome International Airport", country:"British Virgin Islands", coords:[18.444799423217773,-64.54299926757812], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"YYC", city:"卡加利", airportName:"Calgary International Airport", country:"Canada", coords:[51.1139,-114.0203], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"YHZ", city:"哈利法克斯", airportName:"Halifax / Stanfield International Airport", country:"Canada", coords:[44.8807983398,-63.5085983276], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"YUL", city:"蒙特婁", airportName:"Montréal-Trudeau International Airport", country:"Canada", coords:[45.4706,-73.7408], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"YQB", city:"魁北克市", airportName:"Québec City Jean Lesage International Airport", country:"Canada", coords:[46.7911,-71.3933], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"YYZ", city:"多倫多", airportName:"Toronto Pearson International Airport", country:"Canada", coords:[43.6777,-79.6248], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"YVR", city:"溫哥華", airportName:"Vancouver International Airport", country:"Canada", coords:[49.1967,-123.1815], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BON", city:"克拉倫代克", airportName:"Flamingo International Airport", country:"Caribbean Netherlands", coords:[12.131,-68.2685], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GCM", city:"大開曼", airportName:"Owen Roberts International Airport", country:"Cayman Islands", coords:[19.292800903299998,-81.3576965332], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SCL", city:"聖地牙哥", airportName:"Arturo Merino Benítez International Airport", country:"Chile", coords:[-33.393,-70.7858], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BAQ", city:"巴蘭基亞", airportName:"Ernesto Cortissoz International Airport", country:"Colombia", coords:[10.8896,-74.7808], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BOG", city:"波哥大", airportName:"El Dorado International Airport", country:"Colombia", coords:[4.7016,-74.1469], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CLO", city:"卡利", airportName:"Alfonso Bonilla Aragon International Airport", country:"Colombia", coords:[3.54322,-76.3816], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CTG", city:"卡塔赫納", airportName:"Rafael Núñez International Airport", country:"Colombia", coords:[10.4424,-75.513], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MDE", city:"麥德林", airportName:"Jose Maria Córdova International Airport", country:"Colombia", coords:[6.16454,-75.4231], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"LIR", city:"賴比瑞亞", airportName:"Daniel Oduber Quiros International Airport", country:"Costa Rica", coords:[10.5933,-85.544403], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SJO", city:"聖荷西", airportName:"Juan Santamaría International Airport", country:"Costa Rica", coords:[9.9939,-84.2088], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CMW", city:"卡馬圭", airportName:"Ignacio Agramonte International Airport", country:"Cuba", coords:[21.420299530029297,-77.84750366210938], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"HAV", city:"哈瓦那", airportName:"José Martí International Airport", country:"Cuba", coords:[22.9892,-82.4091], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"HOG", city:"奧爾金", airportName:"Frank Pais International Airport", country:"Cuba", coords:[20.785600662231445,-76.31510162353516], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SNU", city:"聖克拉拉", airportName:"Abel Santamaria Airport", country:"Cuba", coords:[22.49220085144043,-79.943603515625], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SCU", city:"古巴聖地牙哥", airportName:"Antonio Maceo International Airport", country:"Cuba", coords:[19.96980094909668,-75.83540344238281], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"VRA", city:"瓦拉德羅", airportName:"Juan Gualberto Gomez International Airport", country:"Cuba", coords:[23.034400939941406,-81.435302734375], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CUR", city:"威廉斯塔德", airportName:"Curaçao International Airport", country:"Curaçao", coords:[12.1889,-68.9598], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PRG", city:"布拉格", airportName:"Vaclav Havel Airport Prague", country:"Czech Republic", coords:[50.1008,14.26], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"CPH", city:"哥本哈根", airportName:"Copenhagen Airport", country:"Denmark", coords:[55.6181,12.6561], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"DOM", city:"多米尼克", airportName:"Douglas-Charles Airport", country:"Dominica", coords:[15.547,-61.299999], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"LRM", city:"拉羅馬納", airportName:"Casa De Campo International Airport", country:"Dominican Republic", coords:[18.450700759887695,-68.91179656982422], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"POP", city:"普拉塔港", airportName:"Gregorio Luperon International Airport", country:"Dominican Republic", coords:[19.75790023803711,-70.56999969482422], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PUJ", city:"蓬塔卡納", airportName:"Punta Cana International Airport", country:"Dominican Republic", coords:[18.5674,-68.3634], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"STI", city:"聖地牙哥", airportName:"Cibao International Airport", country:"Dominican Republic", coords:[19.406099319458008,-70.60469818115234], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SDQ", city:"聖多明哥", airportName:"Las Américas International Airport", country:"Dominican Republic", coords:[18.42970085144,-69.668899536133], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GYE", city:"瓜亞基爾", airportName:"José Joaquín de Olmedo International Airport", country:"Ecuador", coords:[-2.1574,-79.8836], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"UIO", city:"基多", airportName:"Mariscal Sucre International Airport", country:"Ecuador", coords:[-0.1292,-78.3575], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SAL", city:"聖薩爾瓦多", airportName:"Monseñor Óscar Arnulfo Romero International Airport", country:"El Salvador", coords:[13.4409,-89.055702], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"NCE", city:"尼斯", airportName:"Nice Cote d'Azur Airport", country:"France", coords:[43.6584,7.2159], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"CDG", city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"FRA", city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"MUC", city:"慕尼黑", airportName:"Munich Airport", country:"Germany", coords:[48.3537,11.775], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"ATH", city:"雅典", airportName:"Athens International Airport", country:"Greece", coords:[37.9364,23.9445], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"GND", city:"格瑞那達", airportName:"Point Salines International Airport", country:"Grenada", coords:[12.004199981689453,-61.78620147705078], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PTP", city:"皮特爾角城", airportName:"Pointe-à-Pitre International Airport", country:"Guadeloupe", coords:[16.2653,-61.5318], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GUA", city:"瓜地馬拉市", airportName:"La Aurora Airport", country:"Guatemala", coords:[14.5833,-90.527496], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GEO", city:"喬治敦", airportName:"Cheddi Jagan International Airport", country:"Guyana", coords:[6.4986,-58.2541], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CAP", city:"海地角", airportName:"Cap Haitien International Airport", country:"Haiti", coords:[19.733,-72.194702], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"XPL", city:"科馬亞瓜", airportName:"Coronel Enrique Soto Cano Air Base", country:"Honduras", coords:[14.3824,-87.621201], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"RTB", city:"羅阿坦", airportName:"Juan Manuel Galvez International Airport", country:"Honduras", coords:[16.316799,-86.523003], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SAP", city:"聖佩德羅蘇拉", airportName:"Ramón Villeda Morales International Airport", country:"Honduras", coords:[15.4526,-87.923599], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BUD", city:"布達佩斯", airportName:"Budapest Ferenc Liszt International Airport", country:"Hungary", coords:[47.4369,19.2556], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"KEF", city:"雷克雅維克", airportName:"Keflavik International Airport", country:"Iceland", coords:[63.985000610352,-22.605600357056], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SCHEDULED", effectiveDate:"2027-05-27" },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"JFK", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"DUB", city:"都柏林", airportName:"Dublin Airport", country:"Ireland", coords:[53.4213,-6.2701], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"TLV", city:"特拉維夫", airportName:"Ben Gurion International Airport", country:"Israel", coords:[32.0114,34.8867], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"JFK", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MXP", city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"NAP", city:"拿坡里", airportName:"Naples International Airport", country:"Italy", coords:[40.886,14.2908], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"FCO", city:"羅馬", airportName:"Leonardo da Vinci-Fiumicino Airport", country:"Italy", coords:[41.8003,12.2389], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"VCE", city:"威尼斯", airportName:"Venice Marco Polo Airport", country:"Italy", coords:[45.5053,12.3519], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"KIN", city:"京斯敦", airportName:"Norman Manley International Airport", country:"Jamaica", coords:[17.935699462890625,-76.7874984741211], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MBJ", city:"蒙特哥貝", airportName:"Sangster International Airport", country:"Jamaica", coords:[18.503700256347656,-77.91339874267578], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"OCJ", city:"奧喬里奧斯", airportName:"Boscobel Aerodrome", country:"Jamaica", coords:[18.404199600219727,-76.96900177001953], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"FDF", city:"法蘭西堡", airportName:"Martinique Aimé Césaire International Airport", country:"Martinique", coords:[14.5908,-61.0032], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ACA", city:"阿卡普爾科", airportName:"General Juan N Alvarez International Airport", country:"Mexico", coords:[16.757099151611328,-99.75399780273438], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"AGU", city:"阿瓜斯卡連特斯", airportName:"Jesús Terán Paredo International Airport", country:"Mexico", coords:[21.705601,-102.318001], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CUN", city:"坎昆", airportName:"Cancún International Airport", country:"Mexico", coords:[21.0408,-86.8735], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CUU", city:"奇瓦瓦", airportName:"General Roberto Fierro Villalobos International Airport", country:"Mexico", coords:[28.702899932900003,-105.964996338], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CZM", city:"科蘇梅爾", airportName:"Cozumel International Airport", country:"Mexico", coords:[20.52239990234375,-86.92559814453125], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"DGO", city:"杜蘭戈", airportName:"General Guadalupe Victoria International Airport", country:"Mexico", coords:[24.1242008209,-104.527999878], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"GDL", city:"瓜達拉哈拉", airportName:"Don Miguel Hidalgo Y Costilla International Airport", country:"Mexico", coords:[20.521799087524414,-103.31099700927734], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"HMO", city:"埃莫西約", airportName:"General Ignacio P. Garcia International Airport", country:"Mexico", coords:[29.095899581900003,-111.047996521], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"HUX", city:"瓦圖爾科", airportName:"Bahías de Huatulco International Airport", country:"Mexico", coords:[15.7753,-96.262604], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ZIH", city:"伊斯塔帕／芝華塔尼歐", airportName:"Ixtapa Zihuatanejo International Airport", country:"Mexico", coords:[17.601600647,-101.460998535], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BJX", city:"萊昂", airportName:"Del Bajío International Airport", country:"Mexico", coords:[20.9935,-101.481003], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"LTO", city:"洛雷托", airportName:"Loreto International Airport", country:"Mexico", coords:[25.989200592041016,-111.3479995727539], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ZLO", city:"曼薩尼約", airportName:"Playa De Oro International Airport", country:"Mexico", coords:[19.144800186199998,-104.558998108], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MZT", city:"馬薩特蘭", airportName:"General Rafael Buelna International Airport", country:"Mexico", coords:[23.1613998413,-106.26599884], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MID", city:"梅里達", airportName:"Licenciado Manuel Crescencio Rejon Int Airport", country:"Mexico", coords:[20.937000274699997,-89.657699585], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MEX", city:"墨西哥城", airportName:"Mexico City International Airport", country:"Mexico", coords:[19.4363,-99.0721], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MTY", city:"蒙特雷", airportName:"General Mariano Escobedo International Airport", country:"Mexico", coords:[25.7784996033,-100.107002258], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MLM", city:"莫雷利亞", airportName:"General Francisco J. Mujica International Airport", country:"Mexico", coords:[19.849899292,-101.025001526], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"OAX", city:"瓦哈卡", airportName:"Xoxocotlán International Airport", country:"Mexico", coords:[16.9999008179,-96.726600647], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PXM", city:"埃斯孔迪多港", airportName:"Puerto Escondido International Airport", country:"Mexico", coords:[15.8769,-97.089103], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PVR", city:"巴亞爾塔港", airportName:"Licenciado Gustavo Díaz Ordaz International Airport", country:"Mexico", coords:[20.680099487304688,-105.25399780273438], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"QRO", city:"克雷塔羅", airportName:"Querétaro Intercontinental Airport", country:"Mexico", coords:[20.6173,-100.185997], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SJD", city:"洛斯卡沃斯", airportName:"Los Cabos International Airport", country:"Mexico", coords:[23.15180015563965,-109.72100067138672], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SLP", city:"聖路易波托西", airportName:"Ponciano Arriaga International Airport", country:"Mexico", coords:[22.254299163800003,-100.930999756], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"TAM", city:"坦皮科", airportName:"General Francisco Javier Mina International Airport", country:"Mexico", coords:[22.2964000702,-97.8658981323], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"TRC", city:"托雷翁", airportName:"Francisco Sarabia International Airport", country:"Mexico", coords:[25.568300247199996,-103.411003113], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"TQO", city:"圖盧姆", airportName:"Tulum International Airport", country:"Mexico", coords:[20.1721,-87.6603], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"VER", city:"韋拉克魯斯", airportName:"General Heriberto Jara International Airport", country:"Mexico", coords:[19.1459007263,-96.1873016357], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ZCL", city:"薩卡特卡斯", airportName:"General Leobardo C. Ruiz International Airport", country:"Mexico", coords:[22.8971004486,-102.68699646], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"AMS", city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"AKL", city:"奧克蘭", airportName:"Auckland Airport", country:"New Zealand", coords:[-37.0082,174.785], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MGA", city:"馬拿瓜", airportName:"Augusto C. Sandino (Managua) International Airport", country:"Nicaragua", coords:[12.141500473022461,-86.16819763183594], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PTY", city:"巴拿馬城", airportName:"Tocumen International Airport", country:"Panama", coords:[9.0714,-79.3835], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"LIM", city:"利馬", airportName:"Jorge Chávez International Airport", country:"Peru", coords:[-12.0219,-77.1143], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"LIS", city:"里斯本", airportName:"Humberto Delgado Airport", country:"Portugal", coords:[38.7813,-9.1359], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"OPO", city:"波多", airportName:"Francisco de Sá Carneiro Airport", country:"Portugal", coords:[41.2481,-8.6814], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SCHEDULED", effectiveDate:"2027-03-28" },
    { iata:"SXM", city:"荷屬聖馬丁", airportName:"Princess Juliana International Airport", country:"Sint Maarten", coords:[18.041,-63.1089], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"DFW", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"BCN", city:"巴塞隆納", airportName:"Josep Tarradellas Barcelona-El Prat Airport", country:"Spain", coords:[41.2974,2.0833], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"MAD", city:"馬德里", airportName:"Adolfo Suarez Madrid-Barajas Airport", country:"Spain", coords:[40.4839,-3.568], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SKB", city:"聖克里斯多福", airportName:"Robert L. Bradshaw International Airport", country:"Saint Kitts and Nevis", coords:[17.311199188232422,-62.71870040893555], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"UVF", city:"聖露西亞", airportName:"Hewanorra International Airport", country:"Saint Lucia", coords:[13.7332,-60.952599], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"SVD", city:"聖文森", airportName:"Argyle International Airport", country:"Saint Vincent and the Grenadines", coords:[13.156695,-61.149945], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"ZRH", city:"蘇黎世", airportName:"Zurich Airport", country:"Switzerland", coords:[47.4582,8.5481], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"POS", city:"西班牙港", airportName:"Piarco International Airport", country:"Trinidad and Tobago", coords:[10.5954,-61.3372], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"PLS", city:"普羅維登西亞萊斯", airportName:"Providenciales Airport", country:"Turks and Caicos Islands", coords:[21.77359962463379,-72.26589965820312], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"XSC", city:"南凱科斯", airportName:"South Caicos Airport", country:"Turks and Caicos Islands", coords:[21.515699386599998,-71.528503418], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"EDI", city:"愛丁堡", airportName:"Edinburgh Airport", country:"UK", coords:[55.9501,-3.3723], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL" },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"PHL", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MVD", city:"蒙特維多", airportName:"Carrasco International /General C L Berisso Airport", country:"Uruguay", coords:[-34.838402,-56.0308], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"CCS", city:"卡拉卡斯", airportName:"Maiquetía Simón Bolívar International Airport", country:"Venezuela", coords:[10.6022,-66.9912], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
    { iata:"MAR", city:"馬拉開波", airportName:"La Chinita International Airport", country:"Venezuela", coords:[10.5582084656,-71.7278594971], region:"SOUTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"MIA", airline:"AA", alliance:"oneworld", status:"ACTIVE" },
  ],

  // ─── 星宇航空 JX ──────────────────────────────────────────────────────────
  JX: [
    { iata:"MFM", city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:21, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"UKB", city:"神戶", airportName:"Kobe Airport", country:"Japan", coords:[34.6328,135.2238], region:"JAPAN", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"HKD", city:"函館", airportName:"Hakodate Airport", country:"Japan", coords:[41.77,140.822], region:"JAPAN", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"SDJ", city:"仙台", airportName:"Sendai Airport", country:"Japan", coords:[38.1397,140.917], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"SHI", city:"下地島", airportName:"Shimoji-shima Airport", country:"Japan", coords:[24.8267,125.1447], region:"JAPAN", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"SEASONAL" },
    { iata:"TKS", city:"德島阿波舞", airportName:"Tokushima Awaodori Airport", country:"Japan", coords:[34.1328,134.606], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"SEASONAL" },
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"DAD", city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA", frequency:8, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"PQC", city:"富國島", airportName:"Phu Quoc International Airport", country:"Vietnam", coords:[10.1698,103.9931], region:"SOUTHEAST_ASIA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"PEN", city:"檳城", airportName:"Penang International Airport", country:"Malaysia", coords:[5.2971,100.2769], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"SUSPENDED" },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"CNX", city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"DPS", city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JX765"], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"CEB", city:"宿霧", airportName:"Mactan-Cebu International Airport", country:"Philippines", coords:[10.3157,123.9789], region:"PHILIPPINES", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"CRK", city:"克拉克", airportName:"Clark International Airport", country:"Philippines", coords:[15.1858,120.5601], region:"PHILIPPINES", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"LAX", city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"ONT", city:"安大略", airportName:"Ontario International Airport", country:"USA", coords:[34.056,-117.6012], region:"NORTH_AMERICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"SFO", city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"PHX", city:"鳳凰城", airportName:"Phoenix Sky Harbor International Airport", country:"USA", coords:[33.4342,-112.0116], region:"NORTH_AMERICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"SEA", city:"西雅圖", airportName:"Seattle-Tacoma International Airport", country:"USA", coords:[47.4502,-122.3088], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"GUM", city:"關島", airportName:"Antonio B. Won Pat International Airport", country:"Guam", coords:[13.4834,144.796], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:[], origin:"TPE", airline:"JX", alliance:"Independent", status:"SEASONAL" },
    { iata:"PRG", city:"布拉格", airportName:"Vaclav Havel Airport Prague", country:"Czech Republic", coords:[50.1008,14.26], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["JX101"], origin:"TPE", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"MFM", city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"UKB", city:"神戶", airportName:"Kobe Airport", country:"Japan", coords:[34.6328,135.2238], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"PQC", city:"富國島", airportName:"Phu Quoc International Airport", country:"Vietnam", coords:[10.1698,103.9931], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"SUSPENDED" },
    { iata:"TAK", city:"高松", airportName:"Takamatsu Airport", country:"Japan", coords:[34.2142,134.016], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"SHI", city:"下地島", airportName:"Shimoji-shima Airport", country:"Japan", coords:[24.8267,125.1447], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"SEASONAL" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JX320","JX321"], origin:"RMQ", airline:"JX", alliance:"Independent", status:"ACTIVE" },
    { iata:"UKB", city:"神戶", airportName:"Kobe Airport", country:"Japan", coords:[34.6328,135.2238], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JX360","JX361"], origin:"KHH", airline:"JX", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2027-01-01" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JX362","JX363"], origin:"KHH", airline:"JX", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2027-01-01" },
  ],

  // ─── 長榮航空 BR ──────────────────────────────────────────────────────────
  BR: [
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR116","BR166"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SDJ", city:"仙台", airportName:"Sendai Airport", country:"Japan", coords:[38.1397,140.917], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR118"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR190","BR192"], origin:"TSA", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:28, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR184","BR198","BR196","BR108"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KMQ", city:"小松", airportName:"Komatsu Airport", country:"Japan", coords:[36.3946,136.4065], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR158"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:32, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR178","BR132","BR130","BR182","BR148"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MYJ", city:"松山(日本)", airportName:"Matsuyama Airport", country:"Japan", coords:[33.8272,132.6997], region:"JAPAN", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR110"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:16, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["BR106","BR102","BR104"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR112","BR186"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"AOJ", city:"青森", airportName:"Aomori Airport", country:"Japan", coords:[40.7347,140.691], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["BR122"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"SEASONAL" },
    { iata:"UKB", city:"神戶", airportName:"Kobe Airport", country:"Japan", coords:[34.6328,135.2238], region:"JAPAN", frequency:10, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["BR134","BR176"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"GMP", city:"首爾金浦", airportName:"Gimpo International Airport", country:"South Korea", coords:[37.5583,126.7906], region:"NORTHEAST_ASIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR156"], origin:"TSA", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:25, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR170","BR160","BR172","BR146"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR164"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:21, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR261","BR271","BR277"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CEB", city:"宿霧", airportName:"Mactan-Cebu International Airport", country:"Philippines", coords:[10.3157,123.9789], region:"PHILIPPINES", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR281"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CRK", city:"克拉克", airportName:"Clark International Airport", country:"Philippines", coords:[15.1858,120.5601], region:"PHILIPPINES", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR233"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR397","BR385"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:21, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR381","BR391","BR395"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"DAD", city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR383"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KTI", city:"金邊", airportName:"Techo International Airport", country:"Cambodia", coords:[11.3629,104.9166], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR265"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:32, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR067","BR205","BR211","BR061","BR075","BR201"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CNX", city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR257"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR217","BR227"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR215","BR225"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR237"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"DPS", city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR255"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"BNE", city:"布里斯班", airportName:"Brisbane Airport", country:"Australia", coords:[-27.3842,153.1175], region:"OCEANIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["BR325","BR326"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["BR067"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE", nonstop:false, stops:["BKK"] },
    { iata:"AMS", city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["BR075"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE", nonstop:false, stops:["BKK"] },
    { iata:"CDG", city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR087"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MXP", city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR095"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"VIE", city:"維也納", airportName:"Vienna International Airport", country:"Austria", coords:[48.1103,16.5697], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["BR065","BR061"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE", servicePatterns:[{ flightNumbers:["BR065"], nonstop:true, stops:[] },{ flightNumbers:["BR061"], nonstop:false, stops:["BKK"] }] },
    { iata:"MUC", city:"慕尼黑", airportName:"Munich Airport", country:"Germany", coords:[48.3537,11.775], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR071"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"YVR", city:"溫哥華", airportName:"Vancouver International Airport", country:"Canada", coords:[49.1967,-123.1815], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR010"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"YYZ", city:"多倫多", airportName:"Toronto Pearson International Airport", country:"Canada", coords:[43.6777,-79.6248], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR036"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SEA", city:"西雅圖", airportName:"Seattle-Tacoma International Airport", country:"USA", coords:[47.4502,-122.3088], region:"NORTH_AMERICA", frequency:10, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR026","BR024"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SFO", city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA", frequency:21, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR008","BR018","BR028"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"IAD", city:"華盛頓", airportName:"Washington Dulles International Airport", country:"USA", coords:[38.9531,-77.4565], region:"NORTH_AMERICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR3","BR4"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"LAX", city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA", frequency:21, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR006","BR012","BR016"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"DFW", city:"達拉斯", airportName:"Dallas/Fort Worth International Airport", country:"USA", coords:[32.8998,-97.0403], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR050"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"IAH", city:"休士頓", airportName:"George Bush Intercontinental Airport", country:"USA", coords:[29.9902,-95.3368], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR052"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"ORD", city:"芝加哥", airportName:"O'Hare International Airport", country:"USA", coords:[41.9742,-87.9073], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR056"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"JFK", city:"紐約", airportName:"John F. Kennedy International Airport", country:"USA", coords:[40.6413,-73.7781], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR032"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:53, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR891","BR851","BR867","BR869","BR855","BR871","BR809","BR827"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MFM", city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR801","BR805","BR833","BR829"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CAN", city:"廣州", airportName:"Guangzhou Baiyun International Airport", country:"China", coords:[23.3924,113.2988], region:"CHINA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR707"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"CTU", city:"成都雙流", airportName:"Chengdu Shuangliu International Airport", country:"China", coords:[30.5785,103.9471], region:"CHINA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["BR765"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PEK", city:"北京首都", airportName:"Beijing Capital International Airport", country:"China", coords:[40.0799,116.6031], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR716"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["BR712","BR722","BR752"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HGH", city:"杭州", airportName:"Hangzhou Xiaoshan International Airport", country:"China", coords:[30.2295,120.4344], region:"CHINA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["BR758","BR757"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["BR502"], origin:"TSA", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    // 高雄出發共 7 個直飛國際航點；官方公布整體約每週 56 班。
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["BR706"], origin:"KHH", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SHA", city:"上海虹橋", airportName:"Shanghai Hongqiao International Airport", country:"China", coords:[31.1979,121.3363], region:"CHINA", frequency:6, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR772"], origin:"TSA", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"SZX", city:"深圳", airportName:"Shenzhen Bao'an International Airport", country:"China", coords:[22.6393,113.8107], region:"CHINA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["BR187"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"MFM", city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
  ],

  // ─── 中華航空 CI ──────────────────────────────────────────────────────────
  CI: [
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:70, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI601","CI903","CI909","CI915","CI919","CI923"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CAN", city:"廣州", airportName:"Guangzhou Baiyun International Airport", country:"China", coords:[23.3924,113.2988], region:"CHINA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI521"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PEK", city:"北京首都", airportName:"Beijing Capital International Airport", country:"China", coords:[40.0799,116.6031], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI511","CI517"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:20, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI501","CI503","CI505"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SHA", city:"上海虹橋", airportName:"Shanghai Hongqiao International Airport", country:"China", coords:[31.1979,121.3363], region:"CHINA", frequency:6, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI201"], origin:"TSA", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SZX", city:"深圳", airportName:"Shenzhen Bao'an International Airport", country:"China", coords:[22.6393,113.8107], region:"CHINA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI527"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CTU", city:"成都雙流", airportName:"Chengdu Shuangliu International Airport", country:"China", coords:[30.5785,103.9471], region:"CHINA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI551"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE", effectiveDate:"2026-08-02" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI130"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:22, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI110","CI116","CI128"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HIJ", city:"廣島", airportName:"Hiroshima Airport", country:"Japan", coords:[34.4366,132.9194], region:"JAPAN", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI112"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI220","CI222"], origin:"TSA", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:31, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI156","CI152","CI172"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:5, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI194"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KOJ", city:"鹿兒島", airportName:"Kagoshima Airport", country:"Japan", coords:[31.8034,130.7195], region:"JAPAN", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI118"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI150","CI154"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:40, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI100","CI104","CI106","CI108"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["CI120","CI122"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["CI132"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["CI310","CI312"], origin:"RMQ", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TAK", city:"高松", airportName:"Takamatsu Airport", country:"Japan", coords:[34.2142,134.016], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI178","CI278"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TOY", city:"富山", airportName:"Toyama Airport", country:"Japan", coords:[36.6483,137.1875], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI2170"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"SEASONAL" },
    { iata:"GMP", city:"首爾金浦", airportName:"Gimpo International Airport", country:"South Korea", coords:[37.5583,126.7906], region:"NORTHEAST_ASIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI260"], origin:"TSA", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:21, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI160","CI162"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI186","CI188"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["CI831","CI833","CI835","CI837"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["CI839"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CEB", city:"宿霧", airportName:"Mactan-Cebu International Airport", country:"Philippines", coords:[10.3157,123.9789], region:"PHILIPPINES", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI705"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:10, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI761","CI763"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CNX", city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI851","CI853"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DAD", city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI787","CI789"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DPS", city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI771"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI791","CI793"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"RGN", city:"仰光", airportName:"Yangon International Airport", country:"Myanmar", coords:[16.9073,96.1332], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI7915"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KTI", city:"金邊", airportName:"Techo International Airport", country:"Cambodia", coords:[11.3629,104.9166], region:"SOUTHEAST_ASIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI861","CI863"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI721"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["CI701","CI703","CI709"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["CI711"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PEN", city:"檳城", airportName:"Penang International Airport", country:"Malaysia", coords:[5.2971,100.2769], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI731"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:21, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI781","CI783"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:17, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI753","CI755"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BNE", city:"布里斯班", airportName:"Brisbane Airport", country:"Australia", coords:[-27.3842,153.1175], region:"OCEANIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI053","CI054"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AKL", city:"奧克蘭", airportName:"Auckland Airport", country:"New Zealand", coords:[-37.0082,174.785], region:"OCEANIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI053","CI054"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE", nonstop:false, stops:["BNE"] },
    { iata:"MEL", city:"墨爾本", airportName:"Melbourne Airport", country:"Australia", coords:[-37.669,144.841], region:"OCEANIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI057","CI058"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ROR", city:"帛琉", airportName:"Roman Tmetuchl International Airport", country:"Palau", coords:[7.3673,134.5444], region:"OCEANIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI028","CI030"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI051","CI052"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"AMS", city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI073","CI074"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FCO", city:"羅馬", airportName:"Leonardo da Vinci-Fiumicino Airport", country:"Italy", coords:[41.8003,12.2389], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI075","CI076"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FRA", city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI061","CI062"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI081","CI082"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PRG", city:"布拉格", airportName:"Vaclav Havel Airport Prague", country:"Czech Republic", coords:[50.1008,14.26], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["CI067","CI068"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"VIE", city:"維也納", airportName:"Vienna International Airport", country:"Austria", coords:[48.1103,16.5697], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI063","CI064"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"JFK", city:"紐約", airportName:"John F. Kennedy International Airport", country:"USA", coords:[40.6413,-73.7781], region:"NORTH_AMERICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI012","CI011"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LAX", city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI008","CI007"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ONT", city:"安大略", airportName:"Ontario International Airport", country:"USA", coords:[34.056,-117.6012], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI024","CI023"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PHX", city:"鳳凰城", airportName:"Phoenix Sky Harbor International Airport", country:"USA", coords:[33.4342,-112.0116], region:"NORTH_AMERICA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI036","CI035"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SEA", city:"西雅圖", airportName:"Seattle-Tacoma International Airport", country:"USA", coords:[47.4502,-122.3088], region:"NORTH_AMERICA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI022","CI021"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SFO", city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI004","CI003"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"YVR", city:"溫哥華", airportName:"Vancouver International Airport", country:"Canada", coords:[49.1967,-123.1815], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["CI032","CI031"], origin:"TPE", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI102","CI126"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI166","CI176"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI138"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:4, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI198"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI757"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI933","CI935"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI581","CI583"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SZX", city:"深圳", airportName:"Shenzhen Bao'an International Airport", country:"China", coords:[22.6393,113.8107], region:"CHINA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI585"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CKG", city:"重慶", airportName:"Chongqing Jiangbei International Airport", country:"China", coords:[29.7192,106.6417], region:"CHINA", frequency:1, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["CI593"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["CI164"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"GMP", city:"首爾金浦", airportName:"Gimpo International Airport", country:"South Korea", coords:[37.5583,126.7906], region:"NORTHEAST_ASIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["CI184"], origin:"KHH", airline:"CI", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
  ],

  // ─── 中國東方航空 MU ──────────────────────────────────────────────────────────
  MU: [
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU501","MU503","MU505","MU507","MU509","MU701","MU723","MU725"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MFM", city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU2007","MU9991"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5005","MU5007"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2981","MU5001"], origin:"NKG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2009"], origin:"NGB", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2087"], origin:"WUH", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2041"], origin:"TAO", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TSA", city:"台北松山", airportName:"Taipei Songshan Airport", country:"Taiwan", coords:[25.0694,121.5515], region:"TAIWAN", frequency:10, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU5097","FM851"], origin:"SHA", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TSA", city:"台北松山", airportName:"Taipei Songshan Airport", country:"Taiwan", coords:[25.0694,121.5515], region:"TAIWAN", frequency:10, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["FM801","FM819"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KHH", city:"高雄", airportName:"Kaohsiung International Airport", country:"Taiwan", coords:[22.5771,120.35], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2945"], origin:"NKG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KHH", city:"高雄", airportName:"Kaohsiung International Airport", country:"Taiwan", coords:[22.5771,120.35], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2561"], origin:"WUH", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TNN", city:"台南", airportName:"Tainan International Airport", country:"Taiwan", coords:[22.9504,120.206], region:"TAIWAN", frequency:2, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU2567"], origin:"WUH", airline:"MU", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2026-12-30" },
    { iata:"RMQ", city:"台中", airportName:"Taichung International Airport", country:"Taiwan", coords:[24.2647,120.6222], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2941"], origin:"NKG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"RMQ", city:"台中", airportName:"Taichung International Airport", country:"Taiwan", coords:[24.2647,120.6222], region:"TAIWAN", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU827"], origin:"TFU", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:21, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU539","MU575","FM895"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU271","MU521","MU523","MU727"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU517","MU531","MU5087"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HIJ", city:"廣島", airportName:"Hiroshima Airport", country:"Japan", coords:[34.4366,132.9194], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU293"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU291","MU529","MU719"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU287","MU2085"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:28, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU225","MU233","MU515","MU729","MU747","FM821"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU273","MU279"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5011","MU5033","MU5041","MU5051"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"GMP", city:"首爾金浦", airportName:"Gimpo International Airport", country:"South Korea", coords:[37.5583,126.7906], region:"NORTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU511","FM823"], origin:"SHA", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CJJ", city:"清州", airportName:"Cheongju International Airport", country:"South Korea", coords:[36.7166,127.4992], region:"NORTHEAST_ASIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU5083"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", effectiveDate:"2026-07-30" },
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU5043","FM829"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TAE", city:"大邱", airportName:"Daegu International Airport", country:"South Korea", coords:[35.8942,128.6589], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5053"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CJU", city:"濟州", airportName:"Jeju International Airport", country:"South Korea", coords:[33.5113,126.493], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5027","MU5037","MU5059"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KTI", city:"金邊", airportName:"Techo International Airport", country:"Cambodia", coords:[11.3629,104.9166], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU759"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SAI", city:"暹粒吳哥", airportName:"Siem Reap-Angkor International Airport", country:"Cambodia", coords:[13.3692,104.223], region:"SOUTHEAST_ASIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU753"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5069"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DPS", city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU5029","MU5045"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", effectiveDate:"2026-12-17" },
    { iata:"VTE", city:"萬象", airportName:"Wattay International Airport", country:"Laos", coords:[17.9883,102.563], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU283"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LPQ", city:"琅勃拉邦", airportName:"Luang Prabang International Airport", country:"Laos", coords:[19.8973,102.1608], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU9643"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU6021","FM861","FM863","FM865","FM885"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MDL", city:"曼德勒", airportName:"Mandalay International Airport", country:"Myanmar", coords:[21.7022,95.978], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2029"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"RGN", city:"仰光", airportName:"Yangon International Airport", country:"Myanmar", coords:[16.9073,96.1332], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2031","MU9615"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU211"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CEB", city:"宿霧", airportName:"Mactan-Cebu International Airport", country:"Philippines", coords:[10.3157,123.9789], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5023"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU543","MU545","MU565","MU567","MU6049","FM843"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU541","MU547"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CNX", city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU205"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HKT", city:"普吉島", airportName:"Phuket International Airport", country:"Thailand", coords:[8.1132,98.3169], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU5093"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HKT", city:"普吉島", airportName:"Phuket International Airport", country:"Thailand", coords:[8.1132,98.3169], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2081"], origin:"XIY", airline:"MU", alliance:"SkyTeam", status:"SEASONAL" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5075","MU6011","MU6013"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU2677"], origin:"NKG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU281"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PQC", city:"富國島", airportName:"Phu Quoc International Airport", country:"Vietnam", coords:[10.1698,103.9931], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU6033"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU563"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DAC", city:"達卡", airportName:"Hazrat Shahjalal International Airport", country:"Bangladesh", coords:[23.8433,90.3978], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2035"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CCU", city:"加爾各答", airportName:"Netaji Subhas Chandra Bose International Airport", country:"India", coords:[22.6547,88.4467], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU555"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", effectiveDate:"2026-04-18" },
    { iata:"KTM", city:"加德滿都", airportName:"Tribhuvan International Airport", country:"Nepal", coords:[27.6966,85.3591], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU9617"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MLE", city:"馬累", airportName:"Velana International Airport", country:"Maldives", coords:[4.1919,73.529], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU235"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CMB", city:"可倫坡", airportName:"Bandaranaike International Airport", country:"Sri Lanka", coords:[7.1808,79.8842], region:"SOUTH_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU6017"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ALA", city:"阿拉木圖", airportName:"Almaty International Airport", country:"Kazakhstan", coords:[43.3521,77.0405], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU6041"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TAS", city:"塔什干", airportName:"Tashkent International Airport", country:"Uzbekistan", coords:[41.2579,69.2811], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU6037"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"RUH", city:"利雅得", airportName:"King Khalid International Airport", country:"Saudi Arabia", coords:[24.9578,46.6989], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU269"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED", resumeDate:"2026-09" },
    { iata:"AUH", city:"阿布達比", airportName:"Zayed International Airport", country:"UAE", coords:[24.433,54.6511], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU237"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED", resumeDate:"2026-09" },
    { iata:"MCT", city:"馬斯喀特", airportName:"Muscat International Airport", country:"Oman", coords:[23.5933,58.2844], region:"MIDDLE_EAST", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU2051"], origin:"PKX", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DXB", city:"杜拜", airportName:"Dubai International Airport", country:"UAE", coords:[25.2532,55.3657], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU245","MU265"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED", resumeDate:"2026-09" },
    { iata:"DXB", city:"杜拜", airportName:"Dubai International Airport", country:"UAE", coords:[25.2532,55.3657], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU755"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED", resumeDate:"2026-11" },
    { iata:"FRA", city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE", frequency:9, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU219","MU257"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:10, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU551","MU651","MU215"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LGW", city:"倫敦蓋威克", airportName:"London Gatwick Airport", country:"UK", coords:[51.1481,-0.1903], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU201"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CDG", city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE", frequency:14, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU553","MU569"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"AMS", city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE", frequency:12, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU771","MU229"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", effectiveDate:"2027-01-01" },
    { iata:"FCO", city:"羅馬", airportName:"Leonardo da Vinci-Fiumicino Airport", country:"Italy", coords:[41.8003,12.2389], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU787"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MXP", city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU243"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"VCE", city:"威尼斯", airportName:"Venice Marco Polo Airport", country:"Italy", coords:[45.5053,12.3519], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU785"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MAD", city:"馬德里", airportName:"Adolfo Suarez Madrid-Barajas Airport", country:"Spain", coords:[40.4839,-3.568], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU709"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BCN", city:"巴塞隆納", airportName:"Josep Tarradellas Barcelona-El Prat Airport", country:"Spain", coords:[41.2974,2.0833], region:"EUROPE", frequency:10, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU249","MU7235"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MRS", city:"馬賽", airportName:"Marseille Provence Airport", country:"France", coords:[43.4367,5.215], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["FM871"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SEASONAL", nonstop:true, stops:[] },
    { iata:"CMN", city:"卡薩布蘭卡", airportName:"Mohammed V International Airport", country:"Morocco", coords:[33.3675,-7.59], region:"AFRICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["FM871"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SEASONAL", nonstop:false, stops:["MRS"] },
    { iata:"BUD", city:"布達佩斯", airportName:"Budapest Ferenc Liszt International Airport", country:"Hungary", coords:[47.4369,19.2556], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["FM869"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"VIE", city:"維也納", airportName:"Vienna International Airport", country:"Austria", coords:[48.1103,16.5697], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU5063"], origin:"XIY", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CPH", city:"哥本哈根", airportName:"Copenhagen Airport", country:"Denmark", coords:[55.6181,12.6561], region:"EUROPE", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU707","MU7231"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"GVA", city:"日內瓦", airportName:"Geneva Airport", country:"Switzerland", coords:[46.237,6.1089], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU217"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SEASONAL", nonstop:true, stops:[] },
    { iata:"ZRH", city:"蘇黎世", airportName:"Zurich Airport", country:"Switzerland", coords:[47.4582,8.5481], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU255"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"IST", city:"伊斯坦堡", airportName:"Istanbul Airport", country:"Turkiye", coords:[41.2753,28.7519], region:"EUROPE", frequency:6, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU703"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"IST", city:"伊斯坦堡", airportName:"Istanbul Airport", country:"Turkiye", coords:[41.2753,28.7519], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU5025"], origin:"XIY", airline:"MU", alliance:"SkyTeam", status:"SEASONAL" },
    { iata:"ARN", city:"斯德哥爾摩", airportName:"Stockholm Arlanda Airport", country:"Sweden", coords:[59.6519,17.9186], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU289"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SVO", city:"莫斯科", airportName:"Sheremetyevo International Airport", country:"Russia", coords:[55.9726,37.4146], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU591"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LED", city:"聖彼得堡", airportName:"Pulkovo Airport", country:"Russia", coords:[59.8003,30.2625], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU259"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SEASONAL" },
    { iata:"KZN", city:"喀山", airportName:"Kazan International Airport", country:"Russia", coords:[55.6062,49.2787], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU5065"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SEASONAL" },
    { iata:"CAI", city:"開羅", airportName:"Cairo International Airport", country:"Egypt", coords:[30.1219,31.4056], region:"AFRICA", frequency:6, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU223"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"YYZ", city:"多倫多", airportName:"Toronto Pearson International Airport", country:"Canada", coords:[43.6777,-79.6248], region:"NORTH_AMERICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU207"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"YVR", city:"溫哥華", airportName:"Vancouver International Airport", country:"Canada", coords:[49.1967,-123.1815], region:"NORTH_AMERICA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU581"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LAX", city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU583"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"JFK", city:"紐約", airportName:"John F. Kennedy International Airport", country:"USA", coords:[40.6413,-73.7781], region:"NORTH_AMERICA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU587"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SFO", city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU589"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"EZE", city:"布宜諾斯艾利斯", airportName:"Ministro Pistarini International Airport", country:"Argentina", coords:[-34.8222,-58.5358], region:"SOUTH_AMERICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU745"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SEASONAL", nonstop:false, stops:["AKL"] },
    { iata:"BNE", city:"布里斯班", airportName:"Brisbane Airport", country:"Australia", coords:[-27.3842,153.1175], region:"OCEANIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU715"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MEL", city:"墨爾本", airportName:"Melbourne Airport", country:"Australia", coords:[-37.669,144.841], region:"OCEANIA", frequency:10, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU737","MU739"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:11, frequencyType:"weekly", lastUpdated:"2026-06", flightNumbers:["MU561","MU735"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ADL", city:"阿德雷德", airportName:"Adelaide Airport", country:"Australia", coords:[-34.945,138.5306], region:"OCEANIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU781"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SEASONAL", nonstop:true, stops:[] },
    { iata:"AKL", city:"奧克蘭", airportName:"Auckland Airport", country:"New Zealand", coords:[-37.0082,174.785], region:"OCEANIA", frequency:11, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU779","MU745"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TBS", city:"第比利斯", airportName:"Tbilisi International Airport", country:"Georgia", coords:[41.6693,44.9547], region:"CENTRAL_ASIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU285"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", effectiveDate:"2026-07-15" },
    { iata:"DUB", city:"都柏林", airportName:"Dublin Airport", country:"Ireland", coords:[53.4213,-6.2701], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["MU231"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", effectiveDate:"2026-07-20" },

    // ── PVG 出發之中國大陸幹線（依 2026-08/09 第三方班表資料補齊）──
    { iata:"NKG", city:"南京", airportName:"Nanjing Lukou International Airport", country:"China", coords:[31.742,118.8622], region:"CHINA", frequency:15, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU2882"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"WUH", city:"武漢", airportName:"Wuhan Tianhe International Airport", country:"China", coords:[30.7838,114.2081], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU2504","MU2508","MU2512","MU2524","MU2544"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TAO", city:"青島", airportName:"Qingdao Jiaodong International Airport", country:"China", coords:[36.3614,120.3747], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU5589","MU5511","MU6713","MU5563","MU5574","MU9995"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TFU", city:"成都天府", airportName:"Chengdu Tianfu International Airport", country:"China", coords:[30.3128,104.4417], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU5295","MU5419","MU5411"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KMG", city:"昆明", airportName:"Kunming Changshui International Airport", country:"China", coords:[25.1019,102.9292], region:"CHINA", frequency:36, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU5383","MU5816","MU5818","MU5822"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"XIY", city:"西安", airportName:"Xi'an Xianyang International Airport", country:"China", coords:[34.4471,108.7516], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU2335","MU2193","MU6715","MU6178"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PKX", city:"北京大興", airportName:"Beijing Daxing International Airport", country:"China", coords:[39.5098,116.4105], region:"CHINA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU5232","MU5196"], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MU5130"], origin:"PKX", airline:"MU", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU789"], origin:"PKX", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU6055"], origin:"FOC", airline:"MU", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2026-12-12", nonstop:true, stops:[] },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["FM813"], origin:"FOC", airline:"MU", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SUB", city:"泗水", airportName:"Juanda International Airport", country:"Indonesia", coords:[-7.3798,112.787], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"PVG", airline:"MU", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-01-01", nonstop:true, stops:[] },
    { iata:"DIG", city:"迪慶", airportName:"Diqing Shangri-La Airport", country:"China", coords:[27.7936,99.6772], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU5939","MU5940"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"JMJ", city:"瀾滄", airportName:"Lancang Jingmai Airport", country:"China", coords:[22.4158,99.7864], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU5947","MU5948","MU5949","MU5950"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"LZO", city:"瀘州", airportName:"Luzhou Yunlong Airport", country:"China", coords:[29.0304,105.4684], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU5857","MU5858"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"SQJ", city:"三明", airportName:"Sanming Shaxian Airport", country:"China", coords:[26.4263,117.8336], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU9691","MU9692"], origin:"KMG", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"DLU", city:"大理", airportName:"Dali Fengyi Airport", country:"China", coords:[25.6494,100.3192], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU5725","MU5726"], origin:"XIY", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"HET", city:"呼和浩特", airportName:"Hohhot Baita International Airport", country:"China", coords:[40.8514,111.8241], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["MU9987","MU9988"], origin:"XIY", airline:"MU", alliance:"SkyTeam", status:"SUSPENDED" },
  ],

  // ─── 捷星日本 GK ──────────────────────────────────────────────────────────
  GK: [
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"AKJ", city:"旭川", airportName:"Asahikawa Airport", country:"Japan", coords:[43.6708,142.4477], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"TAK", city:"高松", airportName:"Takamatsu Airport", country:"Japan", coords:[34.2142,134.016], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"MYJ", city:"松山(日本)", airportName:"Matsuyama Airport", country:"Japan", coords:[33.8272,132.6997], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"KCZ", city:"高知", airportName:"Kochi Ryoma Airport", country:"Japan", coords:[33.546,133.6693], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"NGS", city:"長崎", airportName:"Nagasaki Airport", country:"Japan", coords:[32.9169,129.9147], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"OIT", city:"大分", airportName:"Oita Airport", country:"Japan", coords:[33.4794,131.7369], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMI", city:"宮崎", airportName:"Miyazaki Airport", country:"Japan", coords:[31.8772,131.4486], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"KOJ", city:"鹿兒島", airportName:"Kagoshima Airport", country:"Japan", coords:[31.8034,130.7195], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"KIX", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"KIX", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NGO", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"NGO", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"FUK", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["GK11","GK12","GK13","GK14"], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"KHH", city:"高雄", airportName:"Kaohsiung International Airport", country:"Taiwan", coords:[22.5771,120.35], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["GK17","GK18"], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["GK27","GK28"], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["GK35","GK36"], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["GK40","GK41"], origin:"NRT", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["GK50","GK54","GK55","GK57"], origin:"KIX", airline:"GK", alliance:"Independent", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["GK81","GK82"], origin:"KIX", airline:"GK", alliance:"Independent", status:"ACTIVE" },
  ],

  // ─── 阿提哈德航空 EY ──────────────────────────────────────────────────────────
  EY: [
    { iata:"AMM", city:"安曼", airportName:"Queen Alia International Airport", country:"Jordan", coords:[31.7226,35.9932], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BAH", city:"巴林", airportName:"Bahrain International Airport", country:"Bahrain", coords:[26.2708,50.6336], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BEY", city:"貝魯特", airportName:"Beirut-Rafic Hariri International Airport", country:"Lebanon", coords:[33.8209,35.4884], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"DOH", city:"杜哈", airportName:"Hamad International Airport", country:"Qatar", coords:[25.2731,51.6081], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"DMM", city:"達曼", airportName:"King Fahd International Airport", country:"Saudi Arabia", coords:[26.4712,49.7979], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"JED", city:"吉達", airportName:"King Abdulaziz International Airport", country:"Saudi Arabia", coords:[21.6796,39.1565], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KWI", city:"科威特", airportName:"Kuwait International Airport", country:"Kuwait", coords:[29.2266,47.9689], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MED", city:"麥地那", airportName:"Prince Mohammad bin Abdulaziz International Airport", country:"Saudi Arabia", coords:[24.5534,39.7051], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MCT", city:"馬斯喀特", airportName:"Muscat International Airport", country:"Oman", coords:[23.5933,58.2844], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"RUH", city:"利雅得", airportName:"King Khalid International Airport", country:"Saudi Arabia", coords:[24.9578,46.6989], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ELQ", city:"卡西姆", airportName:"Prince Naif bin Abdulaziz International Airport", country:"Saudi Arabia", coords:[26.3028,43.7743], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"SLL", city:"塞拉萊", airportName:"Salalah International Airport", country:"Oman", coords:[17.0387,54.0913], region:"MIDDLE_EAST", frequency:5, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"TLV", city:"特拉維夫", airportName:"Ben Gurion International Airport", country:"Israel", coords:[32.0114,34.8867], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"AMD", city:"阿默達巴德", airportName:"Sardar Vallabhbhai Patel International Airport", country:"India", coords:[23.0772,72.6347], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BLR", city:"班加羅爾", airportName:"Kempegowda International Airport", country:"India", coords:[13.1986,77.7066], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BOM", city:"孟買", airportName:"Chhatrapati Shivaji Maharaj International Airport", country:"India", coords:[19.0896,72.8656], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CCU", city:"加爾各答", airportName:"Netaji Subhas Chandra Bose International Airport", country:"India", coords:[22.6547,88.4467], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"COK", city:"科欽", airportName:"Cochin International Airport", country:"India", coords:[10.152,76.4019], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CCJ", city:"科澤科德", airportName:"Calicut International Airport", country:"India", coords:[11.1367,75.9553], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"HYD", city:"海得拉巴", airportName:"Rajiv Gandhi International Airport", country:"India", coords:[17.2403,78.4294], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"JAI", city:"齋浦爾", airportName:"Jaipur International Airport", country:"India", coords:[26.8242,75.8122], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MAA", city:"清奈", airportName:"Chennai International Airport", country:"India", coords:[12.9941,80.1709], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"TRV", city:"特里凡得瑯", airportName:"Thiruvananthapuram International Airport", country:"India", coords:[8.4821,76.92], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CMB", city:"可倫坡", airportName:"Bandaranaike International Airport", country:"Sri Lanka", coords:[7.1808,79.8842], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MLE", city:"馬累", airportName:"Velana International Airport", country:"Maldives", coords:[4.1919,73.529], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ISB", city:"伊斯蘭馬巴德", airportName:"Islamabad International Airport", country:"Pakistan", coords:[33.5491,72.8264], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KHI", city:"喀拉蚩", airportName:"Jinnah International Airport", country:"Pakistan", coords:[24.9065,67.1608], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"LHE", city:"拉合爾", airportName:"Allama Iqbal International Airport", country:"Pakistan", coords:[31.5216,74.4036], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"PEW", city:"白沙瓦", airportName:"Bacha Khan International Airport", country:"Pakistan", coords:[33.9939,71.5145], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"PKX", city:"北京大興", airportName:"Beijing Daxing International Airport", country:"China", coords:[39.5098,116.4105], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CAN", city:"廣州", airportName:"Guangzhou Baiyun International Airport", country:"China", coords:[23.3924,113.2988], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"TFU", city:"成都天府", airportName:"Chengdu Tianfu International Airport", country:"China", coords:[30.3128,104.4417], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"HGH", city:"杭州", airportName:"Hangzhou Xiaoshan International Airport", country:"China", coords:[30.2295,120.4344], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"SZX", city:"深圳", airportName:"Shenzhen Bao'an International Airport", country:"China", coords:[22.6393,113.8107], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CNX", city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"HKT", city:"普吉島", airportName:"Phuket International Airport", country:"Thailand", coords:[8.1132,98.3169], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KBV", city:"喀比", airportName:"Krabi International Airport", country:"Thailand", coords:[8.0958,98.9862], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KTI", city:"金邊", airportName:"Techo International Airport", country:"Cambodia", coords:[11.3629,104.9166], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"DPS", city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KNO", city:"棉蘭", airportName:"Kualanamu International Airport", country:"Indonesia", coords:[3.6422,98.8853], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ALA", city:"阿拉木圖", airportName:"Almaty International Airport", country:"Kazakhstan", coords:[43.3521,77.0405], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"TAS", city:"塔什干", airportName:"Tashkent International Airport", country:"Uzbekistan", coords:[41.2579,69.2811], region:"CENTRAL_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE", effectiveDate:"2026-08-09" },
    { iata:"GYD", city:"巴庫", airportName:"Heydar Aliyev International Airport", country:"Azerbaijan", coords:[40.4675,50.0467], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"TBS", city:"第比利斯", airportName:"Tbilisi International Airport", country:"Georgia", coords:[41.6693,44.9547], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"EVN", city:"葉里溫", airportName:"Zvartnots International Airport", country:"Armenia", coords:[40.1473,44.3959], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KZN", city:"喀山", airportName:"Kazan International Airport", country:"Russia", coords:[55.6062,49.2787], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"LED", city:"聖彼得堡", airportName:"Pulkovo Airport", country:"Russia", coords:[59.8003,30.2625], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"SVO", city:"莫斯科", airportName:"Sheremetyevo International Airport", country:"Russia", coords:[55.9726,37.4146], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"AER", city:"索契", airportName:"Sochi International Airport", country:"Russia", coords:[43.4499,39.9566], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"AMS", city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ATH", city:"雅典", airportName:"Athens International Airport", country:"Greece", coords:[37.9364,23.9445], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BCN", city:"巴塞隆納", airportName:"Josep Tarradellas Barcelona-El Prat Airport", country:"Spain", coords:[41.2974,2.0833], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BRU", city:"布魯塞爾", airportName:"Brussels Airport", country:"Belgium", coords:[50.9014,4.4844], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"OTP", city:"布加勒斯特", airportName:"Henri Coanda International Airport", country:"Romania", coords:[44.5711,26.085], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2026-12-17" },
    { iata:"CPH", city:"哥本哈根", airportName:"Copenhagen Airport", country:"Denmark", coords:[55.6181,12.6561], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"DUS", city:"杜塞道夫", airportName:"Dusseldorf Airport", country:"Germany", coords:[51.2895,6.7668], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"DUB", city:"都柏林", airportName:"Dublin Airport", country:"Ireland", coords:[53.4213,-6.2701], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"FRA", city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"GVA", city:"日內瓦", airportName:"Geneva Airport", country:"Switzerland", coords:[46.237,6.1089], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"IST", city:"伊斯坦堡", airportName:"Istanbul Airport", country:"Turkiye", coords:[41.2753,28.7519], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"KRK", city:"克拉科夫", airportName:"John Paul II Krakow-Balice International Airport", country:"Poland", coords:[50.0777,19.7848], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"LIS", city:"里斯本", airportName:"Humberto Delgado Airport", country:"Portugal", coords:[38.7813,-9.1359], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MAD", city:"馬德里", airportName:"Adolfo Suarez Madrid-Barajas Airport", country:"Spain", coords:[40.4839,-3.568], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"AGP", city:"馬拉加", airportName:"Malaga Airport", country:"Spain", coords:[36.6749,-4.4991], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"MAN", city:"曼徹斯特", airportName:"Manchester Airport", country:"UK", coords:[53.3537,-2.275], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MXP", city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MUC", city:"慕尼黑", airportName:"Munich Airport", country:"Germany", coords:[48.3537,11.775], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"JMK", city:"米科諾斯", airportName:"Mykonos International Airport", country:"Greece", coords:[37.4351,25.3481], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"NCE", city:"尼斯", airportName:"Nice Cote d'Azur Airport", country:"France", coords:[43.6584,7.2159], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"CDG", city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"PRG", city:"布拉格", airportName:"Vaclav Havel Airport Prague", country:"Czech Republic", coords:[50.1008,14.26], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"FCO", city:"羅馬", airportName:"Leonardo da Vinci-Fiumicino Airport", country:"Italy", coords:[41.8003,12.2389], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"JTR", city:"聖托里尼", airportName:"Santorini International Airport", country:"Greece", coords:[36.3992,25.4793], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"WAW", city:"華沙", airportName:"Warsaw Chopin Airport", country:"Poland", coords:[52.1657,20.9671], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"VIE", city:"維也納", airportName:"Vienna International Airport", country:"Austria", coords:[48.1103,16.5697], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ZRH", city:"蘇黎世", airportName:"Zurich Airport", country:"Switzerland", coords:[47.4582,8.5481], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"AYT", city:"安塔利亞", airportName:"Antalya Airport", country:"Turkiye", coords:[36.8987,30.8005], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"ALG", city:"阿爾及爾", airportName:"Houari Boumediene Airport", country:"Algeria", coords:[36.691,3.2154], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"HBE", city:"阿拉曼", airportName:"Borg El Arab International Airport", country:"Egypt", coords:[30.9187,29.6964], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"CAI", city:"開羅", airportName:"Cairo International Airport", country:"Egypt", coords:[30.1219,31.4056], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CMN", city:"卡薩布蘭卡", airportName:"Mohammed V International Airport", country:"Morocco", coords:[33.3675,-7.59], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"TUN", city:"突尼斯", airportName:"Tunis-Carthage International Airport", country:"Tunisia", coords:[36.851,10.2272], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ADD", city:"阿迪斯阿貝巴", airportName:"Addis Ababa Bole International Airport", country:"Ethiopia", coords:[8.9779,38.7993], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"NBO", city:"奈洛比", airportName:"Jomo Kenyatta International Airport", country:"Kenya", coords:[-1.3192,36.9278], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"JNB", city:"約翰尼斯堡", airportName:"O. R. Tambo International Airport", country:"South Africa", coords:[-26.1392,28.246], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ATL", city:"亞特蘭大", airportName:"Hartsfield-Jackson Atlanta International Airport", country:"USA", coords:[33.6407,-84.4277], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"BOS", city:"波士頓", airportName:"Boston Logan International Airport", country:"USA", coords:[42.3656,-71.0096], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"CLT", city:"夏洛特", airportName:"Charlotte Douglas International Airport", country:"USA", coords:[35.2144,-80.9473], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ORD", city:"芝加哥", airportName:"O'Hare International Airport", country:"USA", coords:[41.9742,-87.9073], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"JFK", city:"紐約", airportName:"John F. Kennedy International Airport", country:"USA", coords:[40.6413,-73.7781], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"IAD", city:"華盛頓", airportName:"Washington Dulles International Airport", country:"USA", coords:[38.9531,-77.4565], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"YYZ", city:"多倫多", airportName:"Toronto Pearson International Airport", country:"Canada", coords:[43.6777,-79.6248], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"MEL", city:"墨爾本", airportName:"Melbourne Airport", country:"Australia", coords:[-37.669,144.841], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"PMI", city:"帕爾馬", airportName:"Palma de Mallorca Airport", country:"Spain", coords:[39.5517,2.7388], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"KBL", city:"喀布爾", airportName:"Kabul International Airport", country:"Afghanistan", coords:[34.5659,69.2123], region:"SOUTH_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"DAM", city:"大馬士革", airportName:"Damascus International Airport", country:"Syria", coords:[33.4115,36.5156], region:"MIDDLE_EAST", frequency:4, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"ZNZ", city:"尚吉巴", airportName:"Abeid Amani Karume International Airport", country:"Tanzania", coords:[-6.222,39.2249], region:"AFRICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL" },
    { iata:"DAC", city:"達卡", airportName:"Hazrat Shahjalal International Airport", country:"Bangladesh", coords:[23.8433,90.3978], region:"SOUTH_ASIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["EY382"], origin:"AUH", airline:"EY", alliance:"Independent", status:"ACTIVE" },
    { iata:"LUX", city:"盧森堡", airportName:"Luxembourg Airport", country:"Luxembourg", coords:[49.6266,6.2115], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["EY51"], origin:"AUH", airline:"EY", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2026-10-29" },
  ],

  // ─── 台灣虎航 IT ──────────────────────────────────────────────────────────
  IT: [
    { iata:"AKJ", city:"旭川", airportName:"Asahikawa Airport", country:"Japan", coords:[43.6708,142.4477], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"SUSPENDED" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"HKD", city:"函館", airportName:"Hakodate Airport", country:"Japan", coords:[41.77,140.822], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"AXT", city:"秋田", airportName:"Akita Airport", country:"Japan", coords:[39.6156,140.2186], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"HNA", city:"花卷", airportName:"Iwate Hanamaki Airport", country:"Japan", coords:[39.4286,141.135], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"SDJ", city:"仙台", airportName:"Sendai Airport", country:"Japan", coords:[38.1397,140.917], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"FKS", city:"福島", airportName:"Fukushima Airport", country:"Japan", coords:[37.2269,140.4281], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"IBR", city:"茨城", airportName:"Ibaraki Airport", country:"Japan", coords:[36.1813,140.4147], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KIJ", city:"新潟", airportName:"Niigata Airport", country:"Japan", coords:[37.9558,139.1206], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMQ", city:"小松", airportName:"Komatsu Airport", country:"Japan", coords:[36.3946,136.4065], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKJ", city:"岡山", airportName:"Okayama Momotaro Airport", country:"Japan", coords:[34.7569,133.8551], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KCZ", city:"高知", airportName:"Kochi Ryoma Airport", country:"Japan", coords:[33.546,133.6693], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"TTJ", city:"鳥取", airportName:"Tottori Sand Dunes Conan Airport", country:"Japan", coords:[35.5306,134.1667], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"HSG", city:"佐賀", airportName:"Saga Airport", country:"Japan", coords:[33.1497,130.302], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"OIT", city:"大分", airportName:"Oita Airport", country:"Japan", coords:[33.4794,131.7369], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMI", city:"宮崎", airportName:"Miyazaki Airport", country:"Japan", coords:[31.8772,131.4486], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"ISG", city:"石垣島", airportName:"New Ishigaki Airport", country:"Japan", coords:[24.3964,124.245], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"YGJ", city:"米子", airportName:"Yonago Kitaro Airport", country:"Japan", coords:[35.4922,133.2364], region:"JAPAN", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["IT724"], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"ICN", city:"首爾仁川", airportName:"Incheon International Airport", country:"South Korea", coords:[37.4602,126.4407], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"CJU", city:"濟州", airportName:"Jeju International Airport", country:"South Korea", coords:[33.5113,126.493], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"HKT", city:"普吉島", airportName:"Phuket International Airport", country:"Thailand", coords:[8.1132,98.3169], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"DAD", city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"MFM", city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"SUSPENDED" },
    { iata:"PQC", city:"富國島", airportName:"Phu Quoc International Airport", country:"Vietnam", coords:[10.1698,103.9931], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"TPE", airline:"IT", alliance:"Independent", status:"SUSPENDED" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["IT778"], origin:"RMQ", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"CJU", city:"濟州", airportName:"Jeju International Airport", country:"South Korea", coords:[33.5113,126.493], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["IT633"], origin:"RMQ", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"TNN", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["IT796","IT797"], origin:"TNN", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["IT288","IT289"], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"GMP", city:"首爾金浦", airportName:"Gimpo International Airport", country:"South Korea", coords:[37.5583,126.7906], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"CJU", city:"濟州", airportName:"Jeju International Airport", country:"South Korea", coords:[33.5113,126.493], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"OKJ", city:"岡山", airportName:"Okayama Momotaro Airport", country:"Japan", coords:[34.7569,133.8551], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"ISG", city:"石垣島", airportName:"New Ishigaki Airport", country:"Japan", coords:[24.3964,124.245], region:"JAPAN", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:["IT762"], origin:"KHH", airline:"IT", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2026-09-02" },
    { iata:"KMQ", city:"小松", airportName:"Komatsu Airport", country:"Japan", coords:[36.3946,136.4065], region:"JAPAN", frequency:2, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2026-09-03" },
  ],

  // ─── 大韓航空 KE ──────────────────────────────────────────────────────────
  KE: [
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"GMP", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"USN", city:"蔚山", airportName:"Ulsan Airport", country:"South Korea", coords:[35.5935,129.3517], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"GMP", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CJU", city:"濟州", airportName:"Jeju International Airport", country:"South Korea", coords:[33.5113,126.493], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"GMP", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CJJ", city:"清州", airportName:"Cheongju International Airport", country:"South Korea", coords:[36.7166,127.4992], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"RSU", city:"麗水", airportName:"Yeosu Airport", country:"South Korea", coords:[34.8422,127.6169], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HIN", city:"晉州／泗川", airportName:"Sacheon Airport", country:"South Korea", coords:[35.0885,128.0708], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KWJ", city:"光州", airportName:"Gwangju Airport", country:"South Korea", coords:[35.1264,126.809], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TAE", city:"大邱", airportName:"Daegu International Airport", country:"South Korea", coords:[35.8942,128.6589], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"USN", city:"蔚山", airportName:"Ulsan Airport", country:"South Korea", coords:[35.5935,129.3517], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PUS", city:"釜山", airportName:"Gimhae International Airport", country:"South Korea", coords:[35.1795,128.9382], region:"NORTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KMQ", city:"小松", airportName:"Komatsu Airport", country:"Japan", coords:[36.3946,136.4065], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"AOJ", city:"青森", airportName:"Aomori Airport", country:"Japan", coords:[40.7347,140.691], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KIJ", city:"新潟", airportName:"Niigata Airport", country:"Japan", coords:[37.9558,139.1206], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"OKJ", city:"岡山", airportName:"Okayama Momotaro Airport", country:"Japan", coords:[34.7569,133.8551], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KOJ", city:"鹿兒島", airportName:"Kagoshima Airport", country:"Japan", coords:[31.8034,130.7195], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"UKB", city:"神戶", airportName:"Kobe Airport", country:"Japan", coords:[34.6328,135.2238], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MFM", city:"澳門", airportName:"Macau International Airport", country:"Macau", coords:[22.1496,113.5915], region:"HONGKONG_MACAU", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PEK", city:"北京首都", airportName:"Beijing Capital International Airport", country:"China", coords:[40.0799,116.6031], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CAN", city:"廣州", airportName:"Guangzhou Baiyun International Airport", country:"China", coords:[23.3924,113.2988], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SZX", city:"深圳", airportName:"Shenzhen Bao'an International Airport", country:"China", coords:[22.6393,113.8107], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TAO", city:"青島", airportName:"Qingdao Jiaodong International Airport", country:"China", coords:[36.3614,120.3747], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TSN", city:"天津", airportName:"Tianjin Binhai International Airport", country:"China", coords:[39.1244,117.3462], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SHE", city:"瀋陽", airportName:"Shenyang Taoxian International Airport", country:"China", coords:[41.6398,123.4833], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"XIY", city:"西安", airportName:"Xi'an Xianyang International Airport", country:"China", coords:[34.4471,108.7516], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CNX", city:"清邁", airportName:"Chiang Mai International Airport", country:"Thailand", coords:[18.7668,98.9626], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HKT", city:"普吉島", airportName:"Phuket International Airport", country:"Thailand", coords:[8.1132,98.3169], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DAD", city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PQC", city:"富國島", airportName:"Phu Quoc International Airport", country:"Vietnam", coords:[10.1698,103.9931], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CEB", city:"宿霧", airportName:"Mactan-Cebu International Airport", country:"Philippines", coords:[10.3157,123.9789], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CRK", city:"克拉克", airportName:"Clark International Airport", country:"Philippines", coords:[15.1858,120.5601], region:"PHILIPPINES", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KUL", city:"吉隆坡", airportName:"Kuala Lumpur International Airport", country:"Malaysia", coords:[2.7456,101.7072], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DPS", city:"峇里島", airportName:"Ngurah Rai International Airport", country:"Indonesia", coords:[-8.7482,115.167], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"RGN", city:"仰光", airportName:"Yangon International Airport", country:"Myanmar", coords:[16.9073,96.1332], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KTM", city:"加德滿都", airportName:"Tribhuvan International Airport", country:"Nepal", coords:[27.6966,85.3591], region:"SOUTH_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"CDG", city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FRA", city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"FCO", city:"羅馬", airportName:"Leonardo da Vinci-Fiumicino Airport", country:"Italy", coords:[41.8003,12.2389], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MXP", city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"MAD", city:"馬德里", airportName:"Adolfo Suarez Madrid-Barajas Airport", country:"Spain", coords:[40.4839,-3.568], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"AMS", city:"阿姆斯特丹", airportName:"Amsterdam Airport Schiphol", country:"Netherlands", coords:[52.3086,4.7639], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PRG", city:"布拉格", airportName:"Vaclav Havel Airport Prague", country:"Czech Republic", coords:[50.1008,14.26], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"VIE", city:"維也納", airportName:"Vienna International Airport", country:"Austria", coords:[48.1103,16.5697], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ZRH", city:"蘇黎世", airportName:"Zurich Airport", country:"Switzerland", coords:[47.4582,8.5481], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BUD", city:"布達佩斯", airportName:"Budapest Ferenc Liszt International Airport", country:"Hungary", coords:[47.4369,19.2556], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"IST", city:"伊斯坦堡", airportName:"Istanbul Airport", country:"Turkiye", coords:[41.2753,28.7519], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DXB", city:"杜拜", airportName:"Dubai International Airport", country:"UAE", coords:[25.2532,55.3657], region:"MIDDLE_EAST", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"JFK", city:"紐約", airportName:"John F. Kennedy International Airport", country:"USA", coords:[40.6413,-73.7781], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BOS", city:"波士頓", airportName:"Boston Logan International Airport", country:"USA", coords:[42.3656,-71.0096], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"IAD", city:"華盛頓", airportName:"Washington Dulles International Airport", country:"USA", coords:[38.9531,-77.4565], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ATL", city:"亞特蘭大", airportName:"Hartsfield-Jackson Atlanta International Airport", country:"USA", coords:[33.6407,-84.4277], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"ORD", city:"芝加哥", airportName:"O'Hare International Airport", country:"USA", coords:[41.9742,-87.9073], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"DFW", city:"達拉斯", airportName:"Dallas/Fort Worth International Airport", country:"USA", coords:[32.8998,-97.0403], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LAX", city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SFO", city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SEA", city:"西雅圖", airportName:"Seattle-Tacoma International Airport", country:"USA", coords:[47.4502,-122.3088], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"LAS", city:"拉斯維加斯", airportName:"Harry Reid International Airport", country:"USA", coords:[36.084,-115.1537], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HNL", city:"檀香山", airportName:"Daniel K. Inouye International Airport", country:"USA", coords:[21.3245,-157.9251], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"YVR", city:"溫哥華", airportName:"Vancouver International Airport", country:"Canada", coords:[49.1967,-123.1815], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"YYZ", city:"多倫多", airportName:"Toronto Pearson International Airport", country:"Canada", coords:[43.6777,-79.6248], region:"NORTH_AMERICA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BNE", city:"布里斯班", airportName:"Brisbane Airport", country:"Australia", coords:[-27.3842,153.1175], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"AKL", city:"奧克蘭", airportName:"Auckland Airport", country:"New Zealand", coords:[-37.0082,174.785], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"GUM", city:"關島", airportName:"Antonio B. Won Pat International Airport", country:"Guam", coords:[13.4834,144.796], region:"OCEANIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"GMP", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"GMP", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PEK", city:"北京首都", airportName:"Beijing Capital International Airport", country:"China", coords:[40.0799,116.6031], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"GMP", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"SHA", city:"上海虹橋", airportName:"Shanghai Hongqiao International Airport", country:"China", coords:[31.1979,121.3363], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"GMP", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"PUS", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"PUS", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"PUS", airline:"KE", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["KE2133"], origin:"PUS", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:[], origin:"PUS", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"PUS", airline:"KE", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-07", flightNumbers:["KE2125"], origin:"CJU", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"UBN", city:"烏蘭巴托", airportName:"Ulaanbaatar Chinggis Khaan International Airport", country:"Mongolia", coords:[47.6469,106.8198], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"ACTIVE" },
    { iata:"BCN", city:"巴塞隆納", airportName:"Josep Tarradellas Barcelona-El Prat Airport", country:"Spain", coords:[41.2974,2.0833], region:"EUROPE", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"SUSPENDED" },
    { iata:"TAS", city:"塔什干", airportName:"Tashkent International Airport", country:"Uzbekistan", coords:[41.2579,69.2811], region:"CENTRAL_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-08", flightNumbers:[], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"SUSPENDED" },
  ],

  // ─── 日本航空 JL（2026-12 國際線；成田–鳳凰城為 SCHEDULED）──────────────
  JL: [
    { iata:"JFK", city:"紐約", airportName:"John F. Kennedy International Airport", country:"USA", coords:[40.6413,-73.7781], region:"NORTH_AMERICA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL4","JL6","JL3","JL5"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ORD", city:"芝加哥", airportName:"O'Hare International Airport", country:"USA", coords:[41.9742,-87.9073], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL10","JL9"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"DFW", city:"達拉斯", airportName:"Dallas/Fort Worth International Airport", country:"USA", coords:[32.8998,-97.0403], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL12","JL11"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SFO", city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL2","JL1"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"LAX", city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL16","JL15"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"LHR", city:"倫敦希斯洛", airportName:"London Heathrow Airport", country:"UK", coords:[51.47,-0.4543], region:"EUROPE", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL41","JL43","JL42","JL44"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"CDG", city:"巴黎", airportName:"Charles de Gaulle Airport", country:"France", coords:[49.0097,2.5479], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL45","JL46"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HEL", city:"赫爾辛基", airportName:"Helsinki Vantaa Airport", country:"Finland", coords:[60.3184,24.9633], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL47","JL48"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL31","JL33","JL34","JL32"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL35","JL37","JL38","JL36"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL79","JL70"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL77","JL78"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL39","JL30"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL51","JL52"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"PEK", city:"北京首都", airportName:"Beijing Capital International Airport", country:"China", coords:[40.0799,116.6031], region:"CHINA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL21","JL25","JL22","JL20"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SHA", city:"上海虹橋", airportName:"Shanghai Hongqiao International Airport", country:"China", coords:[31.1979,121.3363], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL81","JL82"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL85","JL89","JL86","JL80"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"CAN", city:"廣州", airportName:"Guangzhou Baiyun International Airport", country:"China", coords:[23.3924,113.2988], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL87","JL88"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"DLC", city:"大連", airportName:"Dalian Zhoushuizi International Airport", country:"China", coords:[38.9656,121.5386], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL23","JL24"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL29","JL26"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TSA", city:"台北松山", airportName:"Taipei Songshan Airport", country:"Taiwan", coords:[25.0694,121.5515], region:"TAIWAN", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL97","JL99","JL96","JL98"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"GMP", city:"首爾金浦", airportName:"Gimpo International Airport", country:"South Korea", coords:[37.5583,126.7906], region:"NORTHEAST_ASIA", frequency:21, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL91","JL93","JL95","JL92","JL94","JL90"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HNL", city:"檀香山", airportName:"Daniel K. Inouye International Airport", country:"USA", coords:[21.3245,-157.9251], region:"NORTH_AMERICA", frequency:14, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL72","JL74","JL71","JL73"], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"BOS", city:"波士頓", airportName:"Boston Logan International Airport", country:"USA", coords:[42.3656,-71.0096], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL8","JL7"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ORD", city:"芝加哥", airportName:"O'Hare International Airport", country:"USA", coords:[41.9742,-87.9073], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL56","JL55"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SFO", city:"舊金山", airportName:"San Francisco International Airport", country:"USA", coords:[37.6213,-122.379], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL58","JL57"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"LAX", city:"洛杉磯", airportName:"Los Angeles International Airport", country:"USA", coords:[33.9416,-118.4085], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL62","JL61"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SAN", city:"聖地牙哥", airportName:"San Diego International Airport", country:"USA", coords:[32.7336,-117.1897], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL66","JL65"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SEA", city:"西雅圖", airportName:"Seattle-Tacoma International Airport", country:"USA", coords:[47.4502,-122.3088], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL68","JL67"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"YVR", city:"溫哥華", airportName:"Vancouver International Airport", country:"Canada", coords:[49.1967,-123.1815], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL18","JL17"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"FRA", city:"法蘭克福", airportName:"Frankfurt Airport", country:"Germany", coords:[50.0379,8.5622], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL407","JL408"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL707","JL708"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL711","JL712"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"CGK", city:"雅加達", airportName:"Soekarno-Hatta International Airport", country:"Indonesia", coords:[-6.1256,106.6559], region:"SOUTHEAST_ASIA", frequency:11, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL725","JL729","JL726","JL720"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HAN", city:"河內", airportName:"Noi Bai International Airport", country:"Vietnam", coords:[21.2212,105.8072], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL751","JL752"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SGN", city:"胡志明市", airportName:"Tan Son Nhat International Airport", country:"Vietnam", coords:[10.8188,106.652], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL759","JL750"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MNL", city:"馬尼拉", airportName:"Ninoy Aquino International Airport", country:"Philippines", coords:[14.5086,121.0198], region:"PHILIPPINES", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL745","JL746"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL749","JL740"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"BLR", city:"班加羅爾", airportName:"Kempegowda International Airport", country:"India", coords:[13.1986,77.7066], region:"SOUTH_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL753","JL754"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MEL", city:"墨爾本", airportName:"Melbourne Airport", country:"Australia", coords:[-37.669,144.841], region:"OCEANIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL773","JL774"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL873","JL876"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HKG", city:"香港", airportName:"Hong Kong International Airport", country:"Hong Kong", coords:[22.308,113.9185], region:"HONGKONG_MACAU", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL735","JL736"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL809","JL802"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HNL", city:"檀香山", airportName:"Daniel K. Inouye International Airport", country:"USA", coords:[21.3245,-157.9251], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL786","JL785"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"GUM", city:"關島", airportName:"Antonio B. Won Pat International Airport", country:"Guam", coords:[13.4834,144.796], region:"OCEANIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL941","JL942"], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"BKK", city:"曼谷", airportName:"Suvarnabhumi Airport", country:"Thailand", coords:[13.69,100.7501], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL727","JL728"], origin:"KIX", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"PVG", city:"上海浦東", airportName:"Shanghai Pudong International Airport", country:"China", coords:[31.1443,121.8083], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL891","JL894"], origin:"KIX", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HNL", city:"檀香山", airportName:"Daniel K. Inouye International Airport", country:"USA", coords:[21.3245,-157.9251], region:"NORTH_AMERICA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL790","JL799"], origin:"KIX", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TSN", city:"天津", airportName:"Tianjin Binhai International Airport", country:"China", coords:[39.1244,117.3462], region:"CHINA", frequency:2, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL841","JL840"], origin:"NGO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:5, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL8671","JL8670"], origin:"NGO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HNL", city:"檀香山", airportName:"Daniel K. Inouye International Airport", country:"USA", coords:[21.3245,-157.9251], region:"NORTH_AMERICA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JL798","JL797"], origin:"NGO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"PHX", city:"鳳凰城", airportName:"Phoenix Sky Harbor International Airport", country:"USA", coords:[33.4342,-112.0116], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NRT", airline:"JL", alliance:"oneworld", status:"SCHEDULED", nonstop:true, stops:[], effectiveDate:"2027-09" },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AKJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AKJ", city:"旭川", airportName:"Asahikawa Airport", country:"Japan", coords:[43.6708,142.4477], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AOJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AOJ", city:"青森", airportName:"Aomori Airport", country:"Japan", coords:[40.7347,140.691], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AOJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AOJ", city:"青森", airportName:"Aomori Airport", country:"Japan", coords:[40.7347,140.691], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ASJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ASJ", city:"奄美", airportName:"Amami Airport", country:"Japan", coords:[28.4306,129.713], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ASJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ASJ", city:"奄美", airportName:"Amami Airport", country:"Japan", coords:[28.4306,129.713], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AXT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AXT", city:"秋田", airportName:"Akita Airport", country:"Japan", coords:[39.6156,140.2186], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AXT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AXT", city:"秋田", airportName:"Akita Airport", country:"Japan", coords:[39.6156,140.2186], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"CTS", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"CTS", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"CTS", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NGO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"FUK", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"FUK", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"FUK", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"FUK", city:"福岡", airportName:"Fukuoka Airport", country:"Japan", coords:[33.5859,130.4507], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HIJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HIJ", city:"廣島", airportName:"Hiroshima Airport", country:"Japan", coords:[34.4366,132.9194], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HKD", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HKD", city:"函館", airportName:"Hakodate Airport", country:"Japan", coords:[41.77,140.822], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HKD", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HKD", city:"函館", airportName:"Hakodate Airport", country:"Japan", coords:[41.77,140.822], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HNA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HNA", city:"花卷", airportName:"Iwate Hanamaki Airport", country:"Japan", coords:[39.4286,141.135], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ISG", city:"石垣島", airportName:"New Ishigaki Airport", country:"Japan", coords:[24.3964,124.245], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ISG", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KCZ", city:"高知", airportName:"Kochi Ryoma Airport", country:"Japan", coords:[33.546,133.6693], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KCZ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KIX", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KKJ", city:"北九州", airportName:"Kitakyushu Airport", country:"Japan", coords:[33.8459,131.035], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KKJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KMI", city:"宮崎", airportName:"Miyazaki Airport", country:"Japan", coords:[31.8772,131.4486], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KMI", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KMJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KMQ", city:"小松", airportName:"Komatsu Airport", country:"Japan", coords:[36.3946,136.4065], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KMQ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KOJ", city:"鹿兒島", airportName:"Kagoshima Airport", country:"Japan", coords:[31.8034,130.7195], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KOJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KUH", city:"釧路", airportName:"Kushiro Airport", country:"Japan", coords:[42.7333,144.193], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KUH", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MMB", city:"女滿別", airportName:"Memanbetsu Airport", country:"Japan", coords:[43.8806,144.164], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"MMB", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MMY", city:"宮古島", airportName:"Miyako Airport", country:"Japan", coords:[24.7828,125.295], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"MMY", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MYJ", city:"松山(日本)", airportName:"Matsuyama Airport", country:"Japan", coords:[33.8272,132.6997], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"MYJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NGO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NGS", city:"長崎", airportName:"Nagasaki Airport", country:"Japan", coords:[32.9169,129.9147], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NGS", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OBO", city:"帶廣", airportName:"Tokachi-Obihiro Airport", country:"Japan", coords:[42.7333,143.217], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OBO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OIT", city:"大分", airportName:"Oita Airport", country:"Japan", coords:[33.4794,131.7369], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OIT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKJ", city:"岡山", airportName:"Okayama Momotaro Airport", country:"Japan", coords:[34.7569,133.8551], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TAK", city:"高松", airportName:"Takamatsu Airport", country:"Japan", coords:[34.2142,134.016], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"TAK", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TKS", city:"德島阿波舞", airportName:"Tokushima Awaodori Airport", country:"Japan", coords:[34.1328,134.606], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"TKS", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"UBJ", city:"山口宇部", airportName:"Yamaguchi Ube Airport", country:"Japan", coords:[33.93,131.279], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"UBJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ISG", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ISG", city:"石垣島", airportName:"New Ishigaki Airport", country:"Japan", coords:[24.3964,124.245], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KIJ", city:"新潟", airportName:"Niigata Airport", country:"Japan", coords:[37.9558,139.1206], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KIJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KMI", city:"宮崎", airportName:"Miyazaki Airport", country:"Japan", coords:[31.8772,131.4486], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KMI", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KMJ", city:"熊本", airportName:"Kumamoto Airport", country:"Japan", coords:[32.8373,130.855], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KMJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KOJ", city:"鹿兒島", airportName:"Kagoshima Airport", country:"Japan", coords:[31.8034,130.7195], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KOJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MYJ", city:"松山(日本)", airportName:"Matsuyama Airport", country:"Japan", coords:[33.8272,132.6997], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"MYJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NGS", city:"長崎", airportName:"Nagasaki Airport", country:"Japan", coords:[32.9169,129.9147], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NGS", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OIT", city:"大分", airportName:"Oita Airport", country:"Japan", coords:[33.4794,131.7369], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OIT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SDJ", city:"仙台", airportName:"Sendai Airport", country:"Japan", coords:[38.1397,140.917], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"SDJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KIX", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KMQ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"KMQ", city:"小松", airportName:"Komatsu Airport", country:"Japan", coords:[36.3946,136.4065], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"MMY", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MMY", city:"宮古島", airportName:"Miyako Airport", country:"Japan", coords:[24.7828,125.295], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NGO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NRT", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"NGO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKJ", city:"岡山", airportName:"Okayama Momotaro Airport", country:"Japan", coords:[34.7569,133.8551], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AKJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AKJ", city:"旭川", airportName:"Asahikawa Airport", country:"Japan", coords:[43.6708,142.4477], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OBO", city:"帶廣", airportName:"Tokachi-Obihiro Airport", country:"Japan", coords:[42.7333,143.217], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OBO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"TPE", city:"台北桃園", airportName:"Taiwan Taoyuan International Airport", country:"Taiwan", coords:[25.0797,121.2342], region:"TAIWAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["NU301","NU307","NU302","NU308"], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"GAJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"GAJ", city:"山形", airportName:"Yamagata Airport", country:"Japan", coords:[38.4119,140.371], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"GAJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"GAJ", city:"山形", airportName:"Yamagata Airport", country:"Japan", coords:[38.4119,140.371], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"IZO", city:"出雲", airportName:"Izumo Enmusubi Airport", country:"Japan", coords:[35.4136,132.89], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"IZO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MSJ", city:"三澤", airportName:"Misawa Airport", country:"Japan", coords:[40.7032,141.368], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"MSJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"SHM", city:"南紀白濱", airportName:"Nanki-Shirahama Airport", country:"Japan", coords:[33.6622,135.364], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"HND", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HND", city:"東京羽田", airportName:"Tokyo Haneda Airport", country:"Japan", coords:[35.5494,139.7798], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"SHM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"IZO", city:"出雲", airportName:"Izumo Enmusubi Airport", country:"Japan", coords:[35.4136,132.89], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"IZO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"MSJ", city:"三澤", airportName:"Misawa Airport", country:"Japan", coords:[40.7032,141.368], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"MSJ", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKI", city:"隱岐", airportName:"Oki Airport", country:"Japan", coords:[36.1784,133.3236], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"ITM", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"ITM", city:"大阪伊丹", airportName:"Osaka Itami Airport", country:"Japan", coords:[34.7855,135.4382], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKI", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"UEO", city:"久米島", airportName:"Kumejima Airport", country:"Japan", coords:[26.3634,126.7138], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"OKA", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"UEO", airline:"JL", alliance:"oneworld", status:"ACTIVE", nonstop:true, stops:[] },
  ]
};

// ─── 大韓航空 KE：補齊仁川、釜山與濟州國際直飛航線 ─────────────────────
// 依 2026-08 班表整理；只記錄 KE 實際執飛航班，不納入純聯營班號。
try {
(() => {
  const routes = [
    ["ICN", "CSX", "ACTIVE", ["KE145"]],
    ["ICN", "DLC", "ACTIVE", ["KE873"]],
    ["ICN", "FOC", "ACTIVE", ["KE127"]],
    ["ICN", "HGH", "ACTIVE", ["KE107"]],
    ["ICN", "HFE", "ACTIVE", ["KE155"]],
    ["ICN", "KMG", "ACTIVE", ["KE161"]],
    ["ICN", "NKG", "ACTIVE", ["KE101"]],
    ["ICN", "WUH", "ACTIVE", ["KE165"]],
    ["ICN", "XMN", "ACTIVE", ["KE125"]],
    ["ICN", "YNJ", "ACTIVE", ["KE115"]],
    ["ICN", "DYG", "ACTIVE", ["KE163"]],
    ["ICN", "CGO", "ACTIVE", ["KE133"]],
    ["ICN", "KTI", "ACTIVE", ["KE689"]],
    ["ICN", "NGS", "ACTIVE", ["KE2191"]],
    ["ICN", "LIS", "SEASONAL", ["KE921"]],
    ["ICN", "RMQ", "SCHEDULED", ["KE2031"], "2026-10-25"],
    ["ICN", "CXR", "ACTIVE", ["KE467"]],
    ["ICN", "PUS", "ACTIVE", ["KE1401","KE1403"]],
    ["PUS", "PEK", "ACTIVE", ["KE2061"]],
    ["PUS", "TAO", "ACTIVE", ["KE2081"]],
    ["CJU", "PEK", "ACTIVE", ["KE2065"]],
  ];

  const existing = new Set(window.AIRLINE_DATA.KE.map(route => `${route.origin}:${route.iata}`));
  routes.forEach(([origin, iata, status, flightNumbers, effectiveDate]) => {
    const key = `${origin}:${iata}`;
    if (existing.has(key)) return;
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`KE route airport metadata missing: ${iata}`);
    window.AIRLINE_DATA.KE.push({
      iata,
      ...airport,
      frequency: null,
      frequencyType: "weekly",
      lastUpdated: "2026-08",
      flightNumbers,
      origin,
      airline: "KE",
      alliance: "SkyTeam",
      status,
      ...(effectiveDate ? { effectiveDate } : {}),
    });
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1239）", error); }

// ─── 全日本空輸 NH：2026 夏季 ANA／ANA Wings 實飛國內線 ───────────────────
try {
(() => {
  const airportAdds = [
    ["ITM","大阪伊丹","Osaka Itami Airport",34.7855,135.4382],["WKJ","稚內","Wakkanai Airport",45.4042,141.801],
    ["MBE","紋別","Monbetsu Airport",44.3039,143.404],["MMB","女滿別","Memanbetsu Airport",43.8806,144.164],
    ["SHB","中標津","Nakashibetsu Airport",43.5775,144.96],["KUH","釧路","Kushiro Airport",42.7333,144.193],
    ["OBO","帶廣","Tokachi-Obihiro Airport",42.7333,143.217],["ONJ","大館能代","Odate-Noshiro Airport",40.1919,140.371],
    ["SYO","庄內","Shonai Airport",38.8122,139.787],["NTQ","能登","Noto Airport",37.2931,136.962],
    ["HAC","八丈島","Hachijojima Airport",33.115,139.785],["IWK","岩國","Iwakuni Kintaikyo Airport",34.1439,132.236],
    ["UBJ","山口宇部","Yamaguchi Ube Airport",33.93,131.279],["IWJ","萩石見","Iwami Airport",34.6764,131.79],
    ["KKJ","北九州","Kitakyushu Airport",33.8459,131.035],["MMY","宮古島","Miyako Airport",24.7828,125.295],
    ["FSZ","靜岡","Shizuoka Airport",34.7961,138.189],["RIS","利尻","Rishiri Airport",45.242,141.186],
    ["FUJ","五島福江","Fukue Airport",32.6663,128.833],["TSJ","對馬","Tsushima Airport",34.2845,129.331],
  ];
  airportAdds.forEach(([iata,city,airportName,lat,lon]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country:"Japan", coords:[lat,lon], region:"JAPAN" };
  });
  const specs = `HND:ITM ITM:HND HND:KIX KIX:HND HND:UKB UKB:HND HND:CTS CTS:HND HND:FUK FUK:HND HND:NGO NGO:HND HND:WKJ WKJ:HND HND:MBE MBE:HND HND:MMB MMB:HND HND:AKJ AKJ:HND HND:SHB SHB:HND HND:KUH KUH:HND HND:OBO OBO:HND HND:HKD HKD:HND HND:ONJ ONJ:HND HND:AXT AXT:HND HND:SYO SYO:HND HND:TOY TOY:HND HND:KMQ KMQ:HND HND:NTQ NTQ:HND HND:HAC HAC:HND HND:OKJ OKJ:HND HND:HIJ HIJ:HND HND:IWK IWK:HND HND:UBJ UBJ:HND HND:TTJ TTJ:HND HND:YGJ YGJ:HND HND:IWJ IWJ:HND HND:TKS TKS:HND HND:TAK TAK:HND HND:MYJ MYJ:HND HND:KCZ KCZ:HND HND:HSG HSG:HND HND:OIT OIT:HND HND:KMJ KMJ:HND HND:NGS NGS:HND HND:KMI KMI:HND HND:KOJ KOJ:HND HND:OKA OKA:HND HND:MMY MMY:HND HND:ISG ISG:HND NRT:ITM ITM:NRT NRT:NGO NGO:NRT NRT:CTS CTS:NRT ITM:CTS CTS:ITM ITM:FUK FUK:ITM ITM:KUH KUH:ITM ITM:HKD HKD:ITM ITM:AOJ AOJ:ITM ITM:AXT AXT:ITM ITM:SDJ SDJ:ITM ITM:FKS FKS:ITM ITM:KIJ KIJ:ITM ITM:IWJ IWJ:ITM ITM:MYJ MYJ:ITM ITM:KCZ KCZ:ITM ITM:OIT OIT:ITM ITM:KMJ KMJ:ITM ITM:NGS NGS:ITM ITM:KMI KMI:ITM ITM:KOJ KOJ:ITM ITM:OKA OKA:ITM ITM:MMY MMY:ITM ITM:ISG ISG:ITM KIX:CTS CTS:KIX KIX:OKA OKA:KIX KIX:MMY MMY:KIX KIX:ISG ISG:KIX UKB:CTS CTS:UKB NGO:CTS CTS:NGO NGO:FUK FUK:NGO NGO:MMB MMB:NGO NGO:AKJ AKJ:NGO NGO:HKD HKD:NGO NGO:SDJ SDJ:NGO NGO:NGS NGS:NGO NGO:KMI KMI:NGO NGO:KOJ KOJ:NGO NGO:OKA OKA:NGO NGO:MMY MMY:NGO NGO:ISG ISG:NGO FSZ:CTS CTS:FSZ FSZ:OKA OKA:FSZ CTS:FUK FUK:CTS CTS:WKJ WKJ:CTS CTS:RIS RIS:CTS CTS:MMB MMB:CTS CTS:SHB SHB:CTS CTS:KUH KUH:CTS CTS:HKD HKD:CTS CTS:AOJ AOJ:CTS CTS:AXT AXT:CTS CTS:SDJ SDJ:CTS CTS:FKS FKS:CTS CTS:KIJ KIJ:CTS CTS:TOY TOY:CTS CTS:KMQ KMQ:CTS CTS:OKJ OKJ:CTS CTS:HIJ HIJ:CTS SDJ:OKA OKA:SDJ KMQ:FUK FUK:KMQ HIJ:OKA OKA:HIJ IWK:OKA OKA:IWK TAK:OKA OKA:TAK MYJ:OKA OKA:MYJ FUK:TSJ TSJ:FUK FUK:FUJ FUJ:FUK FUK:KMI KMI:FUK FUK:OKA OKA:FUK KMJ:OKA OKA:KMJ OKA:MMY MMY:OKA OKA:ISG ISG:OKA MMY:ISG ISG:MMY`.split(" ");
  const existing = new Set(window.AIRLINE_DATA.NH.map(route => `${route.origin}:${route.iata}`));
  specs.forEach(spec => {
    const [origin,iata] = spec.split(":"); const key = `${origin}:${iata}`;
    if (existing.has(key)) return;
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`NH domestic airport metadata missing: ${iata}`);
    window.AIRLINE_DATA.NH.push({ iata, ...airport, frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin, airline:"NH", alliance:"Star Alliance", status:"ACTIVE", nonstop:true, stops:[] });
    existing.add(key);
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1287）", error); }

// ─── 法國航空 AF：補齊 2026 年現役歐洲／區域客運航點 ──────────────────────
// 以 AF 官方 2026 航網公告及當期航點清單交叉整理；僅含 AF 實際承運的
// ACTIVE／SEASONAL 航線。班號與頻率未逐條核實，依資料政策保留空值。
try {
window.applyAirFranceMinimalRoutes = () => {
  [
    ["BEL", "貝倫", "Val de Cans International Airport", "Brazil", 1.3793, -48.4762, "SOUTH_AMERICA"],
    ["SPU", "斯普利特", "Split Airport", "Croatia", 43.5389, 16.298, "EUROPE"],
    ["KTT", "基蒂萊", "Kittilä Airport", "Finland", 67.701, 24.8468, "EUROPE"],
    ["AJA", "阿雅克肖", "Ajaccio Napoleon Bonaparte Airport", "France", 41.9236, 8.8029, "EUROPE"],
    ["BIA", "巴斯蒂亞", "Bastia – Poretta Airport", "France", 42.5527, 9.4837, "EUROPE"],
    ["BIQ", "比亞里茲", "Biarritz Pays Basque Airport", "France", 43.4684, -1.5233, "EUROPE"],
    ["BES", "布雷斯特", "Brest Bretagne Airport", "France", 48.4479, -4.4185, "EUROPE"],
    ["CFR", "康城", "Caen – Carpiquet Airport", "France", 49.1733, -0.45, "EUROPE"],
    ["CLY", "卡爾維", "Calvi – Sainte-Catherine Airport", "France", 42.5308, 8.7932, "EUROPE"],
    ["CFE", "克萊蒙費朗", "Clermont-Ferrand Auvergne Airport", "France", 45.7867, 3.1692, "EUROPE"],
    ["FSC", "菲加里", "Figari Sud-Corse Airport", "France", 41.5006, 9.0978, "EUROPE"],
    ["MPL", "蒙彼利埃", "Montpellier–Méditerranée Airport", "France", 43.5762, 3.963, "EUROPE"],
    ["NTE", "南特", "Nantes Atlantique Airport", "France", 47.1532, -1.6107, "EUROPE"],
    ["PUF", "波城", "Pau Pyrénées Airport", "France", 43.38, -0.4186, "EUROPE"],
    ["RNS", "雷恩", "Rennes–Saint-Jacques Airport", "France", 48.0695, -1.7348, "EUROPE"],
    ["HER", "伊拉克利翁", "Heraklion International Airport", "Greece", 35.3397, 25.1803, "EUROPE"],
    ["RHO", "羅德島", "Rhodes International Airport", "Greece", 36.4054, 28.0862, "EUROPE"],
    ["ORK", "科克", "Cork Airport", "Ireland", 51.8413, -8.4911, "EUROPE"],
    ["CAG", "卡利亞里", "Cagliari Elmas Airport", "Italy", 39.2515, 9.0543, "EUROPE"],
    ["FLR", "佛羅倫斯", "Florence Airport", "Italy", 43.81, 11.2051, "EUROPE"],
    ["LIN", "米蘭利納特", "Milan Linate Airport", "Italy", 45.4451, 9.2767, "EUROPE"],
    ["OLB", "奧爾比亞", "Olbia Costa Smeralda Airport", "Italy", 40.8987, 9.5176, "EUROPE"],
    ["VRN", "維羅納", "Verona Villafranca Airport", "Italy", 45.3957, 10.8885, "EUROPE"],
    ["TNR", "安塔那那利佛", "Ivato International Airport", "Madagascar", -18.7969, 47.4788, "AFRICA"],
    ["RBA", "拉巴特", "Rabat–Salé Airport", "Morocco", 34.0515, -6.7515, "AFRICA"],
    ["TNG", "丹吉爾", "Tangier Ibn Battouta Airport", "Morocco", 35.7269, -5.9169, "AFRICA"],
    ["BGO", "卑爾根", "Bergen Airport, Flesland", "Norway", 60.2934, 5.2181, "EUROPE"],
    ["TOS", "特羅姆瑟", "Tromsø Airport, Langnes", "Norway", 69.6833, 18.9189, "EUROPE"],
    ["FAO", "法魯", "Faro Airport", "Portugal", 37.0144, -7.9659, "EUROPE"],
    ["SXM", "荷屬聖馬丁", "Princess Juliana International Airport", "Sint Maarten", 18.041, -63.1089, "NORTH_AMERICA"],
    ["IBZ", "伊比薩", "Ibiza Airport", "Spain", 38.8729, 1.3731, "EUROPE"],
    ["TFS", "特內里費南", "Tenerife South Airport", "Spain", 28.0445, -16.5725, "EUROPE"],
    ["NCL", "紐卡斯爾", "Newcastle International Airport", "UK", 55.0375, -1.6917, "EUROPE"],
  ].forEach(([iata, city, airportName, country, lat, lon, region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat,lon], region };
  });

  const routeSpecs = [
    ["CDG", "TIA", "ACTIVE"], ["CDG", "ALG", "ACTIVE"], ["CDG", "ORN", "ACTIVE"], ["CDG", "NBJ", "ACTIVE"], ["CDG", "EVN", "ACTIVE"], ["CDG", "VIE", "ACTIVE"],
    ["CDG", "BEL", "ACTIVE"], ["CDG", "DBV", "SEASONAL"], ["CDG", "SPU", "SEASONAL"], ["CDG", "ZAG", "ACTIVE"], ["CDG", "PRG", "ACTIVE"], ["CDG", "BLL", "ACTIVE"], ["CDG", "CPH", "ACTIVE"],
    ["CDG", "JIB", "ACTIVE"], ["CDG", "CAI", "ACTIVE"], ["CDG", "HEL", "ACTIVE"], ["CDG", "KTT", "SEASONAL"], ["CDG", "RVN", "SEASONAL"],
    ["ORY", "AJA", "ACTIVE"], ["ORY", "BIA", "ACTIVE"], ["ORY", "CLY", "ACTIVE"], ["ORY", "FSC", "ACTIVE"], ["CDG", "BIQ", "ACTIVE"], ["CDG", "BOD", "ACTIVE"], ["CDG", "BES", "ACTIVE"], ["CDG", "CFR", "ACTIVE"], ["CDG", "CFE", "ACTIVE"], ["CDG", "LYS", "ACTIVE"], ["CDG", "MRS", "ACTIVE"], ["CDG", "MPL", "ACTIVE"], ["CDG", "NTE", "ACTIVE"], ["CDG", "NCE", "ACTIVE"], ["CDG", "PUF", "ACTIVE"], ["CDG", "RNS", "ACTIVE"], ["CDG", "TLS", "ACTIVE"],
    ["CDG", "BER", "ACTIVE"], ["CDG", "DUS", "ACTIVE"], ["CDG", "FRA", "ACTIVE"], ["CDG", "HAM", "ACTIVE"], ["CDG", "HAJ", "ACTIVE"], ["CDG", "MUC", "ACTIVE"], ["CDG", "NUE", "ACTIVE"],
    ["CDG", "ATH", "ACTIVE"], ["CDG", "HER", "SEASONAL"], ["CDG", "JMK", "SEASONAL"], ["CDG", "RHO", "SEASONAL"], ["CDG", "JTR", "SEASONAL"], ["CDG", "CKY", "ACTIVE"], ["CDG", "BUD", "ACTIVE"], ["CDG", "ORK", "ACTIVE"], ["CDG", "DUB", "ACTIVE"],
    ["CDG", "BRI", "ACTIVE"], ["CDG", "BLQ", "ACTIVE"], ["CDG", "CAG", "SEASONAL"], ["CDG", "CTA", "ACTIVE"], ["CDG", "FLR", "ACTIVE"], ["CDG", "LIN", "ACTIVE"], ["CDG", "MXP", "ACTIVE"], ["CDG", "NAP", "ACTIVE"], ["CDG", "OLB", "SEASONAL"], ["CDG", "PMO", "ACTIVE"], ["CDG", "FCO", "ACTIVE"], ["CDG", "TRN", "ACTIVE"], ["CDG", "VCE", "ACTIVE"], ["CDG", "VRN", "ACTIVE"],
    ["CDG", "TNR", "ACTIVE"], ["CDG", "MLA", "ACTIVE"], ["CDG", "NKC", "ACTIVE"], ["CDG", "MRU", "ACTIVE"], ["CDG", "CMN", "ACTIVE"], ["CDG", "RAK", "ACTIVE"], ["CDG", "RBA", "ACTIVE"], ["CDG", "TNG", "ACTIVE"], ["CDG", "AMS", "ACTIVE"], ["CDG", "LOS", "ACTIVE"],
    ["CDG", "BGO", "ACTIVE"], ["CDG", "OSL", "ACTIVE"], ["CDG", "TOS", "SEASONAL"], ["CDG", "KRK", "ACTIVE"], ["CDG", "WAW", "ACTIVE"], ["CDG", "FAO", "SEASONAL"], ["CDG", "LIS", "ACTIVE"], ["CDG", "OPO", "ACTIVE"], ["CDG", "OTP", "ACTIVE"], ["CDG", "DSS", "ACTIVE"], ["CDG", "SXM", "SEASONAL"], ["CDG", "LJU", "ACTIVE"],
    ["CDG", "BCN", "ACTIVE"], ["CDG", "BIO", "ACTIVE"], ["CDG", "IBZ", "SEASONAL"], ["CDG", "MAD", "ACTIVE"], ["CDG", "AGP", "ACTIVE"], ["CDG", "PMI", "SEASONAL"], ["CDG", "SVQ", "ACTIVE"], ["CDG", "TFS", "SEASONAL"], ["CDG", "VLC", "ACTIVE"], ["CDG", "GOT", "ACTIVE"], ["CDG", "ARN", "ACTIVE"], ["CDG", "GVA", "ACTIVE"], ["CDG", "ZRH", "ACTIVE"], ["CDG", "TUN", "ACTIVE"], ["CDG", "IST", "ACTIVE"],
    ["CDG", "BHX", "ACTIVE"], ["CDG", "EDI", "ACTIVE"], ["CDG", "LGW", "ACTIVE"], ["CDG", "LHR", "ACTIVE"], ["CDG", "MAN", "ACTIVE"], ["CDG", "NCL", "ACTIVE"],
  ];

  routeSpecs.forEach(([origin, iata, status]) => {
    if (window.AIRLINE_DATA.AF.some(route => route.origin === origin && route.iata === iata)) return;
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`AF route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.AF.push({
      iata,
      ...airport,
      frequency:null,
      frequencyType:"weekly",
      lastUpdated:"2026-09",
      flightNumbers:[],
      origin,
      airline:"AF",
      alliance:"SkyTeam",
      status,
      nonstop:true,
      stops:[],
    });
  });
};
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1318）", error); }

// ─── 國泰航空 CX：香港出發實際承運客運航線 ────────────────────────────────
// 依 2026-08 官方航點與班表整理；不含純貨運、HK Express 或其他聯營承運航班。
try {
(() => {
  const routeGroups = [
    ["ACTIVE", [
      "PEK", "CTU", "CKG", "FOC", "CAN", "HAK", "HGH", "NKG", "NGB", "TAO",
      "PVG", "SHA", "URC", "WNZ", "WUH", "XMN", "XIY", "CGO", "CSX",
      "TPE", "KHH",
      "FUK", "NGO", "KIX", "CTS", "HND", "NRT", "ICN",
      "DPS", "CGK", "SUB", "KUL", "PEN", "SIN", "BKK", "HKT", "KTI", "MNL",
      "CEB", "HAN", "SGN",
      "DAC", "BLR", "MAA", "DEL", "HYD", "BOM", "KTM", "CMB",
      "DXB", "RUH", "JNB",
      "BNE", "MEL", "PER", "SYD", "AKL",
      "BRU", "CDG", "FRA", "MUC", "AMS", "MXP", "BCN", "MAD", "ZRH", "LHR", "MAN",
      "YYZ", "YVR", "BOS", "ORD", "DFW", "LAX", "JFK", "SFO", "SEA"
    ]],
    ["SEASONAL", ["ADL", "CNS", "CHC", "FCO"]],
    ["SUSPENDED", ["TLV"]],
  ];

  window.AIRLINE_DATA.CX = routeGroups.flatMap(([status, destinations]) =>
    destinations.map(iata => {
      const airport = window.AIRPORT_MASTER[iata];
      if (!airport) throw new Error(`CX route airport missing from AIRPORT_MASTER: ${iata}`);
      return {
        iata,
        ...airport,
        frequency: iata === "SEA" ? 5 : null,
        frequencyType: "weekly",
        lastUpdated: "2026-08",
        flightNumbers: iata === "SEA" ? ["CX852"] : [],
        origin: "HKG",
        airline: "CX",
        alliance: "oneworld",
        nonstop: true,
        status,
      };
    })
  );

  window.AIRLINE_DATA.CX.push({
    iata: "HRB",
    city: "哈爾濱",
    airportName: "Harbin Taiping International Airport",
    country: "China",
    coords: [45.6234, 126.25],
    region: "CHINA",
    frequency: 4,
    frequencyType: "weekly",
    lastUpdated: "2026-12",
    flightNumbers: ["CX908", "CX941"],
    origin: "HKG",
    airline: "CX",
    alliance: "oneworld",
    nonstop: true,
    status: "SCHEDULED",
    effectiveDate: "2027-01-08",
  });

  const madRoute = window.AIRLINE_DATA.CX.find(route => route.origin === "HKG" && route.iata === "MAD");
  if (!madRoute) throw new Error("CX HKG-MAD route missing");
  madRoute.frequency = 7;
  madRoute.lastUpdated = "2026-12";
  madRoute.flightNumbers = ["CX298", "CX297", "CX372", "CX315"];
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1394）", error); }

// ─── 廈門航空 MF：三大基地國際／地區直飛航線 ─────────────────────────────
// 依 2026-08 班表整理；同一航點由不同基地出發時保留為獨立航線。
try {
(() => {
  const routeGroups = [
    ["XMN", "ACTIVE", [
      "NRT", "KTI", "MFM", "ICN", "TPE", "TSA", "KHH", "BKK", "SIN", "KUL", "PEN",
      "MNL", "HAN", "SGN", "VTE", "CGK", "DPS", "AMS", "CDG", "LAX", "YVR", "SYD", "MEL"
    ]],
    ["XMN", "SEASONAL", ["KIX", "BKI", "DOH", "JFK"]],
    ["XMN", "SCHEDULED", ["LHR"], "2026-09-06"],
    ["FOC", "ACTIVE", [
      "NRT", "KTI", "HKG", "MFM", "ICN", "TPE", "TSA", "KHH", "SIN", "KUL", "BKI",
      "HAN", "CGK", "SUB", "AMS", "JFK"
    ]],
    ["FOC", "SEASONAL", ["NGO", "KIX", "MNL"]],
    ["HGH", "ACTIVE", ["TPE", "MFM", "KUL", "SIN", "MNL"]],
    ["HGH", "SEASONAL", ["KIX", "SGN"]],
  ];

  window.AIRLINE_DATA.MF = routeGroups.flatMap(([origin, status, destinations, effectiveDate]) =>
    destinations.map(iata => {
      const airport = window.AIRPORT_MASTER[iata];
      if (!airport) throw new Error(`MF route airport missing from AIRPORT_MASTER: ${iata}`);
      return {
        iata,
        ...airport,
        frequency: null,
        frequencyType: "weekly",
        lastUpdated: "2026-08",
        flightNumbers: [],
        origin,
        airline: "MF",
        alliance: "SkyTeam",
        nonstop: true,
        status,
        ...(effectiveDate ? { effectiveDate } : {}),
      };
    })
  );
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1461）", error); }

// ── 廈門航空 MF：XMN 出發之福州／杭州航線（已確認班機號，獨立於上方群組式資料）──
try {
window.AIRLINE_DATA.MF.push(
  { iata:"FOC", city:"福州", airportName:"Fuzhou Changle International Airport", country:"China", coords:[25.9352,119.663], region:"CHINA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MF8579","MF2911"], origin:"XMN", airline:"MF", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
  { iata:"HGH", city:"杭州", airportName:"Hangzhou Xiaoshan International Airport", country:"China", coords:[30.2295,120.4344], region:"CHINA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:["MF8595","MF8596"], origin:"XMN", airline:"MF", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] }
);
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1501）", error); }

// ─── 土耳其航空 TK：IST 出發國際直飛航線（不含土耳其國內線）─────────────
// 依 2026-08 航網整理；季節航點標為 SEASONAL，大洋洲無 IST 直飛故不列入。
try {
[
  ["ALP", "阿勒坡", "Aleppo International Airport", "Syria", 36.1813, 37.2269, "MIDDLE_EAST"],
  ["ABJ", "阿必尚", "Félix-Houphouët-Boigny International Airport", "Côte d'Ivoire", 5.2614, -3.9263, "AFRICA"],
  ["ABV", "阿布加", "Nnamdi Azikiwe International Airport", "Nigeria", 9.0068, 7.2632, "AFRICA"],
  ["ACC", "阿克拉", "Kotoka International Airport", "Ghana", 5.6052, -0.1668, "AFRICA"],
  ["AQJ", "阿卡巴", "King Hussein International Airport", "Jordan", 29.6116, 35.0181, "MIDDLE_EAST"],
  ["ASB", "阿什哈巴德", "Ashgabat International Airport", "Turkmenistan", 37.9868, 58.361, "CENTRAL_ASIA"],
  ["ASM", "阿斯馬拉", "Asmara International Airport", "Eritrea", 15.2919, 38.9107, "AFRICA"],
  ["BEG", "貝爾格勒", "Belgrade Nikola Tesla Airport", "Serbia", 44.8184, 20.3091, "EUROPE"],
  ["BEN", "班加西", "Benina International Airport", "Libya", 32.0968, 20.2695, "AFRICA"],
  ["BER", "柏林", "Berlin Brandenburg Airport", "Germany", 52.3617, 13.5023, "EUROPE"],
  ["BGW", "巴格達", "Baghdad International Airport / New Al Muthana Air Base", "Iraq", 33.2625, 44.2346, "MIDDLE_EAST"],
  ["BHK", "布哈拉", "Bukhara International Airport", "Uzbekistan", 39.7753, 64.4823, "CENTRAL_ASIA"],
  ["BHX", "伯明罕", "Birmingham Airport", "UK", 52.4539, -1.748, "EUROPE"],
  ["BIO", "畢爾包", "Bilbao Airport", "Spain", 43.3011, -2.9106, "EUROPE"],
  ["BJL", "班竹", "Banjul International Airport", "Gambia", 13.338, -16.6522, "AFRICA"],
  ["BLL", "比隆", "Billund Airport", "Denmark", 55.7403, 9.157, "EUROPE"],
  ["BLQ", "波隆那", "Bologna Guglielmo Marconi Airport", "Italy", 44.5354, 11.2887, "EUROPE"],
  ["BOD", "波爾多", "Bordeaux–Mérignac Airport", "France", 44.8287, -0.7154, "EUROPE"],
  ["BOG", "波哥大", "El Dorado International Airport", "Colombia", 4.7016, -74.1469, "SOUTH_AMERICA"],
  ["BRE", "不來梅", "Bremen Airport", "Germany", 53.0468, 8.7893, "EUROPE"],
  ["BRI", "巴里", "Bari Karol Wojtyła International Airport", "Italy", 41.1389, 16.7606, "EUROPE"],
  ["BSL", "巴塞爾", "EuroAirport Basel–Mulhouse–Freiburg", "France", 47.6007, 7.5211, "EUROPE"],
  ["BSR", "巴斯拉", "Basra International Airport", "Iraq", 30.5491, 47.6621, "MIDDLE_EAST"],
  ["BSZ", "比什凱克", "Manas International Airport", "Kyrgyzstan", 43.0613, 74.4776, "CENTRAL_ASIA"],
  ["BUS", "巴統", "Alexander Kartveli Batumi International Airport", "Georgia", 41.6094, 41.6003, "MIDDLE_EAST"],
  ["CCS", "卡拉卡斯", "Maiquetía Simón Bolívar International Airport", "Venezuela", 10.6022, -66.9912, "SOUTH_AMERICA"],
  ["CGN", "科隆", "Cologne Bonn Airport", "Germany", 50.8659, 7.1427, "EUROPE"],
  ["CKY", "科納克里", "Ahmed Sékou Touré International Airport", "Guinea", 9.5769, -13.612, "AFRICA"],
  ["CLJ", "克盧日-納波卡", "Avram Iancu Cluj International Airport", "Romania", 46.786, 23.6857, "EUROPE"],
  ["CND", "康斯坦察", "Mihail Kogălniceanu International Airport", "Romania", 44.3622, 28.4883, "EUROPE"],
  ["COO", "柯多努", "Cotonou Cadjehoun International Airport", "Benin", 6.3572, 2.3843, "AFRICA"],
  ["CPT", "開普敦", "Cape Town International Airport", "South Africa", -33.974, 18.6043, "AFRICA"],
  ["CTA", "卡塔尼亞", "Catania-Fontanarossa Airport", "Italy", 37.4668, 15.0664, "EUROPE"],
  ["CUN", "坎昆", "Cancún International Airport", "Mexico", 21.0408, -86.8735, "NORTH_AMERICA"],
  ["CZL", "君士坦丁", "Mohamed Boudiaf International Airport", "Algeria", 36.276, 6.6204, "AFRICA"],
  ["DAR", "達累斯薩拉姆", "Julius Nyerere International Airport", "Tanzania", -6.8735, 39.2073, "AFRICA"],
  ["DBV", "杜布羅夫尼克", "Dubrovnik Ruđer Bošković Airport", "Croatia", 42.5622, 18.2655, "EUROPE"],
  ["DEN", "丹佛", "Denver International Airport", "USA", 39.86, -104.6738, "NORTH_AMERICA"],
  ["DLA", "杜阿拉", "Douala International Airport", "Cameroon", 4.0061, 9.7195, "AFRICA"],
  ["DSS", "達卡", "Blaise Diagne International Airport", "Senegal", 14.6709, -17.0728, "AFRICA"],
  ["DTW", "底特律", "Detroit Metropolitan Wayne County Airport", "USA", 42.2138, -83.3538, "NORTH_AMERICA"],
  ["DYU", "杜尚別", "Dushanbe International Airport", "Tajikistan", 38.5437, 68.823, "CENTRAL_ASIA"],
  ["EBB", "恩德培", "Entebbe International Airport", "Uganda", 0.0424, 32.4435, "AFRICA"],
  ["EBL", "艾比爾", "Erbil International Airport", "Iraq", 36.236, 43.9466, "MIDDLE_EAST"],
  ["ECN", "北賽普勒斯厄爾詹", "Ercan International Airport", "Cyprus", 35.1531, 33.5074, "MIDDLE_EAST"],
  ["EDI", "愛丁堡", "Edinburgh Airport", "UK", 55.9501, -3.3723, "EUROPE"],
  ["EWR", "紐華克", "Newark Liberty International Airport", "USA", 40.6894, -74.1705, "NORTH_AMERICA"],
  ["FEG", "費爾干納", "Fergana International Airport", "Uzbekistan", 40.3588, 71.745, "CENTRAL_ASIA"],
  ["FIH", "金夏沙", "Ndjili International Airport", "DR Congo", -4.3857, 15.4446, "AFRICA"],
  ["GOT", "哥德堡", "Göteborg Landvetter Airport", "Sweden", 57.6628, 12.2798, "EUROPE"],
  ["GRU", "聖保羅", "São Paulo/Guarulhos–Governor André Franco Montoro International Airport", "Brazil", -23.4313, -46.47, "SOUTH_AMERICA"],
  ["HAJ", "漢諾威", "Hannover Airport", "Germany", 52.4611, 9.6851, "EUROPE"],
  ["HAM", "漢堡", "Hamburg Helmut Schmidt Airport", "Germany", 53.6304, 9.9882, "EUROPE"],
  ["HAV", "哈瓦那", "José Martí International Airport", "Cuba", 22.9892, -82.4091, "NORTH_AMERICA"],
  ["HEL", "赫爾辛基", "Helsinki Vantaa Airport", "Finland", 60.3184, 24.9633, "EUROPE"],
  ["IFN", "伊斯法罕", "Isfahan Shahid Beheshti International Airport", "Iran", 32.7551, 51.8839, "SOUTH_ASIA"],
  ["IKA", "德黑蘭", "Imam Khomeini International Airport", "Iran", 35.4161, 51.1522, "SOUTH_ASIA"],
  ["ISU", "蘇萊曼尼亞", "Jalal Talabani International Airport", "Iraq", 35.5605, 45.3151, "MIDDLE_EAST"],
  ["JIB", "吉布地", "Djibouti-Ambouli Airport", "Djibouti", 11.5473, 43.1595, "AFRICA"],
  ["JRO", "吉力馬札羅", "Kilimanjaro International Airport", "Tanzania", -3.427, 37.0735, "AFRICA"],
  ["JUB", "朱巴", "Juba International Airport", "South Sudan", 4.872, 31.6011, "AFRICA"],
  ["KGL", "基加利", "Kigali International Airport", "Rwanda", -1.9686, 30.1395, "AFRICA"],
  ["LBV", "利伯維爾", "Libreville Leon M'ba International Airport", "Gabon", 0.459, 9.4121, "AFRICA"],
  ["LEJ", "萊比錫", "Leipzig/Halle Airport", "Germany", 51.4207, 12.2327, "EUROPE"],
  ["LJU", "盧布爾雅那", "Ljubljana Jože Pučnik Airport", "Slovenia", 46.2237, 14.4576, "EUROPE"],
  ["LOS", "拉哥斯", "Murtala Muhammed International Airport", "Nigeria", 6.5774, 3.3212, "AFRICA"],
  ["LYS", "里昂", "Lyon Saint-Exupéry Airport", "France", 45.726, 5.0901, "EUROPE"],
  ["MBA", "蒙巴薩", "Moi International Airport", "Kenya", -4.0348, 39.5942, "AFRICA"],
  ["MEX", "墨西哥城", "Mexico City Benito Juárez International Airport", "Mexico", 19.4358, -99.0703, "NORTH_AMERICA"],
  ["MGQ", "摩加迪休", "Aden Adde International Airport", "Somalia", 2.0144, 45.3047, "AFRICA"],
  ["MHD", "馬什哈德", "Mashhad International Airport", "Iran", 36.2348, 59.6429, "SOUTH_ASIA"],
  ["MIA", "邁阿密", "Miami International Airport", "USA", 25.796, -80.2898, "NORTH_AMERICA"],
  ["MJI", "的黎波里", "Mitiga International Airport", "Libya", 32.8918, 13.2879, "AFRICA"],
  ["MLA", "馬爾他", "Malta International Airport", "Malta", 35.8459, 14.4915, "EUROPE"],
  ["MRA", "米蘇拉塔", "Misrata International Airport", "Libya", 32.325, 15.061, "AFRICA"],
  ["MRU", "模里西斯", "Sir Seewoosagur Ramgoolam International Airport", "Mauritius", -20.4302, 57.6836, "AFRICA"],
  ["MSQ", "明斯克", "Minsk National Airport", "Belarus", 53.8881, 28.04, "EUROPE"],
  ["NAP", "拿坡里", "Naples International Airport", "Italy", 40.886, 14.2908, "EUROPE"],
  ["NBJ", "羅安達", "Dr. Antonio Agostinho Neto International Airport", "Angola", -9.0507, 13.4991, "AFRICA"],
  ["NDJ", "恩賈梅納", "N'Djamena International Airport", "Chad", 12.1337, 15.034, "AFRICA"],
  ["NIM", "尼阿美", "Diori Hamani International Airport", "Niger", 13.4815, 2.1836, "AFRICA"],
  ["NJF", "納傑夫", "Al Najaf International Airport", "Iraq", 31.9911, 44.405, "MIDDLE_EAST"],
  ["NQZ", "阿斯塔納", "Nursultan Nazarbayev International Airport", "Kazakhstan", 51.027, 71.4671, "CENTRAL_ASIA"],
  ["NKC", "諾克少", "Nouakchott–Oumtounsy International Airport", "Mauritania", 18.31, -15.9697, "AFRICA"],
  ["NSI", "雅溫得", "Yaoundé Nsimalen International Airport", "Cameroon", 3.7226, 11.5533, "AFRICA"],
  ["NUE", "紐倫堡", "Nuremberg Airport", "Germany", 49.4987, 11.0781, "EUROPE"],
  ["OHD", "奧赫里德", "Ohrid St. Paul the Apostle Airport", "North Macedonia", 41.18, 20.7423, "EUROPE"],
  ["OPO", "波多", "Francisco de Sá Carneiro Airport", "Portugal", 41.2481, -8.6814, "EUROPE"],
  ["ORN", "奧蘭", "Oran Es-Sénia (Ahmed Ben Bella) International Airport", "Algeria", 35.6206, -0.6225, "AFRICA"],
  ["OSL", "奧斯陸", "Oslo-Gardermoen International Airport", "Norway", 60.1939, 11.1004, "EUROPE"],
  ["OUA", "瓦加杜古", "Ouagadougou Thomas Sankara International Airport", "Burkina Faso", 12.3532, -1.5124, "AFRICA"],
  ["PMO", "巴勒摩", "Falcone–Borsellino Airport", "Italy", 38.176, 13.091, "EUROPE"],
  ["PNR", "黑角", "Antonio Agostinho-Neto International Airport", "Republic of the Congo", -4.816, 11.8866, "AFRICA"],
  ["PRN", "普里斯提納", "Priština Adem Jashari International Airport", "Kosovo", 42.5728, 21.0358, "EUROPE"],
  ["PTY", "巴拿馬城", "Tocumen International Airport", "Panama", 9.0714, -79.3835, "NORTH_AMERICA"],
  ["PZU", "蘇丹港", "Port Sudan New International Airport", "Sudan", 19.4346, 37.2341, "AFRICA"],
  ["RAK", "馬拉喀什", "Marrakesh Menara Airport", "Morocco", 31.6048, -8.0358, "AFRICA"],
  ["RIX", "里加", "Riga International Airport", "Latvia", 56.9208, 23.9707, "EUROPE"],
  ["RMO", "基希訥烏", "Chişinău International Airport", "Moldova", 46.9277, 28.9317, "EUROPE"],
  ["RVN", "羅瓦涅米", "Rovaniemi Airport", "Finland", 66.5633, 25.8298, "EUROPE"],
  ["SEZ", "塞席爾", "Seychelles International Airport", "Seychelles", -4.6743, 55.5218, "AFRICA"],
  ["SJJ", "塞拉耶佛", "Sarajevo International Airport", "Bosnia and Herzegovina", 43.8246, 18.3315, "EUROPE"],
  ["SKD", "撒馬爾罕", "Samarkand International Airport", "Uzbekistan", 39.7018, 66.9815, "CENTRAL_ASIA"],
  ["SKG", "塞薩洛尼基", "Thessaloniki Macedonia International Airport", "Greece", 40.5193, 22.97, "EUROPE"],
  ["SKP", "史高比耶", "Skopje International Airport", "North Macedonia", 41.9581, 21.6226, "EUROPE"],
  ["SOF", "索菲亞", "Sofia Airport", "Bulgaria", 42.6964, 23.4177, "EUROPE"],
  ["SSH", "沙姆沙伊赫", "Sharm El Sheikh International Airport", "Egypt", 27.9773, 34.3947, "AFRICA"],
  ["STN", "倫敦史坦斯特", "London Stansted Airport", "UK", 51.885, 0.235, "EUROPE"],
  ["STR", "斯圖加特", "Stuttgart Airport", "Germany", 48.6899, 9.222, "EUROPE"],
  ["SVQ", "塞維亞", "Seville Airport", "Spain", 37.418, -5.8931, "EUROPE"],
  ["SYZ", "設拉子", "Shiraz Shahid Dastghaib International Airport", "Iran", 29.5392, 52.5898, "SOUTH_ASIA"],
  ["SZG", "薩爾斯堡", "Salzburg Airport", "Austria", 47.7933, 13.0043, "EUROPE"],
  ["TBZ", "大不里士", "Tabriz International Airport", "Iran", 38.1339, 46.235, "SOUTH_ASIA"],
  ["TGD", "波德里查", "Podgorica Airport / Podgorica Golubovci Airbase", "Montenegro", 42.3594, 19.2519, "EUROPE"],
  ["TIA", "地拉那", "Tirana International Airport Mother Teresa", "Albania", 41.4147, 19.7206, "EUROPE"],
  ["TIF", "塔伊夫", "Taif International Airport", "Saudi Arabia", 21.4847, 40.5441, "MIDDLE_EAST"],
  ["TIV", "蒂瓦特", "Tivat Airport", "Montenegro", 42.4047, 18.7233, "EUROPE"],
  ["TLL", "塔林", "Lennart Meri Tallinn Airport", "Estonia", 59.4132, 24.8326, "EUROPE"],
  ["TLS", "土魯斯", "Toulouse-Blagnac Airport", "France", 43.6291, 1.3638, "EUROPE"],
  ["TRN", "杜林", "Turin Airport", "Italy", 45.2008, 7.6496, "EUROPE"],
  ["TSR", "蒂米什瓦拉", "Timișoara Traian Vuia International Airport", "Romania", 45.8099, 21.3379, "EUROPE"],
  ["UGC", "烏爾根奇", "Urgench International Airport", "Uzbekistan", 41.5827, 60.6434, "CENTRAL_ASIA"],
  ["VAR", "瓦爾納", "Varna Airport", "Bulgaria", 43.2321, 27.8251, "EUROPE"],
  ["VKO", "莫斯科伏努科沃", "Vnukovo International Airport", "Russia", 55.5915, 37.2615, "EUROPE"],
  ["VLC", "瓦倫西亞", "Valencia Airport", "Spain", 39.4892, -0.481, "EUROPE"],
  ["VNO", "維爾紐斯", "Vilnius International Airport", "Lithuania", 54.6341, 25.2858, "EUROPE"],
  ["YNB", "延布", "Prince Abdulmohsen Bin Abdulaziz International Airport", "Saudi Arabia", 24.1442, 38.0634, "MIDDLE_EAST"],
  ["YUL", "蒙特婁", "Montreal / Pierre Elliott Trudeau International Airport", "Canada", 45.4678, -73.7423, "NORTH_AMERICA"],
  ["ZAG", "薩格勒布", "Zagreb Franjo Tuđman International Airport", "Croatia", 45.7429, 16.0688, "EUROPE"],
].forEach(([iata, city, airportName, country, lat, lon, region]) => {
  if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat,lon], region };
});
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1508）", error); }

// MU and wholly-owned Shanghai Airlines (FM) share one selector in the UI.
// Keep one record per origin/destination and merge both carriers' operating
// flight numbers into that record. Unknown numbers are deliberately left blank
// instead of storing a codeshare or an unverified timetable number.
try {
(() => {
  const routeSpecs = [
    // Shanghai Pudong / Shanghai Airlines gaps and operating-flight numbers.
    ["PVG","BKI","ACTIVE",null,["FM867"]],
    ["PVG","PEN","ACTIVE",null,["FM877"]],
    ["PVG","HKT","ACTIVE",null,["FM831","FM857","FM875"]],
    ["PVG","HKG","ACTIVE",null,["FM811"]],
    ["PVG","MFM","ACTIVE",null,["FM805"]],
    ["PVG","ICN","ACTIVE",null,["FM827"]],
    ["PVG","KUL","ACTIVE",null,["FM7221","FM7265"]],
    ["PVG","BKK","ACTIVE",null,["FM833","FM839","FM841","FM847","FM853","FM855"]],

    // Shanghai Hongqiao international services.
    ["SHA","HND","ACTIVE",14,["MU537","FM815"]],
    ["SHA","HKG","ACTIVE",21,["MU721","MU5017","FM809"]],
    ["SHA","MFM","ACTIVE",21,["MU239","MU2055","FM817"]],

    // Ningbo / Shanghai Airlines seasonal European service.
    ["NGB","BUD","SEASONAL",2,["FM897"]],

    // Xi'an MU/FM international services.
    ["XIY","MXP","SEASONAL",3,["MU5013"]],
    ["XIY","SVO","SEASONAL",null,["MU5009"]],
    ["XIY","HKG","ACTIVE",null,[]],
    ["XIY","ICN","SEASONAL",null,[]],
    ["XIY","SIN","SEASONAL",null,[]],
    ["XIY","HAN","SEASONAL",null,[]],
    ["XIY","PQC","SEASONAL",null,[]],
    ["XIY","TAS","SEASONAL",3,["MU855"]],
    ["XIY","BUD","SEASONAL",1,["FM891"]],

    // Kunming international services missing from the earlier destination-only set.
    ["KMG","KTI","ACTIVE",null,[]],
    ["KMG","HKG","ACTIVE",null,[]],
    ["KMG","VTE","ACTIVE",null,[]],
    ["KMG","KUL","ACTIVE",null,[]],
    ["KMG","MLE","SEASONAL",null,[]],
    ["KMG","SIN","ACTIVE",null,[]],
    ["KMG","ICN","ACTIVE",null,[]],
    ["KMG","CMB","SEASONAL",null,[]],
    ["KMG","BKK","ACTIVE",null,[]],
    ["KMG","CNX","ACTIVE",null,[]],
    ["KMG","HAN","ACTIVE",null,[]],
    ["KMG","SGN","ACTIVE",null,[]],

    // Wuhan international services.
    ["WUH","HKG","ACTIVE",null,[]],
    ["WUH","KTI","SEASONAL",null,[]],
    ["WUH","HAN","SEASONAL",null,[]],
    ["WUH","VTE","SEASONAL",null,[]],
    ["WUH","KUL","ACTIVE",null,[]],
    ["WUH","SIN","SEASONAL",null,[]],
    ["WUH","BKK","ACTIVE",null,[]],
    ["WUH","SYD","SEASONAL",null,[]],

    // Nanjing international services (Taiwan routes already exist above).
    ["NKG","MEL","ACTIVE",null,[]],
    ["NKG","SYD","ACTIVE",null,[]],
    ["NKG","CDG","ACTIVE",null,[]],
    ["NKG","HKG","ACTIVE",null,[]],
    ["NKG","MFM","ACTIVE",null,[]],
    ["NKG","KUL","ACTIVE",null,[]],
    ["NKG","SIN","ACTIVE",null,[]],
    ["NKG","PUS","SEASONAL",null,[]],
    ["NKG","ICN","ACTIVE",null,[]],
    ["NKG","BKK","ACTIVE",null,[]],
    ["NKG","SGN","ACTIVE",null,[]],
  ];

  const routes = window.AIRLINE_DATA.MU;
  routeSpecs.forEach(([origin, iata, status, frequency, flightNumbers]) => {
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`MU/FM route airport missing from AIRPORT_MASTER: ${iata}`);

    const existing = routes.find(route => route.origin === origin && route.iata === iata);
    if (existing) {
      existing.flightNumbers = [...new Set([...(existing.flightNumbers || []), ...flightNumbers])];
      existing.lastUpdated = "2026-08";
      existing.status = status;
      existing.nonstop = true;
      existing.stops = [];
      if (frequency !== null) existing.frequency = frequency;
      return;
    }

    routes.push({
      iata,
      ...airport,
      frequency,
      frequencyType:"weekly",
      lastUpdated:"2026-08",
      flightNumbers,
      origin,
      airline:"MU",
      alliance:"SkyTeam",
      status,
      nonstop:true,
      stops:[],
    });
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1646）", error); }

// EY self-operated routes and announced services audited in August 2026.
// SEZ is intentionally excluded: the AUH service is operated by Air Seychelles.
try {
(() => {
  const routeSpecs = [
    ["PVG", "ACTIVE", null, [], null, true, []],
    ["DBB", "SEASONAL", 2, ["EY721"], null, true, []],
    ["YYC", "SCHEDULED", 4, ["EY29"], "2026-11-03", true, []],
    ["ASM", "SCHEDULED", 4, ["EY733"], "2026-11-07", true, []],
    ["ACC", "SCHEDULED", 4, ["EY751"], "2027-03-24", true, []],
    ["FIH", "SCHEDULED", 3, ["EY797"], "2027-03-18", true, []],
    ["LOS", "SCHEDULED", 7, ["EY781"], "2027-03-18", true, []],
    ["HRE", "SCHEDULED", 3, ["EY777"], "2027-03-24", true, []],
    ["FBM", "SCHEDULED", 3, ["EY777"], "2027-03-24", false, ["HRE"]],
  ];

  routeSpecs.forEach(([iata, status, frequency, flightNumbers, effectiveDate, nonstop, stops]) => {
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`EY route airport missing from AIRPORT_MASTER: ${iata}`);
    if (window.AIRLINE_DATA.EY.some(route => route.origin === "AUH" && route.iata === iata)) return;

    window.AIRLINE_DATA.EY.push({
      iata,
      ...airport,
      frequency,
      frequencyType:"weekly",
      lastUpdated:"2026-08",
      flightNumbers,
      origin:"AUH",
      airline:"EY",
      alliance:"Independent",
      status,
      ...(effectiveDate ? { effectiveDate } : {}),
      nonstop,
      stops,
    });
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1750）", error); }

try {
(() => {
  const routeGroups = [
    ["ACTIVE", "EUROPE", "BER SZG VIE PRG BSL BRE CGN DUS FRA HAM HAJ MUC NUE STR BUD KRK WAW GVA ZRH SOF VAR RMO OTP CLJ CND TSR KZN VKO LED CPH TLL HEL DUB RIX VNO OSL GOT ARN BHX EDI LGW LHR STN MAN TIA SJJ ZAG ATH SKG BRI BLQ CTA MXP NAP PMO FCO TRN VCE PRN MLA TGD LIS OPO SKP BEG LJU BCN BIO MAD AGP SVQ VLC BRU BOD LYS MRS NCE CDG TLS LUX AMS".split(" ")],
    ["ACTIVE", "NORTH_AMERICA", "ATL BOS ORD DFW DEN DTW IAH LAX MIA JFK EWR SFO SEA IAD YUL YYZ YVR PTY MEX".split(" ")],
    ["ACTIVE", "SOUTH_AMERICA", "GRU BOG CCS".split(" ")],
    ["ACTIVE", "AFRICA", "DLA NSI NDJ JIB ASM ADD MBA NBO MRU KGL SEZ MGQ DAR JRO ZNZ EBB ALG CZL ORN HBE CAI SSH BEN MRA MJI CMN RAK PZU TUN CPT JNB COO OUA ABJ BJL ACC NKC NIM ABV LOS DSS".split(" ")],
    ["ACTIVE", "MIDDLE_EAST", "EVN GYD BAH ECN BUS TBS BGW EBL AMM KWI BEY MCT DOH DMM JED MED RUH YNB AUH DXB ALP".split(" ")],
    ["ACTIVE", "SOUTH_ASIA", "KBL DAC BOM DEL MLE KTM ISB KHI LHE CMB DAM".split(" ")],
    ["ACTIVE", "CHINA", "PEK CAN PVG".split(" ")],
    ["ACTIVE", "JAPAN", "KIX HND NRT".split(" ")],
    ["ACTIVE", "NORTHEAST_ASIA", "HKG ICN TPE".split(" ")],
    ["ACTIVE", "SOUTHEAST_ASIA", "DPS CGK KUL MNL SIN BKK HKT HAN SGN".split(" ")],
    ["ACTIVE", "CENTRAL_ASIA", "ALA BSZ DYU ASB SKD TAS UGC NQZ UBN HSA".split(" ")],
    ["SEASONAL", "EUROPE", "LEJ MSQ BLL RVN DBV TIV OHD".split(" ")],
    ["SEASONAL", "NORTH_AMERICA", "CUN HAV".split(" ")],
    ["SEASONAL", "AFRICA", "NBJ FIH LBV PNR JUB CKY".split(" ")],
    ["SEASONAL", "MIDDLE_EAST", "NJF BSR ISU AQJ TIF".split(" ")],
    ["SEASONAL", "SOUTH_ASIA", "IFN MHD SYZ TBZ IKA".split(" ")],
    ["SEASONAL", "CHINA", "TFU".split(" ")],
    ["SEASONAL", "CENTRAL_ASIA", "BHK FEG".split(" ")],
  ];
  window.AIRLINE_DATA.TK = routeGroups.flatMap(([status, region, destinations]) =>
    destinations.map(iata => {
      const airport = window.AIRPORT_MASTER[iata];
      if (!airport) throw new Error(`TK route airport missing from AIRPORT_MASTER: ${iata}`);
      return {
        iata, ...airport, region:airport.region || region, frequency:iata === "HSA" ? 1 : null, frequencyType:"weekly", lastUpdated:"2026-08",
        flightNumbers:iata === "TPE" ? ["TK24","TK124"] : iata === "HSA" ? ["TK256"] : [], origin:"IST", airline:"TK",
        alliance:"Star Alliance", nonstop:true, status,
      };
    })
  );

  const routeOverrides = {
    PTY: {
      flightNumbers:["TK800"],
      nonstop:false,
      stops:["BOG"],
    },
    CUN: {
      flightNumbers:["TK184"],
      nonstop:false,
      stops:["MEX"],
    },
    CCS: {
      flightNumbers:["TK183","TK223"],
      servicePatterns:[
        { flightNumbers:["TK183"], nonstop:false, stops:["HAV"] },
        { flightNumbers:["TK223"], nonstop:true, stops:[], status:"SCHEDULED", effectiveDate:"2026-08-17" },
      ],
    },
    CKY: {
      flightNumbers:["TK537"],
      nonstop:false,
      stops:["OUA"],
    },
    PNR: {
      flightNumbers:["TK587"],
      nonstop:false,
      stops:["LBV"],
    },
    EBB: {
      flightNumbers:["TK591","TK612"],
      servicePatterns:[
        { flightNumbers:["TK591"], nonstop:true, stops:[] },
        { flightNumbers:["TK612"], nonstop:false, stops:["JUB"] },
      ],
    },
  };

  window.AIRLINE_DATA.TK.forEach(route => {
    if (!routeOverrides[route.iata]) return;
    Object.assign(route, routeOverrides[route.iata]);
    if (route.servicePatterns) {
      delete route.nonstop;
      delete route.stops;
    }
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1786）", error); }

try {
(() => {
  // AF 法國航空客運航線(2026-09 整理,含區間頻率取下限、待確認欄位留null、
  // 停飛航線[CUN/MNL/CPT]不匯入、多段轉機航線簡化為單一stops陣列)
  const routeSpecs = [
    ["LAS", "ACTIVE", 3, ["AF56"], true, []],
    ["EWR", "ACTIVE", 12, [], true, []],
    ["ATL", "ACTIVE", 17, ["AF30","AF32","AF34"], true, []],
    ["BOS", "ACTIVE", 14, ["AF333","AF334"], true, []],
    ["DFW", "ACTIVE", 5, [], true, []],
    ["DEN", "SEASONAL", 3, [], true, []],
    ["DTW", "ACTIVE", 7, [], true, []],
    ["IAH", "ACTIVE", 7, [], true, []],
    ["JFK", "ACTIVE", null, ["AF9","AF10"], true, []],
    ["LAX", "ACTIVE", null, [], true, []],
    ["MSP", "SEASONAL", null, [], true, []],
    ["MIA", "ACTIVE", null, [], true, []],
    ["MCO", "ACTIVE", null, [], true, []],
    ["ORD", "ACTIVE", null, [], true, []],
    ["PHX", "ACTIVE", null, [], true, []],
    ["RDU", "ACTIVE", 5, [], true, []],
    ["SFO", "ACTIVE", 14, [], true, []],
    ["SEA", "ACTIVE", 5, [], true, []],
    ["IAD", "ACTIVE", null, [], true, []],
    ["YUL", "ACTIVE", null, ["AF348","AF349"], true, []],
    ["YOW", "ACTIVE", 5, [], true, []],
    ["YQB", "SEASONAL", 3, [], true, []],
    ["YYZ", "ACTIVE", null, [], true, []],
    ["YVR", "ACTIVE", 5, [], true, []],
    ["MEX", "ACTIVE", null, [], true, []],
    ["SJO", "ACTIVE", 5, [], true, []],
    ["PUJ", "SEASONAL", null, [], true, []],
    ["EZE", "ACTIVE", 9, ["AF468","AF556"], true, []],
    ["GIG", "ACTIVE", 10, ["AF442","AF512"], true, []],
    ["FOR", "ACTIVE", 4, [], true, []],
    ["SSA", "ACTIVE", 3, [], true, []],
    ["GRU", "ACTIVE", null, [], true, []],
    ["SCL", "ACTIVE", 7, ["AF528","AF531"], true, []],
    ["BOG", "ACTIVE", null, [], true, []],
    ["PTY", "ACTIVE", null, [], true, []],
    ["LIM", "ACTIVE", 10, ["AF504","AF505"], true, []],
    ["CAY", "ACTIVE", null, [], true, []],
    ["PPT", "ACTIVE", 6, [], false, ["LAX"]],
    ["PEK", "ACTIVE", null, [], true, []],
    ["PVG", "ACTIVE", 7, ["AF116","AF111","AF112","AF117"], true, []],
    ["HKG", "ACTIVE", null, [], true, []],
    ["HND", "ACTIVE", null, [], true, []],
    ["KIX", "ACTIVE", 4, [], true, []],
    ["ICN", "ACTIVE", null, [], true, []],
    ["SIN", "ACTIVE", 9, [], true, []],
    ["BKK", "ACTIVE", 5, [], true, []],
    ["HKT", "SEASONAL", null, [], true, []],
    ["SGN", "ACTIVE", null, [], true, []],
    ["DEL", "ACTIVE", 7, ["AF283","AF284"], true, []],
    ["BOM", "ACTIVE", 7, [], true, []],
    ["BLR", "ACTIVE", 5, [], true, []],
    ["MLE", "SEASONAL", null, [], true, []],
    ["DXB", "ACTIVE", null, [], true, []],
    ["RUH", "ACTIVE", null, [], true, []],
    ["TLV", "ACTIVE", null, [], true, []],
    ["BEY", "ACTIVE", null, [], true, []],
    ["ABJ", "ACTIVE", null, ["AF705","AF706"], true, []],
    ["ABV", "ACTIVE", 3, [], true, []],
    ["JNB", "ACTIVE", 7, [], true, []],
    ["NBO", "ACTIVE", null, [], true, []],
    ["JRO", "ACTIVE", 3, [], false, ["ZNZ"]],
    ["ZNZ", "ACTIVE", 3, [], false, ["JRO"]],
    ["BZV", "ACTIVE", 4, [], false, ["FIH","PNR"]],
    ["FIH", "ACTIVE", 4, [], false, ["BZV"]],
    ["PNR", "ACTIVE", 3, [], false, ["BZV"]],
    ["DLA", "ACTIVE", 3, [], false, ["SSG"]],
    ["NSI", "ACTIVE", 3, [], false, ["NDJ"]],
    ["NDJ", "ACTIVE", 3, [], false, ["NSI"]],
    ["SSG", "ACTIVE", 3, [], false, ["DLA"]],
    ["COO", "ACTIVE", 5, [], true, []],
    ["LBV", "ACTIVE", 5, [], true, []],
    ["LFW", "ACTIVE", 4, [], true, []],
    ["RUN", "ACTIVE", 11, [], true, []],
    ["PTP", "ACTIVE", 11, [], true, []],
    ["FDF", "ACTIVE", 10, [], true, []],
  ];

  routeSpecs.forEach(([iata, status, frequency, flightNumbers, nonstop, stops]) => {
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`AF route airport missing from AIRPORT_MASTER: ${iata}`);

    window.AIRLINE_DATA.AF.push({
      iata,
      ...airport,
      frequency,
      frequencyType:"weekly",
      lastUpdated:"2026-09",
      flightNumbers,
      origin:"CDG",
      airline:"AF",
      alliance:"SkyTeam",
      status,
      nonstop,
      stops,
    });
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1866）", error); }

// AF 補齊區塊須在完整機場主檔與既有 AF 航線載入後執行。
try {
window.applyAirFranceMinimalRoutes();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1969）", error); }
try {
delete window.applyAirFranceMinimalRoutes;
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1970）", error); }

// ── Vietnam Airlines VN：2026 年現役實際承運客運航網 ─────────────────────────
try {
(() => {
  const airportAdds = [
    ["BMV","邦美蜀","Buon Ma Thuot Airport","Vietnam",12.6683,108.12,"SOUTHEAST_ASIA"],
    ["DIN","奠邊府","Dien Bien Phu Airport","Vietnam",21.3975,103.008,"SOUTHEAST_ASIA"],
    ["DLI","大叻","Lien Khuong Airport","Vietnam",11.7500,108.3670,"SOUTHEAST_ASIA"],
    ["HPH","海防","Cat Bi International Airport","Vietnam",20.8194,106.7250,"SOUTHEAST_ASIA"],
    ["HUI","順化","Phu Bai International Airport","Vietnam",16.4015,107.7031,"SOUTHEAST_ASIA"],
    ["PXU","波來古","Pleiku Airport","Vietnam",14.0045,108.0172,"SOUTHEAST_ASIA"],
    ["TBB","綏和","Tuy Hoa Airport","Vietnam",13.0496,109.3340,"SOUTHEAST_ASIA"],
    ["THD","清化","Tho Xuan Airport","Vietnam",19.9017,105.4678,"SOUTHEAST_ASIA"],
    ["UIH","歸仁","Phu Cat Airport","Vietnam",13.9550,109.0420,"SOUTHEAST_ASIA"],
    ["VCL","朱萊","Chu Lai Airport","Vietnam",15.4033,108.7060,"SOUTHEAST_ASIA"],
    ["VCA","芹苴","Can Tho International Airport","Vietnam",10.0851,105.7120,"SOUTHEAST_ASIA"],
    ["VCS","崑島","Con Dao Airport","Vietnam",8.7318,106.6330,"SOUTHEAST_ASIA"],
    ["VDH","洞海","Dong Hoi Airport","Vietnam",17.5150,106.5906,"SOUTHEAST_ASIA"],
    ["VII","榮市","Vinh International Airport","Vietnam",18.7376,105.6715,"SOUTHEAST_ASIA"],
  ];
  airportAdds.forEach(([iata,city,airportName,country,lat,lon,region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat,lon], region };
  });

  // 國內航段雙向列載；來源為越航當期航點清單，僅保留 VN 實際承運航段。
  const domesticPairs = [
    ["HAN","SGN"], ["HAN","DAD"], ["HAN","HUI"], ["HAN","VII"], ["HAN","HPH"], ["HAN","DLI"], ["HAN","UIH"], ["HAN","VCA"], ["HAN","CXR"], ["HAN","PQC"], ["HAN","BMV"], ["HAN","PXU"], ["HAN","TBB"], ["HAN","VCL"], ["HAN","DIN"],
    ["SGN","DAD"], ["SGN","CXR"], ["SGN","PQC"], ["SGN","HUI"], ["SGN","VII"], ["SGN","HPH"], ["SGN","DLI"], ["SGN","UIH"], ["SGN","THD"], ["SGN","BMV"], ["SGN","PXU"], ["SGN","TBB"], ["SGN","VCL"], ["SGN","VDH"],
    ["DAD","DLI"], ["DAD","HPH"], ["DAD","VCA"], ["DAD","CXR"], ["DAD","BMV"], ["VCA","PQC"], ["VCA","DLI"], ["VCA","VCS"], ["VCS","SGN"], ["HAN","VDH"],
  ];
  // 國際線以越南出發基地記錄，避免將海外方向重複建成另一條非基地航線。
  const international = [
    ["HAN","BKK"], ["HAN","ICN"], ["HAN","CAN"], ["HAN","TPE"], ["HAN","KUL"], ["HAN","HKG"], ["HAN","VTE"], ["HAN","PUS"], ["HAN","MNL"], ["HAN","HND"], ["HAN","KIX"], ["HAN","NGO"], ["HAN","SAI"], ["HAN","FUK"], ["HAN","PVG"], ["HAN","PEK"], ["HAN","CGK"], ["HAN","MEL"], ["HAN","SYD"], ["HAN","DEL"], ["HAN","BLR"], ["HAN","LHR"], ["HAN","BOM"], ["HAN","SIN"], ["HAN","KHH"], ["HAN","NRT"], ["HAN","FRA"], ["HAN","CDG"], ["HAN","CEB"], ["HAN","MXP"],
    ["SGN","BKK"], ["SGN","SIN"], ["SGN","ICN"], ["SGN","KHH"], ["SGN","DPS"], ["SGN","NRT"], ["SGN","KUL"], ["SGN","TPE"], ["SGN","PUS"], ["SGN","KTI"], ["SGN","HKG"], ["SGN","KIX"], ["SGN","CGK"], ["SGN","PVG"], ["SGN","FRA"], ["SGN","PKX"], ["SGN","CDG"], ["SGN","SFO"], ["SGN","HKT"], ["SGN","SYD"], ["SGN","MEL"], ["SGN","PER"], ["SGN","CAN"], ["SGN","SAI"], ["SGN","MNL"], ["SGN","NGO"], ["SGN","BOM"], ["SGN","CPH"],
    ["DAD","ICN"], ["DAD","NRT"], ["DAD","BKK"], ["DAD","KIX"], ["CXR","PUS"],
  ];
  const existing = new Set(window.AIRLINE_DATA.VN.map(route => `${route.origin}:${route.iata}`));
  const append = ([origin, iata]) => {
    const key = `${origin}:${iata}`;
    if (existing.has(key)) return;
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`VN route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.VN.push({ iata, ...airport, frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin, airline:"VN", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] });
    existing.add(key);
  };
  domesticPairs.forEach(([a,b]) => { append([a,b]); append([b,a]); });
  international.forEach(append);
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L1973）", error); }

// ─── 荷蘭皇家航空 KL：2026 年 AMS 實際承運客運航網 ─────────────────────────
// 航點以 KLM 2026 年季節網路及當期航點清單交叉整理；班號與頻率未逐條核實。
try {
(() => {
  const airportAdds = [
    ["AUA","阿魯巴","Queen Beatrix International Airport","Aruba",12.5014,-70.0152,"NORTH_AMERICA"],
    ["BGI","布里奇敦","Grantley Adams International Airport","Barbados",13.0746,-59.4925,"NORTH_AMERICA"],
    ["YEG","艾德蒙頓","Edmonton International Airport","Canada",53.3097,-113.58,"NORTH_AMERICA"],
    ["BON","克拉倫代克","Flamingo International Airport","Caribbean Netherlands",12.131,-68.2685,"NORTH_AMERICA"],
    ["CTG","卡塔赫納","Rafael Núñez International Airport","Colombia",10.4424,-75.513,"SOUTH_AMERICA"],
    ["CUR","威廉斯塔德","Curaçao International Airport","Curaçao",12.1889,-68.9598,"NORTH_AMERICA"],
    ["LCA","拉納卡","Larnaca International Airport","Cyprus",34.8751,33.6249,"EUROPE"],
    ["AAL","奧爾堡","Aalborg Airport","Denmark",57.0928,9.8492,"EUROPE"],
    ["GYE","瓜亞基爾","José Joaquín de Olmedo International Airport","Ecuador",-2.1574,-79.8836,"SOUTH_AMERICA"],
    ["UIO","基多","Mariscal Sucre International Airport","Ecuador",-0.1292,-78.3575,"SOUTH_AMERICA"],
    ["GEO","喬治敦","Cheddi Jagan International Airport","Guyana",6.4986,-58.2541,"SOUTH_AMERICA"],
    ["GOA","熱那亞","Genoa Cristoforo Colombo Airport","Italy",44.4133,8.8378,"EUROPE"],
    ["JER","澤西","Jersey Airport","Jersey",49.2079,-2.1955,"EUROPE"],
    ["AES","奧勒松","Ålesund Airport, Vigra","Norway",62.5625,6.1197,"EUROPE"],
    ["KRS","克里斯蒂安桑","Kristiansand Airport, Kjevik","Norway",58.2042,8.0854,"EUROPE"],
    ["SVG","斯塔萬格","Stavanger Airport, Sola","Norway",58.8767,5.6378,"EUROPE"],
    ["TRD","特隆赫姆","Trondheim Airport, Værnes","Norway",63.4578,10.924,"EUROPE"],
    ["GDN","格但斯克","Gdańsk Lech Wałęsa Airport","Poland",54.3776,18.4662,"EUROPE"],
    ["POZ","波茲南","Poznań–Ławica Airport","Poland",52.421,16.8263,"EUROPE"],
    ["WRO","弗羅茨瓦夫","Copernicus Airport Wrocław","Poland",51.1027,16.8858,"EUROPE"],
    ["ALC","阿利坎特","Alicante–Elche Miguel Hernández Airport","Spain",38.2822,-0.5582,"EUROPE"],
    ["OVD","阿斯圖里亞斯","Asturias Airport","Spain",43.5636,-6.0346,"EUROPE"],
    ["SCQ","聖地牙哥-德孔波斯特拉","Santiago–Rosalía de Castro Airport","Spain",42.8963,-8.4151,"EUROPE"],
    ["PBM","帕拉馬里博","Johan Adolf Pengel International Airport","Suriname",5.4528,-55.1878,"SOUTH_AMERICA"],
    ["LPI","林雪平","Linköping City Airport","Sweden",58.4062,15.6805,"EUROPE"],
    ["POS","西班牙港","Piarco International Airport","Trinidad and Tobago",10.5954,-61.3372,"NORTH_AMERICA"],
    ["ABZ","阿伯丁","Aberdeen International Airport","UK",57.2019,-2.1978,"EUROPE"],
    ["BHD","貝爾法斯特市","George Best Belfast City Airport","UK",54.6181,-5.8725,"EUROPE"],
    ["BRS","布里斯托","Bristol Airport","UK",51.3827,-2.7191,"EUROPE"],
    ["CWL","卡地夫","Cardiff Airport","UK",51.3967,-3.3433,"EUROPE"],
    ["MME","達勒姆","Teesside International Airport","UK",54.5092,-1.4294,"EUROPE"],
    ["EXT","埃克塞特","Exeter Airport","UK",50.7344,-3.4139,"EUROPE"],
    ["GLA","格拉斯哥","Glasgow Airport","UK",55.8719,-4.4331,"EUROPE"],
    ["HUY","亨伯賽德","Humberside Airport","UK",53.5744,-0.3508,"EUROPE"],
    ["INV","因弗內斯","Inverness Airport","UK",57.5425,-4.0475,"EUROPE"],
    ["LBA","里茲","Leeds Bradford Airport","UK",53.8659,-1.6606,"EUROPE"],
    ["LCY","倫敦城市","London City Airport","UK",51.5053,0.0553,"EUROPE"],
    ["NWI","諾里奇","Norwich Airport","UK",52.6758,1.2828,"EUROPE"],
    ["SOU","南安普敦","Southampton Airport","UK",50.9503,-1.3568,"EUROPE"],
    ["AUS","奧斯汀","Austin–Bergstrom International Airport","USA",30.1975,-97.6664,"NORTH_AMERICA"],
    ["PDX","波特蘭","Portland International Airport","USA",45.5898,-122.5951,"NORTH_AMERICA"],
    ["SLC","鹽湖城","Salt Lake City International Airport","USA",40.7899,-111.9791,"NORTH_AMERICA"],
    ["SAN","聖地牙哥","San Diego International Airport","USA",32.7336,-117.1897,"NORTH_AMERICA"],
  ];
  airportAdds.forEach(([iata,city,airportName,country,lat,lon,region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat,lon], region };
  });

  const active = `EZE VIE BRU GIG GRU YYC YUL YYZ YVR SCL PEK PVG BOG SJO ZAG LCA PRG AAL BLL CPH GYE UIO HEL BSL BIQ BOD LYS MRS MPL NTE NCE CDG RNS TLS BER BRE DUS FRA HAM HAJ MUC NUE STR ACC ATH GEO HKG BUD BLR HYD BOM DEL DPS CGK ORK DUB TLV BLQ CTA FLR GOA LIN NAP FCO TRN VCE KIX NRT NBO LUX KUL CUN MEX LOS AES BGO KRS OSL SVG TRD PTY LIM MNL GDN KRK POZ WAW WRO LIS OPO OTP KGL BEG SIN SXM LJU CPT JNB ICN ALC BCN BIO MAD AGP VLC PBM GOT LPI ARN GVA ZRH TPE DAR JRO ZNZ BKK POS IST EBB ABZ BHD BHX BRS CWL MME EDI EXT GLA HUY INV LBA LCY LHR MAN NCL NWI SOU ATL AUS BOS ORD IAH LAS LAX MIA MSP JFK PDX SLC SAN SFO IAD`.trim().split(/\s+/);
  const seasonal = `AUA BGI YEG BON CTG CUR DBV SPU KTT RVN JER CAG IBZ OVD SCQ`.trim().split(/\s+/);
  const suspended = `DMM RUH DXB`.trim().split(/\s+/);
  const existing = new Set(window.AIRLINE_DATA.KL.map(route => `${route.origin}:${route.iata}`));
  const append = (iata, status, nonstop = true, stops = []) => {
    const key = `AMS:${iata}`;
    if (existing.has(key)) return;
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`KL route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.KL.push({ iata, ...airport, frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin:"AMS", airline:"KL", alliance:"SkyTeam", status, nonstop, stops });
    existing.add(key);
  };
  active.forEach(iata => append(iata, "ACTIVE", iata !== "TLV", iata === "TLV" ? ["LCA"] : []));
  seasonal.forEach(iata => append(iata, "SEASONAL"));
  suspended.forEach(iata => append(iata, "SUSPENDED"));
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L2021）", error); }

// ─── 全日本空輸 NH：2026 年日本出發國際客運航線 ───────────────────────────
// 依 ANA 2026 冬季國際線班表（2026-08-20）整理；不含聯營與 ANA 集團其他品牌。
try {
(() => {
  const airportAdds = [
    ["VVO","海參崴","Vladivostok International Airport","Russia",43.399,132.148,"NORTHEAST_ASIA"],
  ];
  airportAdds.forEach(([iata,city,airportName,country,lat,lon,region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat,lon], region };
  });

  const active = [
    ["NRT","LAX"], ["NRT","SFO"], ["NRT","ORD"], ["NRT","MEX"], ["NRT","HNL"],
    ["NRT","PER"], ["NRT","BOM"], ["NRT","BKK"], ["NRT","HAN"], ["NRT","SGN"], ["NRT","KUL"], ["NRT","SIN"], ["NRT","CGK"], ["NRT","MNL"], ["NRT","DLC"], ["NRT","PVG"], ["NRT","HGH"], ["NRT","HKG"],
    ["HND","LAX"], ["HND","SFO"], ["HND","SEA"], ["HND","IAD"], ["HND","JFK"], ["HND","IAH"], ["HND","ORD"], ["HND","YVR"], ["HND","HNL"],
    ["HND","LHR"], ["HND","CDG"], ["HND","FRA"], ["HND","MUC"], ["HND","VIE"], ["HND","MXP"], ["HND","ARN"], ["HND","IST"],
    ["HND","SYD"], ["HND","DEL"], ["HND","BKK"], ["HND","SGN"], ["HND","KUL"], ["HND","SIN"], ["HND","CGK"], ["HND","MNL"],
    ["HND","PEK"], ["HND","TAO"], ["HND","PVG"], ["HND","SHA"], ["HND","CAN"], ["HND","SZX"], ["HND","HKG"], ["HND","TSA"], ["HND","GMP"],
    ["KIX","PEK"], ["KIX","PVG"],
  ];
  const seasonal = [["NRT","YVR"]];
  const suspended = [
    ["NRT","JFK"], ["NRT","SEA"], ["NRT","IAD"], ["NRT","IAH"], ["NRT","DUS"], ["NRT","VVO"], ["NRT","MAA"], ["NRT","KTI"], ["NRT","RGN"], ["NRT","SHE"], ["NRT","TAO"], ["NRT","WUH"], ["NRT","CTU"], ["NRT","XMN"], ["NRT","TPE"],
    ["KIX","HKG"], ["KIX","DLC"], ["KIX","TAO"], ["KIX","HGH"],
  ];
  const existing = new Set(window.AIRLINE_DATA.NH.map(route => `${route.origin}:${route.iata}`));
  const append = ([origin, iata], status) => {
    const key = `${origin}:${iata}`;
    if (existing.has(key)) return;
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`NH route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.NH.push({ iata, ...airport, frequency:null, frequencyType:"weekly", lastUpdated:"2026-09", flightNumbers:[], origin, airline:"NH", alliance:"Star Alliance", status, nonstop:true, stops:[] });
    existing.add(key);
  };
  active.forEach(route => append(route, "ACTIVE"));
  seasonal.forEach(route => append(route, "SEASONAL"));
  suspended.forEach(route => append(route, "SUSPENDED"));
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L2090）", error); }

// ─── 2026-12 路線更新：AeroRoutes 補抓（2026-09-22～2026-12-07）＋ IT／TG 官方來源查核 ───
// 只做兩件事：(1) 新增航線（已有同 origin/iata 會直接報錯，不會重複）；
// (2) 修改既有航線的指定欄位（改前會檢查舊值，對不上就報錯）。不刪資料，停飛一律標 SUSPENDED。
// 手動還原提醒（資料沒有結束日欄位）：
//   EY AUH–YYC 2027-10-15 起 frequency 4 → 7；
//   JX TPE–SYD／TPE–AKL 2027-05-01 起 frequency 4 → 7；
//   JX TPE–KIX 加班於 2027-03-27 結束，3/28 起 21 → 14；
//   MU PVG–AKL 加班於 2027-02-20 結束，2/21 起 14 → 11；
//   MU PVG–MEL 24 班於 2027-02-21 結束，2/22 起 24 → 21（AeroRoutes 平時班次）；
//   MU PVG–AMS 12 班延長至 2027-03-27，3/28 起 12 → 7。
try {
(() => {
  const airportAdds = [
    ["BLA","巴塞隆納（委內瑞拉）","General José Antonio Anzoátegui International Airport","Venezuela",10.1111,-64.6922,"SOUTH_AMERICA"],
    ["BNA","納什維爾","Nashville International Airport","USA",36.1245,-86.6782,"NORTH_AMERICA"],
    ["SNN","香農","Shannon Airport","Ireland",52.702,-8.9248,"EUROPE"],
  ];
  airportAdds.forEach(([iata,city,airportName,country,lat,lon,region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat,lon], region };
  });

  const additions = [
    { iata:"SYD", city:"雪梨", airportName:"Sydney Kingsford Smith Airport", country:"Australia", coords:[-33.9399,151.1753], region:"OCEANIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JX183"], origin:"TPE", airline:"JX", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2027-03-23" },
    { iata:"AKL", city:"奧克蘭", airportName:"Auckland Airport", country:"New Zealand", coords:[-37.0082,174.785], region:"OCEANIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["JX183"], origin:"TPE", airline:"JX", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2027-03-23", nonstop:false, stops:["SYD"] },
    { iata:"EWR", city:"紐約紐華克", airportName:"Newark Liberty International Airport", country:"USA", coords:[40.6895,-74.1745], region:"NORTH_AMERICA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["KE97"], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-05-22" },
    { iata:"SIN", city:"新加坡", airportName:"Singapore Changi Airport", country:"Singapore", coords:[1.3644,103.9915], region:"SOUTHEAST_ASIA", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["VN691"], origin:"DAD", airline:"VN", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"HGH", city:"杭州", airportName:"Hangzhou Xiaoshan International Airport", country:"China", coords:[30.2295,120.4344], region:"CHINA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["VN552","VN558"], origin:"HAN", airline:"VN", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"AMD", city:"阿默達巴德", airportName:"Sardar Vallabhbhai Patel International Airport", country:"India", coords:[23.0772,72.6347], region:"SOUTH_ASIA", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["VN969"], origin:"HAN", airline:"VN", alliance:"SkyTeam", status:"ACTIVE", nonstop:true, stops:[] },
    { iata:"DEL", city:"新德里", airportName:"Indira Gandhi International Airport", country:"India", coords:[28.5562,77.1], region:"SOUTH_ASIA", frequency:5, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["BR367"], origin:"TPE", airline:"BR", alliance:"Star Alliance", status:"ACTIVE" },
    { iata:"BLA", city:"巴塞隆納（委內瑞拉）", airportName:"General José Antonio Anzoátegui International Airport", country:"Venezuela", coords:[10.1111,-64.6922], region:"SOUTH_AMERICA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["AA3775"], origin:"MIA", airline:"AA", alliance:"oneworld", status:"SCHEDULED", effectiveDate:"2027-01-15" },
    { iata:"SAN", city:"聖地牙哥", airportName:"San Diego International Airport", country:"USA", coords:[32.7336,-117.1897], region:"NORTH_AMERICA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["AF058"], origin:"CDG", airline:"AF", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-05-03", nonstop:true, stops:[] },
    { iata:"BNA", city:"納什維爾", airportName:"Nashville International Airport", country:"USA", coords:[36.1245,-86.6782], region:"NORTH_AMERICA", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["AF046"], origin:"CDG", airline:"AF", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-05-14", nonstop:true, stops:[] },
    { iata:"SOF", city:"索菲亞", airportName:"Sofia Airport", country:"Bulgaria", coords:[42.6964,23.4177], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AMS", airline:"KL", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-03-28", nonstop:true, stops:[] },
    { iata:"MXP", city:"米蘭", airportName:"Milan Malpensa Airport", country:"Italy", coords:[45.6306,8.7281], region:"EUROPE", frequency:2, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AMS", airline:"KL", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-03-28", nonstop:true, stops:[] },
    { iata:"SNN", city:"香農", airportName:"Shannon Airport", country:"Ireland", coords:[52.702,-8.9248], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"AMS", airline:"KL", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-03-28", nonstop:true, stops:[] },
    { iata:"OKA", city:"沖繩那霸", airportName:"Naha Airport", country:"Japan", coords:[26.2064,127.646], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["IT793"], origin:"RMQ", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"CTS", city:"札幌新千歲", airportName:"New Chitose Airport", country:"Japan", coords:[42.7752,141.6923], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"SDJ", city:"仙台", airportName:"Sendai Airport", country:"Japan", coords:[38.1397,140.917], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["IT772"], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["IT280"], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"NGO", city:"名古屋", airportName:"Chubu Centrair International Airport", country:"Japan", coords:[34.8584,136.8054], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"KIX", city:"大阪關西", airportName:"Kansai International Airport", country:"Japan", coords:[34.4347,135.244], region:"JAPAN", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["IT284"], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"DAD", city:"峴港", airportName:"Da Nang International Airport", country:"Vietnam", coords:[16.0439,108.1994], region:"SOUTHEAST_ASIA", frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["IT585"], origin:"KHH", airline:"IT", alliance:"Independent", status:"ACTIVE" },
    { iata:"NRT", city:"東京成田", airportName:"Narita International Airport", country:"Japan", coords:[35.772,140.3929], region:"JAPAN", frequency:2, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["IT790","IT791"], origin:"RMQ", airline:"IT", alliance:"Independent", status:"SCHEDULED", effectiveDate:"2027-03-28" },
    { iata:"GOA", city:"熱那亞", airportName:"Genoa Cristoforo Colombo Airport", country:"Italy", coords:[44.4133,8.8378], region:"EUROPE", frequency:3, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"CDG", airline:"AF", alliance:"SkyTeam", status:"SEASONAL", effectiveDate:"2027-07-03", nonstop:true, stops:[] },
    { iata:"SZG", city:"薩爾斯堡", airportName:"Salzburg Airport", country:"Austria", coords:[47.7933,13.0043], region:"EUROPE", frequency:2, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"CDG", airline:"AF", alliance:"SkyTeam", status:"SEASONAL", effectiveDate:"2027-07-02", nonstop:true, stops:[] },
    { iata:"SVG", city:"斯塔萬格", airportName:"Stavanger Airport, Sola", country:"Norway", coords:[58.8767,5.6378], region:"EUROPE", frequency:4, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"CDG", airline:"AF", alliance:"SkyTeam", status:"SEASONAL", effectiveDate:"2027-06-19", nonstop:true, stops:[] },
    { iata:"MLA", city:"馬爾他", airportName:"Malta International Airport", country:"Malta", coords:[35.8459,14.4915], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["EY095","EY096"], origin:"AUH", airline:"EY", alliance:"Independent", status:"SEASONAL", effectiveDate:"2027-06-18", nonstop:true, stops:[] },
    { iata:"SNN", city:"香農", airportName:"Shannon Airport", country:"Ireland", coords:[52.7019,-8.9248], region:"EUROPE", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["AA1927","AA2027"], origin:"PHL", airline:"AA", alliance:"oneworld", status:"SEASONAL", effectiveDate:"2027-09-09" },
    { iata:"KKJ", city:"北九州", airportName:"Kitakyushu Airport", country:"Japan", coords:[33.8459,131.035], region:"JAPAN", frequency:7, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:["KE2157","KE2158"], origin:"ICN", airline:"KE", alliance:"SkyTeam", status:"SCHEDULED", effectiveDate:"2027-02-01" },
  ];
  additions.forEach(route => {
    const list = window.AIRLINE_DATA[route.airline];
    if (!list) throw new Error(`2026-12 update: unknown airline ${route.airline}`);
    if (list.some(r => r.origin === route.origin && r.iata === route.iata)) {
      throw new Error(`2026-12 update: duplicate route ${route.airline} ${route.origin}-${route.iata}`);
    }
    list.push(route);
  });

  // [airline, origin, iata, 舊值（用來檢查）, 新值]
  const patches = [
    ["EY","AUH","SLL",{ status:"ACTIVE" },{ status:"SUSPENDED", resumeDate:"2027-06-24" }],
    ["AF","CDG","DEN",{ status:"SEASONAL" },{ status:"SUSPENDED" }],
    ["EY","AUH","DAM",{ frequency:4 },{ frequency:7, flightNumbers:["EY561"] }],
    ["EY","AUH","YYC",{ status:"SCHEDULED" },{ status:"ACTIVE" }],
    ["AF","CDG","GIG",{ frequency:10 },{ frequency:14, effectiveDate:"2026-12-21" }],
    ["JX","TPE","KIX",{ frequency:14 },{ frequency:21, flightNumbers:["JX820","JX822","JX824"], effectiveDate:"2027-01-15" }],
    ["MU","PVG","AKL",{ frequency:11 },{ frequency:14, flightNumbers:["MU779","MU745","MU7281"], effectiveDate:"2027-01-23" }],
    ["MU","PVG","MEL",{ frequency:10 },{ frequency:24, flightNumbers:["MU737","MU739","MU773","MU7561"], effectiveDate:"2027-01-22" }],
    ["IT","KHH","ISG",{ status:"SCHEDULED" },{ status:"ACTIVE" }],
    ["IT","KHH","KMQ",{ status:"SCHEDULED" },{ status:"ACTIVE" }],
    ["TG","BKK","DAD",{ frequency:null },{ frequency:14, flightNumbers:["TG558","TG594"] }],
    ["TG","BKK","XMN",{ frequency:null },{ frequency:4, flightNumbers:["TG610"] }],
    ["TG","BKK","VTE",{ frequency:null },{ frequency:21 }],
    ["TG","BKK","RGN",{ frequency:null },{ frequency:21 }],
    ["TG","BKK","SAI",{ frequency:null },{ frequency:7 }],
    ["TG","BKK","AMS",{ frequency:null },{ frequency:7 }],
    ["TG","BKK","MUC",{ frequency:null },{ frequency:10 }],
    ["TG","BKK","ZRH",{ frequency:null },{ frequency:11 }],
    ["TG","BKK","CDG",{ frequency:null },{ frequency:14 }],
    ["KE","ICN","BCN",{ status:"SUSPENDED" },{ status:"ACTIVE" }],
  ];
  patches.forEach(([airline, origin, iata, expected, changes]) => {
    const matches = window.AIRLINE_DATA[airline].filter(r => r.origin === origin && r.iata === iata);
    if (matches.length !== 1) throw new Error(`2026-12 update: ${airline} ${origin}-${iata} matched ${matches.length} routes`);
    const route = matches[0];
    Object.entries(expected).forEach(([field, value]) => {
      if (route[field] !== value) throw new Error(`2026-12 update: ${airline} ${origin}-${iata} ${field} is ${route[field]}, expected ${value}`);
    });
    Object.assign(route, changes, { lastUpdated:"2026-12" });
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L2136）", error); }

// ─── 樂桃航空 MM：2026 冬季班表（2026-10-25～2027-03-27）全部航線 ─────────────────
// 來源：Peach 官方新聞稿（2026-08-21，23 條國內＋16 條國際）、Peach 官方 2026-10-21 版國內／國際班表 PDF、
//       ANA HD 下半年班表修正（2026-08-18，國際線每週往復班次與航班號、國內暫停與減班）。
// 多起點規則：兩端都是 Peach 基地時，起點依 KIX > NRT > NGO > CTS > FUK > OKA 擇一（每條航線只出現一次）。
// 班次單位：每週來回。國際線有範圍（例如 0～7）者取上限；國內線只填官方有明確數字者（KIX–CTS／KIX–OKA 用「標準班表」日往復×7，
// NRT–ISG 為 2027-02-20 前每日 1 往復）。其餘國內線 frequency 留空，航班號留空。
// 暫停：KIX–KUH、KIX–MMB 於冬季班表整季（10/25～3/27）暫停，官方未公布復航日，所以不寫 resumeDate。
// 手動還原／複查提醒（資料沒有結束日欄位）：
//   MM NRT–ISG 2027-02-21 起 frequency 7 → 14（每日 2 往復）；
//   2027-03-28 起進入夏季班表，整個 MM 路線清單要依官方夏季班表複查（已知 2026-11-19 只先開賣 9 條國際線）；
//   KIX–KUH、KIX–MMB 3/28 後是否復航待官方公布。
try {
(() => {
  window.AIRLINE_DATA.MM = window.AIRLINE_DATA.MM || [];

  const airportAdds = [
    ["ASJ", "奄美", "Amami Airport", "Japan", 28.4306, 129.713, "JAPAN"],
  ];
  airportAdds.forEach(([iata, city, airportName, country, lat, lon, region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat, lon], region };
  });

  // [origin, iata, status, frequency, flightNumbers]
  const routes = [
    // ── 國際線 16（班次與航班號：ANA HD 2026-08-18＋Peach 官方班表 2026-10-21）──
    ["KIX","ICN","ACTIVE",33,["MM701","MM714","MM705","MM706","MM709","MM710","MM711","MM712","MM713","MM716"]],
    ["KIX","GMP","ACTIVE",28,["MM735","MM736","MM737","MM738","MM739","MM740","MM743","MM744"]],
    ["KIX","TPE","ACTIVE",28,["MM023","MM024","MM025","MM026","MM027","MM028","MM029","MM030"]],
    ["KIX","KHH","ACTIVE",7,["MM031","MM032"]],
    ["KIX","HKG","ACTIVE",19,["MM063","MM064","MM067","MM068","MM069","MM060"]],
    ["KIX","PVG","ACTIVE",7,["MM079","MM080"]],
    ["KIX","BKK","ACTIVE",7,["MM091","MM092"]],
    ["KIX","SIN","ACTIVE",7,["MM773","MM774"]],
    ["NRT","ICN","ACTIVE",7,["MM641","MM642"]],
    ["NRT","TPE","ACTIVE",28,["MM621","MM628","MM623","MM626","MM625","MM622","MM627","MM620"]],
    ["HND","ICN","ACTIVE",7,["MM809","MM808"]],
    ["HND","TPE","ACTIVE",7,["MM859","MM860"]],
    ["HND","PVG","ACTIVE",7,["MM877","MM876"]],
    ["NGO","TPE","ACTIVE",7,["MM723","MM724"]],
    ["NGO","GMP","ACTIVE",14,["MM763","MM764","MM767","MM768"]],
    ["OKA","TPE","ACTIVE",21,["MM921","MM922","MM925","MM926","MM929","MM930"]],
    // ── 國內線 23（Peach 官方新聞稿 2026-08-21＋官方國內班表 2026-10-21）──
    ["CTS","OKA","ACTIVE",null,[]],
    ["CTS","SDJ","ACTIVE",null,[]],
    ["CTS","FUK","ACTIVE",null,[]],
    ["NRT","CTS","ACTIVE",null,[]],
    ["NRT","FUK","ACTIVE",null,[]],
    ["NRT","ASJ","ACTIVE",null,[]],
    ["NRT","OKA","ACTIVE",null,[]],
    ["NRT","ISG","ACTIVE",7,[]],
    ["NGO","CTS","ACTIVE",null,[]],
    ["NGO","SDJ","ACTIVE",null,[]],
    ["NGO","OKA","ACTIVE",null,[]],
    ["KIX","NRT","ACTIVE",null,[]],
    ["KIX","CTS","ACTIVE",42,[]],
    ["KIX","SDJ","ACTIVE",null,[]],
    ["KIX","FUK","ACTIVE",null,[]],
    ["KIX","NGS","ACTIVE",null,[]],
    ["KIX","KMI","ACTIVE",null,[]],
    ["KIX","KOJ","ACTIVE",null,[]],
    ["KIX","ASJ","ACTIVE",null,[]],
    ["KIX","OKA","ACTIVE",28,[]],
    ["KIX","ISG","ACTIVE",null,[]],
    ["FUK","OKA","ACTIVE",null,[]],
    ["FUK","ISG","ACTIVE",null,[]],
    // ── 國內暫停 2（冬季班表整季暫停；官方未公布復航日，不寫 resumeDate）──
    ["KIX","KUH","SUSPENDED",null,[]],
    ["KIX","MMB","SUSPENDED",null,[]],
  ];

  const existing = new Set(window.AIRLINE_DATA.MM.map(route => `${route.origin}:${route.iata}`));
  routes.forEach(([origin, iata, status, frequency, flightNumbers]) => {
    const key = `${origin}:${iata}`;
    if (existing.has(key)) throw new Error(`MM duplicate route: ${key}`);
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`MM route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.MM.push({ iata, ...airport, frequency, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers, origin, airline:"MM", alliance:"Independent", status });
    existing.add(key);
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L2221）", error); }
// ─── 2026-12 MU 浦東（PVG）出發國內線：東航官方點名、網站原本沒有的 26 條 ─────────────
// 範圍：只含 PVG 出發的中國大陸國內線；虹橋（SHA）出發的不在這次範圍。起點一律 PVG，不另建反向列。
// 來源：東航官網新聞（ceair.com）與上交所月度營運公告（2026-01～2026-10 月公告、2026-10-26 冬春航季稿等）。
// 營運公司：官方沒有逐線說明；上海航空（FM）營運的線照現有慣例也放在 MU。
// flightNumbers 與 frequency 一律留空（官方沒有逐線班次）。
// 經停線欄位寫法（只用檔案內既有欄位）：
//   PVG–AEB（浦東—重慶—百色）：iata 為終點 AEB，nonstop:false、stops:["CKG"]（與 PVG–CMN 經 MRS 同寫法）。
//   PVG–DLC：同一個 PVG→DLC 鍵合併直飛與「浦東—日照—大連」，用 servicePatterns 兩種型態（直飛、經 RIZ），不另建重複列。
// 待 Shao 決定：PVG–NZH（滿洲里）狀態。2026-08-14 發布的 7 月營運公告說浦東—滿洲里「復航」；
//   民航局 2026/27 冬春航季換季許可表（2026-10-23）列東航「上海=滿洲里」冬春注銷。兩份來源衝突，尚未決定。
//   資料欄位不能留空，暫以最不下結論的既有狀態 SEASONAL 寫入（不是 ACTIVE，也不是 SUSPENDED），不代表已決定。
//   Shao 決定後再用一行修改 status（可能是 ACTIVE 或 SUSPENDED）。
// 這個版本沒有改 index.html：PVG 已有起點標記與 HUB_COORDS。英文介面沒有這 18 個機場的 AIRPORT_CITY_EN 英文城市名，
//   英文模式會顯示中文城市名（與 BLA／BNA／SNN 現況相同）。
try {
(() => {
  const airportAdds = [
    ["JXA", "雞西", "Jixi Xingkaihu Airport", "China", 45.293, 131.193, "CHINA"],
    ["TCZ", "騰衝", "Tengchong Tuofeng Airport", "China", 24.9381, 98.4858, "CHINA"],
    ["LDS", "伊春", "Yichun Lindu Airport", "China", 47.7521, 129.0191, "CHINA"],
    ["MXZ", "梅州", "Meizhou Meixian Changgangji International Airport", "China", 24.2634, 116.0979, "CHINA"],
    ["HLD", "海拉爾", "Hulunbuir Hailar Airport", "China", 49.2086, 119.8223, "CHINA"],
    ["ZFL", "昭蘇", "Zhaosu Tianma Airport", "China", 43.0885, 81.223, "CHINA"],
    ["NZH", "滿洲里", "Manzhouli Xijiao Airport", "China", 49.5667, 117.33, "CHINA"],
    ["BHY", "北海", "Beihai Fucheng Airport", "China", 21.5387, 109.2937, "CHINA"],
    ["BPE", "秦皇島北戴河", "Qinhuangdao Beidaihe Airport", "China", 39.6664, 119.0614, "CHINA"],
    ["KHG", "喀什", "Kashgar Laining International Airport", "China", 39.5423, 76.0202, "CHINA"],
    ["LHW", "蘭州", "Lanzhou Zhongchuan International Airport", "China", 36.5152, 103.62, "CHINA"],
    ["MIG", "綿陽", "Mianyang Nanjiao Airport", "China", 31.4281, 104.741, "CHINA"],
    ["NBS", "長白山", "Changbaishan Airport", "China", 42.0669, 127.6022, "CHINA"],
    ["TNA", "濟南", "Jinan Yaoqiang International Airport", "China", 36.8572, 117.216, "CHINA"],
    ["AEB", "百色", "Baise Bama Airport", "China", 23.7206, 106.96, "CHINA"],
    ["DNH", "敦煌", "Dunhuang Mogao International Airport", "China", 40.162, 94.8128, "CHINA"],
    ["KWL", "桂林", "Guilin Liangjiang International Airport", "China", 25.2198, 110.0396, "CHINA"],
    ["RIZ", "日照", "Rizhao Shanzihe Airport", "China", 35.405, 119.3244, "CHINA"],
  ];
  airportAdds.forEach(([iata, city, airportName, country, lat, lon, region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat, lon], region };
  });

  // [iata, status, 額外欄位（只用既有欄位 nonstop/stops/servicePatterns）]
  const routes = [
    // 新開或復航 7
    ["JXA", "ACTIVE"],
    ["TCZ", "ACTIVE"],
    ["LDS", "ACTIVE"],
    ["MXZ", "ACTIVE"],
    ["HLD", "ACTIVE"],
    ["ZFL", "ACTIVE"],
    ["NZH", "SEASONAL"],   // ← 待 Shao 決定：7 月公告說復航、民航局註銷冬春許可
    // 加密 15
    ["BHY", "ACTIVE"],
    ["BPE", "ACTIVE"],
    ["CGQ", "ACTIVE"],
    ["CKG", "ACTIVE"],
    ["CTU", "ACTIVE"],
    ["DLC", "ACTIVE", { servicePatterns:[
      { flightNumbers:[], nonstop:true, stops:[] },
      { flightNumbers:[], nonstop:false, stops:["RIZ"] },
    ] }],
    ["HAK", "ACTIVE"],
    ["HRB", "ACTIVE"],
    ["KHG", "ACTIVE"],
    ["LHW", "ACTIVE"],
    ["MIG", "ACTIVE"],
    ["NBS", "ACTIVE"],
    ["SZX", "ACTIVE"],
    ["TNA", "ACTIVE"],
    ["URC", "ACTIVE"],
    // 熱門或 C919 4
    ["AEB", "ACTIVE", { nonstop:false, stops:["CKG"] }],
    ["CAN", "ACTIVE"],
    ["DNH", "ACTIVE"],
    ["KWL", "ACTIVE"],
  ];

  const existing = new Set(window.AIRLINE_DATA.MU.map(route => `${route.origin}:${route.iata}`));
  routes.forEach(([iata, status, extra]) => {
    const key = `PVG:${iata}`;
    if (existing.has(key)) throw new Error(`MU duplicate route: ${key}`);
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`MU route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.MU.push({ iata, ...airport, frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"PVG", airline:"MU", alliance:"SkyTeam", status, ...(extra || {}) });
    existing.add(key);
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L2303）", error); }

// ─── 2026-12 MU 虹橋（SHA）出發國內線：東航官方點名、網站原本沒有的 18 條 ─────────────
// 範圍：只含 SHA 出發的中國大陸國內線。起點一律 SHA，不另建反向列。
// Shao 決定：「虹橋出發的 18 條全收」（新開或復航 6、加密 9、C919 3）。
// 來源：東航官網新聞（ceair.com）與上交所月度營運公告。
// 營運公司：官方沒有逐線說明；上海航空（FM）名下的瓊海、庫爾勒、伊寧、長白山照浦東做法也放在 MU。
// flightNumbers 與 frequency 一律留空。
// 長白山 NBS、昆明 KMG、成都雙流 CTU、武漢 WUH 從浦東（PVG）已有列；虹橋各另建一列（鍵是 airline＋origin＋iata）。
// 不收「上海—北京首都」「上海—大同」：官方沒寫是浦東還是虹橋。
// 經停：SHA–JIC（上海虹橋—西安—金昌）iata 為終點 JIC，nonstop:false、stops:["XIY"]（與 PVG–AEB 經 CKG 同寫法）。
// 待 Shao 決定：SHA–SHE（瀋陽）。官方寫「季節性恢復」，狀態暫填 SEASONAL，不代表已決定。
// 待確認：SHA–AAT（阿勒泰）。9 月營運公告（2026-10-15）寫「加密上海虹橋-阿勒泰」；
//   民航局 2026-07-24 表有上海航空「上海—阿勒泰」在 2026-06-30 註銷。照指示狀態用 ACTIVE，沒有改成停飛。
// 滿洲里 PVG–NZH 維持 SEASONAL，這個區塊沒有動它。
// 這個版本沒有改 index.html：SHA 已有 MU 起點標記與 HUB_COORDS。英文介面沒有這 12 個新機場的 AIRPORT_CITY_EN 英文城市名，
//   英文模式會顯示中文城市名。
try {
(() => {
  const airportAdds = [
    ["AAT", "阿勒泰", "Altay Xuedu Airport", "China", 47.7499, 88.0858, "CHINA"],
    ["BAR", "瓊海", "Qionghai Bo'ao Airport", "China", 19.141, 110.4528, "CHINA"],
    ["INC", "銀川", "Yinchuan Hedong International Airport", "China", 38.3228, 106.3932, "CHINA"],
    ["JHG", "西雙版納", "Xishuangbanna Gasa International Airport", "China", 21.9746, 100.7622, "CHINA"],
    ["JIC", "金昌", "Jinchang Jinchuan Airport", "China", 38.5422, 102.3483, "CHINA"],
    ["KRL", "庫爾勒", "Korla Licheng Airport", "China", 41.615, 86.1408, "CHINA"],
    ["KWE", "貴陽", "Guiyang Longdongbao International Airport", "China", 26.5418, 106.804, "CHINA"],
    ["NNG", "南寧", "Nanning Wuxu International Airport", "China", 22.5981, 108.1819, "CHINA"],
    ["SWA", "揭陽潮汕", "Jieyang Chaoshan International Airport", "China", 23.552, 116.5033, "CHINA"],
    ["SYX", "三亞", "Sanya Phoenix International Airport", "China", 18.3029, 109.412, "CHINA"],
    ["YIN", "伊寧", "Ili Yining International Airport", "China", 43.9558, 81.3303, "CHINA"],
    ["ZUH", "珠海", "Zhuhai Jinwan Airport", "China", 22.0064, 113.376, "CHINA"],
  ];
  airportAdds.forEach(([iata, city, airportName, country, lat, lon, region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat, lon], region };
  });

  // [iata, status, 額外欄位（只用既有欄位 nonstop/stops）]
  const routes = [
    // 新開或復航 6
    ["NBS", "ACTIVE"],
    ["BAR", "ACTIVE"],
    ["KRL", "ACTIVE"],
    ["YIN", "ACTIVE"],
    ["JIC", "ACTIVE", { nonstop:false, stops:["XIY"] }],
    ["JHG", "ACTIVE"],
    // 加密 9
    ["NNG", "ACTIVE"],
    ["SWA", "ACTIVE"],
    ["KWE", "ACTIVE"],
    ["KMG", "ACTIVE"],
    ["CTU", "ACTIVE"],
    ["WUH", "ACTIVE"],
    ["INC", "ACTIVE"],
    ["SYX", "ACTIVE"],
    ["AAT", "ACTIVE"],   // ← 待確認：民航局 2026-07-24 表有上航「上海—阿勒泰」2026-06-30 註銷；照指示維持 ACTIVE
    // C919 3
    ["ZUH", "ACTIVE"],
    ["SHE", "ACTIVE"],
    ["CGO", "ACTIVE"],
  ];

  const existing = new Set(window.AIRLINE_DATA.MU.map(route => `${route.origin}:${route.iata}`));
  routes.forEach(([iata, status, extra]) => {
    const key = `SHA:${iata}`;
    if (existing.has(key)) throw new Error(`MU duplicate route: ${key}`);
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`MU route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.MU.push({ iata, ...airport, frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin:"SHA", airline:"MU", alliance:"SkyTeam", status, ...(extra || {}) });
    existing.add(key);
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 L2390）", error); }

// ─── 2026-12 MU 上海雙場國內線補齊：浦東／虹橋新增 17 條 ─────────────
// 範圍：PVG 或 SHA 出發的中國大陸國內線。起點依核定清單，不另建反向列。
// 營運公司：上海航空（FM）照現有慣例也放在 MU。
// flightNumbers 與 frequency 一律留空。
// 待 Shao 決定：PVG–TFU 維持現況，這個區塊沒有改它。
try {
(() => {
  const airportAdds = [
    ["DAT", "大同", "Datong Yungang International Airport", "China", 40.0614, 113.4805, "CHINA"],
    ["ZAT", "昭通", "Zhaotong Zhaoyang Airport", "China", 27.2058, 103.6915, "CHINA"],
    ["ZYI", "遵義", "Zunyi Xinzhou Airport", "China", 27.8107, 107.2472, "CHINA"],
    ["ACX", "興義", "Xingyi Wanfenglin Airport", "China", 25.0834, 104.9608, "CHINA"],
    ["NAO", "南充", "Nanchong Gaoping Airport", "China", 30.7981, 106.1642, "CHINA"],
    ["JNZ", "錦州", "Jinzhou Bay Airport", "China", 40.936, 121.2771, "CHINA"],
    ["DSN", "鄂爾多斯", "Ordos Ejin Horo International Airport", "China", 39.4935, 109.8599, "CHINA"],
    ["YBP", "宜賓", "Yibin Wuliangye Airport", "China", 28.8584, 104.5262, "CHINA"],
    ["HDG", "邯鄲", "Handan Airport", "China", 36.5248, 114.4241, "CHINA"],
    ["LZO", "瀘州", "Luzhou Yunlong Airport", "China", 29.0304, 105.4684, "CHINA"],
    ["LZH", "柳州", "Liuzhou Bailian Airport", "China", 24.2075, 109.391, "CHINA"],
    ["JGN", "嘉峪關", "Jiayuguan International Airport", "China", 39.8591, 98.3393, "CHINA"],
  ];
  airportAdds.forEach(([iata, city, airportName, country, lat, lon, region]) => {
    if (!window.AIRPORT_MASTER[iata]) window.AIRPORT_MASTER[iata] = { city, airportName, country, coords:[lat, lon], region };
  });

  // [origin, iata, status]
  const routes = [
    ["PVG", "PEK", "ACTIVE"],
    ["SHA", "PEK", "ACTIVE"],
    ["SHA", "CAN", "ACTIVE"],
    ["PVG", "SWA", "ACTIVE"],
    ["PVG", "DAT", "ACTIVE"],
    ["PVG", "ZAT", "ACTIVE"],
    ["PVG", "ZYI", "ACTIVE"],
    ["PVG", "ACX", "ACTIVE"],
    ["PVG", "NAO", "ACTIVE"],
    ["PVG", "JNZ", "ACTIVE"],
    ["PVG", "DSN", "ACTIVE"],
    ["PVG", "YBP", "ACTIVE"],
    ["PVG", "HDG", "ACTIVE"],
    ["PVG", "LZO", "ACTIVE"],
    ["SHA", "LZO", "ACTIVE"],
    ["PVG", "LZH", "ACTIVE"],
    ["PVG", "JGN", "ACTIVE"],
  ];

  const existing = new Set(window.AIRLINE_DATA.MU.map(route => `${route.origin}:${route.iata}`));
  routes.forEach(([origin, iata, status]) => {
    const key = `${origin}:${iata}`;
    if (existing.has(key)) throw new Error(`MU duplicate route: ${key}`);
    const airport = window.AIRPORT_MASTER[iata];
    if (!airport) throw new Error(`MU route airport missing from AIRPORT_MASTER: ${iata}`);
    window.AIRLINE_DATA.MU.push({ iata, ...airport, frequency:null, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers:[], origin, airline:"MU", alliance:"SkyTeam", status });
    existing.add(key);
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（airline-data.js 區塊 MU 上海雙場國內線）", error); }
try {
// ─── 2026-12 VJ 越捷航空／VZ 泰越捷航空：台灣出發航線（只做 TPE／KHH／RMQ／TNN） ─────────────
// 起點一律是台灣機場；不收越南或泰國境內線，也不收沒有台灣機場的航段。
// 例外：VZ BKK–TPE（BKK–TPE–KIX/OKA/CTS 服務的第一段）以樞紐 BKK 為起點收錄，做法與 TG 相同。
// 來源：GLOBAL JOURNEY（泰越捷日本官方代理）https://globaljourney.worldcompass.co.jp/vietjet_thailand/ 、AeroRoutes 2026-08-03 https://www.aeroroutes.com/eng/260803-vznw26tw 。班次：VZ566、VZ568 每日，VZ570 每週 4 班，合計每週 18 班。
// 只寫「兩個獨立權威來源都確認有在飛」的航線；frequency 只在兩個來源一致時填，否則留 null（與 IT 同做法）。
// 班次單位：每週單向（台灣出發）。2026-12-14 查證；11～12 月暫時減班已在 12/4～12/9 前結束，這裡寫的是減班後的班次。
(() => {
  const groups = [
    ["VJ", [
      ["TPE","HAN","ACTIVE",14,["VJ941","VJ942","VJ943"]],
      ["TPE","SGN","ACTIVE",null,["VJ842","VJ843"]],
      ["TPE","PQC","ACTIVE",null,["VJ844","VJ845"]],
      ["KHH","HAN","ACTIVE",14,["VJ946","VJ947"]],
      ["KHH","SGN","ACTIVE",null,["VJ885","VJ886"]],
      ["RMQ","HAN","ACTIVE",14,["VJ948","VJ949"]],
      ["RMQ","SGN","ACTIVE",null,["VJ852","VJ853"]],
      ["TNN","HAN","ACTIVE",4,["VJ1942","VJ1943"]],
    ]],
    ["VZ", [
      ["BKK","TPE","ACTIVE",18,["VZ566","VZ568","VZ570"]],
      ["TPE","KIX","ACTIVE",7,["VZ566","VZ567"]],
      ["TPE","OKA","ACTIVE",7,["VZ568","VZ569"]],
    ]],
  ];
  groups.forEach(([code, routes]) => {
    window.AIRLINE_DATA[code] = window.AIRLINE_DATA[code] || [];
    const existing = new Set(window.AIRLINE_DATA[code].map(route => `${route.origin}:${route.iata}`));
    routes.forEach(([origin, iata, status, frequency, flightNumbers]) => {
      const key = `${origin}:${iata}`;
      if (existing.has(key)) throw new Error(`${code} duplicate route: ${key}`);
      const airport = window.AIRPORT_MASTER[iata];
      if (!airport) throw new Error(`${code} route airport missing from AIRPORT_MASTER: ${iata}`);
      window.AIRLINE_DATA[code].push({ iata, ...airport, frequency, frequencyType:"weekly", lastUpdated:"2026-12", flightNumbers, origin, airline:code, alliance:"Independent", status });
      existing.add(key);
    });
  });
})();
} catch (error) { console.error("[airline-data] 補丁失敗（區塊 VJ/VZ）", error); }
