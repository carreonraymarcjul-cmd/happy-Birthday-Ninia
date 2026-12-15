/* =====================================================================
   PRODUCT.JS  -  edit your products here
   ---------------------------------------------------------------------
   HOW TO ADD A PICTURE:
   1. Put the image file inside the folder:  "Badminton Racket image"
   2. Set  image: "yonex.jpg"  on the product (just the file name).
   3. Save + refresh the page (Ctrl+F5).
   Leave image: "" to use the DEFAULT_IMAGE (or the drawn racket if that is missing).

   HOW TO ADD A PRODUCT: copy one line, give it a NEW unique id (41, 42, ...).
   Fields: id, name, brand, category (Attack | Control | All-round),
           price (pesos), stock, image, desc, color (used for the drawn racket)
   NOTE: this file is the master list. Stock is tracked by the shop itself,
   so changing stock here only affects NEW products.
   ===================================================================== */
const IMAGE_FOLDER = "Badminton Racket image/";
const DEFAULT_IMAGE = "Defualt-Racket.jpg";

const PRODUCTS = [
  // ---- Yonex ----
  { id: 1, name: "Yonex Astrox 99 Pro", brand: "Yonex", category: "Attack", price: 3800, stock: 13, color: "hsl(37,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 2, name: "Yonex Nanoflare 800", brand: "Yonex", category: "Control", price: 4150, stock: 20, color: "hsl(74,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 3, name: "Yonex Arcsaber 11 Pro", brand: "Yonex", category: "All-round", price: 4500, stock: 12, color: "hsl(111,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 4, name: "Yonex Duora 10", brand: "Yonex", category: "Attack", price: 4850, stock: 19, color: "hsl(148,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Victor ----
  { id: 5, name: "Victor Thruster K 9900", brand: "Victor", category: "Attack", price: 3400, stock: 11, color: "hsl(185,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 6, name: "Victor Auraspeed 90K", brand: "Victor", category: "Control", price: 3750, stock: 18, color: "hsl(222,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 7, name: "Victor Jetspeed S 12", brand: "Victor", category: "All-round", price: 4100, stock: 10, color: "hsl(259,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 8, name: "Victor Brave Sword 12", brand: "Victor", category: "Attack", price: 4450, stock: 17, color: "hsl(296,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Li-Ning ----
  { id: 9, name: "Li-Ning Axforce 80", brand: "Li-Ning", category: "Attack", price: 3100, stock: 9, color: "hsl(333,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 10, name: "Li-Ning Windstorm 72", brand: "Li-Ning", category: "Control", price: 3450, stock: 16, color: "hsl(10,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 11, name: "Li-Ning Bladex 900", brand: "Li-Ning", category: "All-round", price: 3800, stock: 8, color: "hsl(47,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 12, name: "Li-Ning Tectonic 7", brand: "Li-Ning", category: "Attack", price: 4150, stock: 15, color: "hsl(84,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Babolat ----
  { id: 13, name: "Babolat X-Feel Blast", brand: "Babolat", category: "Attack", price: 2800, stock: 7, color: "hsl(121,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 14, name: "Babolat Satelite Origin Power", brand: "Babolat", category: "Control", price: 3150, stock: 14, color: "hsl(158,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 15, name: "Babolat Explore Essential", brand: "Babolat", category: "All-round", price: 3500, stock: 6, color: "hsl(195,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 16, name: "Babolat Satelite Gravity 74", brand: "Babolat", category: "Attack", price: 3850, stock: 13, color: "hsl(232,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Wilson ----
  { id: 17, name: "Wilson Blaze SX 8000", brand: "Wilson", category: "Attack", price: 2500, stock: 20, color: "hsl(269,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 18, name: "Wilson Fierce CX 9000", brand: "Wilson", category: "Control", price: 2850, stock: 12, color: "hsl(306,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 19, name: "Wilson Recon P 2800", brand: "Wilson", category: "All-round", price: 3200, stock: 19, color: "hsl(343,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 20, name: "Wilson Attack Pro 7000", brand: "Wilson", category: "Attack", price: 3550, stock: 11, color: "hsl(20,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Mizuno ----
  { id: 21, name: "Mizuno Fortius 30 Power", brand: "Mizuno", category: "Attack", price: 2900, stock: 18, color: "hsl(57,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 22, name: "Mizuno Altius 01 Speed", brand: "Mizuno", category: "Control", price: 3250, stock: 10, color: "hsl(94,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 23, name: "Mizuno Fortius 10 Quick", brand: "Mizuno", category: "All-round", price: 3600, stock: 17, color: "hsl(131,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 24, name: "Mizuno Altius 05 Power", brand: "Mizuno", category: "Attack", price: 3950, stock: 9, color: "hsl(168,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Apacs ----
  { id: 25, name: "Apacs Virtuoso 10", brand: "Apacs", category: "Attack", price: 2200, stock: 16, color: "hsl(205,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 26, name: "Apacs Feather Weight 55", brand: "Apacs", category: "Control", price: 2550, stock: 8, color: "hsl(242,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 27, name: "Apacs Z-Ziggler", brand: "Apacs", category: "All-round", price: 2900, stock: 15, color: "hsl(279,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 28, name: "Apacs Edgesaber 10", brand: "Apacs", category: "Attack", price: 3250, stock: 7, color: "hsl(316,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Carlton ----
  { id: 29, name: "Carlton Kinesis XT Tour", brand: "Carlton", category: "Attack", price: 2000, stock: 14, color: "hsl(353,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 30, name: "Carlton Aero Blade 7000", brand: "Carlton", category: "Control", price: 2350, stock: 6, color: "hsl(30,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 31, name: "Carlton Powerblade Superlite", brand: "Carlton", category: "All-round", price: 2700, stock: 13, color: "hsl(67,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 32, name: "Carlton Air Rage 3000", brand: "Carlton", category: "Attack", price: 3050, stock: 20, color: "hsl(104,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Kawasaki ----
  { id: 33, name: "Kawasaki Honor 790", brand: "Kawasaki", category: "Attack", price: 1800, stock: 12, color: "hsl(141,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 34, name: "Kawasaki Master 790", brand: "Kawasaki", category: "Control", price: 2150, stock: 19, color: "hsl(178,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 35, name: "Kawasaki Spirit 6000", brand: "Kawasaki", category: "All-round", price: 2500, stock: 11, color: "hsl(215,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 36, name: "Kawasaki Fusion 620", brand: "Kawasaki", category: "Attack", price: 2850, stock: 18, color: "hsl(252,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- Dunlop ----
  { id: 37, name: "Dunlop Nanoblade Savage", brand: "Dunlop", category: "Attack", price: 1900, stock: 10, color: "hsl(289,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 38, name: "Dunlop Blaze Inferno 3.0", brand: "Dunlop", category: "Control", price: 2250, stock: 17, color: "hsl(326,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 39, name: "Dunlop Revo-Star Drive", brand: "Dunlop", category: "All-round", price: 2600, stock: 9, color: "hsl(3,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 40, name: "Dunlop Graviton XF 88", brand: "Dunlop", category: "Attack", price: 2950, stock: 16, color: "hsl(40,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  // ---- New arrivals ----
  { id: 41, name: "Yonex Astrox 88 S Pro", brand: "Yonex", category: "Attack", price: 5200, stock: 14, color: "hsl(127,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 42, name: "Victor Thruster Ryuga II", brand: "Victor", category: "Attack", price: 4650, stock: 17, color: "hsl(174,70%,45%)", image: "", desc: "Head-heavy balance for powerful smashes and aggressive play." },
  { id: 43, name: "Li-Ning Aeronaut 9000", brand: "Li-Ning", category: "All-round", price: 3950, stock: 20, color: "hsl(221,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 44, name: "Babolat X-Feel Origin Lite", brand: "Babolat", category: "Control", price: 2700, stock: 10, color: "hsl(268,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 45, name: "Wilson Champion Pro 5000", brand: "Wilson", category: "All-round", price: 3000, stock: 13, color: "hsl(315,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 46, name: "Mizuno Altius 03 Control", brand: "Mizuno", category: "Control", price: 3400, stock: 16, color: "hsl(2,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 47, name: "Apacs Z-Ziggler Lite", brand: "Apacs", category: "All-round", price: 2400, stock: 19, color: "hsl(49,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
  { id: 48, name: "Carlton Aerospeed 100", brand: "Carlton", category: "Control", price: 2650, stock: 9, color: "hsl(96,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 49, name: "Kawasaki Super Light 570", brand: "Kawasaki", category: "Control", price: 2400, stock: 12, color: "hsl(143,70%,45%)", image: "", desc: "Even balance for precise placement and fast defence." },
  { id: 50, name: "Dunlop Sonic Core 98", brand: "Dunlop", category: "All-round", price: 2800, stock: 15, color: "hsl(190,70%,45%)", image: "", desc: "Balanced racket for smashes, drives and net play." },
];


/* =====================================================================
   PAYMENT DETAILS  -  change these to your real accounts
   Customers see these when they choose Bank Transfer or GCash.
   ===================================================================== */
const PAYMENT_INFO = {
  bank:  { name: "Bank Transfer", accountName: "Carreon's Racket Shop", number: "09515765658" },
  gcash: { name: "GCash", accountName: "Carreon's Racket Shop", number: "09515765658" }
};