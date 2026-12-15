// ===== SETUP =====
const $ = id => document.getElementById(id);
const STATUS = ["Pending", "Paid", "Shipped", "Delivered", "Cancelled"];
const ADMIN_STATUS = STATUS.filter(s => s !== "Delivered");   // only the rider can mark Delivered
const getUser = () => localStorage.getItem("shop_admin_user") || "admin";
const getPass = () => localStorage.getItem("shop_admin_pass") || "admin123";
const ts = o => o.ts || Number(o.id.slice(3)) || 0;
const starStr = n => "★".repeat(n) + "☆".repeat(5 - n);
let tab = "dash", newImage = null;

function toast(t) {
  const e = $("toast"); e.textContent = t; e.classList.add("show");
  clearTimeout(e.timer); e.timer = setTimeout(() => e.classList.remove("show"), 2000);
}
function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
}

// ===== LOGIN =====
function showApp() {
  const on = sessionStorage.getItem("admin") === "1";
  $("loginBox").classList.toggle("hidden", on);
  $("app").classList.toggle("hidden", !on);
  if (on) go(tab);
}
function login() {
  if ($("user").value === getUser() && $("pass").value === getPass()) { sessionStorage.setItem("admin", "1"); showApp(); }
  else toast("Wrong username or password");
}
$("loginBtn").onclick = login;
$("pass").onkeydown = e => { if (e.key === "Enter") login(); };
$("logout").onclick = () => { sessionStorage.removeItem("admin"); showApp(); };
document.querySelectorAll("#nav button").forEach(b => b.onclick = () => go(b.dataset.t));
function go(t) {
  tab = t;
  document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
  ({ dash: vDash, prod: vProd, ord: vOrd, rev: vRev, set: vSet })[t]();
}

// ===== DASHBOARD =====
function vDash() {
  const p = get(KEY.p, []), o = get(KEY.o, []), r = get(KEY.r, []);
  const ok = o.filter(x => x.status !== "Cancelled");
  const revenue = ok.reduce((s, x) => s + x.total, 0);
  // Current week, Monday to Sunday, in Philippine time (so "today" is correct on any device)
  const todayKey = dayKey(Date.now());
  const base = new Date(todayKey + "T00:00:00Z");
  base.setUTCDate(base.getUTCDate() - ((base.getUTCDay() + 6) % 7));
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(base); d.setUTCDate(base.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    const list = ok.filter(x => dayKey(ts(x)) === key);
    return { label: d.toLocaleDateString("en", { weekday: "short", timeZone: "UTC" }) + " " + d.getUTCDate(),
      v: list.reduce((s, x) => s + x.total, 0), n: list.length, today: key === todayKey, future: key > todayKey };
  });
  const weekTotal = days.reduce((s, d) => s + d.v, 0);
  const max = Math.max(...days.map(d => d.v), 1);
  const sold = {}; ok.forEach(x => x.items.forEach(i => sold[i.name] = (sold[i.name] || 0) + i.qty));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const low = p.filter(x => x.stock <= 5);
  $("view").innerHTML = `
    <div class="head"><h1>Dashboard</h1></div>
    <div class="stats">
      <div class="stat hl">Revenue<b>${peso(revenue)}</b></div>
      <div class="stat">Sales this week<b>${peso(weekTotal)}</b></div>
      <div class="stat">Orders<b>${o.length}</b></div>
      <div class="stat">Pending<b>${o.filter(x => x.status === "Pending").length}</b></div>
      <div class="stat">Products<b>${p.length}</b></div>
      <div class="stat">Reviews<b>${r.length}</b></div>
      <div class="stat">Stock value<b>${peso(p.reduce((s, x) => s + x.stock * x.price, 0))}</b></div>
    </div>
    <div class="panel"><h3>Sales this week (Mon to Sun)</h3>
      <div class="bars">${days.map(d => `<div class="bar ${d.today ? "today" : ""} ${d.v ? "" : "zero"}"><b>${d.v ? peso(d.v) : ""}</b><i style="height:${d.v / max * 100}%"></i><span>${d.label}${d.n ? "<br><small>" + d.n + " order" + (d.n > 1 ? "s" : "") + "</small>" : ""}</span></div>`).join("")}</div></div>
    <div class="cols">
      <div class="panel"><h3> Top selling</h3>${top.map(t => `<div class="line"><span>${esc(t[0])}</span><b>${t[1]} sold</b></div>`).join("") || '<p class="empty">No sales yet</p>'}</div>
      <div class="panel"><h3> Low stock (5 or less)</h3>${low.slice(0, 8).map(x => `<div class="line"><span>${esc(x.name)}</span><b>${x.stock}</b></div>`).join("") || '<p class="empty">All good </p>'}</div>
      <div class="panel"><h3> Order status</h3>${STATUS.map(s => `<div class="line"><span class="tag ${s}">${s}</span><b>${o.filter(x => x.status === s).length}</b></div>`).join("")}</div>
      <div class="panel"><h3> Recent orders</h3>${o.slice(0, 5).map(x => `<div class="line"><span>${esc(x.customer)}<br><small>${x.id}</small></span><span>${peso(x.total)} <span class="tag ${x.status}">${x.status}</span></span></div>`).join("") || '<p class="empty">No orders yet</p>'}</div>
    </div>`;
}

