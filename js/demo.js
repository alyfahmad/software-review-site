/* The sample checkout on the home page and its 3D view */
{
const $ = id => document.getElementById(id);

/* Checkout. The bugs here are deliberate, and "Fix all five" removes them. */
const bugs = [
  { row: "r-total", title: "Total silently rounds up to $51", text: "In the code, Math.ceil() turns $50.12 into $51.00.", now: "The total rounds to the cent", hint: "" },
  { row: "r-qty", title: "Quantity goes below zero", text: "In the database, nothing stops a negative order from saving.", now: "Quantity stops at one", hint: "Keep hitting minus. See what happens." },
  { row: "r-place", title: "Missing idempotency charges twice", text: "In the architecture, POST /orders accepts duplicate cart IDs.", now: "One cart makes one order", hint: "Press Place order twice." },
  { row: "r-items", title: "Empty cart still charges delivery", text: "You can order 0 lamps and still pay $6.00 for delivery.", now: "Empty orders are blocked", hint: "Order 0 lamps. What could go wrong?" },
  { row: "r-faint", title: "Returns text fails WCAG contrast", text: "On the screen, contrast is 1.6:1. The minimum is 4.5:1.", now: "The returns note is readable", hint: "What text? Can barely see it. Where are my glasses!" }
];
const UNIT_CENTS = 4412, SHIP_CENTS = 600;
let found, fixed, qty, orders, id;
const sumFor = q => (q * UNIT_CENTS + SHIP_CENTS) / 100;
const totalFor = q => {
  const sum = sumFor(q);
  return fixed ? sum : Math.ceil(sum);
};
const money = n => (n < 0 ? "−$" : "$") + Math.abs(n).toFixed(2);
const log = (text, kind) => {
  const p = document.createElement("p");
  p.textContent = text;
  if (kind) p.className = kind;
  $("log").append(p);
  while ($("log").childElementCount > 40) $("log").firstChild.remove();
  $("log").scrollTop = 1e6;
};
const list = () => {
  $("finds").replaceChildren(...bugs.map((b, i) => {
    const li = document.createElement("li"), n = document.createElement("b"), d = document.createElement("div");
    n.textContent = fixed ? "" : i + 1;
    li.className = found.has(i) ? "found" : "";
    if (found.has(i)) {
      const s = document.createElement("strong");
      s.textContent = fixed ? b.now : b.title;
      d.append(s, fixed ? "Fixed. Give it another go." : b.text);
    } else d.textContent = b.hint;
    li.append(n, d);
    $(b.row).classList.toggle("on", found.has(i) && !fixed);
    return li;
  }));
  $("count").textContent = fixed ? "All five fixed" : found.size === bugs.length ? "All five found" : found.size + " of " + bugs.length + " bugs found";
  $("next").textContent = fixed ? "Start over" : found.size === bugs.length ? "Fix all five" : "Show all five";
  $("next").classList.toggle("line", fixed || found.size < bugs.length);
  $("lab").classList.toggle("fixed", fixed);
};
const find = i => {
  if (fixed || found.has(i)) return;
  found.add(i);
  list();
  lift(i);
};

/* The 3D stack. lift() takes the sheets apart, fold() closes them again. */
const stage = $("stage"), stack = $("stack"), app = $("app");
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const parts = [["total = Math.ceil(sum)", "total = round2(sum)"], ["1047  desk lamp   -1", "min qty: 1"], ["POST /orders  (no key)", "idempotencyKey: cart.id"]];
let open = false, turn, base = 57, timer, dragged = false;
const place = el => { let x = 0, y = 0; for (let n = el; n && n !== app; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
const pose = () => {
  const W = app.offsetWidth, H = app.offsetHeight, css = (k, v) => stack.style.setProperty(k, v);
  if (!open) { css("--up", "0px"); css("--s", 1); css("--rx", "0deg"); css("--ry", "0deg"); css("--rz", "0deg"); return; }
  const rad = Math.PI / 180, a = turn.x * rad, z = 38 * rad;
  const wide = W * Math.cos(z) + H * Math.sin(z), tall = (W * Math.sin(z) + H * Math.cos(z)) * Math.cos(base * rad);
  const s = Math.min(.66, W * .97 / wide), drop = Math.max(0, H * (base > 60 ? 1.1 : 1.04) - tall * s), g = Math.min(drop / (3 * Math.sin(base * rad) * s), 320);
  css("--g", g + "px"); css("--s", s); css("--up", -1.5 * g * Math.sin(a) * s + "px");
  css("--rx", turn.x + "deg"); css("--ry", "0deg"); css("--rz", turn.z + "deg");
};
const mark = () => {
  const W = app.offsetWidth, H = app.offsetHeight;
  [["total", .5], ["minus", .5], ["place", .5]].forEach(([el, f], i) => {
    const q = place($(el)), row = place($(bugs[i].row)), y = row.y + row.h / 2 + "px", x = q.x + q.w * f + "px";
    $("f-" + i).style.setProperty("--y", y);
    $("f-" + i).textContent = parts[i][fixed ? 1 : 0];
    $("f-" + i).classList.toggle("hit", found.has(i));
    document.querySelectorAll(`.beam[data-i="${i}"]`).forEach(b => { b.style.setProperty("--x", x); b.style.setProperty("--y", y); b.classList.toggle("hit", found.has(i)); });
  });
  const c = place($("r-place")).y + 40, box = (x, y, w, t) => `<rect x="${x}" y="${y}" width="${w}" height="50" rx="10"/><text x="${x + w / 2}" y="${y + 32}" text-anchor="middle" stroke="none" fill="#9db0ae">${t}</text>`;
  $("wires").innerHTML = `<path d="M${W * .5} 80V${c}M${W * .5} ${c * .5}H${W * .24}V${c * .72}M${W * .5} ${c * .5}H${W * .76}V${c * .72}"/>` + box(W * .5 - 75, 36, 150, "Checkout") + box(W * .24 - 62, c * .5 + 34, 124, "Email") + box(W * .76 - 62, c * .5 + 34, 124, "Cache");
};
const say = text => {
  $("say").textContent = text || (fixed ? "All fixed. Try to break it again." : found.size === bugs.length ? "That's all five." : `${bugs.length - found.size} bugs left. Tap around to find ${found.size === bugs.length - 1 ? "it" : "them"}.`.replace("1 bugs", "1 bug"));
  $("view").lastElementChild.textContent = !open ? "See inside" : fixed || found.size === bugs.length ? "Close it" : "Keep looking";
};
const lift = i => {
  clearTimeout(timer);
  open = true;
  base = app.offsetWidth > app.offsetHeight ? 65 : 57;
  turn = { x: base, z: -38 };
  $("lab").classList.add("open");
  stack.classList.remove("live");
  if (app.contains(document.activeElement)) $("view").focus({ preventScroll: true });
  app.inert = true;
  $("box").hidden = true;
  document.querySelectorAll(".deep").forEach(d => { const k = +d.style.getPropertyValue("--k"); d.classList.toggle("dim", i < 3 && !fixed && k !== i + 1); });
  mark(); pose();
  say(i === undefined ? "Drag to turn it. Each beam runs from a bug to its cause." : bugs[i].text);
};
const fold = () => {
  clearTimeout(timer);
  open = false;
  $("lab").classList.remove("open");
  stack.classList.remove("live");
  app.inert = false;
  pose(); say();
};
$("view").onclick = () => open ? fold() : lift();
stage.addEventListener("pointerdown", e => {
  dragged = false;
  if (!open) return;
  clearTimeout(timer);
  const x = e.clientX, y = e.clientY, from = { ...turn };
  const move = m => {
    if (Math.abs(m.clientX - x) + Math.abs(m.clientY - y) > 6) dragged = true;
    if (!dragged) return;
    stack.classList.add("live");
    turn = { x: Math.max(30, Math.min(78, from.x - (m.pointerType === "touch" ? 0 : (m.clientY - y) * .15))), z: Math.max(-80, Math.min(10, from.z - (m.clientX - x) * .25)) };
    pose();
  };
  const end = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); };
  addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
});
stage.addEventListener("click", e => { if (open && !dragged && !app.contains(e.target)) fold(); });
addEventListener("resize", () => { mark(); pose(); });
const draw = () => {
  $("qty").textContent = String(qty).replace("-", "−");
  $("items").textContent = money((qty * UNIT_CENTS) / 100);
  $("total").textContent = money(totalFor(qty));
  $("place").disabled = fixed && orders > 0;
  $("place").textContent = fixed && orders > 0 ? "Order placed" : "Place order";
  $("orders").textContent = !orders ? "" : orders === 1 ? "1 order placed. Thank you." : orders + " orders placed. " + orders + " payments taken.";
};
const start = () => {
  found = new Set([0]); fixed = false; qty = 1; orders = 0; id = 1041;
  $("log").replaceChildren();
  log("GET /checkout 200");
  log("sum = 50.12, Math.ceil(sum) = 51.00", "bad");
  list(); draw(); mark(); fold();
};
$("minus").onclick = () => {
  if (fixed && qty <= 1) return log("qty stays at 1", "good");
  qty = Math.max(-9, qty - 1);
  const s = sumFor(qty), t = totalFor(qty);
  draw();
  log(fixed ? `qty = ${qty}, total = ${t.toFixed(2)}` : `qty = ${qty}, sum = ${s.toFixed(2)}, ceil = ${t.toFixed(2)}`, qty < 0 ? "bad" : "");
  if (qty < 0) find(1);
};
$("plus").onclick = () => {
  qty = Math.min(9, qty + 1);
  const s = sumFor(qty), t = totalFor(qty);
  draw();
  log(fixed ? `qty = ${qty}, total = ${t.toFixed(2)}` : `qty = ${qty}, sum = ${s.toFixed(2)}, ceil = ${t.toFixed(2)}`);
};
$("place").onclick = () => {
  orders++; id++;
  draw();
  log("POST /orders 201, order " + id);
  if (fixed) return log("idempotencyKey locked button", "good");
  if (qty === 0) { log("empty cart, billed $6.00 delivery", "bad"); find(3); }
  if (orders > 1) { log("duplicate cart, no idempotency key", "bad"); find(2); }
};
$("faint").onclick = () => {
  if (fixed) return log("WCAG contrast 7.1:1, passes", "good");
  log("WCAG contrast 1.6:1 (min 4.5:1)", "bad");
  find(4);
};
/* On a phone the button sits under the stack, so bring the stack back into view */
const show = () => {
  const r = stage.getBoundingClientRect(), off = r.top < 0 || r.bottom > innerHeight + 120;
  if (off) scrollTo({ top: scrollY + r.top - Math.max(16, (innerHeight - r.height - 120) / 2), behavior: still ? "auto" : "smooth" });
  return off;
};
$("next").onclick = () => {
  const moved = show();
  if (fixed) return start();
  if (found.size < bugs.length) { bugs.forEach((b, i) => found.add(i)); log(bugs.length + " bugs found"); list(); return lift(); }
  fixed = true; orders = 0; qty = Math.max(1, qty);
  list(); draw(); lift(); say("Each cause is fixed at its own layer.");
  timer = setTimeout(fold, still ? 0 : moved ? 4200 : 3200);
  ["total rounds to the cent", "qty stops at 1", "idempotency key prevents duplicates", "empty orders are blocked", "returns note meets WCAG AA"].forEach(t => log(t, "good"));
};
start();

/* Opening move: the stack starts apart, then closes into the checkout */
if (!still) {
  lift(0);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    if (open) timer = setTimeout(fold, 3000);
  }, { threshold: .45 }).observe(stage);
}
document.fonts?.ready.then(() => { mark(); pose(); });

/* With a mouse, the checkout leans toward the pointer and shows what is under it, as browser tools do */
if (matchMedia("(hover:hover)").matches) {
  const box = $("box");
  stage.addEventListener("pointermove", e => {
    if (open || still) return;
    const r = stage.getBoundingClientRect();
    stack.classList.add("live");
    stack.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 9 + "deg");
    stack.style.setProperty("--rx", ((e.clientY - r.top) / r.height - .5) * -7 + "deg");
  });
  app.addEventListener("pointerover", e => {
    const t = e.target.closest("[data-el]");
    box.hidden = !t || open;
    if (box.hidden) return;
    const q = place(t);
    box.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px`;
    box.firstChild.textContent = t.dataset.el + "  " + q.w + " × " + q.h;
  });
  stage.addEventListener("pointerleave", () => { box.hidden = true; if (!open) { stack.classList.remove("live"); pose(); } });
}
}
