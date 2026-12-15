/* =====================================
       GENERAL SETTINGS
    ===================================== */

    let cart = get(KEY.c, {});
    let rate = 5;
    let curId = null;

    const $ = id => document.getElementById(id);

    const stars = n =>
      "★".repeat(Math.round(n)) +
      "☆".repeat(5 - Math.round(n));


    /* =====================================
       DARK MODE AND LIGHT MODE
    ===================================== */

    const SVG = {
      moon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
      sun: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
      user: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
    };

    function applyTheme(theme) {
      document.body.classList.toggle(
        "dark-mode",
        theme === "dark"
      );

      $("themeBtn").innerHTML = theme === "dark" ? SVG.sun : SVG.moon;
      $("themeBtn").title = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

      localStorage.setItem("smashshop_theme", theme);
    }

    const savedTheme =
      localStorage.getItem("smashshop_theme") || "light";

    applyTheme(savedTheme);

    $("themeBtn").onclick = () => {
      const dark =
        document.body.classList.contains("dark-mode");

      applyTheme(dark ? "light" : "dark");
    };


    /* =====================================
       ACCOUNT SYSTEM
    ===================================== */

    let currentUser = get("smashshop_current_user", null);

    function reviewItem(pid) {
      closeAccount();
      openProduct(pid);
      setTimeout(() => {
        const f = document.querySelector(".rform");
        if (f) f.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    }

    function showLogin() {
      $("loginForm").classList.remove("hidden");
      $("registerForm").classList.add("hidden");
      $("accountMessage").textContent = "";
    }

    function showRegister() {
      $("loginForm").classList.add("hidden");
      $("registerForm").classList.remove("hidden");
      $("accountMessage").textContent = "";
    }

    function openAccount() {
      $("accountModal").classList.remove("hidden");
      updateAccount();
    }

    function closeAccount() {
      $("accountModal").classList.add("hidden");
    }

    function register() {
      const name = $("regName").value.trim();
      const email = $("regEmail").value.trim().toLowerCase();
      const password = $("regPassword").value;

      if (!name || !email || !password) {
        $("accountMessage").textContent =
          "Please complete all fields.";
        return;
      }

      if (!email.includes("@")) {
        $("accountMessage").textContent =
          "Please enter a valid email.";
        return;
      }

      if (password.length < 6) {
        $("accountMessage").textContent =
          "Password must be at least 6 characters.";
        return;
      }

      const users = get("smashshop_users", []);

      if (users.some(u => u.email === email)) {
        $("accountMessage").textContent =
          "This email is already registered.";
        return;
      }

      const user = {
        id: "USER" + Date.now(),
        name,
        email,
        password
      };

      users.push(user);
      set("smashshop_users", users);

      currentUser = {
        id: user.id,
        name: user.name,
        email: user.email
      };

      set("smashshop_current_user", currentUser);

      updateAccount();
      toast("Account created successfully!");

      $("regName").value = "";
      $("regEmail").value = "";
      $("regPassword").value = "";
    }

    function login() {
      const email =
        $("loginEmail").value.trim().toLowerCase();

      const password = $("loginPassword").value;

      const users = get("smashshop_users", []);

      const user = users.find(u =>
        u.email === email && u.password === password
      );

      if (!user) {
        $("accountMessage").textContent =
          "Incorrect email or password.";
        return;
      }

      currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        photo: user.photo || ""
      };

      set("smashshop_current_user", currentUser);

      updateAccount();
      toast("Welcome back, " + currentUser.name + "!");

      $("loginEmail").value = "";
      $("loginPassword").value = "";
    }

    function logout() {
      currentUser = null;

      localStorage.removeItem("smashshop_current_user");

      updateAccount();
      showLogin();

      toast("You have logged out.");
    }

    function updateAccount() {
      lastUnseen = null;
      if (currentUser) {
        $("loginForm").classList.add("hidden");
        $("registerForm").classList.add("hidden");

        $("accountProfile").classList.remove("hidden");

        renderMyOrders();

        $("promoSide").classList.add("hidden");
        $("profileSide").classList.remove("hidden");

        setAcctLabel();
        fillAccount();

        if (!$("cName").value) $("cName").value = currentUser.name;

      } else {
        $("loginForm").classList.remove("hidden");
        $("registerForm").classList.add("hidden");

        $("accountProfile").classList.add("hidden");

        $("accountBtn").innerHTML = SVG.user;
        $("accountBtn").title = "Login / Register";
        $("promoSide").classList.remove("hidden");
        $("profileSide").classList.add("hidden");
        $("cName").value = "";
      }
    }


    /* =====================================
       PRODUCT REVIEWS
    ===================================== */

    function rstat(pid) {
      const list = get(KEY.r, []).filter(
        x => String(x.pid) === String(pid)
      );

      const n = list.length;

      return {
        n,
        list,
        avg: n
          ? list.reduce((s, x) => s + x.stars, 0) / n
          : 0
      };
    }

    function canReview(pid) {
      if (!currentUser) return false;

      const orders = get(KEY.o, []);
      const reviews = get(KEY.r, []);

      return orders.some(order =>
        order.customerId === currentUser.id &&
        String(order.status).toLowerCase() === "delivered" &&

        (order.items || []).some(item =>
          String(item.id) === String(pid)
        ) &&

        !reviews.some(review =>
          review.orderId === order.id &&
          String(review.pid) === String(pid)
        )
      );
    }


    /* =====================================
       BRAND FILTER
    ===================================== */

    BRANDS.slice().sort().forEach(b => {
      $("brand").innerHTML +=
        `<option>${esc(b)}</option>`;
    });


    /* =====================================
       TOAST MESSAGE
    ===================================== */

    function toast(t) {
      const e = $("toast");

      e.textContent = t;
      e.classList.add("show");

      clearTimeout(e.timer);

      e.timer = setTimeout(() => {
        e.classList.remove("show");
      }, 1800);
    }


    /* =====================================
       DISPLAY PRODUCTS
    ===================================== */

    function renderBrands() {
      const prods = get(KEY.p, []), cur = $("brand").value;
      $("brandStrip").innerHTML =
        `<button class="btile ${cur ? "" : "on"}" onclick="pickBrand('')"><b>★</b><span>All</span><small>${prods.length} rackets</small></button>` +
        BRANDS.map(b => `<button class="btile ${cur === b ? "on" : ""}" onclick="pickBrand('${esc(b)}')">
            <b>${esc(b[0])}</b><span>${esc(b)}</span>
            <small>${prods.filter(p => p.brand === b).length} rackets</small></button>`).join("");
    }

    function pickBrand(b) {
      $("brand").value = b;
      render();
      $("product-list").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function render() {
      renderBrands();
      const q = $("search").value.toLowerCase();
      const b = $("brand").value;
      const c = $("cat").value;
      const s = $("sort").value;
      const pr = $("maxPrice").value, [lo, hi] = pr.split("-").map(Number);
      const onlyWish = $("wishOnly").checked;
      const wish = get(KEY.w, []);

      let list = get(KEY.p, []).filter(p =>
        (p.name + p.brand).toLowerCase().includes(q) &&
        (!b || p.brand === b) &&
        (!c || p.category === c) &&
        (!pr || (p.price >= (lo || 0) && p.price < (hi || Infinity))) &&
        (!onlyWish || wish.includes(p.id))
      );

      if (s === "low") {
        list.sort((a, z) => a.price - z.price);
      }

      if (s === "high") {
        list.sort((a, z) => z.price - a.price);
      }

      if (s === "rating") {
        list.sort((a, z) => rstat(z.id).avg - rstat(a.id).avg);
      }

      if (s === "name") {
        list.sort((a, z) => a.name.localeCompare(z.name));
      }

      $("count").textContent = list.length + " products";

      const cardHtml = list.map(p => {
        const r = rstat(p.id);
        const out = p.stock < 1;

        return `
          <div class="card">

            <div class="thumb"
              onclick="openProduct(${p.id})">

              ${imgTag(p, p.name)}

              <button class="heart ${wish.includes(p.id) ? "on" : ""}"
                title="Save to wishlist"
                onclick="event.stopPropagation();toggleWish(${p.id})">${wish.includes(p.id) ? "♥" : "♡"}</button>

              <span class="badge type">
                ${esc(p.category)}
              </span>

              ${
                out
                  ? '<span class="badge out">Sold out</span>'
                  : p.stock <= 5
                    ? `<span class="badge low">Only ${p.stock} left</span>`
                    : ""
              }

            </div>

            <div class="info">

              <small class="brandname">
                ${esc(p.brand)}
              </small>

              <h3 onclick="openProduct(${p.id})">
                ${esc(p.name)}
              </h3>

              <div class="stars">
                ${
                  r.n
                    ? stars(r.avg) + " <small>(" + r.n + ")</small>"
                    : "<small>No reviews yet</small>"
                }
              </div>

              <p class="price">${peso(p.price)}</p>

              <div class="btns">

                <button class="add"
                  ${out ? "disabled" : ""}
                  onclick="openSheet(${p.id}, 'add')">
                   Add to Cart
                </button>

                <button class="buy"
                  ${out ? "disabled" : ""}
                  onclick="openSheet(${p.id}, 'buy')">
                  Buy
                </button>

              </div>
            </div>
          </div>
        `;
      });

      // one frame per brand (A-Z), each holding that brand's rackets
      const order = BRANDS.filter(b => list.some(p => p.brand === b));
      $("product-list").innerHTML = order.map(b => {
        const idx = list.map((p, i) => p.brand === b ? i : -1).filter(i => i >= 0);
        return `<section class="brandframe">
          <div class="bf-head"><h3>${esc(b)}</h3><small>${idx.length} racket${idx.length > 1 ? "s" : ""}</small></div>
          <div class="grid">${idx.map(i => cardHtml[i]).join("")}</div>
        </section>`;
      }).join("") || '<p class="empty">No products found. Try another search.</p>';
    }


    /* =====================================
       PRODUCT DETAILS POPUP
    ===================================== */

    function openProduct(id) {
      curId = id;
      rate = 5;
      revMedia = [];

      const p = get(KEY.p, []).find(
        x => String(x.id) === String(id)
      );

      if (!p) return;

      const r = rstat(id);

      $("pbody").innerHTML = `

        <div class="pd">

          ${imgTag(p, p.name)}

          <div class="pdinfo">

            <small class="brandname">
              ${esc(p.brand)} · ${esc(p.category)}
            </small>

            <h2>${esc(p.name)}</h2>

            <div class="stars">
              ${
                r.n
                  ? stars(r.avg) + " " +
                    r.avg.toFixed(1) +
                    " (" + r.n + " reviews)"
                  : "No reviews yet"
              }
            </div>

            <p class="price">${peso(p.price)}</p>

            <small>${p.stock} in stock</small>

            ${
              p.desc
                ? '<p class="desc">' + esc(p.desc) + "</p>"
                : ""
            }

            <div class="btns">

              <button class="add"
                ${p.stock < 1 ? "disabled" : ""}
                onclick="openSheet(${id}, 'add')">
                 Add to Cart
              </button>

              <button class="buy"
                ${p.stock < 1 ? "disabled" : ""}
                onclick="openSheet(${id}, 'buy')">
                Buy Now
              </button>

            </div>

            <button class="linkbtn"
              onclick="$('pmodal').classList.add('hidden');openCart()">
              View my cart →
            </button>

          </div>
        </div>

        <h3 class="rtitle">Customer Reviews</h3>

        <div>
          ${
            r.list.slice().reverse().map(x => `
              <div class="rev">
                <b>${esc(x.name)}</b>
                <span class="stars">${stars(x.stars)}</span>
                <small>${esc(x.date)}</small>
                <p>${esc(x.text)}</p>${mediaHtml(x.media)}
              </div>
            `).join("") ||

            '<p class="empty">No reviews yet.</p>'
          }
        </div>

        ${
          canReview(id) ? `

            <div class="rform">

              <h4> Write a Review</h4>

              <p>
                Your order has been delivered.
                You can now review this product.
              </p>

              <div id="rstars" class="pick">
                ${[1,2,3,4,5].map(n =>
                  `<span data-v="${n}"
                    onclick="setRate(${n})">★</span>`
                ).join("")}
              </div>

              <textarea id="rtext"
                rows="3"
                placeholder="Share your experience with this racket..."></textarea>

              <label class="upload"> Add photos /  video (max 4 files, video under 3 MB)
                <input type="file" accept="image/*,video/*" multiple
                  onchange="pickMedia(this)" hidden>
              </label>
              <div id="rpreview" class="rpreview"></div>

              <button class="primary"
                onclick="sendReview()">
                Submit Review
              </button>

            </div>

          ` : `

            <p class="review-note">
              ${
                currentUser
                  ? "The review option will become available after your order is delivered."
                  : "Please log in to your account to review your delivered products."
              }
            </p>

          `
        }
      `;

      if ($("rstars")) setRate(5);

      $("pmodal").classList.remove("hidden");
    }


    function setRate(n) {
      rate = n;

      document.querySelectorAll("#rstars span").forEach(s =>
        s.classList.toggle(
          "on",
          Number(s.dataset.v) <= n
        )
      );
    }


    /* =====================================
       SUBMIT REVIEW
    ===================================== */

    function sendReview() {
      if (!currentUser || !canReview(curId)) {
        return toast("You cannot review this product yet.");
      }

      const text = $("rtext").value.trim();

      if (!text) {
        return toast("Please write your review.");
      }

      const orders = get(KEY.o, []);
      const reviews = get(KEY.r, []);

      const order = orders.find(o =>
        o.customerId === currentUser.id &&

        String(o.status).toLowerCase() === "delivered" &&

        (o.items || []).some(item =>
          String(item.id) === String(curId)
        ) &&

        !reviews.some(review =>
          review.orderId === o.id &&
          String(review.pid) === String(curId)
        )
      );

      if (!order) {
        return toast("No eligible delivered order found.");
      }

      reviews.push({
        id: "REV" + Date.now(),
        pid: curId,
        orderId: order.id,
        customerId: currentUser.id,
        name: currentUser.name,
        stars: rate,
        text,
        media: revMedia,
        date: new Date().toLocaleDateString()
      });

      try {
        set(KEY.r, reviews);
      } catch (err) {
        reviews.pop();
        return toast("Storage full. Use fewer or smaller files.");
      }

      toast("Review submitted successfully!");

      openProduct(curId);
      render();
    }


    /* =====================================
       WISHLIST
    ===================================== */

    function toggleWish(id) {
      let w = get(KEY.w, []);
      w = w.includes(id) ? w.filter(x => x !== id) : [...w, id];
      set(KEY.w, w);
      toast(w.includes(id) ? "♥ Saved to wishlist" : "Removed from wishlist");
      render();
    }


    /* =====================================
       PROMO + SHIPPING
    ===================================== */

    const PROMOS = { SMASH10: 0.10, WELCOME5: 0.05 };
    const FREE_SHIP = 5000, SHIP_FEE = 150;
    let promo = get("shop_promo", "");

    function calc(sub) {
      const disc = Math.round(sub * (PROMOS[promo] || 0));
      const ship = sub === 0 || sub - disc >= FREE_SHIP ? 0 : SHIP_FEE;
      return { sub, disc, ship, total: sub - disc + ship };
    }

    function applyPromo() {
      const c = $("promoInput").value.trim().toUpperCase();
      if (!PROMOS[c]) return toast("Invalid promo code");
      promo = c;
      set("shop_promo", c);
      renderCart();
      toast("Promo " + c + " applied!");
    }


    /* =====================================
       ADD TO CART - ADD ONLY ONCE
    ===================================== */

    function put(id) {
      const p = get(KEY.p, []).find(
        x => String(x.id) === String(id)
      );

      if (!p) {
        toast("Product not found.");
        return false;
      }

      if ((cart[id] || 0) >= p.stock) {
        toast("Not enough stock");
        return false;
      }

      cart[id] = (cart[id] || 0) + 1;

      saveCart();

      return true;
    }

    // Buy: make sure the item is in the cart, then jump straight to checkout
    function goCheckout() {
      $("pmodal").classList.add("hidden");
      openCart();

      setTimeout(() => {
        const c = $("checkout");
        if (c.style.display !== "none") {
          c.scrollIntoView({ behavior: "smooth", block: "center" });
          ($("cPhone")).focus({ preventScroll: true });
        }
      }, 150);

      if (!currentUser) {
        toast("Please login to continue checkout.");
        openAccount();
      } else if (!buyerLoc) {
        detectLocation();   // ask for the buyer's location automatically
      }
    }

    /* =====================================
       BUYER LOCATION (automatic)
    ===================================== */
    let buyerLoc = null;

    let locTried = false;

    // Always resolves (never rejects) so checkout is never blocked.
    function detectLocation() {
      locTried = true;
      const st = $("locStatus");
      if (!navigator.geolocation) {
        st.textContent = "Location is not supported here. Please type your address.";
        return Promise.resolve();
      }
      st.textContent = "Detecting your location...";
      return new Promise(done => {
        navigator.geolocation.getCurrentPosition(async pos => {
          const lat = pos.coords.latitude, lng = pos.coords.longitude;
          let addr = lat.toFixed(5) + ", " + lng.toFixed(5), city = "", street = "";
          try {
            const r = await fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=" + lat + "&lon=" + lng + "&zoom=18&addressdetails=1");
            const j = await r.json(), a = j.address || {};
            const road = [a.house_number, a.road || a.pedestrian || a.footway].filter(Boolean).join(" ");
            const brgy = a.suburb || a.neighbourhood || a.quarter || a.village || "";
            const town0 = a.city || a.town || a.municipality || a.county || "";
            street = road;
            addr = [road, brgy, town0, a.state || a.province].filter(Boolean).join(", ") || j.display_name || addr;
            const town = a.city || a.town || a.municipality || a.village || a.county || "";
            const prov = a.state || a.province || "";
            city = [town, prov].filter(Boolean).join(", ");
          } catch (e) { /* offline: keep coordinates */ }
          buyerLoc = { lat, lng, addr, city, street };
          const d = 0.003;
          $("locMap").innerHTML = `<iframe loading="lazy" title="Your location"
            src="https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik&marker=${lat},${lng}"></iframe>
            <a target="_blank" href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}">Open larger map</a>`;
          if (!$("cAddr").value.trim()) $("cAddr").value = addr;   // never overwrite what the buyer typed
          st.textContent = "Your location: " + (city || addr) + ". It is saved with your order. You can still edit the address below.";
          done();
        }, err => {
          st.textContent = "Could not get your location (" + (err.code === 1 ? "permission denied" : "unavailable") + "). Please type your address.";
          done();
        }, { enableHighAccuracy: true, timeout: 10000 });
      });
    }

    function addToCart(id) {
      if (!put(id)) return;

      toast("Product added to cart!");
    }


    /* =====================================
       CART
    ===================================== */

    function openCart() {
      $("msg").textContent = "";

      $("modal").classList.remove("hidden");

      renderCart();

      // find where the buyer is as soon as checkout opens
      if (currentUser && Object.keys(cart).length && !buyerLoc && !locTried) detectLocation();
    }

    function change(id, d) {
      const p = get(KEY.p, []).find(
        x => String(x.id) === String(id)
      );

      if (!p) return;

      const n = (cart[id] || 0) + d;

      if (n > p.stock) {
        return toast("Not enough stock");
      }

      if (n <= 0) {
        delete cart[id];
      } else {
        cart[id] = n;
      }

      saveCart();
    }

    function saveCart() {
      set(KEY.c, cart);
      renderCart();
    }

    function renderCart() {
      const prods = get(KEY.p, []);

      let total = 0;
      let count = 0;
      let html = "";

      for (const id in cart) {
        const p = prods.find(x => x.id == id);

        if (!p) {
          delete cart[id];
          continue;
        }

        total += p.price * cart[id];
        count += cart[id];

        html += `
          <div class="row">

            ${imgTag(p)}

            <span class="rname">
              ${esc(p.name)}<br>
              <b>${peso(p.price)}</b>
            </span>

            <span class="qty">

              <button onclick="change(${p.id},-1)">−</button>

              <em>${cart[id]}</em>

              <button onclick="change(${p.id},1)">+</button>

            </span>

          </div>
        `;
      }

      $("cartItems").innerHTML =
        html || '<p class="empty">Your cart is empty.</p>';

      $("checkout").style.display =
        count ? "flex" : "none";

      const t = calc(total);
      $("total").textContent = peso(t.total);
      $("summary").innerHTML = count ? `
        <div class="line"><span>Subtotal</span><b>${peso(t.sub)}</b></div>
        ${t.disc ? `<div class="line"><span>Promo ${promo}</span><b>−${peso(t.disc)}</b></div>` : ""}
        <div class="line"><span>Shipping</span><b>${t.ship ? peso(t.ship) : "FREE"}</b></div>
        <div class="shipbar"><i style="width:${Math.min(100, (t.sub - t.disc) / FREE_SHIP * 100)}%"></i></div>
        <small>${t.ship ? "Add " + peso(FREE_SHIP - (t.sub - t.disc)) + " more for free shipping" : "You got free shipping!"}</small>` : "";

      $("cartCount").textContent = count;

      if (!currentUser && count) {
        $("msg").textContent =
          "Please login before placing your order.";
      }
    }


    /* =====================================
       PLACE ORDER
    ===================================== */

    async function placeOrder() {

      // LOGIN REQUIRED
      if (!currentUser) {
        toast("Please login before checking out.");
        openAccount();
        return;
      }

      const name = $("cName").value.trim();
      const phone = $("cPhone").value.trim();
      const addr = $("cAddr").value.trim();

      if (!/^\d{7,11}$/.test(phone)) {
        return alert("Please enter a valid phone number (numbers only, 7 to 11 digits).");
      }

      if (!name || !phone || !addr) {
        return alert(
          "Please complete your name, phone number and delivery address."
        );
      }

      const ref = $("cRef") ? $("cRef").value.trim() : "";
      if ($("cPay").value !== "Cash on Delivery" && ref.length < 6) {
        return alert("Please type the reference number from your " + $("cPay").value + " receipt.");
      }

      if (!Object.keys(cart).length) {
        return alert("Your cart is empty.");
      }

      if (!buyerLoc) await detectLocation();   // make sure the real location is recorded too

      const prods = get(KEY.p, []);
      const items = [];

      // CHECK STOCK
      for (const id in cart) {
        const p = prods.find(x => x.id == id);

        if (!p || p.stock < cart[id]) {
          return alert(
            "Sorry, " +
            (p ? p.name : "an item") +
            " is out of stock."
          );
        }

        items.push({
          id: p.id,
          name: p.name,
          price: p.price,
          qty: cart[id]
        });
      }

      // REDUCE STOCK
      items.forEach(i => {
        const product = prods.find(p => p.id === i.id);
        product.stock -= i.qty;
      });

      const orders = get(KEY.o, []);

      // CREATE ORDER
      const order = {
        id: "ORD" + Date.now(),
        ts: Date.now(),
        date: fmtFull(Date.now()),

        customerId: currentUser.id,
        customer: name,
        email: currentUser.email,

        phone,
        address: addr,
        pay: $("cPay").value,
        ref,

        items,

        ...(() => {
          const t = calc(items.reduce((s, i) => s + i.price * i.qty, 0));
          return { total: t.total, discount: t.disc, shipping: t.ship, promo };
        })(),

        status: "Pending",
        location: buyerLoc,
        history: [{ status: "Pending", loc: "Order placed" + (buyerLoc && buyerLoc.city ? " in " + buyerLoc.city : ""), ts: Date.now() }]
      };

      orders.unshift(order);

      // SAVE ORDER AND PRODUCTS
      set(KEY.p, prods);
      set(KEY.o, orders);

      // CLEAR CART
      cart = {};

      saveCart();
      render();

      $("cPhone").value = "";
      $("cAddr").value = "";
      buyerLoc = null;
      locTried = false;
      $("locMap").innerHTML = "";
      if ($("cRef")) $("cRef").value = "";
      $("locStatus").textContent = "";

      $("msg").textContent =
        "Order placed successfully! Your order number is " +
        order.id;

      toast("Your order has been placed!");
    }


    /* =====================================
       EVENT LISTENERS
    ===================================== */

    $("search").oninput =
    $("brand").onchange =
    $("cat").onchange =
    $("sort").onchange = render;

    $("cartBtn").onclick = openCart;

    $("accountBtn").onclick = openAccount;

    $("closeBtn").onclick = () => {
      $("modal").classList.add("hidden");
    };

    ["modal", "pmodal", "accountModal"].forEach(id => {
      $(id).onclick = e => {
        if (e.target.id === id) {
          $(id).classList.add("hidden");
        }
      };
    });

    $("placeBtn").onclick = placeOrder;


    /* =====================================
       INITIALIZE WEBSITE
    ===================================== */

    window.onscroll = () =>
      $("toTop").classList.toggle("show", scrollY > 500);

    ["maxPrice", "wishOnly"].forEach(id => $(id).onchange = render);
    document.querySelectorAll(".chip").forEach(c => c.onclick = () => {
      $("cat").value = c.dataset.c;
      document.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === c));
      render();
    });