// ===== PRODUCTS =====
function vProd() {
  newImage = null;
  const bo = BRANDS.slice().sort().map(b => `<option>${esc(b)}</option>`).join("");
  $("view").innerHTML = `
    <div class="head"><h1>Products</h1></div>
    <p class="empty" style="text-align:left;padding:0 0 10px"> Catalog photos for the base rackets are set in <b>product.js</b>. Products added here are saved in this browser only.</p>
    <form id="pform" class="panel form"><h3 id="ftitle"> Add Product</h3><input type="hidden" id="pid">
      <div class="two"><input id="pname" placeholder="Product name" required><select id="pbrand">${bo}</select></div>
      <div class="two"><select id="pcat"><option>Attack</option><option>Control</option><option>All-round</option></select>
        <input id="pprice" type="number" min="0" placeholder="Price (₱)" required></div>
      <div class="two"><input id="pstock" type="number" min="0" placeholder="Stock" required>
        <label class="file"> <input id="pimg" type="file" accept="image/*"></label></div>
      <textarea id="pdesc" rows="2" placeholder="Description (shown to buyers)"></textarea>
      <div class="two"><button class="primary">Save Product</button><button type="button" onclick="vProd()">Clear</button></div>
    </form>
    <div class="bar2">
      <input id="pq" placeholder="Search products..." oninput="plist()">
      <select id="pb" onchange="plist()"><option value="">All brands</option>${bo}</select>
      <label><input type="checkbox" id="plow" onchange="plist()"> Low stock only</label>
    </div>
    <div class="panel scroll"><table id="ptable"></table></div>`;
  $("pimg").onchange = readImg; $("pform").onsubmit = saveProd; plist();
}
function plist() {
  const q = $("pq").value.toLowerCase(), b = $("pb").value, low = $("plow").checked;
  const l = get(KEY.p, []).filter(p => (p.name + p.brand).toLowerCase().includes(q) && (!b || p.brand === b) && (!low || p.stock <= 5));
  $("ptable").innerHTML = "<tr><th>Photo</th><th>Name</th><th>Brand</th><th>Type</th><th>Price</th><th>Stock</th><th></th></tr>" +
    (l.map(p => `<tr><td>${imgTag(p)}</td><td>${esc(p.name)}</td><td>${esc(p.brand)}</td><td>${esc(p.category)}</td>
      <td>${peso(p.price)}</td>
      <td><input class="mini" type="number" min="0" value="${p.stock}" onchange="quickStock(${p.id},this.value)"></td>
      <td><button onclick="editP(${p.id})">Edit</button> <button class="danger" onclick="delP(${p.id})">Delete</button></td></tr>`).join("")
    || '<tr><td colspan="7" class="empty">No products found</td></tr>');
}
function quickStock(id, v) {
  const l = get(KEY.p, []); l.find(x => x.id === id).stock = Math.max(0, Number(v) || 0);
  set(KEY.p, l); toast("Stock updated");
}
function readImg(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas"), s = Math.min(1, 400 / im.width);
      c.width = im.width * s; c.height = im.height * s;
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      newImage = c.toDataURL("image/jpeg", 0.7); toast("Photo ready, press Save");
    };
    im.src = r.result;
  };
  r.readAsDataURL(f);
}
function saveProd(e) {
  e.preventDefault();
  const list = get(KEY.p, []), id = Number($("pid").value);
  const data = { name: $("pname").value.trim(), brand: $("pbrand").value, category: $("pcat").value,
    price: Number($("pprice").value), stock: Number($("pstock").value), desc: $("pdesc").value.trim() };
  if (id) { const p = list.find(x => x.id === id); Object.assign(p, data); if (newImage) p.image = newImage; }
  else {
    const nid = list.reduce((m, x) => Math.max(m, x.id), 999) + 1; // admin products start at 1000
    list.push({ id: nid, ...data, color: `hsl(${nid * 47 % 360},70%,45%)`, image: newImage || "" });
  }
  try { set(KEY.p, list); } catch (err) { return toast("Storage full. Use a smaller photo."); }
  toast("Product saved"); vProd();
}
function editP(id) {
  const p = get(KEY.p, []).find(x => x.id === id);
  $("pid").value = p.id; $("pname").value = p.name; $("pbrand").value = p.brand; $("pcat").value = p.category;
  $("pprice").value = p.price; $("pstock").value = p.stock; $("pdesc").value = p.desc || "";
  $("ftitle").textContent = "Edit Product #" + id; scrollTo(0, 0);
}
function delP(id) {
  if (confirm("Delete this product?")) { set(KEY.p, get(KEY.p, []).filter(x => x.id !== id)); plist(); toast("Deleted"); }
}

