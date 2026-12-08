/* ===== CampOil: setup ===== */
const YIELD = 0.88, KEY = "campoil-v2";
const CAMPUSES = ["Campus A", "Campus B"];
// [name, campus]
const VENDORS = [["Mummy Blossom Shop","Campus A"],["Mummy Nike Shop","Campus A"],["Cafe A","Campus A"],["Annex Cafe","Campus B"],
                 ["Mummy Destiny","Campus A"],["Mr Friday","Campus A"],["Cafe B","Campus A"],["Cliqueve","Campus A"]];
const HALLS = ["Purity Hall","Peace Hall","Guest House","Patient Hall","Progress Hall","Peculiar Hall"];
const STAGES = ["Filtering","Transesterification","Quality tested","Ready for sale"];
const DASH = { vendor: "vendor", collector: "collect", fleet: "fleet" };
const naira = n => "₦" + Math.round(n).toLocaleString();
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const seed = () => ({
  rate: 300, fuel: 950, pump: 1200, me: null,
  users: [
    { id: 1, name: "Demo Vendor", phone: "0800000001", pin: "1111", role: "vendor", org: "Mummy Blossom Shop", campus: "Campus A" },
    { id: 2, name: "Demo Collector", phone: "0800000002", pin: "2222", role: "collector", org: "Purity Hall", campus: "Campus A" },
    { id: 3, name: "Demo Fleet Officer", phone: "0800000003", pin: "3333", role: "fleet", org: "Campus Shuttle Unit", campus: "Campus A" },
  ],
  pickups: [
    { id: 1, vendor: "Mummy Blossom Shop", campus: "Campus A", liters: 50, status: "Pending", date: "2026-12-07", note: "Behind the shop" },
    { id: 2, vendor: "Cafe B", campus: "Campus B", liters: 100, status: "Collected", date: "2026-12-05", note: "" },
    { id: 3, vendor: "Mr Friday", campus: "Campus B", liters: 25, status: "Pending", date: "2026-12-07", note: "Side gate" },
    { id: 4, vendor: "Mummy Blossom Shop", campus: "Campus A", liters: 75, status: "Paid", date: "2026-11-28", note: "" },
    { id: 5, vendor: "Annex Cafe", campus: "Campus A", liters: 60, status: "Paid", date: "2026-11-25", note: "" },
  ],
  batches: [{ id: "BIO-001", input: 150, output: 132, stage: 3 }],
  orders: [{ id: 1, org: "Campus Shuttle Unit", campus: "Campus A", vehicle: "Shuttle Bus 01", liters: 40, price: 950, pump: 1200, status: "Delivered", date: "2026-12-03" }],
});
let S = JSON.parse(localStorage.getItem(KEY) || "null") || seed();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const me = () => S.users.find(u => u.id === S.me) || null;

function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2800);
}

/* ===== Loader: oil turns into fuel ===== */
(function () {
  const msgs = ["Collecting used oil...","Filtering out food bits...","Adding methanol and catalyst...","Turning oil into fuel...","Ready to roll!"];
  const fill = $("fuelFill"), wave = $("wave"), bar = $("loaderBar"), txt = $("loaderText");
  let p = 0;
  const id = setInterval(() => {
    p += 2.5; const y = 160 - (p / 100) * 130;
    fill.setAttribute("y", y + 8); wave.setAttribute("transform", `translate(0,${y})`);
    bar.style.width = p + "%"; txt.textContent = msgs[Math.min(Math.floor(p / 21), 4)];
    if (p >= 100) { clearInterval(id); setTimeout(() => $("loader").classList.add("done"), 400); }
  }, 70);
})();

/* ===== Numbers used in many places ===== */
const collectedOil = () => S.pickups.filter(p => p.status !== "Pending").reduce((s, p) => s + p.liters, 0);
const batchedOil = () => S.batches.reduce((s, b) => s + b.input, 0);
const stock = () => S.batches.filter(b => b.stage === 3).reduce((s, b) => s + b.output, 0) - S.orders.reduce((s, o) => s + o.liters, 0);

