import fs from "fs";
import path from "path";

// Create handsome professional male portrait SVG
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffdfc4"/>
      <stop offset="100%" stop-color="#f5c6a5"/>
    </linearGradient>
    <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="suitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="400" height="400" fill="url(#bgGrad)"/>

  <!-- Shoulders & Suit Jacket -->
  <path d="M70 400 C80 320 130 280 200 280 C270 280 320 320 330 400 Z" fill="url(#suitGrad)"/>

  <!-- Suit Lapels -->
  <path d="M140 285 L175 370 L140 400 L95 400 Z" fill="#172554"/>
  <path d="M260 285 L225 370 L260 400 L305 400 Z" fill="#172554"/>

  <!-- White Shirt & Collar -->
  <polygon points="175,280 225,280 200,340" fill="url(#shirtGrad)"/>
  <polygon points="160,270 200,310 180,270" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <polygon points="240,270 200,310 220,270" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>

  <!-- Red Tie / Tech Badge Lanyard -->
  <polygon points="195,310 205,310 210,390 200,400 190,390" fill="#e11d48"/>
  <polygon points="192,305 208,305 205,315 195,315" fill="#be123c"/>

  <!-- Neck -->
  <rect x="175" y="220" width="50" height="65" fill="#f0be9b" rx="5"/>
  <path d="M175 255 C190 270 210 270 225 255 Z" fill="#e2ab87" opacity="0.6"/>

  <!-- Head Base -->
  <ellipse cx="200" cy="180" rx="68" ry="82" fill="url(#skinGrad)"/>

  <!-- Ears -->
  <ellipse cx="132" cy="185" rx="12" ry="20" fill="#f5c6a5"/>
  <ellipse cx="132" cy="185" rx="6" ry="12" fill="#e2ab87"/>
  <ellipse cx="268" cy="185" rx="12" ry="20" fill="#f5c6a5"/>
  <ellipse cx="268" cy="185" rx="6" ry="12" fill="#e2ab87"/>

  <!-- Jaw shadow -->
  <path d="M148 215 C170 250 230 250 252 215 C230 258 170 258 148 215 Z" fill="#e2ab87" opacity="0.4"/>

  <!-- Eyes -->
  <!-- Left Eye -->
  <ellipse cx="172" cy="175" rx="12" ry="7" fill="#ffffff"/>
  <circle cx="173" cy="175" r="5.5" fill="#0f172a"/>
  <circle cx="175" cy="173" r="2" fill="#ffffff"/>

  <!-- Right Eye -->
  <ellipse cx="228" cy="175" rx="12" ry="7" fill="#ffffff"/>
  <circle cx="227" cy="175" r="5.5" fill="#0f172a"/>
  <circle cx="229" cy="173" r="2" fill="#ffffff"/>

  <!-- Eyebrows (Smart & Sharp) -->
  <path d="M156 160 Q172 154 188 160" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" fill="none"/>
  <path d="M212 160 Q228 154 244 160" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" fill="none"/>

  <!-- Eyeglasses (Modern tech frame) -->
  <rect x="152" y="162" width="38" height="26" rx="6" fill="none" stroke="#1e293b" stroke-width="3"/>
  <rect x="210" y="162" width="38" height="26" rx="6" fill="none" stroke="#1e293b" stroke-width="3"/>
  <line x1="190" y1="172" x2="210" y2="172" stroke="#1e293b" stroke-width="3"/>
  <line x1="152" y1="170" x2="135" y2="174" stroke="#1e293b" stroke-width="2.5"/>
  <line x1="248" y1="170" x2="265" y2="174" stroke="#1e293b" stroke-width="2.5"/>

  <!-- Nose -->
  <path d="M200 174 L196 200 L204 200 Z" fill="#e2ab87"/>
  <ellipse cx="200" cy="202" rx="6" ry="2.5" fill="#d99b75"/>

  <!-- Confident Smile -->
  <path d="M182 222 Q200 236 218 222" stroke="#991b1b" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M186 222 Q200 232 214 222" fill="#ffffff"/>

  <!-- Hair (Neat modern male tech side-part style) -->
  <path d="M132 170 C130 115 150 95 200 95 C255 95 272 120 268 170 C260 140 240 120 200 120 C160 120 140 145 132 170 Z" fill="url(#hairGrad)"/>
  <!-- Front Hair Fringe / Volume -->
  <path d="M136 150 C145 110 180 90 225 92 C255 93 268 115 264 145 C250 125 220 115 180 120 C155 125 142 135 136 150 Z" fill="#0f172a"/>
  <path d="M142 140 C165 112 215 105 250 122 C230 110 185 108 152 130 Z" fill="#334155"/>
</svg>`;

const assetsDir = path.join(process.cwd(), "assets");
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

fs.writeFileSync(path.join(assetsDir, "avatar_male_wangqi.svg"), svgContent);
console.log("Successfully created avatar_male_wangqi.svg");
