/* ===========================================================
   VelvetLine Apparel — Studio Fashion Vector Artwork & QR
   Editorial clothing illustrations that work 100% offline
   =========================================================== */

window.ProductArt = (() => {
  const PALETTES = {
    rose: ["#9f1239", "#4c0519", "#ffe4e6", "#fff1f2"],
    sand: ["#b45309", "#78350f", "#f3e8d9", "#fbf6ef"],
    noir: ["#3f3f46", "#18181b", "#e4e4e7", "#f4f4f5"],
    sage: ["#3f6212", "#1a2e05", "#e3ecd4", "#f4f8ed"],
    denim: ["#1d4ed8", "#1e3a8a", "#dbeafe", "#eff6ff"],
    camel: ["#a16207", "#713f12", "#f5ebd6", "#fdf8ee"],
    plum: ["#6d28d9", "#4c1d95", "#ede9fe", "#f5f3ff"],
    blush: ["#be185d", "#831843", "#fce7f3", "#fdf2f8"]
  };

  function getShape(kind, c1, c2) {
    switch (kind) {
      case "tshirt":
        return `
          <path d="M108 54 L62 84 L82 122 L106 108 L106 196 L214 196 L214 108 L238 122 L258 84 L212 54 Q160 76 108 54 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M132 56 Q160 80 188 56" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="3"/>
          <line x1="106" y1="184" x2="214" y2="184" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.5" stroke-dasharray="4 3"/>
        `;
      case "shirt":
        return `
          <path d="M114 48 L58 86 L74 176 L100 172 L102 110 L108 200 L212 200 L218 110 L220 172 L246 176 L262 86 L206 48 Z" fill="#ffffff" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M130 48 L160 76 L190 48 L178 38 L160 52 L142 38 Z" fill="#f8fafc" stroke="${c1}" stroke-width="2"/>
          <line x1="160" y1="76" x2="160" y2="198" stroke="${c1}" stroke-opacity="0.45" stroke-width="2"/>
          ${[96,120,144,168].map(y=>`<circle cx="160" cy="${y}" r="2.8" fill="${c2}"/>`).join("")}
          <rect x="172" y="102" width="26" height="24" rx="2" fill="none" stroke="${c1}" stroke-opacity="0.5" stroke-width="1.5"/>
        `;
      case "sweater":
        return `
          <path d="M112 52 L54 90 L70 184 L98 180 L104 114 L106 196 L214 196 L216 114 L222 180 L250 184 L266 90 L208 52 Q160 66 112 52 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="106" y="182" width="108" height="14" rx="3" fill="${c2}" fill-opacity="0.35"/>
          <path d="M132 52 Q160 74 188 52" fill="none" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>
          ${Array.from({length:7},(_,i)=>`<line x1="${118+i*14}" y1="86" x2="${118+i*14}" y2="176" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>`).join("")}
        `;
      case "jeans":
        return `
          <path d="M106 42 H214 L224 202 H178 L160 112 L142 202 H96 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="106" y="42" width="108" height="16" fill="${c2}"/>
          <line x1="160" y1="58" x2="160" y2="112" stroke="#fde68a" stroke-width="1.8" stroke-dasharray="3 2"/>
          <path d="M108 74 Q128 74 132 58 M212 74 Q192 74 188 58" fill="none" stroke="#fde68a" stroke-width="1.8"/>
          <line x1="100" y1="194" x2="140" y2="194" stroke="#fde68a" stroke-width="1.8"/>
          <line x1="180" y1="194" x2="220" y2="194" stroke="#fde68a" stroke-width="1.8"/>
        `;
      case "trousers":
        return `
          <path d="M108 44 H212 L228 202 H176 L160 108 L144 202 H92 Z" fill="${c1}" stroke="${c2}" stroke-width="2" stroke-linejoin="round"/>
          <rect x="108" y="44" width="104" height="15" fill="${c2}"/>
          <line x1="136" y1="59" x2="122" y2="198" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2"/>
          <line x1="184" y1="59" x2="198" y2="198" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2"/>
          <circle cx="160" cy="51.5" r="3" fill="#fde68a"/>
        `;
      case "skirt":
        return `
          <rect x="118" y="48" width="84" height="16" rx="3" fill="${c2}"/>
          <polygon points="118,64 202,64 242,196 78,196" fill="${c1}" stroke="${c2}" stroke-width="2" stroke-linejoin="round"/>
          ${[0,1,2,3,4,5,6].map(i=>`<line x1="${124+i*12}" y1="64" x2="${92+i*22}" y2="196" stroke="#ffffff" stroke-opacity="0.26" stroke-width="2"/>`).join("")}
        `;
      case "dress":
        return `
          <path d="M132 40 L122 86 L130 102 L72 202 H248 L190 102 L198 86 L188 40 L176 42 L170 68 Q160 74 150 68 L144 42 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="128" y="96" width="64" height="10" rx="4" fill="${c2}"/>
          <path d="M140 106 L112 200 M180 106 L208 200 M160 106 V200" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2"/>
        `;
      case "coord":
        return `
          <rect x="108" y="42" width="104" height="62" rx="8" fill="${c1}" stroke="${c2}" stroke-width="2"/>
          <path d="M136 42 Q160 60 184 42" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2.5"/>
          <circle cx="160" cy="68" r="2.5" fill="#fde68a"/><circle cx="160" cy="84" r="2.5" fill="#fde68a"/>
          <path d="M110 114 H210 L226 202 H174 L160 148 L146 202 H94 Z" fill="${c1}" stroke="${c2}" stroke-width="2" stroke-linejoin="round"/>
          <rect x="110" y="114" width="100" height="12" fill="${c2}"/>
        `;
      case "jacket":
        return `
          <path d="M110 46 L56 84 L74 182 L102 178 L104 106 L108 194 H212 L216 106 L218 178 L246 182 L264 84 L210 46 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5" stroke-linejoin="round"/>
          <polygon points="124,46 160,92 148,194 118,194" fill="${c2}" fill-opacity="0.32"/>
          <polygon points="196,46 160,92 172,194 202,194" fill="${c2}" fill-opacity="0.32"/>
          <line x1="160" y1="92" x2="160" y2="194" stroke="#ffffff" stroke-opacity="0.6" stroke-width="2"/>
          <rect x="120" y="102" width="24" height="22" rx="2" fill="none" stroke="#fde68a" stroke-width="1.5"/>
          <rect x="176" y="102" width="24" height="22" rx="2" fill="none" stroke="#fde68a" stroke-width="1.5"/>
        `;
      case "blazer":
        return `
          <path d="M110 42 L56 80 L72 184 L100 180 L106 108 L100 202 H220 L214 108 L220 180 L248 184 L264 80 L210 42 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5" stroke-linejoin="round"/>
          <polygon points="130,42 160,126 190,42 176,42 160,82 144,42" fill="#faf7f4"/>
          <path d="M130 42 L116 98 L160 126 M190 42 L204 98 L160 126" fill="none" stroke="${c2}" stroke-width="3"/>
          <circle cx="152" cy="144" r="4" fill="#fde68a"/>
          <circle cx="152" cy="166" r="4" fill="#fde68a"/>
          <line x1="160" y1="126" x2="160" y2="202" stroke="${c2}" stroke-width="2"/>
        `;
      case "sneaker":
        return `
          <g transform="translate(0,12)">
            <path d="M52 146 Q62 94 108 86 L132 108 Q166 116 202 100 L262 132 Q272 140 268 158 H52 Z" fill="#ffffff" stroke="${c2}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M52 154 H268 V170 Q268 176 258 176 H62 Q52 176 52 168 Z" fill="${c1}"/>
            <path d="M126 106 L154 134 L198 118" fill="none" stroke="${c1}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="138" y1="98" x2="152" y2="108" stroke="${c2}" stroke-width="2.5"/>
            <line x1="150" y1="94" x2="164" y2="104" stroke="${c2}" stroke-width="2.5"/>
          </g>
        `;
      case "loafer":
        return `
          <g transform="translate(0,14)">
            <path d="M54 148 Q64 96 120 92 L152 114 Q188 122 256 128 Q272 134 268 156 H54 Z" fill="${c1}" stroke="${c2}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M54 156 H112 V174 H54 Z M112 156 H268 V168 H112 Z" fill="${c2}"/>
            <rect x="134" y="106" width="38" height="14" rx="5" fill="#fde68a" stroke="${c2}" stroke-width="1.5"/>
          </g>
        `;
      case "tote":
        return `
          <path d="M124 88 C124 38 196 38 196 88" fill="none" stroke="${c2}" stroke-width="8" stroke-linecap="round"/>
          <polygon points="84,88 236,88 222,202 98,202" fill="${c1}" stroke="${c2}" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="116" y="128" width="88" height="32" rx="4" fill="#ffffff" fill-opacity="0.22"/>
          <text x="160" y="149" fill="#ffffff" font-size="13" text-anchor="middle" font-family="serif" font-weight="bold" letter-spacing="2">VELVET</text>
        `;
      case "bag":
        return `
          <path d="M96 96 C96 42 224 42 224 96" fill="none" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>
          <rect x="76" y="96" width="168" height="100" rx="18" fill="${c1}" stroke="${c2}" stroke-width="2.5"/>
          <path d="M76 114 Q160 154 244 114" fill="none" stroke="${c2}" stroke-width="3"/>
          <rect x="148" y="126" width="24" height="28" rx="6" fill="#fde68a" stroke="${c2}" stroke-width="2"/>
          <circle cx="160" cy="140" r="4" fill="${c2}"/>
        `;
      case "sunglasses":
        return `
          <path d="M46 118 Q62 84 114 88 Q144 90 148 118 Q152 154 102 156 Q56 158 46 118 Z" fill="${c2}" stroke="#18181b" stroke-width="4"/>
          <path d="M274 118 Q258 84 206 88 Q176 90 172 118 Q168 154 218 156 Q264 158 274 118 Z" fill="${c2}" stroke="#18181b" stroke-width="4"/>
          <path d="M148 106 Q160 94 172 106" fill="none" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/>
          <path d="M68 104 L92 142 M194 104 L218 142" stroke="#ffffff" stroke-opacity="0.28" stroke-width="6" stroke-linecap="round"/>
        `;
      case "cap":
        return `
          <path d="M84 140 C84 74 218 74 224 140 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5"/>
          <path d="M144 140 Q218 134 268 154 Q236 168 144 154 Z" fill="${c2}"/>
          <circle cx="154" cy="86" r="6" fill="${c2}"/>
          <path d="M154 88 Q128 114 128 140 M154 88 Q182 114 186 140" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2"/>
        `;
      case "scarf":
      default:
        return `
          <path d="M98 54 H222 L206 112 H114 Z" fill="${c1}" stroke="${c2}" stroke-width="2.5"/>
          <rect x="112" y="106" width="44" height="92" rx="6" fill="${c1}" stroke="${c2}" stroke-width="2"/>
          <rect x="164" y="106" width="44" height="78" rx="6" fill="${c2}" fill-opacity="0.88"/>
          <line x1="112" y1="142" x2="156" y2="142" stroke="#fde68a" stroke-width="5"/>
          <line x1="164" y1="138" x2="208" y2="138" stroke="#fde68a" stroke-width="5"/>
          <g stroke="${c2}" stroke-width="2.5">
            ${[118,128,138,148].map(x=>`<line x1="${x}" y1="198" x2="${x}" y2="210"/>`).join("")}
            ${[170,180,190,200].map(x=>`<line x1="${x}" y1="184" x2="${x}" y2="196"/>`).join("")}
          </g>
        `;
    }
  }

  function renderProductSVG(product, customClass = "") {
    if (product.imageDataUrl) {
      return `<img src="${product.imageDataUrl}" alt="${product.name}" class="${customClass}" />`;
    }
    const [c1, c2, bg1, bg2] = PALETTES[product.palette || "sand"] || PALETTES.sand;
    const shape = getShape(product.art || "tshirt", c1, c2);
    const gid = `bg_${product.id}`;
    return `
      <svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" class="${customClass}" role="img" aria-label="${product.name}">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bg2}"/>
            <stop offset="100%" stop-color="${bg1}"/>
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill="url(#${gid})"/>
        <circle cx="272" cy="40" r="66" fill="${c1}" fill-opacity="0.08"/>
        <circle cx="42" cy="208" r="54" fill="${c2}" fill-opacity="0.07"/>
        <ellipse cx="160" cy="212" rx="82" ry="11" fill="#18181b" fill-opacity="0.08"/>
        ${shape}
      </svg>
    `;
  }

  function renderHeroVisual() {
    return `
      <svg viewBox="0 0 420 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Editorial fashion illustration">
        <defs>
          <linearGradient id="hCardGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#9f1239" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#b45309" stop-opacity="0.24"/>
          </linearGradient>
        </defs>
        <rect x="12" y="14" width="396" height="212" rx="18" fill="url(#hCardGrad)" stroke="#fde68a" stroke-opacity="0.35" stroke-width="1.5"/>
        <!-- Mini Blazer -->
        <g transform="translate(22,30) scale(0.76)">
          <path d="M110 42 L56 80 L72 184 L100 180 L106 108 L100 202 H220 L214 108 L220 180 L248 184 L264 80 L210 42 Z" fill="#18181b" stroke="#fde68a" stroke-width="2"/>
          <polygon points="130,42 160,122 190,42 174,42 160,80 146,42" fill="#faf7f4"/>
          <circle cx="152" cy="144" r="4" fill="#fde68a"/>
        </g>
        <!-- Mini Dress -->
        <g transform="translate(158,28) scale(0.78)">
          <path d="M132 40 L122 86 L130 102 L72 202 H248 L190 102 L198 86 L188 40 L176 42 L170 68 Q160 74 150 68 L144 42 Z" fill="#9f1239" stroke="#fda4af" stroke-width="2"/>
          <rect x="128" y="96" width="64" height="10" rx="4" fill="#4c0519"/>
        </g>
        <!-- Floating editorial tags -->
        <rect x="26" y="28" width="110" height="28" rx="8" fill="#18181b" stroke="#fde68a" stroke-opacity="0.7"/>
        <text x="81" y="46" fill="#fde68a" font-size="11" font-family="sans-serif" text-anchor="middle" font-weight="bold">NEW SEASON '26</text>
        <rect x="278" y="182" width="116" height="28" rx="8" fill="#18181b" stroke="#fda4af" stroke-opacity="0.7"/>
        <text x="336" y="200" fill="#fecdd3" font-size="11" font-family="sans-serif" text-anchor="middle" font-weight="bold">เปลี่ยนไซส์ฟรี 7 วัน</text>
      </svg>
    `;
  }

  // Deterministic PromptPay-style QR SVG generator
  function renderQRSVG(seedText) {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    const cells = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c)) {
          const lr = r >= size - 7 ? r - (size - 7) : r;
          const lc = c >= size - 7 ? c - (size - 7) : c;
          const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          if (border || center) cells.push(`<rect x="${c+1}" y="${r+1}" width="1" height="1" fill="#18181b"/>`);
        } else {
          hash ^= (r * 31 + c * 17);
          hash = Math.imul(hash, 16777619);
          if ((Math.abs(hash) % 10) < 5) {
            cells.push(`<rect x="${c+1}" y="${r+1}" width="1" height="1" fill="#18181b"/>`);
          }
        }
      }
    }
    return `
      <svg viewBox="0 0 ${size+2} ${size+2}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">
        <rect width="${size+2}" height="${size+2}" fill="#ffffff"/>
        ${cells.join("")}
      </svg>
    `;
  }

  return {
    renderProductSVG,
    renderHeroVisual,
    renderQRSVG,
    artOptions: [
      { value: "tshirt", label: "เสื้อยืด" },
      { value: "shirt", label: "เสื้อเชิ้ต" },
      { value: "sweater", label: "เสื้อไหมพรม / สเวตเตอร์" },
      { value: "jeans", label: "กางเกงยีนส์" },
      { value: "trousers", label: "กางเกงผ้า / สแลค" },
      { value: "skirt", label: "กระโปรงพลีท" },
      { value: "dress", label: "ชุดเดรส" },
      { value: "coord", label: "ชุดเซ็ต Co-ord" },
      { value: "jacket", label: "แจ็กเก็ตยีนส์" },
      { value: "blazer", label: "เบลเซอร์ / เสื้อคลุม" },
      { value: "sneaker", label: "รองเท้าผ้าใบ" },
      { value: "loafer", label: "รองเท้าโลฟเฟอร์" },
      { value: "tote", label: "กระเป๋า Tote" },
      { value: "bag", label: "กระเป๋าสะพายข้าง" },
      { value: "sunglasses", label: "แว่นกันแดด" },
      { value: "cap", label: "หมวกแก๊ป" },
      { value: "scarf", label: "ผ้าพันคอ" }
    ],
    paletteOptions: [
      { value: "rose", label: "เบอร์กันดี / โรส" },
      { value: "sand", label: "ครีมแซนด์" },
      { value: "noir", label: "ดำ / ชาร์โคล" },
      { value: "sage", label: "เขียวเซจ" },
      { value: "denim", label: "น้ำเงินเดนิม" },
      { value: "camel", label: "น้ำตาลคาเมล" },
      { value: "plum", label: "ม่วงพลัม" },
      { value: "blush", label: "ชมพูบลัช" }
    ]
  };
})();