/* =====================================
   OPTIONS SHEET (model + quantity)
===================================== */
let sh = { id: null, qty: 1, mode: "add" };

function openSheet(id, mode) {
  if (!currentUser) {
    toast("Please log in first to add items to your cart.");
    showLogin();
    openAccount();
    return;
  }
  sh = { id, qty: 1, mode };
  renderSheet();
  $("sheet").classList.remove("hidden");
}

function closeSheet() { $("sheet").classList.add("hidden"); }

function pickModel(id) { sh.id = id; sh.qty = 1; renderSheet(); }

function shQty(d) {
  const p = get(KEY.p, []).find(x => x.id === sh.id);
  const left = p.stock - (cart[p.id] || 0);
  sh.qty = Math.min(Math.max(1, sh.qty + d), Math.max(1, left));
  renderSheet();
}

function renderSheet() {
  const prods = get(KEY.p, []);
  const p = prods.find(x => x.id === sh.id);
  if (!p) return closeSheet();
  const fam = prods.filter(x => x.brand === p.brand);
  const left = p.stock - (cart[p.id] || 0);
  if (sh.qty > left) sh.qty = Math.max(1, left);
  $("sheetBody").innerHTML = `
    <div class="sh-top">
      <div class="sh-img">${imgTag(p, p.name)}</div>
      <div>
        <div class="sh-price">${peso(p.price)}</div>
        <div class="sh-tags"><span> Free shipping over ₱5,000</span><span class="hot">${esc(p.category)}</span></div>
        <div class="sh-name">${esc(p.name)}</div>
      </div>
    </div>
    <h4 class="sh-title">Model (${fam.length})</h4>
    <div class="sh-models">
      ${fam.map(x => `
        <button class="sh-model ${x.id === p.id ? "on" : ""}" ${x.stock - (cart[x.id] || 0) < 1 ? "disabled" : ""}
          onclick="pickModel(${x.id})">
          ${imgTag(x, x.name)}
          <span>${esc(x.name.replace(x.brand + " ", ""))}</span>
          <small>${peso(x.price)}</small>
        </button>`).join("")}
    </div>
    <div class="sh-qty">
      <h4 class="sh-title">Quantity</h4>
      <div class="stepper">
        <button onclick="shQty(-1)" ${sh.qty <= 1 ? "disabled" : ""}>−</button>
        <em>${sh.qty}</em>
        <button onclick="shQty(1)" ${sh.qty >= left ? "disabled" : ""}>+</button>
      </div>
    </div>
    <p class="sh-left ${left <= 5 ? "warn" : ""}">${left < 1 ? "Max quantity already in your cart" : left <= 5 ? "Only " + left + " left" : left + " in stock"}</p>
    <button class="primary sh-go" ${left < 1 ? "disabled" : ""} onclick="confirmSheet()">
      ${sh.mode === "buy" ? "Buy now" : "Add to cart"}
    </button>`;
}