/* ===== Router ===== */
function route() {
  let page = location.hash.slice(1);
  if (!["home","auth","vendor","collect","fleet"].includes(page)) page = "home";
  const u = me();
  if (["vendor","collect","fleet"].includes(page) && (!u || DASH[u.role] !== page)) {
    if (u) { location.hash = "#" + DASH[u.role]; return; }
    toast("Please log in first."); location.hash = "#auth"; return;
  }
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("show", p.id === page));
  nav(page); render(); window.scrollTo(0, 0);
  if (page === "home") countUp();
}
window.addEventListener("hashchange", route);

function nav(page) {
  const u = me(), links = [["home","Home"]];
  links.push(u ? [DASH[u.role], "My dashboard"] : ["auth", "Log in / Sign up"]);
  $("navLinks").innerHTML = links.map(([h, t]) => `<a href="#${h}" class="${h === page ? "active" : ""}">${t}</a>`).join("") +
    (u ? `<span class="chip">${esc(u.org)}</span><button class="linkbtn" data-logout="1">Log out</button>` : "");
}

/* ===== Home counters ===== */
function countUp() {
  const t = { oil: collectedOil(), fuel: S.batches.reduce((s, b) => s + b.output, 0),
    paid: S.pickups.filter(p => p.status === "Paid").reduce((s, p) => s + p.liters * S.rate, 0) };
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = t[el.dataset.count], money = el.dataset.count === "paid", start = performance.now();
    (function tick(now) {
      const k = Math.min((now - start) / 1200, 1), v = target * (1 - Math.pow(1 - k, 3));
      el.textContent = money ? naira(v) : Math.round(v).toLocaleString();
      if (k < 1) requestAnimationFrame(tick);
    })(start);
  });
}

/* ===== Log in / Sign up ===== */
let signupRole = "vendor";
function roleFields() {
  const opt = a => a.map(x => `<option>${x}</option>`).join("");
  const campusSel = `<label>Campus <select id="campus">${opt(CAMPUSES)}</select></label>`;
  if (signupRole === "vendor") {
    $("roleFields").innerHTML = `<label>Your shop or cafe <select id="org">${opt(VENDORS.map(v => v[0]))}</select></label><p class="hint" id="campusHint"></p>`;
    const show = () => $("campusHint").textContent = "Located at " + VENDORS.find(v => v[0] === $("org").value)[1];
    $("org").onchange = show; show();
  } else if (signupRole === "collector") {
    $("roleFields").innerHTML = `<label>Your hall <select id="org">${opt(HALLS)}</select></label>${campusSel}`;
  } else {
    $("roleFields").innerHTML = `<label>Unit or department <input id="org" placeholder="e.g. Campus Shuttle Unit"></label>${campusSel}`;
  }
}
function login(u) { S.me = u.id; save(); location.hash = "#" + DASH[u.role]; if (location.hash === "#" + DASH[u.role]) route(); toast("Welcome, " + u.name.split(" ")[0] + "!"); }

document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[data-tab]").forEach(x => x.classList.toggle("on", x === b));
  $("loginBox").hidden = b.dataset.tab !== "login"; $("signupBox").hidden = b.dataset.tab !== "signup";
});
document.querySelectorAll("[data-role]").forEach(b => b.onclick = () => {
  signupRole = b.dataset.role;
  document.querySelectorAll("[data-role]").forEach(x => x.classList.toggle("on", x === b)); roleFields();
});
$("loginBtn").onclick = () => {
  const u = S.users.find(u => u.phone === $("lPhone").value.trim() && u.pin === $("lPin").value);
  u ? login(u) : toast("Phone number or PIN is wrong.");
};
document.querySelectorAll("[data-demo]").forEach(b => b.onclick = () => login(S.users.find(u => u.role === b.dataset.demo)));
$("signupBtn").onclick = () => {
  const name = $("sName").value.trim(), phone = $("sPhone").value.trim(), pin = $("sPin").value, org = $("org").value.trim();
  if (!name || !org) return toast("Please fill in your name and " + (signupRole === "fleet" ? "unit name." : "organisation."));
  if (!/^\d{7,15}$/.test(phone)) return toast("Enter a valid phone number (digits only).");
  if (!/^\d{4}$/.test(pin)) return toast("Your PIN must be 4 digits.");
  if (S.users.some(u => u.phone === phone)) return toast("That phone number already has an account. Log in instead.");
  const campus = signupRole === "vendor" ? VENDORS.find(v => v[0] === org)[1] : $("campus").value;
  const u = { id: Date.now(), name, phone, pin, role: signupRole, org, campus };
  S.users.push(u); login(u);
};
roleFields();