// ===== ORDERS =====
function vOrd() {
  $("view").innerHTML = `
    <div class="head"><h1>Orders</h1><button onclick="exportCSV()"> Export CSV</button></div>
    <div class="bar2"><input id="oq" placeholder="Search order, customer, phone..." oninput="olist()">
      <select id="os" onchange="olist()"><option value="">All statuses</option>${STATUS.map(s => `<option>${s}</option>`).join("")}</select></div>
    <div id="olist"></div>`;
  olist();
}
function olist() {
  const q = $("oq").value.toLowerCase(), st = $("os").value;
  const l = get(KEY.o, []).filter(x => (!st || x.status === st) && (x.id + x.customer + x.phone).toLowerCase().includes(q));
  $("olist").innerHTML = l.map(x => `
    <div class="panel order">
      <div class="orow"><b>${x.id}</b><span class="tag ${x.status}">${x.status}</span></div>
      <div class="odet">
        <div><small>Date</small><b>${esc(x.date)}</b></div>
        <div><small>Payment</small><b>${esc(x.pay)}</b>${x.ref ? `<span class="coords">Reference no: ${esc(x.ref)}</span>` : ""}</div>
        <div><small>Customer</small><b>${esc(x.customer)}</b></div>
        <div><small>Phone</small><b>${esc(x.phone)}</b></div>
        <div class="wide"><small>Delivery address (typed by buyer)</small><b>${esc(x.address)}</b></div>
        <div class="wide"><small>Detected location (GPS)</small>${x.location
          ? `<b>${esc(x.location.street ? x.location.street + ", " : "")}${esc(x.location.city || x.location.addr || "")}</b>
             <span class="coords">${x.location.lat.toFixed(5)}, ${x.location.lng.toFixed(5)}</span>
             <details class="mapbox"><summary>View map</summary>
               <iframe loading="lazy" title="Buyer location" src="https://www.openstreetmap.org/export/embed.html?bbox=${x.location.lng - 0.003},${x.location.lat - 0.003},${x.location.lng + 0.003},${x.location.lat + 0.003}&layer=mapnik&marker=${x.location.lat},${x.location.lng}"></iframe>
               <a target="_blank" href="https://www.openstreetmap.org/?mlat=${x.location.lat}&mlon=${x.location.lng}#map=18/${x.location.lat}/${x.location.lng}">Open larger map</a></details>`
          : "<b class='muted'>Not shared by the buyer</b>"}</div>
        <div class="wide"><small>Rider</small>${x.rider ? `<b>${esc(x.rider.name || "Rider")}</b><span class="coords">${x.rider.lat != null ? x.rider.lat.toFixed(5) + ", " + x.rider.lng.toFixed(5) + " &middot; updated " + fmtTime(x.rider.ts) : "Started delivery, waiting for GPS"}</span>` : "<b class='muted'>No rider yet (set the order to Shipped)</b>"}</div>
      </div>
      <ul>${x.items.map(i => `<li class="oi"><span>${esc(i.name)}${i.qty > 1 ? " (x" + i.qty + ")" : ""}</span><b>${peso(i.price * i.qty)}</b></li>`).join("")}</ul>
      <div class="track">${(x.history || []).slice().reverse().map(h => `<div class="step"><i></i><div><b>${esc(h.loc || h.status)}</b><small>${h.status} &middot; ${fmtFull(h.ts)}</small></div></div>`).join("")}</div>
      <div class="orow"><b>Total: ${peso(x.total)}</b>
        <span class="ctrl"><input type="hidden" id="st_${x.id}" value="${x.status}"><div class="stchips">${ADMIN_STATUS.map(s => `<button type="button" class="stc ${s} ${s === x.status ? "on" : ""}" onclick="pickSt('${x.id}', '${s}', this)">${s}</button>`).join("")}</div>
        <input id="loc_${x.id}" placeholder="Location / update (e.g. Arrived at Cebu hub)">
        <button class="primary" onclick="setStatus('${x.id}')">Update</button>
        <button onclick="printOrder('${x.id}')">Invoice</button></span></div>
    </div>`).join("") || '<p class="empty">No orders found.</p>';
}