function confirmSheet() {
  const p = get(KEY.p, []).find(x => x.id === sh.id);
  if (!p || p.stock - (cart[p.id] || 0) < sh.qty) return toast("Not enough stock");
  cart[p.id] = (cart[p.id] || 0) + sh.qty;
  saveCart();
  closeSheet();
  if (sh.mode === "buy") goCheckout();
  else toast("Added " + sh.qty + " × " + p.name);
}

$("sheet").onclick = e => { if (e.target.id === "sheet") closeSheet(); };

/* =====================================
   REVIEW PHOTOS / VIDEOS
===================================== */
let revMedia = [];
const MAX_MEDIA = 4, MAX_VIDEO = 3 * 1024 * 1024;

function pickMedia(input) {
  [...input.files].forEach(f => {
    if (revMedia.length >= MAX_MEDIA) return toast("Maximum " + MAX_MEDIA + " files");
    if (f.type.startsWith("video/")) {
      if (f.size > MAX_VIDEO) return toast("Video must be under 3 MB");
      const r = new FileReader();
      r.onload = () => { revMedia.push({ type: "video", src: r.result }); drawMedia(); };
      r.readAsDataURL(f);
    } else if (f.type.startsWith("image/")) {
      const r = new FileReader();
      r.onload = () => {
        const im = new Image();
        im.onload = () => {
          const c = document.createElement("canvas"), k = Math.min(1, 900 / im.width);
          c.width = im.width * k; c.height = im.height * k;
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          revMedia.push({ type: "image", src: c.toDataURL("image/jpeg", 0.75) });
          drawMedia();
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    }
  });
  input.value = "";
}

function drawMedia() {
  const box = $("rpreview");
  if (!box) return;
  box.innerHTML = revMedia.map((m, i) => `
    <div class="pv">${m.type === "video" ? `<video src="${m.src}" muted></video><i>▶</i>` : `<img src="${m.src}">`}
      <button type="button" onclick="revMedia.splice(${i},1);drawMedia()">✕</button></div>`).join("");
}

const mediaHtml = list => (list && list.length) ? `<div class="rmedia">${list.map(m => m.type === "video"
  ? `<video src="${m.src}" controls preload="metadata"></video>`
  : `<img src="${m.src}" onclick="this.classList.toggle('big')">`).join("")}</div>` : "";

function togglePw(id, btn) {
  const i = $(id), show = i.type === "password";
  i.type = show ? "text" : "password";
  btn.textContent = show ? "Hide" : "Show";
}
['loginPassword', 'regPassword'].forEach(id =>
  $(id).addEventListener("keydown", e => {
    if (e.key === "Enter") (id === "loginPassword" ? login : register)();
  }));


/* =====================================
   ORDER TRACKING: To Ship / To Receive / To Review
===================================== */
let otab = "all", otrack = null;
const isReviewed = (o, i) => get(KEY.r, []).some(r => r.orderId === o.id && String(r.pid) === String(i.id));
const toShip = o => o.status === "Pending" || o.status === "Paid";
const toReceive = o => o.status === "Shipped";
const toReview = o => o.status === "Delivered" && (o.items || []).some(i => !isReviewed(o, i));
const TABS = [["all", "All", () => true], ["ship", "To Ship", toShip], ["recv", "To Receive", toReceive], ["rev", "To Review", toReview]];
// plain-language help shown under the tabs
const TAB_HELP = {
  all: "All your orders, including cancelled ones.",
  ship: "To Ship \u2013 Your order is confirmed and being prepared or packed by the seller. It is waiting to be shipped or picked up by the delivery courier.",
  recv: "To Receive \u2013 Your order has been shipped and is on its way. Press Track on map to follow your rider live. The rider confirms the delivery when the package reaches you.",
  rev: "To Review \u2013 You have already received your order. You can give a rating, leave a comment, and share your feedback about the product or seller."
};
// 4 steps shown on every order
function stepIndex(o) {
  if (o.status === "Cancelled") return -1;
  if (o.status === "Shipped") return 2;
  if (o.status === "Delivered") return toReview(o) ? 3 : 4;
  return 1;
}
const STEP_NAMES = ["Order placed", "To Ship", "To Receive", "To Review"];
const stepsHtml = o => {
  const k = stepIndex(o);
  return k < 0 ? '<div class="cancelled">This order was cancelled.</div>'
    : `<div class="stepper4">${STEP_NAMES.map((n, i) => `<div class="s4 ${i + 1 < k ? "done" : i + 1 === k ? "now" : ""} ${k === 4 ? "done" : ""}"><i>${i + 1}</i><span>${n}</span></div>`).join("")}</div>`;
};
const STATUS_TITLE = { Pending: "Order placed", Paid: "Payment confirmed", Shipped: "In transit", Delivered: "Delivered", Cancelled: "Cancelled" };

function setTab(t) { otab = t; otrack = null; renderMyOrders(); }
function viewTrack(id) {
  if (id && currentUser) {
    const m = seenMap(); m[id] = Date.now();
    localStorage.setItem(seenMapKey(), JSON.stringify(m));
    lastUnseen = myNotifs().filter(x => x.unseen).length;
    setAcctLabel();
  }
  otrack = id; renderMyOrders();
}
const trackNo = o => "CRS" + String(o.id).replace(/\D/g, "").slice(-11);
function copyText(t) {
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Tracking number copied")).catch(() => toast(t));
}

function renderTrack(o) {
  const h = (o.history || []).slice().reverse(), t0 = o.ts || Date.now();
  const cod = o.pay === "Cash on Delivery"
    ? `<span class="cod">COD</span> Please prepare ${peso(o.total)} in cash`
    : `Payment: ${esc(o.pay)}${o.ref ? " (Ref: " + esc(o.ref) + ")" : ""}`;
  return `
    <div class="trk">
      <button class="back" onclick="viewTrack(null)">&larr; Back to orders</button>
      <h4>Track package</h4>
      <div class="eta">Estimated delivery: <span>${fmtDate(t0 + 3 * 864e5)} - ${fmtDate(t0 + 7 * 864e5)}</span></div>
      <div class="codnote">${cod}</div>
      <div class="carrier">Carreon's Express standard shipping
        <div class="tno"><b>${trackNo(o)}</b> <button onclick="copyText('${trackNo(o)}')">Copy</button></div></div>
      <div class="dest"><small>Delivering to</small>${esc(o.address)}
        ${o.location ? `<small>Buyer location: ${esc(o.location.city || o.location.addr)}</small>` : ""}</div>
      <div class="trkmap" id="trkMap"></div>
      <div class="riderbox" id="riderBox"></div>
      <div class="tl">${h.map((x, i) => `
        <div class="trow ${i === 0 ? "now" : ""}">
          <div class="tt">${fmtDate(x.ts)}<br>${fmtTime(x.ts)}</div>
          <i class="dot"></i>
          <div class="tx">${i === 0 ? `<b>${STATUS_TITLE[x.status] || x.status}</b>` : ""}
            <p>${esc(x.loc || STATUS_TITLE[x.status] || x.status)}</p></div>
        </div>`).join("")}</div>
    </div>`;
}

function renderMyOrders() {
  if (!currentUser || !$("myOrders")) return;
  const mine = get(KEY.o, []).filter(o => o.customerId === currentUser.id);
  const unseen = myNotifs().filter(x => x.unseen).length;

  $("otabs").innerHTML = TABS.map(([k, label, f]) => {
    const n = k !== "all" ? mine.filter(f).length : 0;
    return `<button class="otab ${otab === k ? "on" : ""}" onclick="setTab('${k}')">${label}${n ? `<span class="pill">${n}</span>` : ""}</button>`;
  }).join("");

  $("tabhelp").textContent = TAB_HELP[otab];


  const tr = otrack && mine.find(o => o.id === otrack);
  if (tr) { $("myOrders").innerHTML = renderTrack(tr); initTrackMap(tr); return; }
  killTrackMap();

  const f = TABS.find(t => t[0] === otab)[2];
  $("myOrders").innerHTML = mine.filter(f).map(o => `
    <div class="oitem">
      <div class="line"><span><b>${o.id}</b><br><small>${esc(o.date)}</small></span>
        <span>${peso(o.total)} ${hasNew(o) ? '<em class="tag newup">New update</em> ' : ""}<em class="tag ${o.status}">${o.status}</em></span></div>
      ${stepsHtml(o)}
      <ul class="oitems">${(o.items || []).map(i => `<li><span>${esc(i.name)}${i.qty > 1 ? " (x" + i.qty + ")" : ""}</span><b>${peso(i.price * i.qty)}</b></li>`).join("")}</ul>
      <div class="lastmove"><small>Latest: ${esc(((o.history || []).slice(-1)[0] || {}).loc || o.status)}</small>
        ${otab === "rev" ? "" : `<button class="revbtn" onclick="viewTrack('${o.id}')">${toReceive(o) ? "Track on map" : "Track package"}</button>`}</div>
      ${o.status === "Delivered" ? (o.items || []).map(i => `
        <div class="line ritem"><span>${esc(i.name)}</span>
        ${isReviewed(o, i) ? '<small class="done">Reviewed</small>'
          : `<button class="revbtn" onclick="reviewItem(${i.id})">Write a review</button>`}</div>`).join("") : ""}
    </div>`).join("") || "<p class='empty'>No orders in this tab yet.</p>";
}

/* =====================================
   GPS MAP: follow the rider live
===================================== */
let tmap = null, tBuyer = null, tRider = null, tLine = null, tFit = false;
const pin = (e, cls) => L.divIcon({ className: "", html: `<div class="pin ${cls}"><span>${e}</span></div>`, iconSize: [38, 38], iconAnchor: [19, 34] });

function killTrackMap() { if (tmap) { tmap.remove(); tmap = null; tBuyer = tRider = tLine = null; } }

function initTrackMap(o) {
  killTrackMap();
  const el = $("trkMap"); if (!el) return;
  if (typeof L === "undefined") { el.innerHTML = "<p class='empty'>The map needs an internet connection.</p>"; return; }
  const b = o.location && o.location.lat ? [o.location.lat, o.location.lng] : null;
  tmap = L.map(el, { zoomControl: true }).setView(b || [12.88, 121.77], b ? 15 : 5);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(tmap);
  if (b) tBuyer = L.marker(b, { icon: pin("📍", "home") }).addTo(tmap).bindPopup("Your delivery location");
  tFit = false;
  updateTrackMap();
  setTimeout(() => tmap && tmap.invalidateSize(), 250);
}

function updateTrackMap() {
  if (!tmap || !otrack) return;
  const o = get(KEY.o, []).find(x => x.id === otrack); if (!o) return;
  const r = o.rider, box = $("riderBox"), has = r && r.lat != null;
  if (has) {
    const p = [r.lat, r.lng];
    if (tRider) tRider.setLatLng(p); else tRider = L.marker(p, { icon: pin("🛵", "rider") }).addTo(tmap).bindPopup("Your rider");
    if (tBuyer) {
      const pts = [p, tBuyer.getLatLng()];
      if (tLine) tLine.setLatLngs(pts); else tLine = L.polyline(pts, { color: "#0f9d58", weight: 4, dashArray: "8 8" }).addTo(tmap);
      if (!tFit) { tmap.fitBounds(L.latLngBounds(pts).pad(0.3)); tFit = true; }
      const km = tmap.distance(p, tBuyer.getLatLng()) / 1000;
      box.innerHTML = `<b>${esc(r.name || "Rider")}</b> is ${o.status === "Delivered" ? "done" : km < 0.05 ? "at your location" : km.toFixed(2) + " km away"} <small>Updated ${fmtTime(r.ts)}</small>`;
    } else box.innerHTML = `<b>${esc(r.name || "Rider")}</b> <small>Updated ${fmtTime(r.ts)}</small>`;
  } else {
    box.innerHTML = o.status === "Shipped" ? "Waiting for the rider to start sharing the live location..."
      : o.status === "Delivered" ? "This order has been delivered." : "The live map starts when your order is shipped.";
  }
}
setInterval(updateTrackMap, 2500);
window.addEventListener("storage", updateTrackMap);

/* =====================================
   NOTIFICATIONS (order moving to other places)
===================================== */
let lastUnseen = null;
const seenKey = () => "shop_seen_" + currentUser.id;

const seenMapKey = () => "shop_seenmap_" + currentUser.id;
function seenMap() { try { return JSON.parse(localStorage.getItem(seenMapKey())) || {}; } catch (e) { return {}; } }

function myNotifs() {
  if (!currentUser) return [];
  if (!localStorage.getItem(seenKey())) localStorage.setItem(seenKey(), Date.now());
  const base = Number(localStorage.getItem(seenKey())), map = seenMap();
  const out = [];
  get(KEY.o, []).filter(o => o.customerId === currentUser.id).forEach(o =>
    (o.history || []).slice(1).forEach(h => out.push({ ...h, id: o.id, unseen: h.ts > Math.max(base, map[o.id] || 0) })));
  return out.sort((a, b) => b.ts - a.ts);
}
const hasNew = o => myNotifs().some(x => x.id === o.id && x.unseen);

function setAcctLabel() {
  if (!currentUser) return;
  const n = myNotifs().filter(x => x.unseen).length;
  $("accountBtn").innerHTML = `<b class="av">${avatarInner(currentUser)}</b>` + (n ? `<span class="pill">${n}</span>` : "");
  $("accountBtn").title = "My account (" + currentUser.name + ")";
}

function refreshNotifs() {
  if (!currentUser) return;
  const list = myNotifs(), n = list.filter(x => x.unseen).length;
  if (lastUnseen !== null && n > lastUnseen) {
    const x = list.find(y => y.unseen);
    toast("Order " + x.id + ": " + (STATUS_TITLE[x.status] || x.status) + (x.loc ? " - " + x.loc : ""));
  }
  if (lastUnseen === null || n !== lastUnseen) { renderMyOrders(); setAcctLabel(); }
  lastUnseen = n;
}

window.addEventListener("storage", refreshNotifs);
setInterval(refreshNotifs, 4000);

/* ===== START ===== */
updateAccount();
render();
renderCart();
refreshNotifs();


/* =====================================
   RACKET FINDER (help me choose)
===================================== */
function findRacket() {
  let style = $("fStyle").value, level = $("fLevel").value, max = Number($("fBudget").value) || 0;
  if (!style) style = level === "beginner" ? "All-round" : level === "pro" ? "Attack" : "";
  let list = get(KEY.p, []).filter(p => p.stock > 0 && (!style || p.category === style));
  if ($("fBudget").value === "99999") list = list.filter(p => p.price >= 4000);
  else if (max) list = list.filter(p => p.price <= max);
  // beginners: cheaper first, advanced: higher-end first
  list.sort((a, b) => level === "pro" ? b.price - a.price : a.price - b.price);
  list = list.slice(0, 3);
  $("fResult").innerHTML = list.map(p => `
    <div class="fcard" onclick="openProduct(${p.id});document.getElementById('shop').scrollIntoView()">
      <div class="fimg">${imgTag(p, p.name)}</div>
      <div><b>${esc(p.name)}</b><small>${esc(p.category)}</small><span>${peso(p.price)}</span></div>
      <button class="revbtn">View</button>
    </div>`).join("") || "<p class='empty'>No match for that budget. Try a different budget or style.</p>";
}


/* =====================================
   PROFILE PICTURE (face photo)
===================================== */
const avatarInner = u => u.photo ? `<img src="${u.photo}" alt="My photo">` : esc((u.name.trim()[0] || "?").toUpperCase());

function setPhoto(input) {
  const f = input.files[0]; input.value = "";
  if (!f) return;
  if (!f.type.startsWith("image/")) return toast("Please choose a picture.");
  const r = new FileReader();
  r.onload = () => {
    const im = new Image();
    im.onload = () => {
      // crop to a centered square and shrink so it fits in storage
      const S = 256, c = document.createElement("canvas"); c.width = c.height = S;
      const m = Math.min(im.width, im.height);
      c.getContext("2d").drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S);
      savePhoto(c.toDataURL("image/jpeg", 0.82));
    };
    im.onerror = () => toast("Could not read that picture.");
    im.src = r.result;
  };
  r.readAsDataURL(f);
}
function savePhoto(data) {
  try {
    const users = get("smashshop_users", []), me = users.find(x => x.id === currentUser.id);
    if (me) { me.photo = data; set("smashshop_users", users); }
    currentUser = { ...currentUser, photo: data };
    set("smashshop_current_user", currentUser);
  } catch (e) { return toast("Storage is full. Try a smaller picture."); }
  updateAccount();
  toast(data ? "Profile picture saved." : "Profile picture removed.");
}
function removePhoto() { savePhoto(""); }

/* =====================================
   MY ACCOUNT PAGE
===================================== */
function fillAccount() {
  const u = currentUser, mine = get(KEY.o, []).filter(o => o.customerId === u.id);
  $("pAvatar").innerHTML = avatarInner(u);
  $("rmPhoto").classList.toggle("hidden", !u.photo);
  $("pName").textContent = u.name;
  $("pEmail").textContent = u.email;
  $("stShip").textContent = mine.filter(toShip).length;
  $("stRecv").textContent = mine.filter(toReceive).length;
  $("stRev").textContent = mine.filter(toReview).length;
  $("stOrders").textContent = mine.length;
  $("stWish").textContent = get(KEY.w, []).length;
  if (!document.querySelector(".editp").open) {
    $("epName").value = u.name;
    $("epPhone").value = u.phone || "";
  }
}

function saveProfile() {
  const name = $("epName").value.trim(), phone = $("epPhone").value.trim();
  if (name.length < 2) return toast("Please enter your name.");
  if (phone && !/^\d{7,11}$/.test(phone)) return toast("Phone must be numbers only (7 to 11 digits).");
  const users = get("smashshop_users", []), me = users.find(x => x.id === currentUser.id);
  if (me) { me.name = name; me.phone = phone; set("smashshop_users", users); }
  currentUser = { ...currentUser, name, phone };
  set("smashshop_current_user", currentUser);
  $("cName").value = name;
  if (phone && !$("cPhone").value) $("cPhone").value = phone;
  document.querySelector(".editp").open = false;
  updateAccount();
  toast("Profile saved.");
}

/* =====================================
   HOW TO PAY (Bank Transfer / GCash)
===================================== */
function updatePayInfo() {
  const m = $("cPay").value, box = $("payInfo"), keep = $("cRef") ? $("cRef").value : "";
  if (m === "Cash on Delivery") { box.innerHTML = ""; return; }
  const i = m === "GCash" ? PAYMENT_INFO.gcash : PAYMENT_INFO.bank;
  box.innerHTML = `
    <h4>How to pay by ${esc(m)}</h4>
    <ol>
      <li>Check the total amount of your order above.</li>
      <li>Open your ${m === "GCash" ? "GCash app" : "banking app (or go to the bank)"} and send the <b>exact total</b> to the account below.</li>
      <li>Keep your receipt and type the <b>reference number</b> in the box below.</li>
      <li>Press <b>Place Order</b>. After we confirm your payment, your order moves to <b>To Ship</b>.</li>
    </ol>
    <div class="acct">
      <div><small>${m === "GCash" ? "Wallet" : "Bank"}</small><b>${esc(i.name)}</b></div>
      <div><small>Account name</small><b>${esc(i.accountName)}</b></div>
      <div><small>${m === "GCash" ? "GCash number" : "Account number"}</small><b>${esc(i.number)}</b></div>
    </div>
    <input id="cRef" placeholder="Reference number from your receipt" value="${esc(keep)}">`;
}
$("cPay").onchange = updatePayInfo;
updatePayInfo();