/* ===== Vendor ===== */
const litersNow = () => +$("size").value * Math.max(1, +$("qty").value || 1);
const showEstimate = () => $("estimate").textContent = litersNow() + " L = " + naira(litersNow() * S.rate);
["size", "qty"].forEach(id => $(id).addEventListener("input", showEstimate));
$("requestBtn").onclick = () => {
  if (!$("filtered").checked) return toast("Please filter the oil first, then tick the box.");
  const u = me();
  S.pickups.push({ id: Date.now(), vendor: u.org, campus: u.campus, liters: litersNow(), status: "Pending", date: new Date().toISOString().slice(0, 10), note: $("note").value.trim() });
  $("filtered").checked = false; $("note").value = ""; save(); render(); toast("Pickup requested. A collection team will come to you.");
};
function renderVendor() {
  const u = me(); if (!u || u.role !== "vendor") return;
  $("vendorName").textContent = u.org + " · " + u.campus;
  const mine = S.pickups.filter(p => p.vendor === u.org).sort((a, b) => b.date.localeCompare(a.date));
  $("vSupplied").textContent = mine.filter(p => p.status !== "Pending").reduce((s, p) => s + p.liters, 0) + " L";
  $("vPending").textContent = naira(mine.filter(p => p.status === "Collected").reduce((s, p) => s + p.liters * S.rate, 0));
  $("vEarned").textContent = naira(mine.filter(p => p.status === "Paid").reduce((s, p) => s + p.liters * S.rate, 0));
  $("vendorRows").innerHTML = mine.map(p => `<tr><td>${p.date}</td><td>${p.liters} L</td><td><span class="pill ${p.status}">${p.status}</span></td><td>${naira(p.liters * S.rate)}</td></tr>`).join("");
  showEstimate();
}

/* ===== Collection team ===== */
function renderCollect() {
  const u = me(); if (!u || u.role !== "collector") return;
  $("collectName").textContent = u.org + " · " + u.campus;
  const pending = S.pickups.filter(p => p.status === "Pending");
  $("aWaiting").textContent = pending.reduce((s, p) => s + p.liters, 0) + " L";
  $("aStock").textContent = stock() + " L";
  $("aOpen").textContent = S.orders.filter(o => o.status !== "Delivered").length;
  $("rate").value = S.rate; $("fuel").value = S.fuel; $("pump").value = S.pump;

  $("queue").innerHTML = pending.length ? CAMPUSES.filter(c => pending.some(p => p.campus === c)).map(c => `<div class="zone"><h4>${c}</h4>${
    pending.filter(p => p.campus === c).map(p => `<div class="item"><span>${esc(p.vendor)}<br><small>${p.liters} L${p.note ? " · " + esc(p.note) : ""}</small></span><button class="btn navy small" data-collect="${p.id}">Collected</button></div>`).join("")}</div>`).join("")
    : `<p class="empty">No pickups waiting. New vendor requests show up here.</p>`;

  const toPay = S.pickups.filter(p => p.status === "Collected");
  $("payouts").innerHTML = toPay.length ? toPay.map(p => `<div class="pay"><span>${esc(p.vendor)} · ${p.liters} L · <b>${naira(p.liters * S.rate)}</b></span><button class="btn gold small" data-pay="${p.id}">Mark paid</button></div>`).join("")
    : `<p class="empty">Nobody is waiting for payment.</p>`;

  $("oilReady").textContent = "Collected oil not yet in a batch: " + (collectedOil() - batchedOil()) + " L";
  $("batches").innerHTML = S.batches.slice().reverse().map(b => `<div class="batch"><header><b>${b.id}</b><span>${b.input} L oil → <b>${b.output} L biodiesel</b></span></header>
    <div class="track">${STAGES.map((s, i) => `<span class="${i <= b.stage ? "on" : ""}">${s}</span>`).join("")}</div>
    ${b.stage < 3 ? `<button class="btn navy small" data-next="${b.id}">Move to next stage</button>` : ""}</div>`).join("");

  const orders = S.orders.slice().reverse();
  $("orderQueue").innerHTML = orders.length ? orders.map(o => `<div class="pay"><span>${esc(o.org)} · ${esc(o.vehicle)} · ${o.liters} L → ${o.campus} · <b>${naira(o.liters * o.price)}</b> <span class="pill ${o.status}">${o.status}</span></span>
    ${o.status === "Requested" ? `<button class="btn gold small" data-approve="${o.id}">Approve</button>` : o.status === "Approved" ? `<button class="btn navy small" data-deliver="${o.id}">Mark delivered</button>` : ""}</div>`).join("")
    : `<p class="empty">No fleet orders yet.</p>`;
}
$("newBatch").onclick = () => {
  const l = Math.round(+$("batchL").value), room = collectedOil() - batchedOil();
  if (!l || l < 1) return toast("Type how many litres of oil go into the batch.");
  if (l > room) return toast("Only " + room + " L of collected oil is free. Collect more pickups first.");
  S.batches.push({ id: "BIO-" + String(S.batches.length + 1).padStart(3, "0"), input: l, output: Math.round(l * YIELD), stage: 0 });
  $("batchL").value = ""; save(); render(); toast("Batch started. Expect " + Math.round(l * YIELD) + " L of biodiesel.");
};
[["rate", 300], ["fuel", 950], ["pump", 1200]].forEach(([k, d]) => $(k).onchange = e => { S[k] = +e.target.value || d; save(); render(); });
$("resetBtn").onclick = () => { const keep = S.me; S = seed(); S.me = keep; save(); render(); toast("Demo data reset."); };