function pickSt(id, s, btn) {
  $("st_" + id).value = s;
  btn.parentNode.querySelectorAll(".stc").forEach(b => b.classList.toggle("on", b === btn));
}

function setStatus(id) {
  const status = $("st_" + id).value, loc = $("loc_" + id).value.trim();
  const orders = get(KEY.o, []);
  const products = get(KEY.p, []);

  const order = orders.find(x => String(x.id) === String(id));

  if (!order) {
    return toast("Order not found");
  }
  if (status === "Delivered" && order.status !== "Delivered") {
    return toast("Only the rider can mark an order as delivered");
  }

  // Restore stock if order is cancelled
  if (status === "Cancelled" && order.status !== "Cancelled") {
    order.items.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (product) product.stock += item.qty;
    });
  }

  // Deduct stock again if cancelled order is reopened
  if (order.status === "Cancelled" && status !== "Cancelled") {
    order.items.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (product) {
        product.stock = Math.max(0, product.stock - item.qty);
      }
    });
  }

  if (order.status === status && !loc) return toast("Choose a new status or type a location update");

  // Update order status + tracking history (the customer gets a notification)
  order.history = order.history || [];
  order.history.push({ status, loc: loc || (order.status === status ? "" : "Status changed to " + status), ts: Date.now() });
  order.status = status;

  if (status === "Delivered") {
    order.deliveredAt = new Date().toISOString();
  } else {
    delete order.deliveredAt;
  }

  // Save changes
  set(KEY.o, orders);
  set(KEY.p, products);

  // Refresh admin order list
  olist();

  toast(
    status === "Delivered"
      ? "Order delivered. Customer can now review."
      : "Order status updated: " + status
  );
}

