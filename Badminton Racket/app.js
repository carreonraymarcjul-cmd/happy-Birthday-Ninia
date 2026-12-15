// ===== SHARED DATA + HELPERS (store and admin both use this) =====
const BRANDS = [...new Set(PRODUCTS.map(p => p.brand))].sort((a, b) => a.localeCompare(b)); // A-Z
// Business time zone: dates/days follow Philippine time no matter what the device clock says
const TZ = "Asia/Manila";
const fmtFull = t => new Date(t).toLocaleString("en-US", { timeZone: TZ, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const fmtDate = t => new Date(t).toLocaleDateString("en-US", { timeZone: TZ, month: "short", day: "numeric" });
const fmtTime = t => new Date(t).toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
const dayKey = t => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(t); // 2026-12-15
const KEY = { p: "shop_products", o: "shop_orders", c: "shop_cart", r: "shop_reviews", w: "shop_wishlist" };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
// Money format: comma for thousands, dot for decimals  ->  PHP 1,250,000.00
const NUM_LOCALE = "en-PH";
const peso = n => "₱" + Number(n).toLocaleString(NUM_LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Draws a racket picture in any color (no internet needed)
function racketSVG(c) {
  let lines = "";
  for (let x = 62; x <= 138; x += 9) lines += `<line x1="${x}" y1="10" x2="${x}" y2="130"/>`;
  for (let y = 14; y <= 130; y += 9) lines += `<line x1="55" y1="${y}" x2="145" y2="${y}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260"><rect width="200" height="260" fill="#f3f4f6"/>
  <defs><clipPath id="k"><ellipse cx="100" cy="70" rx="40" ry="53"/></clipPath></defs>
  <g transform="rotate(30 100 130)"><g clip-path="url(#k)" stroke="#9ca3af" stroke-width="1">${lines}</g>
  <ellipse cx="100" cy="70" rx="42" ry="55" fill="none" stroke="${c}" stroke-width="7"/>
  <path d="M86 118 L100 165 L114 118" fill="none" stroke="${c}" stroke-width="6"/>
  <rect x="94" y="160" width="12" height="72" rx="4" fill="#222"/></g></svg>`;
}
const fileUrl = f => /^(https?:|data:|\/)/.test(f) ? f : encodeURI(IMAGE_FOLDER + f);
const fallback = p => "data:image/svg+xml," + encodeURIComponent(racketSVG(p.color || "#ee4d2d"));
// picture priority: product image -> default image -> drawn racket (onerror swaps automatically)
const img = p => p.image ? (p.image.startsWith("data:") ? p.image : fileUrl(p.image)) : fileUrl(DEFAULT_IMAGE);
const imgTag = (p, alt = "") => `<img src="${img(p)}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.src='${fallback(p).replace(/'/g, "%27")}'">`;

// Sync product.js into the shop. Keeps live stock and any products added from the Admin panel (id >= 1000).
function syncProducts() {
  const old = get(KEY.p, []), byId = {};
  old.forEach(p => byId[p.id] = p);
  const merged = PRODUCTS.map(p => ({ ...p, stock: byId[p.id] ? byId[p.id].stock : p.stock }));
  old.filter(p => p.id >= 1000).forEach(p => merged.push(p));
  set(KEY.p, merged);
}
function seedProducts() { localStorage.removeItem(KEY.p); syncProducts(); }
syncProducts();