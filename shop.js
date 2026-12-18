{
const S = window.SHOP, ART = window.ART;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => new Intl.NumberFormat("en-US", {style:"currency", currency:S.currency}).format(n);
const byId = id => ART.find(a => a.id === id);
const KEY = "wni-cart";

let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY) || "[]").filter(l => byId(l.id) && !byId(l.id).sold); } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };

// ---- gallery ----
if (!S.shopOpen) {
  for (const el of [$("shop"), $("cartBtn"), document.querySelector('a[href="#shop"].btn'), document.querySelector('nav a[href="#shop"]'), $("payNote")]) if (el) el.hidden = true;
}
const preview = S.samplePrices; // until real prices are in, show "Price coming soon" and no cart buttons
$("sampleNote").hidden = !preview;
$("grid").innerHTML = ART.map(a => `
  <article class="card">
    <button class="img" data-open="${esc(a.id)}" aria-label="View ${esc(a.title)}"><img src="images/${esc(a.image)}" alt="${esc(a.title)}" loading="lazy"></button>
    <div class="cb">
      <h3>${esc(a.title)}</h3>
      <p class="meta">${esc(a.medium)} · ${esc(a.size)}</p>
      <div class="row">
        <p class="price">${preview ? "Price coming soon" : money(a.price)}</p>
        ${a.sold ? '<span class="sold">Sold</span>' : preview ? "" : `<button class="btn" data-add="${esc(a.id)}">Add to cart</button>`}
      </div>
    </div>
  </article>`).join("");

// ---- piece dialog ----
const dlg = $("piece");
let current = null;
function openPiece(id) {
  const a = byId(id); current = a;
  $("pImg").src = "images/" + a.image; $("pImg").alt = a.title;
  $("pTitle").textContent = a.title;
  $("pMeta").textContent = `${a.medium} · ${a.size} · ${a.kind === "original" ? "Original, one of a kind" : "Print"}`;
  $("pPrice").textContent = a.sold ? "Sold" : preview ? "Price coming soon" : money(a.price);
  syncAddBtn();
  dlg.showModal();
}
function syncAddBtn() {
  if (!current) return;
  const b = $("pAdd"), inCart = cart.some(l => l.id === current.id);
  b.hidden = !!current.sold || preview;
  b.disabled = current.kind === "original" && inCart;
  b.textContent = b.disabled ? "In your cart" : "Add to cart";
}
dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
$("pAdd").addEventListener("click", () => { add(current.id); dlg.close(); });

// ---- cart ----
function add(id) {
  const a = byId(id), line = cart.find(l => l.id === id);
  if (line) { if (a.kind !== "original") line.qty++; }
  else cart.push({id, qty: 1});
  save(); render(); openCart();
}
function setQty(id, q) {
  cart = cart.map(l => l.id === id ? {...l, qty: q} : l).filter(l => l.qty > 0);
  save(); render();
}
function totals() {
  const sub = cart.reduce((t, l) => t + byId(l.id).price * l.qty, 0);
  const n = cart.reduce((t, l) => t + l.qty, 0);
  const ship = n ? S.shippingFirst + (n - 1) * S.shippingEach : 0;
  return {sub, ship, n};
}
function render() {
  const {sub, ship, n} = totals();
  $("cartCount").textContent = n;
  $("lines").innerHTML = cart.length ? cart.map(l => {
    const a = byId(l.id);
    const q = a.kind === "original" ? `<small>Original</small>`
      : `<span class="qty"><button data-q="${esc(a.id)}" data-d="-1" aria-label="One fewer">−</button>${l.qty}<button data-q="${esc(a.id)}" data-d="1" aria-label="One more">+</button></span>`;
    return `<li><img src="images/${esc(a.image)}" alt=""><div><b>${esc(a.title)}</b>${q}</div>
      <div><div>${money(a.price * l.qty)}</div><button class="rm" data-rm="${esc(a.id)}">Remove</button></div></li>`;
  }).join("") : `<li class="empty">Your cart is empty.</li>`;
  $("sub").textContent = money(sub); $("ship").textContent = money(ship); $("tot").textContent = money(sub + ship);
  $("checkout").disabled = !cart.length;
  $("coMsg").textContent = S.paypalAccount ? "You can pay with a card. No PayPal account needed." : "Checkout opens soon. Add pieces now and they'll wait here.";
  syncAddBtn();
}
function openCart() { $("cart").hidden = false; $("scrim").hidden = false; $("cartClose").focus(); }
function closeCart() { $("cart").hidden = true; $("scrim").hidden = true; }
$("cartBtn").addEventListener("click", openCart);
$("cartClose").addEventListener("click", closeCart);
$("scrim").addEventListener("click", closeCart);
addEventListener("keydown", e => { if (e.key === "Escape" && !$("cart").hidden) closeCart(); });

document.addEventListener("click", e => {
  const t = e.target.closest("[data-open],[data-add],[data-rm],[data-q]");
  if (!t) return;
  if (t.dataset.open) openPiece(t.dataset.open);
  else if (t.dataset.add) add(t.dataset.add);
  else if (t.dataset.rm) setQty(t.dataset.rm, 0);
  else if (t.dataset.q) { const l = cart.find(x => x.id === t.dataset.q); setQty(l.id, l.qty + Number(t.dataset.d)); }
});

// ---- PayPal checkout (cart upload; no server needed) ----
$("checkout").addEventListener("click", () => {
  if (!S.paypalAccount || !cart.length) return;
  const f = $("ppForm"), fields = {
    cmd: "_cart", upload: "1", business: S.paypalAccount, currency_code: S.currency,
    no_shipping: "2", return: location.origin + location.pathname + "?thanks=1", cancel_return: location.origin + location.pathname + "#shop"
  };
  cart.forEach((l, i) => {
    const a = byId(l.id), k = i + 1;
    fields["item_name_" + k] = a.title;
    fields["item_number_" + k] = a.id;
    fields["amount_" + k] = a.price.toFixed(2);
    fields["quantity_" + k] = String(l.qty);
    fields["shipping_" + k] = (i === 0 ? S.shippingFirst : S.shippingEach).toFixed(2);
    fields["shipping2_" + k] = S.shippingEach.toFixed(2);
  });
  f.innerHTML = "";
  for (const [name, value] of Object.entries(fields)) {
    const inp = document.createElement("input"); inp.type = "hidden"; inp.name = name; inp.value = value; f.appendChild(inp);
  }
  f.submit();
});

// ---- after a completed payment ----
if (new URLSearchParams(location.search).get("thanks")) {
  cart = []; save();
  history.replaceState(null, "", location.pathname);
  showThanks();
}
function showThanks() {
  const p = document.createElement("p");
  p.className = "note"; p.style.cssText = "background:#2fa4a0;color:#fff;padding:14px 20px;margin:0;font-size:17px;text-align:center";
  p.textContent = "Thank you for your order! You'll get a receipt from PayPal, and Wes will email you when your piece ships.";
  document.body.prepend(p);
}

// ---- contact + footer ----
if (S.contactEmail) {
  const a = document.createElement("a"); a.href = "mailto:" + S.contactEmail; a.textContent = S.contactEmail;
  $("contactLine").appendChild(a);
} else $("contactLine").textContent = "Contact details coming soon.";
$("yr").textContent = new Date().getFullYear();

render();
}
