/* Zero to One — 영문·중문 진단(한국 진출·한국 제품 구매). 서버·유료 API 없이 브라우저에서만 계산합니다.
   모든 문구는 [영문, 중문] 순서입니다. 규정 문구를 고칠 때는 두 언어를 함께 고쳐 주세요. */
(function () {
  "use strict";
  var L = document.documentElement.lang.indexOf("zh") === 0 ? 1 : 0;
  function t(a) { return Array.isArray(a) ? a[L] : a; }
  var RATE = { USD: 1400, CNY: 200 }, MAIL = "karma700@naver.com", KAKAO = "https://open.kakao.com/o/sWDRY35h";
  var OK = "ok", FIX = "fix", CHK = "chk", LABEL = { ok: ["Ready", "已具备"], fix: ["To do", "需准备"], chk: ["Check", "需确认"] };

  /* n 이름, ko 한국어 이름, w 인식 단어, reg 별도 수입 요건 여부, duty 관세 가정, req 요건, doc 준비물, ch 채널, tip 판매 방향, fair 전시회, src 한국 내 산지·시장, qc 구매 시 확인 */
  var C = {
    beauty: { n: ["Beauty", "美妆护肤"], ko: "화장품", reg: 1, duty: 8, m: "beauty",
      w: "cosmetic|cosmetics|cream|serum|lotion|toner|essence|sunscreen|sunblock|makeup|lipstick|lip balm|foundation|cushion|mascara|shampoo|conditioner|body wash|cleanser|facial mask|face mask|sheet mask|mask pack|perfume|fragrance|skincare|skin care|hair oil|soap|nail polish|化妆品|面霜|乳霜|精华|乳液|爽肤水|防晒霜|防晒|口红|粉底|气垫|睫毛膏|洗发水|护发素|沐浴露|洁面|面膜|香水|护肤品|香皂|护手霜|唇膏|美妆",
      req: ["Cosmetics must be imported by a company registered with Korea's food and drug ministry (MFDS) as a cosmetics responsible seller. General cosmetics need no pre-approval. Functional ones, such as sunscreen, whitening and anti-wrinkle products, need an MFDS review or report first.", "进口方须在韩国食品医药品安全处（MFDS）登记为化妆品责任销售企业。普通化妆品无需事前审批，防晒、美白、抗皱等功能性化妆品须先通过MFDS审查或备案。"],
      doc: ["Full ingredient list, manufacturing certificate, and test reports for each batch", "全成分表、生产证明、各批次检测报告"],
      ch: [["Olive Young", "Korea's leading beauty retailer. Entry is by proposal, usually through a Korean vendor", "韩国代表性美妆零售商，通常由韩国供应商提案进驻"], ["Naver Smart Store", "Brand store with search and reviews", "以搜索和评价为主的品牌店铺"], ["Coupang", "Large marketplace with fast delivery", "以快速配送见长的大型电商平台"]],
      tip: ["Korean buyers compare ingredients and reviews closely. Lead with one clear benefit and proof, not a full product line.", "韩国消费者非常看重成分和评价。建议先主推一个功效明确、有依据的单品，不要一次推出全系列。"],
      fair: "CosmoBeauty Seoul", src: [["Incheon · Hwaseong", "Cosmetics makers and contract manufacturers", "化妆品品牌与代工企业"], ["Osong (Cheongju)", "Bio and cosmetics cluster", "生物与化妆品产业园区"]],
      qc: ["ingredient list against your country's banned list, shelf life left, and whether the brand allows export to your country", "成分是否符合贵国禁用清单、剩余保质期、品牌是否允许出口至贵国"] },
    food: { n: ["Food & drinks", "食品饮料"], ko: "식품", reg: 1, duty: 8, m: "food",
      w: "food|snack|snacks|chocolate|cookie|cookies|biscuit|candy|coffee|tea|juice|drink|beverage|sauce|noodle|noodles|ramen|rice|honey|jam|nuts|cheese|butter|wine|beer|whisky|whiskey|sake|liquor|baijiu|meat|sausage|seafood|olive oil|spice|spices|cereal|seaweed|kimchi|食品|零食|巧克力|饼干|糖果|咖啡|茶叶|茶|果汁|饮料|酱|调料|面条|方便面|拉面|大米|蜂蜜|果酱|坚果|奶酪|黄油|葡萄酒|红酒|啤酒|威士忌|白酒|肉|香肠|海鲜|橄榄油|海苔|泡菜",
      req: ["The importer must register an imported food business, and the overseas factory must be registered with MFDS before the import declaration. Every product needs a Korean label.", "进口商须办理进口食品营业登记，海外工厂须在进口申报前完成MFDS登记。每件产品都须有韩文标签。"],
      doc: ["Ingredients with percentages, manufacturing process, and factory registration details", "含配比的原料表、生产工艺说明、工厂登记信息"],
      ch: [["Coupang", "Large marketplace for everyday food", "日常食品需求大的电商平台"], ["Kurly", "Curated premium grocery", "精选高端生鲜食品平台"], ["Naver Smart Store", "Good for brand story and gift sets", "适合品牌故事和礼盒"]],
      tip: ["Small packs and gift sets make a first trial easier. Check that every additive is permitted in Korea before you quote a price.", "小包装和礼盒更容易打开首次购买。报价前请先确认所有添加剂在韩国均可使用。"],
      fair: "SEOUL FOOD", src: [["Iksan", "National food cluster", "韩国国家食品产业园区"], ["Seoul · Gyeonggi", "Food brands and export agents", "食品品牌与出口代理商"]],
      qc: ["shelf life at shipping, ingredient and allergen list, and export documents the factory can issue", "发货时的剩余保质期、原料及过敏原信息、工厂可提供的出口文件"] },
    supp: { n: ["Supplements", "保健食品"], ko: "건강기능식품", reg: 1, duty: 8, m: "food",
      w: "supplement|supplements|vitamin|vitamins|probiotic|probiotics|omega 3|omega-3|collagen|protein|melatonin|cbd|gummies|ginseng|red ginseng|保健品|保健食品|维生素|益生菌|鱼油|胶原蛋白|蛋白粉|褪黑素|软糖|人参|红参|高丽参",
      req: ["Health claims are allowed only for products that meet Korea's health functional food rules. Ingredients that are legal elsewhere can be banned or treated as medicine in Korea.", "只有符合韩国健康功能食品规定的产品才能宣传功效。在其他国家合法的成分，在韩国可能被禁止或按药品管理。"],
      doc: ["Exact ingredient amounts per dose, function claims, and factory registration details", "每份各成分含量、功效宣称、工厂登记信息"],
      ch: [["Naver Smart Store", "Search-led purchases", "搜索购买占比高"], ["Coupang", "Repeat purchases", "适合复购"], ["Olive Young", "Beauty and wellness products", "美容与健康类产品"]],
      tip: ["Check ingredients first. If one is not accepted, a Korean version of the formula may be needed.", "请先核对成分。如有不被认可的成分，可能需要调整为韩国版配方。"],
      fair: "SEOUL FOOD", src: [["Geumsan", "Korea's best-known ginseng market", "韩国最知名的人参集散地"], ["Osong (Cheongju)", "Bio-health cluster", "生物健康产业园区"]],
      qc: ["amount per dose, permitted health claims, and shelf life at shipping", "每份含量、允许的功效宣称、发货时的剩余保质期"] },
    fashion: { n: ["Clothing", "服装"], ko: "의류", reg: 0, duty: 13, m: "other",
      w: "clothing|clothes|shirt|t-shirt|tshirt|hoodie|sweater|cardigan|dress|skirt|pants|jeans|jacket|coat|suit|underwear|socks|leggings|swimwear|hanbok|apparel|knitwear|服装|衣服|衬衫|t恤|卫衣|毛衣|针织衫|连衣裙|裙子|裤子|牛仔裤|夹克|外套|大衣|羽绒服|西装|内衣|袜子|泳衣|韩服",
      req: ["Adult clothing usually needs no KC mark, but it must meet safety standards and carry a Korean label with fibre content, importer, origin and care details.", "成人服装通常无需KC标志，但须符合安全标准，并附有注明纤维成分、进口商、原产地和洗涤方法的韩文标签。"],
      doc: ["Fibre content, care instructions, size chart in centimetres, and origin", "纤维成分、洗涤说明、厘米尺码表、原产地"],
      ch: [["Musinsa", "Leading fashion platform, strong for casual and street styles", "韩国领先的时尚平台，休闲与街头风格见长"], ["29CM · W Concept", "Curated designer and lifestyle brands", "设计师与生活方式品牌精选平台"], ["Naver Smart Store", "Own brand store", "自营品牌店铺"]],
      tip: ["Show real measurements in centimetres and photos on Korean-size models. Start with a few best sellers before a seasonal range.", "请提供厘米实测尺寸和贴近韩国体型的模特图。先上架少量畅销款，再扩展整季系列。"],
      fair: "Preview in Seoul", src: [["Dongdaemun, Seoul", "Wholesale fashion market open at night", "夜间营业的服装批发市场"], ["Daegu", "Fabric and textile makers", "面料与纺织企业"]],
      qc: ["size tolerance, fibre content label, colour fastness, and reorder time", "尺寸公差、成分标签、色牢度、补货周期"] },
    kids: { n: ["Baby & kids", "母婴儿童"], ko: "유아동", reg: 1, duty: 8, m: "kids",
      w: "toy|toys|baby|kids|children|stroller|crib|diaper|diapers|doll|puzzle|toddler|infant|玩具|婴儿|儿童|宝宝|婴儿车|童车|纸尿裤|尿不湿|娃娃|积木|童装|母婴",
      req: ["Products for children aged 13 or under fall under Korea's children's product safety law. Depending on the item, KC certification, confirmation or a supplier declaration is needed before customs clearance.", "13岁以下儿童使用的产品适用韩国《儿童产品安全特别法》。根据品类，须在通关前完成KC认证、安全确认或供应商符合性声明。"],
      doc: ["Target age, materials list, and any existing test reports", "适用年龄、材质清单、已有检测报告"],
      ch: [["Coupang", "Everyday baby goods", "日常母婴用品"], ["Naver Smart Store", "Parents compare reviews here", "家长习惯在此比较评价"], ["Baby fairs", "Direct feedback from parents", "可直接获得家长反馈"]],
      tip: ["Put the KC number and age range at the top of the product page. Parents look for safety first.", "请将KC编号和适用年龄放在详情页最上方，家长最先关注安全性。"],
      fair: "CoBe Baby Fair", src: [["Namdaemun, Seoul", "Children's clothing wholesale market", "童装批发市场"], ["Seoul · Gyeonggi", "Baby goods brands", "母婴用品品牌"]],
      qc: ["age grade, small parts, material test reports, and safety marks your country requires", "年龄分级、小零件、材质检测报告、贵国要求的安全标志"] },
    elec: { n: ["Electronics", "电子电器"], ko: "전기·전자", reg: 1, duty: 8, m: "elec",
      w: "electronics|earbuds|earphones|headphones|speaker|charger|power bank|battery|lamp|light|led|fan|humidifier|air purifier|vacuum|camera|watch phone|smartwatch|keyboard|mouse|monitor|projector|massager|hair dryer|robot|drone|adapter|cable|phone case|gadget|电子产品|耳机|音箱|充电器|充电宝|电池|台灯|灯|风扇|加湿器|空气净化器|吸尘器|摄像头|相机|智能手表|键盘|鼠标|显示器|投影仪|按摩仪|吹风机|机器人|无人机|适配器|数据线",
      req: ["Mains-powered and battery products usually need KC safety approval. Bluetooth, Wi-Fi and other electronic devices also need KC approval for radio waves and interference.", "接电或带电池的产品通常需要KC安全认证。蓝牙、Wi-Fi等电子设备还须通过KC电磁波与无线认证。"],
      doc: ["Circuit diagram, parts list, model names, battery test report, and existing CE, FCC or CCC reports", "电路图、零部件清单、型号、电池检测报告、已有CE/FCC/CCC报告"],
      ch: [["Coupang", "Large demand for small electronics", "小家电需求大"], ["Wadiz", "Crowdfunding, good for testing a new idea", "众筹平台，适合测试新品"], ["Naver Smart Store", "Specification and price comparison", "便于比较规格与价格"]],
      tip: ["Decide on one model first, because approval is tied to the model. Offer Korean manuals and a local repair or exchange contact.", "认证与型号绑定，请先确定一个型号。同时准备韩文说明书和韩国本地维修或换货联系方式。"],
      fair: "KES (Korea Electronics Show)", src: [["Guro · Gasan, Seoul", "Small device makers and IT firms", "小型设备与IT企业"], ["Gumi", "Electronics manufacturing base", "电子产业制造基地"]],
      qc: ["voltage and plug type, battery shipping documents, warranty terms, and approval marks for your country", "电压与插头、电池运输文件、保修条件、贵国所需认证标志"] },
    kitchen: { n: ["Kitchenware", "厨房用品"], ko: "주방용품", reg: 1, duty: 8, m: "food2",
      w: "tumbler|wine glass|wine glasses|glassware|酒杯|玻璃杯|cup|mug|bottle|plate|bowl|pan|pot|knife|cutlery|kettle|kitchenware|lunch box|cutting board|tableware|chopsticks|spoon|cookware|air fryer|blender|保温杯|水杯|杯子|马克杯|水瓶|盘子|碗|锅|平底锅|刀|餐具|水壶|厨具|饭盒|便当盒|砧板|筷子|勺子|空气炸锅|搅拌机",
      req: ["Items that touch food are declared to MFDS like food. The overseas factory must be registered before the import declaration, and each material must meet Korean standards.", "接触食品的用品须像食品一样向MFDS申报。海外工厂须在进口申报前登记，各材质须符合韩国标准。"],
      doc: ["Material of every part that touches food, factory registration details, and test reports", "所有接触食品部位的材质、工厂登记信息、检测报告"],
      ch: [["Ohouse", "Home and living platform", "家居生活平台“今日之家”"], ["Coupang", "Everyday kitchen goods", "日常厨房用品"], ["Naver Smart Store", "Gift sets and brand store", "礼盒与品牌店铺"]],
      tip: ["Show the size in millilitres and centimetres, whether it is dishwasher-safe, and the material of each part.", "请标明容量（毫升）、尺寸（厘米）、能否使用洗碗机以及各部位材质。"],
      fair: "Seoul Living Design Fair", src: [["Namdaemun, Seoul", "Kitchenware wholesale stores", "厨房用品批发商街"], ["Icheon", "Ceramics and pottery", "陶瓷工艺产地"]],
      qc: ["food-contact test reports, coating, breakage rate, and packing", "食品接触检测报告、涂层、破损率、包装"] },
    living: { n: ["Home & living", "家居生活"], ko: "생활·홈", reg: 0, duty: 8, m: "other",
      w: "bedding|blanket|pillow|towel|curtain|rug|carpet|furniture|chair|table|desk|sofa|storage|organizer|home decor|vase|frame|umbrella|stationery|notebook|pen|yoga mat|camping|tent|床品|毛毯|被子|枕头|毛巾|窗帘|地毯|家具|椅子|桌子|沙发|收纳|装饰|花瓶|相框|雨伞|文具|笔记本|笔|瑜伽垫|露营|帐篷",
      req: ["Rules differ by item. Textiles need Korean fibre labels, and some household items need a KC mark. Check by HS code before shipping.", "不同品类规定不同。纺织品须有韩文成分标签，部分生活用品需要KC标志。发货前请按HS编码确认。"],
      doc: ["Materials, size, HS code, and origin", "材质、尺寸、HS编码、原产地"],
      ch: [["Ohouse", "Home and living platform", "家居生活平台“今日之家”"], ["29CM", "Design-led lifestyle goods", "注重设计的生活方式商品"], ["Naver Smart Store", "Own brand store", "自营品牌店铺"]],
      tip: ["Show the product in a small Korean apartment. Packed size matters because it decides delivery cost.", "请展示产品在韩国小户型公寓中的使用场景。包装体积决定配送费，务必提前确认。"],
      fair: "Seoul Living Design Fair", src: [["Daegu", "Bedding and textiles", "床品与纺织品"], ["Namdaemun, Seoul", "Household goods wholesale market", "生活用品批发市场"]],
      qc: ["packed size and weight, material label, and damage rate", "包装体积与重量、材质标签、破损率"] },
    acc: { n: ["Bags, shoes & jewelry", "箱包鞋饰"], ko: "패션잡화", reg: 0, duty: 8, m: "other",
      w: "bag|bags|handbag|backpack|tote|wallet|luggage|suitcase|shoes|sneakers|boots|sandals|jewelry|jewellery|necklace|ring|earrings|bracelet|watch|sunglasses|glasses|hat|cap|scarf|belt|gloves|包|包包|手提包|背包|双肩包|钱包|行李箱|鞋|鞋子|运动鞋|靴子|凉鞋|首饰|饰品|项链|戒指|耳环|手链|手表|太阳镜|眼镜|帽子|围巾|腰带|手套",
      req: ["Most items need no KC approval, but Korean labels for material, importer and origin are required. Metal that touches skin must meet safety limits.", "大多无需KC认证，但须有注明材质、进口商和原产地的韩文标签。接触皮肤的金属须符合安全限量。"],
      doc: ["Materials, origin, and proof that the brand and design are yours to sell", "材质、原产地、品牌与设计的合法销售证明"],
      ch: [["Musinsa", "Bags and shoes with a clear style", "风格鲜明的箱包与鞋类"], ["29CM · W Concept", "Designer accessories", "设计师配饰"], ["Naver Smart Store", "Own brand store and gifts", "自营店铺与礼品"]],
      tip: ["Close-up photos of material and finishing matter most. Prepare proof of authenticity from the start.", "材质与做工细节图最重要。请从一开始就准备好正品证明。"],
      fair: "Preview in Seoul", src: [["Namdaemun, Seoul", "Accessories wholesale market", "饰品批发市场"], ["Seongsu, Seoul", "Handmade shoes", "手工鞋产地"], ["Daegu", "Eyewear makers", "眼镜制造企业"]],
      qc: ["material, stitching and plating, metal safety test, and design rights", "材质、缝制与镀层、金属安全检测、设计权"] },
    pet: { n: ["Pet products", "宠物用品"], ko: "반려동물", reg: 1, duty: 8, m: "other",
      w: "pet|dog|cat|puppy|kitten|宠物|狗|猫|犬",
      req: ["Pet food follows Korea's feed rules and needs ingredient registration. Products with animal ingredients can also need quarantine papers. Other pet goods are checked by item.", "宠物食品适用韩国饲料管理规定，须办理成分登记。含动物源成分的产品还可能需要检疫文件。其他宠物用品按品类确认。"],
      doc: ["Ingredients and origin of animal materials, factory approval, and health certificate", "原料及动物源成分来源、工厂资质、卫生证书"],
      ch: [["Coupang", "Repeat orders for food and pads", "食品与尿垫复购多"], ["Pet Friends", "Specialist pet platform", "宠物用品专业平台"], ["Naver Smart Store", "Reviews and brand store", "评价与品牌店铺"]],
      tip: ["Small-dog sizes sell best in Korea, where many owners live in apartments. Give weight ranges in kilograms.", "韩国公寓家庭多，小型犬规格更受欢迎。请用公斤标明适用体重。"],
      fair: "K-PET Fair", src: [["Seoul · Gyeonggi", "Pet food and supplies brands", "宠物食品与用品品牌"]],
      qc: ["ingredients of animal origin, quarantine papers your country needs, and shelf life", "动物源成分、贵国所需检疫文件、保质期"] },
    chem: { n: ["Candles & cleaning", "香薰清洁"], ko: "생활화학", reg: 1, duty: 8, m: "other",
      w: "candle|candles|diffuser|air freshener|detergent|cleaner|fabric softener|bleach|disinfectant|glue|paint|room spray|蜡烛|香薰蜡烛|香薰|扩香|空气清新剂|洗衣液|洗涤剂|清洁剂|柔顺剂|漂白剂|消毒剂|胶水|油漆",
      req: ["Candles, diffusers, detergents and similar goods are managed as household chemical products. A safety test and a report to the environment authority come before sale.", "蜡烛、香薰、洗涤剂等按生活化学产品管理。销售前须完成安全检测并向环境主管部门申报。"],
      doc: ["Full chemical composition, safety data sheet, and label draft", "完整化学成分、安全数据表（SDS）、标签草案"],
      ch: [["Ohouse", "Home fragrance and living", "家居香氛与生活用品"], ["29CM", "Design-led fragrance brands", "注重设计的香氛品牌"], ["Coupang", "Everyday cleaning goods", "日常清洁用品"]],
      tip: ["Each scent can need its own check, so start with two or three best-selling scents.", "每种香型可能需要单独确认，建议先从两三款畅销香型开始。"],
      fair: "Seoul Living Design Fair", src: [["Bangsan Market, Seoul", "Candle and fragrance materials", "蜡烛与香氛原料市场"]],
      qc: ["safety data sheet, dangerous-goods status for shipping, and label language", "安全数据表、是否属于运输危险品、标签语言"] },
    etc: { n: ["Other", "其他"], ko: "소비재", reg: 1, duty: 8, m: "other", w: "",
      req: ["Requirements depend on the HS code and use. Confirm the code first, then check whether KC, MFDS or another approval applies.", "具体要求取决于HS编码和用途。请先确认编码，再核对是否需要KC、MFDS或其他审批。"],
      doc: ["HS code, materials, intended use, and catalogue", "HS编码、材质、用途、产品目录"],
      ch: [["Naver Smart Store", "Own brand store", "自营品牌店铺"], ["Coupang", "Large marketplace", "大型电商平台"], ["Wadiz", "Crowdfunding for new ideas", "新品众筹平台"]],
      tip: ["Test one product with a clear use before you bring in the full range.", "先用一款用途明确的产品测试，再引入全系列。"],
      fair: "", src: [["Seoul · Gyeonggi", "Brands and export agents", "品牌与出口代理商"]],
      qc: ["specifications, test reports, packing, and delivery terms", "规格、检测报告、包装、交货条件"] }
  };
  /* [인식 정규식, 상태, 문구, 적용 카테고리] */
  var FLAG = [
    [/\bcbd\b|hemp|cannabis|大麻/i, FIX, ["CBD and cannabis ingredients are strictly controlled in Korea and cannot be sold as ordinary goods.", "CBD及大麻成分在韩国受到严格管制，不能作为普通商品销售。"]],
    [/melatonin|褪黑素/i, FIX, ["Melatonin is treated as a medicine in Korea, so it cannot be sold as a supplement.", "褪黑素在韩国按药品管理，不能作为保健食品销售。"]],
    [/wine|beer|whisk|sake|liquor|baijiu|vodka|酒/i, FIX, ["Alcohol needs a licensed liquor importer, and ordinary online delivery is restricted.", "酒类须由持有许可的酒类进口商经营，普通线上配送受限。"], "food"],
    [/meat|sausage|jerky|cheese|butter|milk|肉|香肠|奶酪|黄油|牛奶/i, CHK, ["Meat and dairy products face extra country, factory and quarantine checks.", "肉类和乳制品须额外确认出口国、工厂资质及检疫要求。"], "food pet"],
    [/sunscreen|sunblock|spf|whitening|brighten|wrinkle|anti-?ag|hair loss|防晒|美白|祛皱|抗皱|抗老|防脱/i, CHK, ["Your product name suggests a functional cosmetic. Plan for an MFDS review or report before import.", "从产品名称看可能属于功能性化妆品，进口前须安排MFDS审查或备案。"], "beauty"],
    [/organic|有机/i, CHK, ["'Organic' claims need proof that Korea recognises. For food, check whether your certificate is accepted.", "“有机”宣称须有韩国认可的依据。食品请确认贵方证书是否被认可。"]],
    [/electric|battery|rechargeable|usb|led|air fryer|blender|电动|充电|电热|空气炸锅|搅拌机/i, CHK, ["Because it uses electricity, a KC safety check applies on top of the other rules.", "由于产品用电，除其他规定外还须确认KC安全认证。"], "kitchen living acc kids pet beauty"],
    [/bluetooth|wireless|wi-?fi|smart|蓝牙|无线|智能/i, CHK, ["Wireless functions need Korean radio approval for the exact model.", "带无线功能的产品须按具体型号取得韩国无线认证。"]],
    [/baby|kids|children|toddler|infant|婴儿|儿童|宝宝|童/i, CHK, ["If it is made for children, Korea's children's product rules or stricter limits can apply.", "如面向儿童，可能适用韩国儿童产品规定或更严格的限量标准。"], "beauty food kitchen elec living"],
    [/vegan|纯素/i, CHK, ["Vegan claims sell well, but keep a certificate or test evidence ready.", "“纯素”卖点有吸引力，但请准备好证书或检测依据。"]],
    [/leather|皮革|真皮/i, CHK, ["State the exact leather type. Exotic skins need wildlife trade papers.", "请注明皮革的具体种类。珍稀动物皮革须提供野生动物贸易文件。"]]
  ];
  var READY = [["importer", ["Korean importer or company", "已有韩国进口商或公司"]], ["cert", ["Korean approval checked", "已确认韩国认证要求"]], ["label", ["Korean label or page", "已有韩文标签或详情页"]], ["stock", ["Stock for a first order", "有首批库存"]], ["tm", ["Korean trademark filed", "已申请韩国商标"]], ["sales", ["Online sales experience", "有线上销售经验"]]];
  var START = { auto: ["Recommend for me", "请帮我推荐"], dist: ["Find a distributor", "找经销商"], online: ["Sell online first", "先做线上"], own: ["Set up a company", "设立公司"] };
  var QTY = { 50: ["Under 100", "100件以下"], 100: ["100–299", "100–299件"], 300: ["300–999", "300–999件"], 1000: ["1,000+", "1,000件以上"] };
  var QKO = { 50: "100개 미만", 100: "100~299개", 300: "300~999개", 1000: "1,000개 이상" };
  /* 도착 국가별 확인 사항 */
  var MK = {
    CN: { n: ["Mainland China", "中国大陆"], ko: "중국", beauty: ["General trade needs NMPA registration or filing. Cross-border e-commerce follows separate rules.", "一般贸易须完成国家药监局注册或备案，跨境电商适用另外的规定。"], food: ["The Korean factory must be registered with China Customs, and a Chinese label is needed.", "韩国工厂须在中国海关总署注册，并须有中文标签。"], elec: ["Listed products need CCC certification.", "目录内产品须取得CCC认证。"], other: ["Check GB standards and Chinese labels for the item.", "请确认该品类的国家标准（GB）与中文标签要求。"] },
    HK: { n: ["Hong Kong", "中国香港"], ko: "홍콩", beauty: ["No general pre-approval, but consumer safety rules apply.", "一般无需事前审批，但须符合消费品安全规定。"], food: ["Food importers must register, and labels must meet local rules.", "食品进口商须登记，标签须符合当地规定。"], elec: ["Household electrical goods need safety certificates and a suitable plug.", "家用电器须有安全证书和合适的插头。"], other: ["Consumer goods safety rules apply.", "适用消费品安全规定。"] },
    TW: { n: ["Taiwan", "中国台湾"], ko: "대만", beauty: ["Product registration and a product information file are needed.", "须完成产品登录并准备产品信息档案（PIF）。"], food: ["Importer registration, inspection and a Traditional Chinese label are needed.", "须办理进口商登录、查验，并使用繁体中文标签。"], elec: ["Listed products need BSMI approval.", "列管产品须通过BSMI检验。"], other: ["Check the commodity inspection list and Traditional Chinese labels.", "请确认商品检验目录与繁体中文标签要求。"] },
    SEA: { n: ["Southeast Asia", "东南亚"], ko: "동남아시아", beauty: ["Most ASEAN countries need a cosmetics notification filed by a local company.", "多数东盟国家须由当地公司办理化妆品备案。"], food: ["Each country has its own food registration. Halal status matters in Indonesia and Malaysia.", "各国食品登记制度不同。印尼、马来西亚须重视清真认证。"], elec: ["Safety and radio approval differ by country.", "各国安全与无线认证要求不同。"], other: ["Check labels and import permits for each country.", "请按国家确认标签与进口许可。"] },
    US: { n: ["United States", "美国"], ko: "미국", beauty: ["Facility registration and product listing with the FDA are generally needed.", "通常须向FDA办理工厂注册与产品列名。"], food: ["The factory registers with the FDA, and prior notice is sent before arrival.", "工厂须在FDA注册，并在到货前提交预先通知。"], elec: ["FCC rules apply, and many retailers ask for UL or ETL reports.", "须符合FCC规定，许多零售商还要求UL或ETL报告。"], other: ["Check tariffs, origin labels and consumer product safety rules.", "请确认关税、原产地标签与消费品安全规定。"] },
    EU: { n: ["European Union", "欧盟"], ko: "유럽연합", beauty: ["An EU responsible person and a CPNP notification are needed.", "须指定欧盟责任人并完成CPNP通报。"], food: ["Animal ingredients face strict checks, and labels must use the local language.", "动物源成分审查严格，标签须使用当地语言。"], elec: ["CE marking and recycling registration are needed.", "须有CE标志并办理回收登记。"], other: ["Product safety rules call for a responsible party in the EU.", "产品安全规定要求在欧盟设有责任方。"] },
    JP: { n: ["Japan", "日本"], ko: "일본", beauty: ["A licensed Japanese importer must handle cosmetics.", "须由持有许可的日本进口商经营化妆品。"], food: ["An import notification and a Japanese label are needed.", "须提交进口申报并使用日文标签。"], elec: ["PSE applies to electrical goods and radio approval to wireless ones.", "电器须有PSE标志，无线产品须取得无线认证。"], other: ["Check Japanese quality labels for the item.", "请确认该品类的日文品质标签要求。"] },
    XX: { n: ["Other", "其他地区"], ko: "해외", beauty: ["Ask your local authority whether cosmetics need notification or registration.", "请向当地主管部门确认化妆品是否须备案或注册。"], food: ["Ask your local food authority about import registration and labels.", "请向当地食品主管部门确认进口登记与标签要求。"], elec: ["Check voltage, plug and safety approval in your country.", "请确认当地电压、插头与安全认证。"], other: ["Ask your customs broker about import requirements by HS code.", "请按HS编码向报关行确认进口要求。"] }
  };
  var S = {
    needName: ["Choose a product type", "请选择产品类型"],
    copied: ["Copied. Paste it anywhere.", "已复制，可直接粘贴。"], nocopy: ["Could not copy. Please select the text.", "复制失败，请手动选择文字。"],
    kaccNote: ["Korean message to send", "可直接发送的韩文内容"]
  };

  var $ = function (s) { return document.querySelector(s); }, last = null;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(x) { return Number(String(x).replace(/[^0-9.]/g, "")) || 0; }
  function int(n) { return Math.round(n).toLocaleString("en-US"); }
  function won(n) { return L ? int(Math.round(n / 100) * 100) + "韩元" : "about ₩" + int(Math.round(n / 100) * 100); }
  function krw(n) { return (n < 0 ? "-" : "") + "₩" + int(Math.abs(n)); }
  function money(n, cur) { return (cur === "CNY" ? "CNY " : "US$") + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  function toast(m) { var e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("on"); }, 2200); }
  function copy(x) {
    function old() { var a = document.createElement("textarea"); a.value = x; document.body.appendChild(a); a.select(); var ok = document.execCommand("copy"); a.remove(); toast(t(ok ? S.copied : S.nocopy)); }
    if (navigator.clipboard) navigator.clipboard.writeText(x).then(function () { toast(t(S.copied)); }, old); else old();
  }
  function vals(f) {
    var v = {};
    Array.prototype.forEach.call(f.elements, function (e) {
      if (!e.name) return;
      if (e.type === "radio") { if (e.checked) v[e.name] = e.value; return; }
      v[e.name] = e.type === "checkbox" ? e.checked : "num" in e.dataset ? num(e.value) : e.value.trim();
    });
    return v;
  }
  function chips(name, o, def) { return Object.keys(o).map(function (k) { return "<label class='chip'><input type='radio' name='" + name + "' value='" + k + "' required" + (k === def ? " checked" : "") + "><span>" + esc(t(o[k].n || o[k])) + "</span></label>"; }).join(""); }

  /* 제품명 → 카테고리. 이름의 뒤쪽 단어(핵심 명사)를 우선하고, 반려동물·유아동은 앞 단어도 반영 */
  function detect(name) {
    var s = name.toLowerCase(), best = null;
    Object.keys(C).forEach(function (k) {
      if (!C[k].w) return;
      C[k].w.split("|").forEach(function (w) {
        var re = /^[a-z]/.test(w) ? new RegExp("(^|[^a-z])" + w.replace(/[-]/g, "\\-") + "(?:s|es)?(?![a-z])", "g") : new RegExp(w, "g"), m;
        while ((m = re.exec(s))) { var end = m.index + m[0].length; if (!best || end > best.end || (end === best.end && w.length > best.len)) best = { k: k, end: end, len: w.length }; }
      });
    });
    if (/(^|[^a-z])(pet|dog|puppy|kitten|cat(?![\s-]?eye))s?(?![a-z])|宠物|狗|猫粮|猫砂|猫咪/.test(s)) return "pet";
    if (best && /fashion|acc|living/.test(best.k) && /(^|[^a-z])(baby|kids?|children|toddler|infant)|婴儿|儿童|宝宝/.test(s)) return "kids";
    return best && best.k;
  }
  function flags(name, cat) { return FLAG.filter(function (f) { return f[0].test(name) && (!f[3] || f[3].split(" ").indexOf(cat) >= 0); }); }

  /* 한국 판매가 계산. 수입 부가세는 사업자가 공제받는 것으로 보고 원가에서 제외 */
  function calc(p) {
    var landed = p.price * p.rate * (1 + p.freight / 100) * (1 + p.duty / 100), cut = (p.fee + p.ad) / 100, d = 0.8 / 1.1 - cut;
    var r = { landed: landed, min: d > 0 ? Math.ceil(landed / d / 100) * 100 : 0 };
    if (p.retail) { r.net = p.retail / 1.1; r.sell = p.retail * cut; r.profit = r.net - r.sell - landed; r.m = r.profit / r.net; }
    return r;
  }
  function base(v) { return { price: v.price, rate: RATE[v.cur], freight: 15, duty: C[v.cat].duty, fee: 12, ad: 10, retail: v.retail || 0 }; }

  function sell(v) {
    var c = C[v.cat], fl = flags(v.name, v.cat), stop = fl.filter(function (f) { return f[1] === FIX; }), p = calc(base(v)), usd = v.price * RATE[v.cur] / RATE.USD;
    var R = {
      partner: { s: v.importer ? 5 : -9, n: ["Sell with your Korean importer", "通过现有韩国进口商销售"], y: ["You already have an importer or company in Korea, so you can sell domestically with local delivery and returns.", "您已有韩国进口商或公司，可以本地发货并处理退换货。"] },
      dist: { s: 2 + (c.reg ? 1 : 0) + (v.sales ? 0 : 1) + (v.start === "dist" ? 10 : 0), n: ["Find a Korean importer or distributor", "寻找韩国进口商或经销商"], y: c.reg ? ["This product type needs a Korean company to handle import rules, so a partner is the shortest path.", "该品类须由韩国公司办理进口手续，寻找合作伙伴是最快的方式。"] : ["A distributor covers import, stock and returns, so you can start without a Korean company.", "经销商可负责进口、库存与退换货，无需先设立韩国公司。"] },
      online: { s: 1 + (c.reg ? 0 : 1.5) + (v.sales ? 1 : 0) + (v.stock ? .5 : 0) - (/supp|food/.test(v.cat) ? 1 : 0) + (v.start === "online" ? 10 : 0), n: ["Test demand with cross-border orders", "先用跨境直邮测试需求"], y: usd > 150 ? ["You ship from abroad after each order. Your price is above the usual US$150 personal duty-free limit, so buyers may pay duty and VAT.", "接单后从海外直邮。您的价格超过一般150美元的个人免税额度，买家可能需要缴纳关税和增值税。"] : ["You ship from abroad after each order. Personal orders up to US$150 are generally duty-free, or US$200 from the US for most parcels.", "接单后从海外直邮。个人自用订单一般在150美元以内免税，从美国发出的多数包裹为200美元以内。"] },
      own: { s: (v.importer ? -3 : 0) + (v.sales && v.stock ? 1.5 : 0) + (v.start === "own" ? 10 : 0), n: ["Set up a company in Korea", "在韩国设立公司"], y: ["This gives you the most control, but costs more. The D-8 investor visa generally needs an investment of ₩100 million or more.", "自主权最大，但成本较高。D-8企业投资签证一般要求投资1亿韩元以上。"] }
    };
    var rk = Object.keys(R).filter(function (k) { return R[k].s > -5; }).sort(function (a, b) { return R[b].s - R[a].s; }), top = R[rk[0]];
    var rows = [
      [["Import rules", "进口要求"], stop.length ? FIX : v.cert ? OK : CHK, [stop.length ? t(stop[0][2]) + " " + t(c.req) : (v.cert ? t(["You have checked the approval route. Keep the documents for customs.", "您已确认认证要求，请保存好通关所需文件。"]) + " " : "") + t(c.req)]],
      [["Korean importer", "韩国进口商"], v.importer ? OK : FIX, [v.importer ? ["Agree in writing who handles approval, labels, returns and unsold stock.", "请以书面形式约定认证、标签、退换货和滞销库存由谁负责。"] : ["You need a Korean company to import for resale. Compare at least three before you grant exclusive rights.", "进口转售须由韩国公司办理。签订独家代理前，请至少比较三家。"]]],
      [["Price in Korea", "韩国售价"], v.retail ? (p.m >= .2 ? OK : FIX) : CHK, [v.retail ? (L ? "按" + krw(v.retail) + "销售时，预计利润率约" + (p.m * 100).toFixed(0) + "%。" + (p.m >= .2 ? "可以留出推广和退货空间。" : "若要达到20%，售价需" + won(p.min) + "以上，或降低供货价。") : "At " + krw(v.retail) + ", the estimated margin is " + (p.m * 100).toFixed(0) + "%. " + (p.m >= .2 ? "That leaves room for promotion and returns." : "To reach 20%, you need a price of " + won(p.min) + " or more, or a lower supply price.")) : (L ? "若要保留20%利润，韩国零售价预计需" + won(p.min) + "以上。请与同类产品的韩国售价比较。" : "To keep a 20% margin, plan for a Korean retail price of " + won(p.min) + " or more. Compare it with similar products in Korea.")]],
      [["Label & content", "标签与内容"], v.label ? OK : FIX, [v.label ? ["Check that the Korean label matches the approval documents word for word.", "请确认韩文标签与认证文件内容完全一致。"] : ["Prepare a Korean label and product page. Origin must be marked for commercial imports.", "请准备韩文标签和详情页。商业进口商品须标注原产地。"]]],
      [["First stock", "首批库存"], v.stock ? OK : CHK, [v.stock ? ["You can offer samples and a small first order right away.", "可以立即提供样品和小批量首单。"] : ["Decide your sample policy, minimum order and lead time before you contact buyers.", "联系买家前，请先确定样品政策、起订量和交货期。"]]],
      [["Trademark", "商标"], v.tm ? OK : FIX, [v.tm ? ["Check that the filing covers the right product classes and is in your name.", "请确认申请类别正确，且以贵公司名义申请。"] : ["Korea gives priority to whoever files first. File in your own name before you share plans with partners.", "韩国实行先申请原则。与合作方洽谈前，请先以贵公司名义申请。"]]]
    ];
    var todo = rows.filter(function (r) { return r[1] === FIX; }).length;
    var blocks = [
      [["Ways in, best fit first", "推荐进入方式（按适合度排序）"], rk.slice(0, 3).map(function (k) { return t(R[k].n) + (L ? "：" : ": ") + t(R[k].y); })],
      [["Notes for this product", "针对该产品的提示"], [t(c.tip)].concat(fl.filter(function (f) { return f !== stop[0]; }).map(function (f) { return t(f[2]); }))],
      [["Channels to look at", "可考虑的渠道"], c.ch.map(function (x) { return x[0] + (L ? "：" : ": ") + x[1 + L]; }).concat([t(["Seller rules for overseas companies change often, so check each platform before you apply.", "各平台对海外卖家的要求经常调整，申请前请向平台确认。"])])],
      [["Prepare these first", "请先准备"], [t(c.doc), t(["HS code for the product, so duty and approvals can be confirmed", "产品的HS编码，用于确认关税和认证"]), t(["Company profile, price list and photos you own the rights to", "公司简介、价格表、拥有版权的图片"])]],
      [["Next steps", "下一步"], [stop.length ? t(["Confirm that the product can be sold in Korea before you spend on anything else.", "在投入其他费用前，先确认该产品能否在韩国销售。"]) : t(["Weeks 1–2: confirm the HS code, import rules and your Korean price.", "第1–2周：确认HS编码、进口要求和韩国售价。"]), t(["Weeks 3–4: contact Korean partners with samples and the Korean message below.", "第3–4周：附上样品信息，用下方韩文内容联系韩国合作伙伴。"]), c.fair ? (L ? "展会：" + c.fair + "，适合与买家见面。请在官网确认日期。" : "Trade show: " + c.fair + " is a good place to meet buyers. Check the dates on its website.") : t(["Trade shows: look for a Korean fair in your field and check its dates.", "展会：请查找相关行业的韩国展会并确认日期。"])]]
    ];
    var ko = "안녕하세요, 담당자님.\n저희는 해외에서 " + c.ko + " 관련 제품을 공급하는 회사입니다.\n한국에서 함께할 수입·유통 파트너를 찾고 있습니다.\n\n제품: " + v.name + "\n공급가(예상): " + money(v.price, v.cur) + "\n" + (v.stock ? "샘플과 첫 주문 물량을 바로 준비할 수 있습니다.\n" : "샘플 제공 일정은 따로 안내해 드리겠습니다.\n") + "\n아래 내용을 알려 주시면 감사하겠습니다.\n1. 비슷한 제품을 수입하거나 판매하신 경험\n2. 주요 판매 채널\n3. 희망하시는 첫 주문 수량과 거래 조건\n4. 필요한 인증과 서류\n\n제품 자료를 보내 드리겠습니다. 답변 부탁드립니다.\n감사합니다.\n\n[회사명 / 담당자 / 이메일]";
    return { title: L ? v.name + " · 进入韩国市场" : v.name + " · Entering Korea",
      verdict: stop.length ? t(["Check first whether this can be sold in Korea.", "请先确认该产品能否在韩国销售。"]) : L ? "建议方式：" + t(top.n) + "。" + (todo ? "还有" + todo + "项需要准备。" : "基本准备已完成。") : "Best start: " + t(top.n).charAt(0).toLowerCase() + t(top.n).slice(1) + ". " + (todo ? todo + (todo > 1 ? " items are" : " item is") + " still to do." : "The basics are ready."),
      intro: L ? "以“" + t(c.n) + "”类别的标准，对您输入的“" + v.name + "”进行了诊断。" : "We checked '" + v.name + "' against the rules for " + t(c.n).toLowerCase() + ".",
      rows: rows, blocks: blocks, ko: ko, koNote: ["Send this to Korean importers and distributors. It introduces your product and asks about their experience, channels, first order and required approvals.", "可发送给韩国进口商和经销商。内容为产品介绍，并询问对方的经验、渠道、首单数量和所需认证。"],
      calc: base(v), note: L ? "价格按1" + (v.cur === "CNY" ? "人民币" : "美元") + "=" + int(RATE[v.cur]) + "韩元、运费15%、关税" + c.duty + "%、平台费12%、广告费10%估算，可在价格计算器中修改。" : "The price uses assumptions you can change: " + (v.cur === "CNY" ? "CNY 1" : "US$1") + " = ₩" + int(RATE[v.cur]) + ", freight 15%, duty " + c.duty + "%, platform fee 12%, ads 10%.",
      ask: L ? "请搜索最新信息并附上来源链接。我想在韩国销售“" + v.name + "”（类别：" + t(c.n) + "，供货价：" + money(v.price, v.cur) + "）。请整理：1) HS编码候选与关税 2) 认证与标签要求 3) 韩国同类产品售价 4) 可能的进口商类型 5) 90天计划。不确定的内容请注明。" : "Search the web for current information and include source links. I want to sell '" + v.name + "' in Korea (category: " + t(c.n) + ", supply price: " + money(v.price, v.cur) + "). Cover: 1) likely HS code and duty 2) approvals and labels 3) Korean prices of similar products 4) types of importers to contact 5) a 90-day plan. Mark anything uncertain." };
  }

  function buy(v) {
    var c = C[v.cat], m = MK[v.market], small = Number(v.qty) < 300, fl = flags(v.name, v.cat), rule = m[c.m === "food2" || c.m === "food" ? "food" : c.m === "beauty" ? "beauty" : c.m === "elec" ? "elec" : "other"];
    if (c.m === "food2") rule = ["Items that touch food need material tests that meet your country's food-contact rules.", "接触食品的用品须符合当地食品接触材料标准并提供检测报告。"];
    if (c.m === "kids") rule = ["Children's products need safety tests and age labels under your country's rules.", "儿童产品须按当地规定完成安全检测并标明适用年龄。"];
    var rows = [
      [["Order size", "订购数量"], small ? CHK : OK, [small ? ["This is small for a factory. Start with a wholesaler, or ask the brand for ready stock.", "该数量对工厂而言偏少。建议先找批发商，或询问品牌方是否有现货。"] : ["You can ask brands and factories directly for export pricing.", "可以直接向品牌方和工厂询问出口报价。"]]],
      [["Rules at home", "进口地要求"], CHK, [t(m.n) + (L ? "：" : ": ") + t(rule)]],
      [["Right to resell", "销售授权"], v.auth ? OK : FIX, [v.auth ? ["Keep the written permission. Platforms may ask for it.", "请保存书面授权，平台可能要求提供。"] : ["Ask for written permission to resell. Goods bought from a market or shop often cannot be sold as an official brand item.", "请索取书面销售授权。从市场或店铺采购的商品，往往不能以品牌官方商品销售。"]]],
      [["Samples", "样品"], v.sample ? OK : FIX, [v.sample ? ["Keep one sealed sample to compare with the bulk order.", "请保留一份封样，用于与大货对比。"] : ["Order samples first, and agree which sample the bulk order must match.", "请先订购样品，并约定大货以哪份样品为准。"]]],
      [["Payment", "付款"], CHK, [["For a first order, avoid paying in full up front. Match the bank account name to the company name.", "首次交易请避免一次性预付全款，并核对收款账户名与公司名称是否一致。"]]]
    ];
    var ko = "안녕하세요, 담당자님.\n저희는 " + m.ko + " 시장에서 판매할 한국 " + c.ko + " 관련 제품을 찾고 있습니다.\n\n찾는 제품: " + v.name + "\n예상 주문 수량: " + QKO[v.qty] + "\n\n아래 내용을 알려 주시면 감사하겠습니다.\n1. 수출 공급가와 최소 주문 수량\n2. 샘플 비용과 배송 기간\n3. " + m.ko + " 판매 허용 여부와 판매 권한 서류\n4. 제공 가능한 시험 성적서와 수출 서류\n5. 결제 조건과 납기\n\n조건이 맞으면 샘플부터 진행하고 싶습니다.\n감사합니다.\n\n[회사명 / 담당자 / 이메일]";
    return { title: L ? v.name + " · 采购韩国商品" : v.name + " · Buying from Korea",
      verdict: small ? t(["Start with wholesalers and ready stock, then move to brands.", "建议先从批发商和现货入手，再对接品牌方。"]) : t(["Your order size is suitable for direct contact with brands and factories.", "您的数量适合直接联系品牌方和工厂。"]),
      intro: L ? "以“" + t(c.n) + "”类别、销往" + t(m.n) + "为条件进行了诊断。" : "We looked at " + t(c.n).toLowerCase() + " for sale in: " + t(m.n) + ".",
      rows: rows, blocks: [
        [["Where to look in Korea", "在韩国去哪里找"], c.src.map(function (x) { return x[0] + (L ? "：" : ": ") + x[1 + L]; }).concat(c.fair ? [(L ? "展会：" : "Trade show: ") + c.fair + t([". Check the dates on its website", "，请在官网确认日期"])] : [])],
        [["Free supplier directories", "免费供应商平台"], [["buyKOREA (KOTRA)", "https://buykorea.org"], ["tradeKorea (KITA)", "https://www.tradekorea.com"]]],
        [["Check before you pay", "付款前请确认"], [(L ? "核对" : "Check ") + t(c.qc) + (L ? "。" : ".")].concat(fl.filter(function (f) { return f[1] === CHK && /organic|vegan|leather/.test(f[0].source); }).map(function () { return t(["Ask for the certificate behind any special claim in the product name.", "如产品名称含特殊宣称，请索取相应证书。"]); }).slice(0, 1), [t(["Put quality standard, delivery date and refund terms in writing.", "请将质量标准、交货日期和退款条件写入合同。"])])],
        [["Planning a visit?", "计划来韩国考察？"], [t(["We can arrange supplier meetings and Chinese interpretation, and plan a route that fits your schedule.", "我们可以安排供应商会面与中文翻译，并根据您的日程规划考察路线。"])]]
      ], ko: ko, koNote: ["Send this to Korean brands or suppliers. It asks about export price, minimum order, samples, resale permission, documents and delivery.", "可发送给韩国品牌方或供应商。内容为询问出口价格、起订量、样品、销售授权、文件和交货期。"],
      note: t(["Areas are general starting points. Confirm each supplier before you order.", "以上地区仅为一般参考，下单前请逐一核实供应商。"]),
      ask: L ? "请搜索最新信息并附上来源链接。我想从韩国采购“" + v.name + "”并在" + t(m.n) + "销售，数量" + t(QTY[v.qty]) + "。请整理：1) 韩国供应商寻找方法 2) 进口要求 3) 价格区间 4) 风险。不确定的内容请注明。" : "Search the web for current information and include source links. I want to buy '" + v.name + "' from Korea and sell it in this market: " + t(m.n) + ". Quantity: " + t(QTY[v.qty]) + ". Cover: 1) how to find Korean suppliers 2) import requirements 3) price range 4) risks. Mark anything uncertain." };
  }

  function cell(x) { return Array.isArray(x) ? "<a href='" + x[1] + "' target='_blank' rel='noopener'>" + esc(x[0]) + "</a>" : esc(x); }
  function text(r) {
    return "[Zero to One] " + r.title + "\n" + r.verdict + "\n\n" + r.rows.map(function (x) { return "- " + t(x[0]) + " (" + t(LABEL[x[1]]) + "): " + t(x[2][0]); }).join("\n") + "\n\n" +
      r.blocks.map(function (b) { return "■ " + t(b[0]) + "\n" + b[1].map(function (x) { return "- " + (Array.isArray(x) ? x.join(" ") : x); }).join("\n"); }).join("\n\n") + "\n\nhttps://karma7000.github.io/app/" + (L ? "zh" : "en") + "/";
  }
  function render(type, v, scroll) {
    var r = (type === "sell" ? sell : buy)(v), e = $("#r-" + type); last = { r: r, v: v, type: type };
    e.innerHTML = "<h2 style='margin-top:0'>" + esc(r.title) + "</h2><p class='verdict'>" + esc(r.verdict) + "</p><p class='hint'>" + esc(r.intro) + "</p>" +
      "<table class='diag'><caption>" + t(["Checklist", "诊断表"]) + "</caption>" + r.rows.map(function (x) { return "<tr><th scope='row'>" + esc(t(x[0])) + "<span class='st " + x[1] + "'>" + esc(t(LABEL[x[1]])) + "</span></th><td>" + esc(t(x[2][0])) + "</td></tr>"; }).join("") + "</table>" +
      r.blocks.map(function (b) { return "<h3>" + esc(t(b[0])) + "</h3><ul>" + b[1].map(function (x) { return "<li>" + cell(x) + "</li>"; }).join("") + "</ul>"; }).join("") +
      "<h3>" + t(S.kaccNote) + "</h3><p class='hint' style='margin:0 0 10px'>" + esc(t(r.koNote)) + "</p><p class='zh' lang='ko'>" + esc(r.ko) + "</p><div class='row noprint'><button type='button' class='btn line' data-a='ko'>" + t(["Copy Korean message", "复制韩文内容"]) + "</button></div>" +
      "<p class='hint'>" + esc(r.note) + " " + t(["This is general guidance, not legal advice. Confirm the rules with the authority or a customs broker before you ship.", "以上为一般参考，并非法律意见。发货前请向主管部门或报关行确认。"]) + "</p>" +
      "<div class='row noprint'><a class='btn' data-a='mail' href='" + esc(mail(r)) + "'>" + t(["Email us this result", "用邮件咨询此结果"]) + "</a><button type='button' class='btn line' data-a='copy'>" + t(["Copy result", "复制结果"]) + "</button></div>" +
      "<div class='row noprint'>" + (type === "sell" ? "<button type='button' class='btn line' data-a='calc'>" + t(["Adjust the price", "调整价格"]) + "</button>" : "") + "<button type='button' class='btn line' data-a='print'>" + t(["Save as PDF", "保存为PDF"]) + "</button></div>" +
      "<div class='more noprint'>" + t(["Want more detail? Paste this question into a free AI chat such as ChatGPT or Claude.", "想了解更多？请将提问内容粘贴到常用的AI聊天工具中。"]) + "<button type='button' class='btn line' data-a='ask'>" + t(["Copy the AI question", "复制AI提问内容"]) + "</button></div>";
    if (scroll) e.scrollIntoView();
  }
  function mail(r) {
    var b = t(["Hello, I would like to ask about this result.", "您好，我想咨询以下诊断结果。"]) + "\n\n" + r.title + "\n" + r.verdict + "\n" + r.rows.map(function (x) { return "- " + t(x[0]) + ": " + t(LABEL[x[1]]); }).join("\n") + "\n\n" + t(["Company / Country / Contact:", "公司 / 国家或地区 / 联系方式："]) + "\n";
    return "mailto:" + MAIL + "?subject=" + encodeURIComponent("[Zero to One] " + r.title) + "&body=" + encodeURIComponent(b.replace(/\n/g, "\r\n"));
  }
  function price() {
    var v = vals($("#f-price")), r = calc(v), rows = [[["Cost landed in Korea", "到韩成本"], krw(r.landed)]];
    if (r.net) rows.push([["Price without VAT", "不含增值税售价"], krw(r.net)], [["Platform fee and ads", "平台费与广告费"], krw(-r.sell)], [["Profit per item", "单件利润"], krw(r.profit)]);
    $("#r-price").innerHTML = "<table>" + rows.map(function (x) { return "<tr><td>" + t(x[0]) + "</td><td>" + x[1] + "</td></tr>"; }).join("") + (r.net ? "<tr class='sum'><td>" + t(["Margin", "利润率"]) + "</td><td class='" + (r.m >= .2 ? "good" : r.m >= .1 ? "mid" : "bad") + "'>" + (r.m * 100).toFixed(1) + "%</td></tr>" : "") + "</table><p class='hint'>" + (r.min ? (L ? "保留20%利润所需的零售价：" + krw(r.min) + "（含增值税）" : "Retail price needed for a 20% margin: " + krw(r.min) + " including VAT") : t(["Fees and ads are too high for a 20% margin at any price.", "平台费与广告费过高，任何售价都无法达到20%利润率。"])) + "</p>";
  }
  function setPrice(p) { var f = $("#f-price").elements; Object.keys(p).forEach(function (k) { if (f[k]) f[k].value = k === "retail" ? int(p[k] || calc(p).min) : p[k]; }); }

  function route() {
    var h = (location.hash.slice(1).split("?")[0]) || "home"; if (!$("#v-" + h)) h = "home";
    document.querySelectorAll(".view").forEach(function (e) { e.hidden = e.id !== "v-" + h; });
    document.querySelectorAll(".tabs a").forEach(function (a) { if (a.getAttribute("href") === "#" + h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.querySelectorAll(".lang a[data-keep]").forEach(function (a) { a.href = a.href.split("#")[0] + "#" + h; });
    scrollTo(0, 0); if (h === "price") price();
  }
  function go(h) { history.pushState(null, "", location.pathname + location.search + "#" + h); route(); }
  function fillSell(v) { var f = $("#f-sell"); f.reset(); Object.keys(v).forEach(function (k) { var e = f.elements[k]; if (e) { if (e.type === "checkbox") e.checked = v[k]; else e.value = v[k]; } }); }
  function quick(name, pr, cur, cat) {
    cat = cat || detect(name);
    if (!cat) { go("home"); var q = $("#f-quick"), s = $("#quickCat"); q.elements.name.value = name; q.elements.price.value = pr; q.elements.cur.value = cur; s.hidden = false; s.disabled = false; s.scrollIntoView({ block: "center" }); toast(t(S.needName)); return; }
    go("sell"); fillSell({ name: name, price: pr, cur: cur, cat: cat, start: "auto" }); render("sell", vals($("#f-sell")), true);
  }
  function fromSite() {
    if (location.hash.indexOf("#quick?") !== 0) return false;
    var q = new URLSearchParams(location.hash.slice(7)), n = (q.get("name") || "").trim().slice(0, 60), p = num(q.get("price") || ""), c = q.get("cur") === "CNY" ? "CNY" : "USD";
    history.replaceState(null, "", location.pathname + location.search + "#home");
    if (n && p) quick(n, p, c); else route();
    return true;
  }

  document.querySelectorAll("[data-chips]").forEach(function (e) { var k = e.dataset.chips; e.innerHTML = chips(k, { cat: C, start: START, qty: QTY, market: MK }[k], { start: "auto", qty: "100", market: L ? "CN" : "US" }[k]); });
  $("#ready").innerHTML = READY.map(function (r) { return "<label class='chip'><input type='checkbox' name='" + r[0] + "'><span>" + t(r[1]) + "</span></label>"; }).join("");
  ["sell", "buy"].forEach(function (k) {
    var f = $("#f-" + k), manual = false;
    f.addEventListener("change", function (e) { if (e.target.name === "cat") manual = true; });
    f.elements.name.addEventListener("input", function (e) { if (!e.target.value) manual = false; if (manual) return; var c = detect(e.target.value); if (c) f.elements.cat.value = c; });
    f.addEventListener("submit", function (e) { e.preventDefault(); render(k, vals(f), true); });
  });
  document.addEventListener("input", function (e) {
    if (!("won" in e.target.dataset)) return;
    var n = e.target.value.replace(/[^0-9]/g, "").slice(0, 12); e.target.value = n ? int(Number(n)) : "";
  });
  $("#f-quick").addEventListener("submit", function (e) { e.preventDefault(); var v = vals(e.target); if (!v.price) { e.target.elements.price.value = ""; e.target.reportValidity(); return; } quick(v.name, v.price, v.cur, $("#quickCat").disabled ? "" : v.cat); });
  $("#f-quick").elements.name.addEventListener("input", function (e) { if (detect(e.target.value)) { $("#quickCat").hidden = true; $("#quickCat").disabled = true; } });
  $("#f-price").addEventListener("input", function (e) { if (e.target.name === "cur") e.currentTarget.elements.rate.value = RATE[e.target.value]; price(); });
  $("#f-price").addEventListener("submit", function (e) { e.preventDefault(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-a],[data-ex]"); if (!b) return;
    if (b.dataset.ex === "sell") { fillSell({ name: L ? "保湿面霜" : "Vegan face cream", price: L ? 60 : 9, cur: L ? "CNY" : "USD", cat: "beauty", start: "auto", stock: true, sales: true }); render("sell", vals($("#f-sell")), true); return; }
    if (b.dataset.ex === "buy") { var f = $("#f-buy"); f.elements.name.value = L ? "韩国面膜" : "Korean sheet mask"; f.elements.cat.value = "beauty"; f.elements.qty.value = "300"; render("buy", vals(f), true); return; }
    var a = b.dataset.a;
    if (a === "share") { var u = location.origin + location.pathname; if (navigator.share) navigator.share({ title: document.title, url: u }).catch(function () {}); else copy(u); return; }
    if (!last) return;
    if (a === "copy") copy(text(last.r)); else if (a === "ko") copy(last.r.ko); else if (a === "ask") copy(last.r.ask); else if (a === "print") print();
    else if (a === "calc") { setPrice(Object.assign({ cur: last.v.cur }, last.r.calc)); go("price"); }
  });
  window.addEventListener("hashchange", function () { if (!fromSite()) route(); });
  window.addEventListener("popstate", route);
  window.Z21G = { C: C, MK: MK, detect: detect, sell: sell, buy: buy, text: text, calc: calc };
  if (!fromSite()) route();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js").catch(function () {});
})();