function exportCSV() {
  const q = v => '"' + String(v).replace(/"/g, '""') + '"';
  const rows = [["Order", "Date", "Customer", "Phone", "Address", "Payment", "Items", "Total", "Status"]].concat(
    get(KEY.o, []).map(x => [x.id, x.date, x.customer, x.phone, x.address, x.pay, x.items.map(i => i.name + " x" + i.qty).join("; "), x.total, x.status]));
  download("orders.csv", rows.map(r => r.map(q).join(",")).join("\n"), "text/csv");
}
function printOrder(id) {
  const x = get(KEY.o, []).find(o => o.id === id), w = window.open("", "", "width=700,height=800");
  if (!w) return toast("Allow pop-ups to print");
  w.document.write(`<body style="font-family:Arial"><h2> Carreon's Racket Shop Invoice ${x.id}</h2>
    <p>${esc(x.date)}<br>${esc(x.customer)} · ${esc(x.phone)}<br>${esc(x.address)}<br>Payment: ${esc(x.pay)}</p>
    <table border="1" cellpadding="6" style="border-collapse:collapse;width:100%"><tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>
    ${x.items.map(i => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${peso(i.price)}</td><td>${peso(i.price * i.qty)}</td></tr>`).join("")}
    </table><h3>Total: ${peso(x.total)}</h3></body>`);
  w.document.close(); w.print();
}

// ===== REVIEWS =====
function vRev() {
  const r = get(KEY.r, []), p = get(KEY.p, []);
  $("view").innerHTML = `<div class="head"><h1>Reviews (${r.length})</h1></div>` +
    (r.map((x, i) => ({ ...x, i })).reverse().map(x => {
      const pr = p.find(y => y.id === x.pid);
      return `<div class="panel"><b>${esc(x.name)}</b> <span class="stars">${starStr(x.stars)}</span> <small>${esc(x.date)}</small><br>
        <small>on ${pr ? esc(pr.name) : "(deleted product)"}</small><p>${esc(x.text)}</p>${(x.media || []).map(m => m.type === "video" ? `<video src="${m.src}" controls style="height:120px;margin:4px 6px 4px 0;border-radius:8px"></video>` : `<img src="${m.src}" style="height:120px;margin:4px 6px 4px 0;border-radius:8px">`).join("")}
        <button class="danger" onclick="delRev(${x.i})">Delete review</button></div>`;
    }).join("") || '<p class="empty">No reviews yet.</p>');
}
function delRev(id) {
  if (confirm("Delete this review?")) { set(KEY.r, get(KEY.r, []).filter((x, i) => i !== id)); vRev(); toast("Review deleted"); }
}

// ===== SETTINGS =====
function vSet() {
  let undo = null; try { undo = JSON.parse(localStorage.getItem("shop_undo_reset")); } catch (e) {}
  $("view").innerHTML = `<div class="head"><h1>Settings</h1></div>
    <div class="panel form"><h3>Change admin login</h3>
      <small>Current username: <b>${esc(getUser())}</b>. Fill in only what you want to change.</small>
      <input id="nu" placeholder="New username">
      <input id="np" type="password" placeholder="New password (at least 6 characters)">
      <input id="nup" type="password" placeholder="Current password (required)">
      <button class="primary" onclick="chLogin()">Save changes</button></div>
    <div class="panel form"><h3>Rider login (for rider.html)</h3>
      <small>Current rider username: <b>${esc(localStorage.getItem("shop_rider_user") || "rider")}</b></small>
      <input id="ru" placeholder="New rider username">
      <input id="rp" type="password" placeholder="New rider password (at least 6 characters)">
      <button class="primary" onclick="chRider()">Save rider login</button></div>
    <div class="panel form"><h3> Backup</h3>
      <button onclick="download('shop-backup.json', JSON.stringify({products:get(KEY.p,[]),orders:get(KEY.o,[]),reviews:get(KEY.r,[])}), 'application/json')"> Download backup (JSON)</button></div>
    <div class="panel form"><h3>Danger zone</h3>
      <button class="danger" onclick="resetData()">Reset everything to sample data</button>
      ${undo ? `<div class="undo"><small>A reset was done on ${new Date(undo.ts).toLocaleString()}. You can return everything back.</small>
        <button class="primary" onclick="undoReset()">Undo reset (return my data)</button></div>` : ""}</div>`;
}
function chLogin() {
  const u = $("nu").value.trim(), p = $("np").value;
  if ($("nup").value !== getPass()) return toast("Current password is incorrect");
  if (!u && !p) return toast("Type a new username or a new password");
  if (u && u.length < 3) return toast("Username must be at least 3 characters");
  if (p && p.length < 6) return toast("Password must be at least 6 characters");
  if (u) localStorage.setItem("shop_admin_user", u);
  if (p) localStorage.setItem("shop_admin_pass", p);
  toast("Login details saved"); vSet();
}
function chRider() {
  const u = $("ru").value.trim(), p = $("rp").value;
  if (!u && !p) return toast("Type a new rider username or password");
  if (u && u.length < 3) return toast("Username must be at least 3 characters");
  if (p && p.length < 6) return toast("Password must be at least 6 characters");
  if (u) localStorage.setItem("shop_rider_user", u);
  if (p) localStorage.setItem("shop_rider_pass", p);
  toast("Rider login saved"); vSet();
}
function resetData() {
  const w = prompt("This deletes ALL orders and reviews and restores the sample rackets.\n\nType RESET to continue (you can undo it afterwards in Settings).");
  if (w === null || w.trim().toUpperCase() !== "RESET") return toast("Reset cancelled. Nothing was changed.");
  localStorage.setItem("shop_undo_reset", JSON.stringify({ ts: Date.now(), products: get(KEY.p, []), orders: get(KEY.o, []), reviews: get(KEY.r, []) }));
  seedProducts(); set(KEY.o, []); set(KEY.r, []); vSet(); toast("Data reset. You can undo this in Settings.");
}
function undoReset() {
  let u; try { u = JSON.parse(localStorage.getItem("shop_undo_reset")); } catch (e) {}
  if (!u) return toast("Nothing to restore");
  set(KEY.p, u.products); set(KEY.o, u.orders); set(KEY.r, u.reviews);
  localStorage.removeItem("shop_undo_reset"); vSet(); toast("Your data has been returned.");
}
showApp();