/* ===== Shuttle fleet ===== */
const orderLit = () => Math.max(0, Math.round(+$("oLit").value || 0));
const showCost = () => $("oCost").innerHTML = `${orderLit()} L × ${naira(S.fuel)} = <b>${naira(orderLit() * S.fuel)}</b> (saves ${naira(orderLit() * (S.pump - S.fuel))} vs pump diesel)`;
$("oLit").addEventListener("input", showCost);
$("orderBtn").onclick = () => {
  const l = orderLit(), v = $("oVeh").value.trim(), u = me();
  if (!l) return toast("Enter how many litres you need.");
  if (!v) return toast("Tell us which vehicle the fuel is for.");
  if (l > stock()) return toast("Only " + stock() + " L is in stock right now. Try a smaller order.");
  S.orders.push({ id: Date.now(), org: u.org, campus: $("oWhere").value, vehicle: v, liters: l, price: S.fuel, pump: S.pump, status: "Requested", date: new Date().toISOString().slice(0, 10) });
  save(); render(); toast("Order sent. The collection team will approve it soon.");
};
function renderFleet() {
  const u = me(); if (!u || u.role !== "fleet") return;
  $("fleetName").textContent = u.org + " · " + u.campus;
  const mine = S.orders.filter(o => o.org === u.org).sort((a, b) => b.id - a.id);
  $("fStock").textContent = stock() + " L";
  $("fPrice").textContent = naira(S.fuel) + " vs " + naira(S.pump);
  $("fSaved").textContent = naira(mine.filter(o => o.status === "Delivered").reduce((s, o) => s + o.liters * (o.pump - o.price), 0));
  $("orderRows").innerHTML = mine.length ? mine.map(o => `<tr><td>${o.date}</td><td>${esc(o.vehicle)}</td><td>${o.liters} L</td><td>${naira(o.liters * o.price)}</td><td><span class="pill ${o.status}">${o.status}</span></td></tr>`).join("")
    : `<tr><td colspan="5" class="empty">No orders yet. Place your first one above.</td></tr>`;
  showCost();
}

/* ===== Buttons inside lists ===== */
document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.logout) { S.me = null; save(); location.hash = "#home"; route(); return toast("Logged out."); }
  if (d.collect) { S.pickups.find(p => p.id == d.collect).status = "Collected"; toast("Marked as collected."); }
  else if (d.pay) { S.pickups.find(p => p.id == d.pay).status = "Paid"; toast("Payment recorded."); }
  else if (d.next) { const b = S.batches.find(b => b.id === d.next); b.stage++; toast(b.stage === 3 ? "Biodiesel is ready for the fleet!" : "Batch moved to " + STAGES[b.stage] + "."); }
  else if (d.approve) { S.orders.find(o => o.id == d.approve).status = "Approved"; toast("Order approved."); }
  else if (d.deliver) { S.orders.find(o => o.id == d.deliver).status = "Delivered"; toast("Order delivered."); }
  else return;
  save(); render();
});

function render() { renderVendor(); renderCollect(); renderFleet(); }
route();
