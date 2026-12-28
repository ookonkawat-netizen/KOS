/* ===========================================================
   VelvetLine Apparel — Persistent Store & Business Logic
   Full LocalStorage-backed DB with Auth, Sizes, CRUD & Audit
   =========================================================== */

window.VoltStore = (() => {
  const STORAGE_KEY = "velvetline_store_v1";
  const SESSION_KEY = "velvetline_session_v1";
  const CART_KEY = "velvetline_cart_v1";
  const THEME_KEY = "velvetline_theme_v1";

  function hashPassword(pwd) {
    let h1 = 0xdeadbeef ^ pwd.length;
    let h2 = 0x41c6ce57 ^ pwd.length;
    for (let i = 0; i < pwd.length; i++) {
      const ch = pwd.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return "vl_" + (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  function genId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  const CATEGORIES = [
    { id: "tops", name: "เสื้อ & เชิ้ต", emoji: "👕" },
    { id: "bottoms", name: "กางเกง & กระโปรง", emoji: "👖" },
    { id: "dresses", name: "เดรส & ชุดเซ็ต", emoji: "👗" },
    { id: "outerwear", name: "แจ็กเก็ต & เบลเซอร์", emoji: "🧥" },
    { id: "shoes", name: "รองเท้า", emoji: "👟" },
    { id: "accessories", name: "กระเป๋า & แอคเซสเซอรี่", emoji: "👜" }
  ];

  function createSeedData() {
    const now = new Date();
    const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString();
    const daysAhead = (d) => new Date(now.getTime() + d * 86400000).toISOString().slice(0, 10);

    return {
      settings: {
        storeName: "VelvetLine",
        storeSub: "Apparel & Fashion",
        announcement: "✨ คอลเลกชันใหม่! กรอกโค้ด STYLE10 ลดทันที 10% | ส่งฟรีเมื่อช้อปครบ ฿1,500",
        promptPayId: "089-456-7890",
        promptPayName: "บจก. เวลเว็ตไลน์ แอพพาเรล (ประเทศไทย)",
        bankName: "ธนาคารกสิกรไทย (KBank)",
        bankAccount: "042-8-91827-3",
        bankAccountName: "บจก. เวลเว็ตไลน์ แอพพาเรล",
        defaultShippingFee: 50,
        freeShippingMin: 1500,
        flashSaleTitle: "Mid-Season Sale ลดสูงสุด 30%",
        flashSaleEnd: new Date(now.getTime() + 18 * 3600000 + 24 * 60000).toISOString()
      },
      users: [
        {
          id: "u_admin",
          name: "แอดมินร้าน VelvetLine",
          email: "admin@velvetline.th",
          passwordHash: hashPassword("admin1234"),
          role: "admin",
          phone: "02-999-8800",
          address: "88 อาคารสไตล์ฮับ ถนนสุขุมวิท แขวงคลองตันเหนือ กรุงเทพฯ 10110",
          tier: "Admin",
          points: 9999,
          status: "active",
          createdAt: daysAgo(120)
        },
        {
          id: "u_pim",
          name: "พิมพ์ชยา สุขสันต์",
          email: "pim@email.com",
          passwordHash: hashPassword("123456"),
          role: "member",
          phone: "081-234-5678",
          address: "123/45 ซอยอารีย์ 4 ถนนพหลโยธิน กรุงเทพฯ 10400",
          tier: "Gold",
          points: 460,
          status: "active",
          createdAt: daysAgo(65)
        },
        {
          id: "u_thanakorn",
          name: "ธนกร วัฒนา",
          email: "thanakorn@email.com",
          passwordHash: hashPassword("123456"),
          role: "member",
          phone: "089-876-5432",
          address: "55/12 ถนนนิมมานเหมินท์ ตำบลสุเทพ อำเภอเมือง เชียงใหม่ 50200",
          tier: "Silver",
          points: 195,
          status: "active",
          createdAt: daysAgo(40)
        },
        {
          id: "u_methawee",
          name: "เมธาวี ใจงาม",
          email: "methawee@email.com",
          passwordHash: hashPassword("123456"),
          role: "member",
          phone: "092-345-6789",
          address: "9/8 ถนนมิตรภาพ ตำบลในเมือง อำเภอเมือง ขอนแก่น 40000",
          tier: "Bronze",
          points: 60,
          status: "active",
          createdAt: daysAgo(18)
        }
      ],
      products: [
        {
          id: "p_tee_heavy",
          sku: "VL-TOP-001",
          name: "เสื้อยืด Heavyweight Cotton 260gsm",
          category: "tops",
          price: 490,
          comparePrice: 650,
          stock: 48,
          sizes: ["S", "M", "L", "XL"],
          color: "เบอร์กันดี",
          art: "tshirt",
          palette: "rose",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: true,
          active: true,
          rating: 4.9,
          reviewCount: 2,
          description: "เสื้อยืดผ้าคอตตอน 100% ทอหนาอยู่ทรง ไม่ย้วยง่าย ระบายอากาศได้ดี ใส่ได้ทั้งชายและหญิง",
          specs: [
            ["เนื้อผ้า", "100% Combed Cotton 260gsm"],
            ["ทรงเสื้อ", "Relaxed Fit (Unisex)"],
            ["สี", "เบอร์กันดี (Burgundy)"],
            ["การดูแล", "ซักเครื่องน้ำเย็นได้ ห้ามฟอกขาว"]
          ],
          createdAt: daysAgo(58)
        },
        {
          id: "p_shirt_linen",
          sku: "VL-TOP-002",
          name: "เสื้อเชิ้ตลินินแขนยาว Minimal White",
          category: "tops",
          price: 890,
          comparePrice: 1190,
          stock: 31,
          sizes: ["S", "M", "L", "XL"],
          color: "ขาวออฟไวท์",
          art: "shirt",
          palette: "sand",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: true,
          active: true,
          rating: 4.8,
          reviewCount: 1,
          description: "เชิ้ตผ้าลินินผสมคอตตอนสัมผัสนุ่ม โปร่งสบาย เหมาะกับอากาศเมืองไทย แต่งตัวได้ทั้งทำงานและวันหยุด",
          specs: [
            ["เนื้อผ้า", "Linen 55% / Cotton 45%"],
            ["ทรงเสื้อ", "Oversized Classic"],
            ["สี", "ขาวออฟไวท์"],
            ["คอเสื้อ", "ปกเชิ้ตมาตรฐาน"]
          ],
          createdAt: daysAgo(52)
        },
        {
          id: "p_knit_sweater",
          sku: "VL-TOP-003",
          name: "เสื้อไหมพรมถัก Rib Knit (เขียวเซจ)",
          category: "tops",
          price: 1190,
          comparePrice: 1490,
          stock: 14,
          sizes: ["S", "M", "L"],
          color: "เขียวเซจ",
          art: "sweater",
          palette: "sage",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: false,
          active: true,
          rating: 4.9,
          reviewCount: 0,
          description: "สเวตเตอร์ไหมพรมเนื้อนุ่มไม่คัน ใส่คลุมห้องแอร์หรือเที่ยวเมืองหนาวได้สวยลงตัว",
          specs: [
            ["เนื้อผ้า", "Soft Viscose Knit"],
            ["ทรงเสื้อ", "Regular Fit"],
            ["สี", "เขียวเซจ (Sage)"],
            ["การดูแล", "ซักมือและตากแนวราบ"]
          ],
          createdAt: daysAgo(44)
        },
        {
          id: "p_jeans_wide",
          sku: "VL-BTM-001",
          name: "กางเกงยีนส์ทรงกระบอกใหญ่ เอวสูง",
          category: "bottoms",
          price: 1290,
          comparePrice: 1590,
          stock: 26,
          sizes: ["S", "M", "L", "XL"],
          color: "น้ำเงินเดนิม",
          art: "jeans",
          palette: "denim",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: true,
          active: true,
          rating: 4.9,
          reviewCount: 1,
          description: "ยีนส์ผ้าฟอกสีสวย ทรงกระบอกใหญ่ช่วยพรางหุ่นให้ดูสูงเพรียว เนื้อผ้าหนาพอดี ใส่สบายตลอดวัน",
          specs: [
            ["เนื้อผ้า", "100% Cotton Denim 12oz"],
            ["ทรงกางเกง", "High-Waist Wide Leg"],
            ["สี", "น้ำเงินเดนิมคลาสสิก"],
            ["การปิด", "ซิปทองเหลือง + กระดุม"]
          ],
          createdAt: daysAgo(48)
        },
        {
          id: "p_trousers_linen",
          sku: "VL-BTM-002",
          name: "กางเกงสแลคจีบหน้า ทรงปล่อย",
          category: "bottoms",
          price: 990,
          comparePrice: 0,
          stock: 35,
          sizes: ["S", "M", "L", "XL"],
          color: "น้ำตาลคาเมล",
          art: "trousers",
          palette: "camel",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: false,
          active: true,
          rating: 4.7,
          reviewCount: 0,
          description: "กางเกงผ้าทิ้งตัวสวย ไม่ยับง่าย แมตช์กับเสื้อเชิ้ตหรือเสื้อยืดก็ดูดีทันที",
          specs: [
            ["เนื้อผ้า", "Polyester Blend (Anti-Wrinkle)"],
            ["ทรงกางเกง", "Straight Pleated"],
            ["สี", "น้ำตาลคาเมล"],
            ["กระเป๋า", "ข้าง 2 / หลัง 2"]
          ],
          createdAt: daysAgo(41)
        },
        {
          id: "p_skirt_pleated",
          sku: "VL-BTM-003",
          name: "กระโปรงพลีท Midi อัดกลีบละเอียด",
          category: "bottoms",
          price: 850,
          comparePrice: 1090,
          stock: 19,
          sizes: ["S", "M", "L"],
          color: "ชมพูบลัช",
          art: "skirt",
          palette: "blush",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: false,
          active: true,
          rating: 4.8,
          reviewCount: 0,
          description: "กระโปรงพลีทยาวคลุมเข่า ขอบเอวยางยืดซ่อนด้านหลัง ใส่สบายเคลื่อนไหวคล่องตัว กลีบอยู่ทรงสวย",
          specs: [
            ["เนื้อผ้า", "Satin Crepe เนื้อละเอียด"],
            ["ความยาว", "Midi (78 ซม.)"],
            ["สี", "ชมพูบลัช"],
            ["ซับใน", "มีซับในเต็มตัว"]
          ],
          createdAt: daysAgo(37)
        },
        {
          id: "p_dress_midi",
          sku: "VL-DRS-001",
          name: "เดรสยาวผ้าซาตินคอวี (Burgundy)",
          category: "dresses",
          price: 1690,
          comparePrice: 2190,
          stock: 8,
          sizes: ["S", "M", "L"],
          color: "เบอร์กันดี",
          art: "dress",
          palette: "rose",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: true,
          active: true,
          rating: 5.0,
          reviewCount: 1,
          description: "เดรสออกงานหรือดินเนอร์สุดหรู ดีไซน์ผูกเอวเน้นสัดส่วน ผ้าเงาละมุนกำลังดี ขับผิวให้ดูโดดเด่น",
          specs: [
            ["เนื้อผ้า", "Silky Matte Satin"],
            ["ความยาว", "Maxi/Midi"],
            ["สี", "เบอร์กันดี"],
            ["รายละเอียด", "ซิปซ่อนด้านหลัง + สายผูกเอว"]
          ],
          createdAt: daysAgo(33)
        },
        {
          id: "p_coord_set",
          sku: "VL-DRS-002",
          name: "ชุดเซ็ตเสื้อครอป + กางเกงขายาว Co-ord",
          category: "dresses",
          price: 1490,
          comparePrice: 1890,
          stock: 15,
          sizes: ["S", "M", "L"],
          color: "ครีมแซนด์",
          art: "coord",
          palette: "sand",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: true,
          active: true,
          rating: 4.8,
          reviewCount: 0,
          description: "เซ็ต 2 ชิ้นจบในชุดเดียว ไม่ต้องเสียเวลาแมตช์ ใส่ไปคาเฟ่หรือท่องเที่ยวได้รูปสวยแน่นอน",
          specs: [
            ["จำนวนชิ้น", "2 ชิ้น (เสื้อ + กางเกง)"],
            ["เนื้อผ้า", "Cotton Linen Textured"],
            ["สี", "ครีมแซนด์"],
            ["โอกาส", "คาเฟ่ / เที่ยว / วันสบายๆ"]
          ],
          createdAt: daysAgo(29)
        },
        {
          id: "p_jacket_denim",
          sku: "VL-OUT-001",
          name: "แจ็กเก็ตยีนส์ Oversized Vintage",
          category: "outerwear",
          price: 1790,
          comparePrice: 2290,
          stock: 9,
          sizes: ["M", "L", "XL"],
          color: "น้ำเงินยีนส์ฟอก",
          art: "jacket",
          palette: "denim",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: true,
          active: true,
          rating: 4.9,
          reviewCount: 0,
          description: "แจ็กเก็ตยีนส์ฟอกสีสไตล์วินเทจ กระดุมโลหะอย่างดี แมตช์ทับเสื้อยืดหรือเดรสก็เท่ลงตัว",
          specs: [
            ["เนื้อผ้า", "100% Denim 13oz"],
            ["ทรงเสื้อ", "Oversized"],
            ["สี", "น้ำเงินยีนส์ฟอก"],
            ["กระเป๋า", "อก 2 / ข้าง 2"]
          ],
          createdAt: daysAgo(27)
        },
        {
          id: "p_blazer_noir",
          sku: "VL-OUT-002",
          name: "เบลเซอร์ทรงสูทกระดุมคู่ สีดำ Noir",
          category: "outerwear",
          price: 1990,
          comparePrice: 2490,
          stock: 6,
          sizes: ["S", "M", "L", "XL"],
          color: "ดำ",
          art: "blazer",
          palette: "noir",
          warranty: "เปลี่ยนไซส์ฟรี 7 วัน",
          featured: true,
          active: true,
          rating: 5.0,
          reviewCount: 1,
          description: "เบลเซอร์คัตติ้งเนี๊ยบมีเสริมไหล่บางๆ ซับในเต็มตัว ใส่ประชุมหรือใส่แมตช์กับยีนส์ให้ลุค Smart Casual",
          specs: [
            ["เนื้อผ้า", "Premium Wool-Blend Twill"],
            ["ซับใน", "Full Viscose Lining"],
            ["สี", "ดำสนิท (Noir)"],
            ["กระดุม", "Double-Breasted สีทองด้าน"]
          ],
          createdAt: daysAgo(24)
        },
        {
          id: "p_sneaker_court",
          sku: "VL-SHO-001",
          name: "รองเท้าผ้าใบหนังสีขาว Court Minimal",
          category: "shoes",
          price: 1890,
          comparePrice: 2390,
          stock: 22,
          sizes: ["38", "39", "40", "41", "42", "43"],
          color: "ขาว / เบอร์กันดี",
          art: "sneaker",
          palette: "rose",
          warranty: "รับประกันพื้น 3 เดือน",
          featured: true,
          active: true,
          rating: 4.9,
          reviewCount: 0,
          description: "สนีกเกอร์มินิมอลหนังนิ่ม พื้นรองรับแรงกระแทกเดินได้ทั้งวันไม่เมื่อย แมตช์ได้ทุกลุค",
          specs: [
            ["วัสดุหน้าผ้า", "Soft Microfiber Leather"],
            ["พื้นรองเท้า", "EVA + ยางกันลื่น"],
            ["ความสูงส้น", "3 ซม."],
            ["ไซส์", "EU 38 – 43"]
          ],
          createdAt: daysAgo(21)
        },
        {
          id: "p_loafer_classic",
          sku: "VL-SHO-002",
          name: "รองเท้าโลฟเฟอร์หนังแท้หัวมน (Camel)",
          category: "shoes",
          price: 2190,
          comparePrice: 2690,
          stock: 10,
          sizes: ["37", "38", "39", "40", "41"],
          color: "น้ำตาลคาเมล",
          art: "loafer",
          palette: "camel",
          warranty: "รับประกันพื้น 6 เดือน",
          featured: false,
          active: true,
          rating: 4.8,
          reviewCount: 0,
          description: "โลฟเฟอร์ทรงคลาสสิกแต่งอะไหล่ทองด้าน ใส่ทำงานหรือใส่ไปงานทางการก็สุภาพและดูแพง",
          specs: [
            ["วัสดุ", "หนังวัวแท้สัมผัสนิ่ม"],
            ["ซับใน", "แผ่นรอง Memory Foam"],
            ["สี", "น้ำตาลคาเมล"],
            ["ส้น", "2.5 ซม."]
          ],
          createdAt: daysAgo(18)
        },
        {
          id: "p_tote_canvas",
          sku: "VL-ACC-001",
          name: "กระเป๋าผ้า Tote Canvas ปักโลโก้ Velvet",
          category: "accessories",
          price: 590,
          comparePrice: 790,
          stock: 44,
          sizes: ["Free Size"],
          color: "ม่วงพลัม",
          art: "tote",
          palette: "plum",
          warranty: "รับประกันตะเข็บ 3 เดือน",
          featured: false,
          active: true,
          rating: 4.8,
          reviewCount: 0,
          description: "กระเป๋าโท้ทใบใหญ่จุโน้ตบุ๊ก 14 นิ้วและของใช้ได้ครบ มีช่องซิปด้านในและฐานกระเป๋าเสริมแข็ง",
          specs: [
            ["วัสดุ", "Heavy Canvas 16oz"],
            ["ขนาด", "38 × 32 × 12 ซม."],
            ["สี", "ม่วงพลัม"],
            ["การปิด", "กระดุมแม่เหล็ก + ช่องซิปใน"]
          ],
          createdAt: daysAgo(16)
        },
        {
          id: "p_bag_cross",
          sku: "VL-ACC-002",
          name: "กระเป๋าสะพายข้างหนังทรงโค้ง Mini Shoulder",
          category: "accessories",
          price: 1290,
          comparePrice: 1590,
          stock: 13,
          sizes: ["Free Size"],
          color: "ดำคลาสสิก",
          art: "bag",
          palette: "noir",
          warranty: "รับประกันอะไหล่ 6 เดือน",
          featured: true,
          active: true,
          rating: 4.9,
          reviewCount: 0,
          description: "กระเป๋าทรง Saddle อะไหล่ทองด้าน ปรับความยาวสายสะพายได้ จุมือถือ กระเป๋าสตางค์ และลิปสติกได้ครบ",
          specs: [
            ["วัสดุ", "Vegan Pebble Leather"],
            ["ขนาด", "24 × 15 × 7 ซม."],
            ["สี", "ดำ (Noir)"],
            ["สายสะพาย", "ปรับระดับได้ 5 ระดับ"]
          ],
          createdAt: daysAgo(13)
        },
        {
          id: "p_sunglasses",
          sku: "VL-ACC-003",
          name: "แว่นกันแดดกรอบอะซิเตต UV400",
          category: "accessories",
          price: 690,
          comparePrice: 950,
          stock: 27,
          sizes: ["Free Size"],
          color: "กระน้ำตาล",
          art: "sunglasses",
          palette: "camel",
          warranty: "รับประกัน 6 เดือน",
          featured: false,
          active: true,
          rating: 4.7,
          reviewCount: 0,
          description: "เลนส์กันรังสี UV400 ถนอมสายตา กรอบน้ำหนักเบาใส่สบาย แถมกล่องหนังและผ้าเช็ดเลนส์",
          specs: [
            ["การป้องกัน", "UV400 Polarized"],
            ["วัสดุกรอบ", "Acetate + บานพับโลหะ"],
            ["สีเลนส์", "น้ำตาลชา"],
            ["ในชุด", "กล่องแว่น + ผ้าไมโครไฟเบอร์"]
          ],
          createdAt: daysAgo(10)
        },
        {
          id: "p_cap_logo",
          sku: "VL-ACC-004",
          name: "หมวกแก๊ปผ้าฟอก Washed Cotton (เขียวเซจ)",
          category: "accessories",
          price: 390,
          comparePrice: 490,
          stock: 52,
          sizes: ["Free Size"],
          color: "เขียวเซจ",
          art: "cap",
          palette: "sage",
          warranty: "เปลี่ยนสินค้าได้ 7 วัน",
          featured: false,
          active: true,
          rating: 4.8,
          reviewCount: 0,
          description: "หมวกแก๊ปทรงสวยปีกโค้งกำลังดี สายปรับหลังแบบบัคเคิลโลหะ ใส่แล้วเข้ากับทุกรูปหน้า",
          specs: [
            ["วัสดุ", "100% Washed Cotton"],
            ["รอบศีรษะ", "ปรับได้ 54–60 ซม."],
            ["สี", "เขียวเซจ"],
            ["สายรัด", "บัคเคิลทองเหลืองด้าน"]
          ],
          createdAt: daysAgo(7)
        },
        {
          id: "p_scarf_wool",
          sku: "VL-ACC-005",
          name: "ผ้าพันคอ Cashmere-Blend ลายทูโทน",
          category: "accessories",
          price: 750,
          comparePrice: 990,
          stock: 18,
          sizes: ["Free Size"],
          color: "เบอร์กันดี / ครีม",
          art: "scarf",
          palette: "rose",
          warranty: "เปลี่ยนสินค้าได้ 7 วัน",
          featured: false,
          active: true,
          rating: 4.9,
          reviewCount: 0,
          description: "ผ้าพันคอสัมผัสนุ่มพิเศษ อุ่นสบายไม่คัน ใช้คลุมไหล่ในห้องแอร์หรือพกไปเที่ยวต่างประเทศได้สวยมาก",
          specs: [
            ["วัสดุ", "Cashmere Blend Soft Knit"],
            ["ขนาด", "180 × 35 ซม."],
            ["สี", "เบอร์กันดีสลับปลายครีมทอง"],
            ["การดูแล", "ซักแห้งหรือซักมือน้ำเย็น"]
          ],
          createdAt: daysAgo(5)
        }
      ],
      promotions: [
        {
          id: "pr_style10",
          code: "STYLE10",
          title: "ลดทันที 10% ทั้งร้าน",
          type: "percent",
          value: 10,
          maxDiscount: 600,
          minSpend: 800,
          usageLimit: 200,
          usedCount: 41,
          expiryDate: daysAhead(60),
          theme: "blue",
          showOnHome: true,
          active: true
        },
        {
          id: "pr_newlook",
          code: "NEWLOOK",
          title: "ต้อนรับสมาชิกใหม่ ลด ฿200",
          type: "fixed",
          value: 200,
          maxDiscount: 200,
          minSpend: 1000,
          usageLimit: 100,
          usedCount: 23,
          expiryDate: daysAhead(90),
          theme: "amber",
          showOnHome: true,
          active: true
        },
        {
          id: "pr_freeship",
          code: "FREESHIP",
          title: "ส่งฟรีเมื่อช้อปครบ ฿500",
          type: "freeship",
          value: 0,
          maxDiscount: 90,
          minSpend: 500,
          usageLimit: 300,
          usedCount: 74,
          expiryDate: daysAhead(45),
          theme: "green",
          showOnHome: true,
          active: true
        },
        {
          id: "pr_season20",
          code: "SEASON20",
          title: "Season Sale ลดแรง 20% สูงสุด ฿900",
          type: "percent",
          value: 20,
          maxDiscount: 900,
          minSpend: 2000,
          usageLimit: 50,
          usedCount: 14,
          expiryDate: daysAhead(7),
          theme: "amber",
          showOnHome: true,
          active: true
        }
      ],
      orders: [
        {
          id: "VL-261201",
          userId: "u_pim",
          customerName: "พิมพ์ชยา สุขสันต์",
          customerPhone: "081-234-5678",
          shippingAddress: "123/45 ซอยอารีย์ 4 ถนนพหลโยธิน กรุงเทพฯ 10400",
          items: [
            { productId: "p_dress_midi", name: "เดรสยาวผ้าซาตินคอวี (Burgundy)", size: "M", price: 1690, qty: 1 },
            { productId: "p_bag_cross", name: "กระเป๋าสะพายข้างหนังทรงโค้ง Mini Shoulder", size: "Free Size", price: 1290, qty: 1 }
          ],
          subtotal: 2980,
          discount: 596,
          promoCode: "SEASON20",
          shippingFee: 0,
          shippingMethod: "standard",
          total: 2384,
          paymentMethod: "promptpay",
          paymentRef: "PP-882910",
          slipDataUrl: "",
          status: "delivered",
          trackingNo: "TH0128849201",
          pointsEarned: 23,
          createdAt: daysAgo(11)
        },
        {
          id: "VL-261202",
          userId: "u_thanakorn",
          customerName: "ธนกร วัฒนา",
          customerPhone: "089-876-5432",
          shippingAddress: "55/12 ถนนนิมมานเหมินท์ ตำบลสุเทพ เชียงใหม่ 50200",
          items: [
            { productId: "p_blazer_noir", name: "เบลเซอร์ทรงสูทกระดุมคู่ สีดำ Noir", size: "L", price: 1990, qty: 1 },
            { productId: "p_tee_heavy", name: "เสื้อยืด Heavyweight Cotton 260gsm", size: "L", price: 490, qty: 2 }
          ],
          subtotal: 2970,
          discount: 297,
          promoCode: "STYLE10",
          shippingFee: 40,
          shippingMethod: "express",
          total: 2713,
          paymentMethod: "card",
          paymentRef: "VISA •••• 4242",
          slipDataUrl: "",
          status: "shipped",
          trackingNo: "TH0129921044",
          pointsEarned: 27,
          createdAt: daysAgo(5)
        },
        {
          id: "VL-261203",
          userId: "u_methawee",
          customerName: "เมธาวี ใจงาม",
          customerPhone: "092-345-6789",
          shippingAddress: "9/8 ถนนมิตรภาพ ตำบลในเมือง ขอนแก่น 40000",
          items: [
            { productId: "p_jeans_wide", name: "กางเกงยีนส์ทรงกระบอกใหญ่ เอวสูง", size: "S", price: 1290, qty: 1 },
            { productId: "p_shirt_linen", name: "เสื้อเชิ้ตลินินแขนยาว Minimal White", size: "S", price: 890, qty: 1 }
          ],
          subtotal: 2180,
          discount: 200,
          promoCode: "NEWLOOK",
          shippingFee: 0,
          shippingMethod: "standard",
          total: 1980,
          paymentMethod: "bank",
          paymentRef: "KBANK-44102",
          slipDataUrl: "",
          status: "paid",
          trackingNo: "",
          pointsEarned: 19,
          createdAt: daysAgo(2)
        },
        {
          id: "VL-261204",
          userId: "u_pim",
          customerName: "พิมพ์ชยา สุขสันต์",
          customerPhone: "081-234-5678",
          shippingAddress: "123/45 ซอยอารีย์ 4 ถนนพหลโยธิน กรุงเทพฯ 10400",
          items: [
            { productId: "p_sneaker_court", name: "รองเท้าผ้าใบหนังสีขาว Court Minimal", size: "39", price: 1890, qty: 1 }
          ],
          subtotal: 1890,
          discount: 0,
          promoCode: "",
          shippingFee: 0,
          shippingMethod: "standard",
          total: 1890,
          paymentMethod: "cod",
          paymentRef: "COD",
          slipDataUrl: "",
          status: "pending",
          trackingNo: "",
          pointsEarned: 18,
          createdAt: daysAgo(0.4)
        }
      ],
      reviews: [
        { id: "r1", productId: "p_tee_heavy", userId: "u_pim", userName: "พิมพ์ชยา สุขสันต์", rating: 5, comment: "ผ้าหนาอยู่ทรงดีมากค่ะ สีเบอร์กันดีขับผิวสุดๆ ซักแล้วไม่หด", createdAt: daysAgo(9) },
        { id: "r2", productId: "p_tee_heavy", userId: "u_thanakorn", userName: "ธนกร วัฒนา", rating: 5, comment: "ใส่สบายมากครับ ทรง Relaxed พอดีไหล่เลย", createdAt: daysAgo(6) },
        { id: "r3", productId: "p_dress_midi", userId: "u_pim", userName: "พิมพ์ชยา สุขสันต์", rating: 5, comment: "ผ้าซาตินสวยหรูเกินราคา ใส่ไปงานแต่งเพื่อนมีแต่คนชมค่ะ", createdAt: daysAgo(5) },
        { id: "r4", productId: "p_blazer_noir", userId: "u_thanakorn", userName: "ธนกร วัฒนา", rating: 5, comment: "คัตติ้งเนี๊ยบมากครับ ซับในนิ่ม ใส่ทำงานได้ทุกวัน", createdAt: daysAgo(3) },
        { id: "r5", productId: "p_jeans_wide", userId: "u_methawee", userName: "เมธาวี ใจงาม", rating: 5, comment: "เอวสูงกำลังดี ทรงสวยช่วยทำให้ดูขายาวมากเลย", createdAt: daysAgo(2) }
      ],
      wishlists: {
        u_pim: ["p_jacket_denim", "p_loafer_classic"],
        u_thanakorn: ["p_sneaker_court"]
      },
      auditLogs: [
        { id: "al1", actor: "แอดมินร้าน VelvetLine", action: "สร้างโปรโมชั่น SEASON20 (ลด 20%)", createdAt: daysAgo(3) },
        { id: "al2", actor: "แอดมินร้าน VelvetLine", action: "อัปเดตสถานะคำสั่งซื้อ VL-261202 เป็นกำลังจัดส่ง", createdAt: daysAgo(2) },
        { id: "al3", actor: "แอดมินร้าน VelvetLine", action: "ตรวจสอบยอดโอนคำสั่งซื้อ VL-261203 เรียบร้อย", createdAt: daysAgo(1) }
      ]
    };
  }

  let db = loadDB();

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.products && parsed.users) return parsed;
      }
    } catch (e) {
      console.warn("Resetting corrupt store:", e);
    }
    const seed = createSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveDB() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function logAction(action) {
    const u = getCurrentUser();
    db.auditLogs.unshift({
      id: genId("al"),
      actor: u ? u.name : "ระบบ",
      action,
      createdAt: new Date().toISOString()
    });
    if (db.auditLogs.length > 100) db.auditLogs = db.auditLogs.slice(0, 100);
    saveDB();
  }

  // ===== Auth / Session =====
  function getCurrentUser() {
    try {
      const uid = localStorage.getItem(SESSION_KEY);
      if (!uid) return null;
      const u = db.users.find((x) => x.id === uid && x.status === "active");
      return u ? { ...u } : null;
    } catch {
      return null;
    }
  }

  function login(email, password) {
    const norm = (email || "").trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === norm);
    if (!user) return { ok: false, error: "ไม่พบบัญชีอีเมลนี้ในระบบ" };
    if (user.status === "suspended") return { ok: false, error: "บัญชีนี้ถูกระงับการใช้งาน กรุณาติดต่อแอดมิน" };
    if (user.passwordHash !== hashPassword(password || "")) {
      return { ok: false, error: "รหัสผ่านไม่ถูกต้อง" };
    }
    localStorage.setItem(SESSION_KEY, user.id);
    return { ok: true, user: { ...user } };
  }

  function register({ name, email, phone, address, password }) {
    const norm = (email || "").trim().toLowerCase();
    if (!name || !norm || !password) return { ok: false, error: "กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน" };
    if (password.length < 6) return { ok: false, error: "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร" };
    if (db.users.some((u) => u.email.toLowerCase() === norm)) {
      return { ok: false, error: "อีเมลนี้ถูกสมัครใช้งานแล้ว" };
    }
    const newUser = {
      id: genId("u"),
      name: name.trim(),
      email: norm,
      passwordHash: hashPassword(password),
      role: "member",
      phone: (phone || "").trim(),
      address: (address || "").trim(),
      tier: "Bronze",
      points: 50,
      status: "active",
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    localStorage.setItem(SESSION_KEY, newUser.id);
    logAction(`สมาชิกใหม่สมัครใช้งาน: ${newUser.name} (${newUser.email})`);
    saveDB();
    return { ok: true, user: { ...newUser } };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function updateProfile(userId, patch) {
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx === -1) return { ok: false, error: "ไม่พบผู้ใช้" };
    const u = db.users[idx];
    if (patch.email) {
      const norm = patch.email.trim().toLowerCase();
      if (db.users.some((x) => x.email.toLowerCase() === norm && x.id !== userId)) {
        return { ok: false, error: "อีเมลนี้ถูกใช้งานแล้ว" };
      }
      u.email = norm;
    }
    if (patch.name !== undefined) u.name = patch.name.trim();
    if (patch.phone !== undefined) u.phone = patch.phone.trim();
    if (patch.address !== undefined) u.address = patch.address.trim();
    if (patch.newPassword) {
      if (patch.newPassword.length < 6) return { ok: false, error: "รหัสผ่านใหม่ต้องยาวอย่างน้อย 6 ตัวอักษร" };
      u.passwordHash = hashPassword(patch.newPassword);
    }
    saveDB();
    return { ok: true, user: { ...u } };
  }

  // ===== Cart (supports size variants!) =====
  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { items: [], promoCode: "" };
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function defaultSize(p) {
    return Array.isArray(p.sizes) && p.sizes.length ? p.sizes[0] : "Free Size";
  }

  function addToCart(productId, qty = 1, size = "") {
    const p = db.products.find((x) => x.id === productId && x.active);
    if (!p) return { ok: false, error: "ไม่พบสินค้านี้" };
    if (p.stock <= 0) return { ok: false, error: "ขออภัย สินค้าหมดชั่วคราว" };
    const chosenSize = size || defaultSize(p);
    const cart = getCart();
    const existing = cart.items.find((i) => i.productId === productId && (i.size || defaultSize(p)) === chosenSize);
    if (existing) {
      const next = Math.min(p.stock, existing.qty + qty);
      if (next === existing.qty) return { ok: false, error: `เพิ่มไม่ได้แล้ว (เหลือในคลัง ${p.stock} ชิ้น)` };
      existing.qty = next;
    } else {
      cart.items.push({ productId, size: chosenSize, qty: Math.min(p.stock, qty) });
    }
    saveCart(cart);
    return { ok: true, cart, size: chosenSize };
  }

  function updateCartQty(productId, qty, size = "") {
    const cart = getCart();
    const p = db.products.find((x) => x.id === productId);
    const match = (i) => i.productId === productId && (!size || (i.size || defaultSize(p || {})) === size);
    if (qty <= 0) {
      cart.items = cart.items.filter((i) => !match(i));
    } else if (p) {
      const item = cart.items.find(match);
      if (item) item.qty = Math.min(p.stock, qty);
    }
    saveCart(cart);
    return cart;
  }

  function removeFromCart(productId, size = "") {
    const cart = getCart();
    const p = db.products.find((x) => x.id === productId);
    cart.items = cart.items.filter((i) => !(i.productId === productId && (!size || (i.size || defaultSize(p || {})) === size)));
    saveCart(cart);
    return cart;
  }

  function clearCart() {
    saveCart({ items: [], promoCode: "" });
  }

  function setCartPromo(code) {
    const cart = getCart();
    cart.promoCode = (code || "").trim().toUpperCase();
    saveCart(cart);
    return cart;
  }

  function evaluatePromo(code, subtotal) {
    if (!code) return { valid: false, discount: 0, freeShip: false, promo: null, message: "" };
    const norm = code.trim().toUpperCase();
    const promo = db.promotions.find((x) => x.code.toUpperCase() === norm);
    if (!promo) return { valid: false, discount: 0, freeShip: false, promo: null, message: "ไม่พบโค้ดส่วนลดนี้" };
    if (!promo.active) return { valid: false, discount: 0, freeShip: false, promo, message: "โค้ดนี้ปิดใช้งานชั่วคราว" };
    const today = new Date().toISOString().slice(0, 10);
    if (promo.expiryDate && promo.expiryDate < today) {
      return { valid: false, discount: 0, freeShip: false, promo, message: "โค้ดนี้หมดอายุแล้ว" };
    }
    if (promo.usageLimit > 0 && promo.usedCount >= promo.usageLimit) {
      return { valid: false, discount: 0, freeShip: false, promo, message: "โค้ดนี้ถูกใช้ครบสิทธิ์แล้ว" };
    }
    if (subtotal < promo.minSpend) {
      return {
        valid: false,
        discount: 0,
        freeShip: false,
        promo,
        message: `ยอดขั้นต่ำ ฿${promo.minSpend.toLocaleString()} (ขาดอีก ฿${(promo.minSpend - subtotal).toLocaleString()})`
      };
    }
    if (promo.type === "freeship") {
      return { valid: true, discount: 0, freeShip: true, promo, message: `ใช้โค้ด ${promo.code} ส่งฟรีสำเร็จ!` };
    }
    let discount = promo.type === "percent" ? Math.round((subtotal * promo.value) / 100) : Number(promo.value);
    if (promo.maxDiscount > 0) discount = Math.min(discount, promo.maxDiscount);
    discount = Math.min(discount, subtotal);
    return {
      valid: true,
      discount,
      freeShip: false,
      promo,
      message: `ใช้โค้ด ${promo.code} ลด ฿${discount.toLocaleString()}`
    };
  }

  function calculateCartTotals(shippingMethod = "standard") {
    const cart = getCart();
    const enriched = [];
    let subtotal = 0;
    for (const item of cart.items) {
      const p = db.products.find((x) => x.id === item.productId && x.active);
      if (!p || p.stock <= 0) continue;
      const safeQty = Math.min(item.qty, p.stock);
      const lineTotal = p.price * safeQty;
      subtotal += lineTotal;
      enriched.push({ product: p, size: item.size || defaultSize(p), qty: safeQty, lineTotal });
    }
    const promoEval = evaluatePromo(cart.promoCode, subtotal);
    let shippingFee = 0;
    if (enriched.length > 0) {
      if (shippingMethod === "pickup") shippingFee = 0;
      else if (shippingMethod === "express") shippingFee = 90;
      else shippingFee = db.settings.defaultShippingFee;
      if (subtotal >= db.settings.freeShippingMin || promoEval.freeShip) {
        shippingFee = shippingMethod === "express" ? Math.max(0, shippingFee - db.settings.defaultShippingFee) : 0;
      }
    }
    const total = Math.max(0, subtotal - promoEval.discount + shippingFee);
    const pointsEarned = Math.floor(total / 100);
    return {
      items: enriched,
      itemCount: enriched.reduce((sum, i) => sum + i.qty, 0),
      subtotal,
      discount: promoEval.discount,
      promoCode: cart.promoCode,
      promoEval,
      shippingFee,
      total,
      pointsEarned
    };
  }

  // ===== Wishlist =====
  function getWishlist(userId) {
    if (!userId) return [];
    return db.wishlists[userId] || [];
  }

  function toggleWishlist(userId, productId) {
    if (!userId) return { ok: false, requireAuth: true };
    if (!db.wishlists[userId]) db.wishlists[userId] = [];
    const arr = db.wishlists[userId];
    const idx = arr.indexOf(productId);
    let added = false;
    if (idx === -1) {
      arr.push(productId);
      added = true;
    } else {
      arr.splice(idx, 1);
    }
    saveDB();
    return { ok: true, added, list: arr };
  }

  function computeTier(points) {
    if (points >= 1000) return "Platinum";
    if (points >= 400) return "Gold";
    if (points >= 150) return "Silver";
    return "Bronze";
  }

  // ===== Orders =====
  function createOrder({ customerName, customerPhone, shippingAddress, shippingMethod, paymentMethod, paymentRef, slipDataUrl }) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: "กรุณาเข้าสู่ระบบสมาชิกก่อนสั่งซื้อ" };
    const summary = calculateCartTotals(shippingMethod);
    if (summary.items.length === 0) return { ok: false, error: "ถุงช้อปปิ้งว่างเปล่า" };

    for (const row of summary.items) {
      const p = db.products.find((x) => x.id === row.product.id);
      if (!p || p.stock < row.qty) {
        return { ok: false, error: `สินค้า ${row.product.name} มีไม่เพียงพอในสต็อก` };
      }
    }
    for (const row of summary.items) {
      const p = db.products.find((x) => x.id === row.product.id);
      p.stock -= row.qty;
    }

    if (summary.promoEval.valid && summary.promoEval.promo) {
      const pr = db.promotions.find((x) => x.id === summary.promoEval.promo.id);
      if (pr) pr.usedCount = (pr.usedCount || 0) + 1;
    }

    const u = db.users.find((x) => x.id === user.id);
    if (u && u.role !== "admin") {
      u.points = (u.points || 0) + summary.pointsEarned;
      u.tier = computeTier(u.points);
    }

    const orderNum = "VL-" + (261205 + db.orders.length);
    const initialStatus = paymentMethod === "card" ? "paid" : "pending";
    const order = {
      id: orderNum,
      userId: user.id,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      shippingAddress: shippingAddress.trim(),
      items: summary.items.map((r) => ({
        productId: r.product.id,
        name: r.product.name,
        size: r.size,
        price: r.product.price,
        qty: r.qty
      })),
      subtotal: summary.subtotal,
      discount: summary.discount,
      promoCode: summary.promoEval.valid ? summary.promoCode : "",
      shippingFee: summary.shippingFee,
      shippingMethod,
      total: summary.total,
      paymentMethod,
      paymentRef: paymentRef || "",
      slipDataUrl: slipDataUrl || "",
      status: initialStatus,
      trackingNo: "",
      pointsEarned: summary.pointsEarned,
      createdAt: new Date().toISOString()
    };
    db.orders.unshift(order);
    clearCart();
    logAction(`คำสั่งซื้อใหม่ ${order.id} จาก ${order.customerName} (฿${order.total.toLocaleString()})`);
    saveDB();
    return { ok: true, order };
  }

  function updateOrderStatus(orderId, newStatus, trackingNo) {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, error: "ไม่พบคำสั่งซื้อ" };
    const prev = order.status;
    if (prev !== "cancelled" && newStatus === "cancelled") {
      for (const item of order.items) {
        const p = db.products.find((x) => x.id === item.productId);
        if (p) p.stock += item.qty;
      }
    } else if (prev === "cancelled" && newStatus !== "cancelled") {
      for (const item of order.items) {
        const p = db.products.find((x) => x.id === item.productId);
        if (p) p.stock = Math.max(0, p.stock - item.qty);
      }
    }
    order.status = newStatus;
    if (trackingNo !== undefined) order.trackingNo = trackingNo.trim();
    logAction(`เปลี่ยนสถานะคำสั่งซื้อ ${order.id}: ${prev} → ${newStatus}`);
    saveDB();
    return { ok: true, order };
  }

  // ===== Reviews =====
  function addReview(productId, rating, comment) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: "กรุณาเข้าสู่ระบบก่อนเขียนรีวิว" };
    if (!comment.trim()) return { ok: false, error: "กรุณากรอกข้อความรีวิว" };
    const review = {
      id: genId("rev"),
      productId,
      userId: user.id,
      userName: user.name,
      rating: Number(rating),
      comment: comment.trim(),
      createdAt: new Date().toISOString()
    };
    db.reviews.unshift(review);
    const pReviews = db.reviews.filter((r) => r.productId === productId);
    const p = db.products.find((x) => x.id === productId);
    if (p) {
      p.reviewCount = pReviews.length;
      p.rating = Number((pReviews.reduce((s, r) => s + r.rating, 0) / pReviews.length).toFixed(1));
    }
    saveDB();
    return { ok: true, review };
  }

  // ===== Admin CRUD: Products =====
  function saveProduct(data) {
    if (!data.name || Number(data.price) < 0) return { ok: false, error: "ข้อมูลสินค้าไม่ถูกต้อง" };
    const sizesArr = Array.isArray(data.sizes)
      ? data.sizes
      : String(data.sizes || "S,M,L,XL").split(",").map((s) => s.trim()).filter(Boolean);

    if (data.id) {
      const idx = db.products.findIndex((p) => p.id === data.id);
      if (idx === -1) return { ok: false, error: "ไม่พบสินค้า" };
      db.products[idx] = {
        ...db.products[idx],
        ...data,
        sizes: sizesArr.length ? sizesArr : ["Free Size"],
        price: Number(data.price),
        comparePrice: Number(data.comparePrice || 0),
        stock: Math.max(0, Math.floor(Number(data.stock || 0)))
      };
      logAction(`แก้ไขสินค้า: ${data.name} (ราคา ฿${Number(data.price).toLocaleString()}, คลัง ${data.stock})`);
      saveDB();
      return { ok: true, product: db.products[idx] };
    }
    const created = {
      id: genId("p"),
      sku: data.sku || `VL-${Math.floor(1000 + Math.random() * 9000)}`,
      name: data.name.trim(),
      category: data.category || "tops",
      price: Number(data.price),
      comparePrice: Number(data.comparePrice || 0),
      stock: Math.max(0, Math.floor(Number(data.stock || 0))),
      sizes: sizesArr.length ? sizesArr : ["S", "M", "L", "XL"],
      color: data.color || "ไม่ระบุ",
      art: data.art || "tshirt",
      palette: data.palette || "sand",
      imageDataUrl: data.imageDataUrl || "",
      warranty: data.warranty || "เปลี่ยนไซส์ฟรี 7 วัน",
      featured: !!data.featured,
      active: data.active !== false,
      rating: 5.0,
      reviewCount: 0,
      description: data.description || "",
      specs: Array.isArray(data.specs) ? data.specs : [],
      createdAt: new Date().toISOString()
    };
    db.products.unshift(created);
    logAction(`เพิ่มสินค้าใหม่: ${created.name} (฿${created.price.toLocaleString()})`);
    saveDB();
    return { ok: true, product: created };
  }

  function deleteProduct(productId) {
    const p = db.products.find((x) => x.id === productId);
    if (!p) return { ok: false };
    db.products = db.products.filter((x) => x.id !== productId);
    logAction(`ลบสินค้า: ${p.name}`);
    saveDB();
    return { ok: true };
  }

  // ===== Admin CRUD: Members =====
  function saveMember(data) {
    if (!data.name || !data.email) return { ok: false, error: "กรุณากรอกชื่อและอีเมล" };
    const norm = data.email.trim().toLowerCase();
    if (data.id) {
      const idx = db.users.findIndex((u) => u.id === data.id);
      if (idx === -1) return { ok: false, error: "ไม่พบสมาชิก" };
      if (db.users.some((u) => u.email.toLowerCase() === norm && u.id !== data.id)) {
        return { ok: false, error: "อีเมลนี้ซ้ำกับบัญชีอื่น" };
      }
      const target = db.users[idx];
      target.name = data.name.trim();
      target.email = norm;
      target.phone = (data.phone || "").trim();
      target.address = (data.address || "").trim();
      target.role = data.role || target.role;
      target.status = data.status || target.status;
      target.points = Math.max(0, Math.floor(Number(data.points || 0)));
      target.tier = data.role === "admin" ? "Admin" : (data.tier || computeTier(target.points));
      if (data.password && data.password.length >= 6) {
        target.passwordHash = hashPassword(data.password);
      }
      logAction(`แก้ไขบัญชีสมาชิก: ${target.name} (${target.role}, ${target.status})`);
      saveDB();
      return { ok: true, user: target };
    }
    if (db.users.some((u) => u.email.toLowerCase() === norm)) {
      return { ok: false, error: "อีเมลนี้ถูกใช้งานแล้ว" };
    }
    if (!data.password || data.password.length < 6) {
      return { ok: false, error: "กรุณากำหนดรหัสผ่านอย่างน้อย 6 ตัวอักษร" };
    }
    const created = {
      id: genId("u"),
      name: data.name.trim(),
      email: norm,
      passwordHash: hashPassword(data.password),
      role: data.role || "member",
      phone: (data.phone || "").trim(),
      address: (data.address || "").trim(),
      points: Math.max(0, Math.floor(Number(data.points || 0))),
      tier: data.role === "admin" ? "Admin" : (data.tier || computeTier(Number(data.points || 0))),
      status: data.status || "active",
      createdAt: new Date().toISOString()
    };
    db.users.push(created);
    logAction(`เพิ่มบัญชี${created.role === "admin" ? "แอดมิน" : "สมาชิก"}: ${created.name}`);
    saveDB();
    return { ok: true, user: created };
  }

  function deleteMember(userId) {
    const me = getCurrentUser();
    if (me && me.id === userId) return { ok: false, error: "ไม่สามารถลบบัญชีแอดมินที่กำลังล็อกอินอยู่ได้" };
    const target = db.users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: "ไม่พบสมาชิก" };
    db.users = db.users.filter((u) => u.id !== userId);
    logAction(`ลบบัญชีสมาชิก: ${target.name} (${target.email})`);
    saveDB();
    return { ok: true };
  }

  // ===== Admin CRUD: Promotions =====
  function savePromotion(data) {
    const code = (data.code || "").trim().toUpperCase();
    if (!code || !data.title) return { ok: false, error: "กรุณากรอกรหัสคูปองและชื่อโปรโมชั่น" };
    if (data.id) {
      const idx = db.promotions.findIndex((p) => p.id === data.id);
      if (idx === -1) return { ok: false, error: "ไม่พบโปรโมชั่น" };
      if (db.promotions.some((p) => p.code.toUpperCase() === code && p.id !== data.id)) {
        return { ok: false, error: "รหัสคูปองนี้ซ้ำกับโปรโมชั่นอื่น" };
      }
      db.promotions[idx] = {
        ...db.promotions[idx],
        ...data,
        code,
        value: Number(data.value || 0),
        maxDiscount: Number(data.maxDiscount || 0),
        minSpend: Number(data.minSpend || 0),
        usageLimit: Number(data.usageLimit || 0)
      };
      logAction(`แก้ไขโปรโมชั่น: ${code} (${data.title})`);
      saveDB();
      return { ok: true, promo: db.promotions[idx] };
    }
    if (db.promotions.some((p) => p.code.toUpperCase() === code)) {
      return { ok: false, error: "รหัสคูปองนี้มีอยู่แล้ว" };
    }
    const created = {
      id: genId("pr"),
      code,
      title: data.title.trim(),
      type: data.type || "percent",
      value: Number(data.value || 0),
      maxDiscount: Number(data.maxDiscount || 0),
      minSpend: Number(data.minSpend || 0),
      usageLimit: Number(data.usageLimit || 0),
      usedCount: 0,
      expiryDate: data.expiryDate || "",
      theme: data.theme || "blue",
      showOnHome: data.showOnHome !== false,
      active: data.active !== false
    };
    db.promotions.unshift(created);
    logAction(`สร้างโปรโมชั่นใหม่: ${created.code} (${created.title})`);
    saveDB();
    return { ok: true, promo: created };
  }

  function deletePromotion(promoId) {
    const pr = db.promotions.find((x) => x.id === promoId);
    if (!pr) return { ok: false };
    db.promotions = db.promotions.filter((x) => x.id !== promoId);
    logAction(`ลบโปรโมชั่น: ${pr.code}`);
    saveDB();
    return { ok: true };
  }

  // ===== Settings / Backup / Reset =====
  function updateSettings(patch) {
    db.settings = { ...db.settings, ...patch };
    logAction("อัปเดตการตั้งค่าร้านค้า");
    saveDB();
    return db.settings;
  }

  function exportJSON() {
    return JSON.stringify(db, null, 2);
  }

  function importJSON(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed.products || !parsed.users || !parsed.orders) {
        return { ok: false, error: "โครงสร้างไฟล์ JSON ไม่ถูกต้อง" };
      }
      db = parsed;
      saveDB();
      return { ok: true };
    } catch {
      return { ok: false, error: "อ่านไฟล์ JSON ไม่ได้" };
    }
  }

  function resetAllData() {
    db = createSeedData();
    saveDB();
    clearCart();
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) || "light";
  }

  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
  }

  return {
    CATEGORIES,
    getDB: () => db,
    getSettings: () => db.settings,
    getProducts: () => db.products,
    getUsers: () => db.users,
    getPromotions: () => db.promotions,
    getOrders: () => db.orders,
    getReviews: (productId) => db.reviews.filter((r) => r.productId === productId),
    getAuditLogs: () => db.auditLogs,

    getCurrentUser,
    login,
    register,
    logout,
    updateProfile,

    getCart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    setCartPromo,
    evaluatePromo,
    calculateCartTotals,

    getWishlist,
    toggleWishlist,

    createOrder,
    updateOrderStatus,
    addReview,

    saveProduct,
    deleteProduct,
    saveMember,
    deleteMember,
    savePromotion,
    deletePromotion,
    updateSettings,

    exportJSON,
    importJSON,
    resetAllData,

    getTheme,
    setTheme
  };
})();
