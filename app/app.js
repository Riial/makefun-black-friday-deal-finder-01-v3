// FridayFinds — the deal finder itself: filtering, sorting, routing, rendering.
// Data lives in deals.js (DEALS, SOURCES, CHECKED). No network calls: every
// link out is a plain anchor to a store or a roundup page, never a fetch.
const $ = (sel, root) => (root || document).querySelector(sel);
const money = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const cut = d => Math.round((1 - d.sale / d.usual) * 100);
const saved = d => d.usual - d.sale;
const dealUrl = d => d.url || SOURCES[d.src].url;
const srcName = d => SOURCES[d.src].name;

function signalClass(sig) {
  return sig === "NEW LOW" ? "sig-new" : sig === "STRONG" ? "sig-strong" : "sig-routine";
}

function dealCard(d) {
  const code = d.code ? `<span class="code">Code: <b>${d.code}</b></span>` : "";
  const note = d.note ? `<p class="note">${d.note}</p>` : "";
  const compare = d.grp ? `<a class="compare-link" href="#/compare">Compare at ${d.al.length + 1} stores &rsaquo;</a>` : "";
  return `<article class="card" data-id="${d.id}">
    <div class="card-top"><span class="badge ${signalClass(d.sig)}">${d.sig}</span><span class="discount">-${cut(d)}%</span></div>
    <h3><a href="#/deal/${d.id}">${d.name}</a></h3>
    <p class="store">${d.store} &middot; ${d.cat}</p>
    <p class="price"><span class="sale">${money(d.sale)}</span> <s>${money(d.usual)}</s></p>
    <p class="save">You save ${money(saved(d))}</p>
    <p class="evidence">${d.ev}</p>
    ${code}${note}
    <div class="card-foot">
      <a class="view-deal" href="${dealUrl(d)}" target="_blank" rel="noopener">View deal &rarr;</a>
      ${compare}
    </div>
    <p class="checked">Checked ${CHECKED} &middot; Source: <a href="${SOURCES[d.src].url}" target="_blank" rel="noopener">${srcName(d)}</a></p>
  </article>`;
}

function statsBar(list) {
  const stores = new Set(list.map(d => d.store)).size;
  const total = list.reduce((a, d) => a + saved(d), 0);
  const newLow = list.filter(d => d.sig === "NEW LOW").length;
  const best = list.reduce((a, d) => (cut(d) > cut(a) ? d : a), list[0]);
  return `<section class="stats" aria-label="Totals">
    <div><b>${list.length}</b><span>verified deals</span></div>
    <div><b>${stores}</b><span>stores</span></div>
    <div><b>${money(total)}</b><span>total savings</span></div>
    <div><b>${newLow}</b><span>new lows</span></div>
    <div><b>-${cut(best)}%</b><span>biggest cut</span></div>
  </section>`;
}

function heroSpotlight() {
  const best = DEALS.reduce((a, d) => (cut(d) > cut(a) ? d : a), DEALS[0]);
  return `<section class="hero">
    <div class="hero-text">
      <p class="kicker">Black Friday &middot; checked this morning</p>
      <h2>Every deal on this page was checked today.</h2>
      <p>No stale prices, no made-up discounts. Each card shows the sale price, the usual price, the maths, when it was checked and where the price was read.</p>
    </div>
    <div class="hero-deal">
      <p class="kicker">Biggest cut today</p>
      <p class="hero-name">${best.name}</p>
      <p class="hero-price">${money(best.sale)} <s>${money(best.usual)}</s> <span class="discount">-${cut(best)}%</span></p>
      <p class="hero-store">${best.store} &middot; save ${money(saved(best))}</p>
      <a class="view-deal" href="${dealUrl(best)}" target="_blank" rel="noopener">View deal &rarr;</a>
    </div>
  </section>`;
}

function filterBar(state) {
  const cats = ["All", ...new Set(DEALS.map(d => d.cat))];
  const stores = ["All", ...new Set(DEALS.map(d => d.store))].sort();
  const catPills = cats.map(c => `<button class="pill${state.cat === c ? " active" : ""}" data-cat="${c}">${c}</button>`).join("");
  const storeOpts = stores.map(s => `<option${state.store === s ? " selected" : ""}>${s}</option>`).join("");
  return `<section class="filters" aria-label="Search and filters">
    <input id="q" type="search" placeholder="Search a product or brand&hellip;" value="${state.q}" aria-label="Search deals">
    <div class="pills" role="group" aria-label="Category">${catPills}</div>
    <div class="filter-row">
      <label>Store <select id="f-store">${storeOpts}</select></label>
      <label>Min. discount <select id="f-cut">
        ${[0, 20, 30, 40, 50].map(v => `<option value="${v}"${state.minCut === v ? " selected" : ""}>${v === 0 ? "Any" : v + "%+"}</option>`).join("")}
      </select></label>
      <label>Signal <select id="f-sig">
        ${["All", "NEW LOW", "STRONG", "ROUTINE"].map(v => `<option${state.sig === v ? " selected" : ""}>${v}</option>`).join("")}
      </select></label>
      <label>Sort <select id="f-sort">
        <option value="cut"${state.sort === "cut" ? " selected" : ""}>Biggest discount</option>
        <option value="save"${state.sort === "save" ? " selected" : ""}>Biggest saving</option>
        <option value="low"${state.sort === "low" ? " selected" : ""}>Lowest price</option>
        <option value="high"${state.sort === "high" ? " selected" : ""}>Highest price</option>
      </select></label>
    </div>
  </section>`;
}

function applyFilters(state) {
  let list = DEALS.filter(d =>
    (state.cat === "All" || d.cat === state.cat) &&
    (state.store === "All" || d.store === state.store) &&
    (state.sig === "All" || d.sig === state.sig) &&
    cut(d) >= state.minCut &&
    (!state.q || (d.name + " " + d.store).toLowerCase().includes(state.q.toLowerCase()))
  );
  const by = {
    cut: (a, b) => cut(b) - cut(a) || saved(b) - saved(a),
    save: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.sale - b.sale,
    high: (a, b) => b.sale - a.sale
  }[state.sort];
  return list.sort(by);
}

function listView(state) {
  const list = applyFilters(state);
  const grid = list.length
    ? `<div class="grid">${list.map(dealCard).join("")}</div>`
    : `<p class="empty">No deals match those filters. Loosen one and try again.</p>`;
  return `${heroSpotlight()}${statsBar(DEALS)}${filterBar(state)}
    <p class="count">${list.length} of ${DEALS.length} deals &middot; sorted by ${{ cut: "biggest discount", save: "biggest saving", low: "lowest price", high: "highest price" }[state.sort]}</p>
    ${grid}
    <p class="method">How this page works: every price was read this morning from the roundup named on its card. A NEW LOW is the lowest price that product has ever sold for; STRONG is a genuinely good price on a product worth buying; ROUTINE is a real cut, nothing special. Discounts are computed from the sale and usual prices shown, so the maths always adds up.</p>`;
}

function compareGroups() {
  const groups = {};
  DEALS.forEach(d => { if (d.grp) (groups[d.grp] = groups[d.grp] || []).push(d); });
  return Object.values(groups).map(members => {
    const main = members[0];
    const rows = [{ store: main.store, price: main.sale }, ...main.al]
      .sort((a, b) => a.price - b.price);
    const best = rows[0];
    const body = rows.map(r => `<tr${r.price === best.price ? ' class="best-row"' : ""}><td>${r.store}</td><td>${money(r.price)}</td><td>${r.price === best.price ? "Lowest" : "+" + money(r.price - best.price)}</td></tr>`).join("");
    return `<section class="compare-group">
      <h3>${main.name}</h3>
      <p class="compare-usual">Usual price ${money(main.usual)} &middot; best price saves ${money(main.usual - best.price)}</p>
      <table><thead><tr><th>Store</th><th>Price</th><th>vs lowest</th></tr></thead><tbody>${body}</tbody></table>
    </section>`;
  }).join("");
}

function compareView() {
  const n = Object.keys(DEALS.filter(d => d.grp).reduce((g, d) => (g[d.grp] = 1, g), {})).length;
  return `<section class="compare-page">
    <p><a href="#/">&larr; Back to all deals</a></p>
    <h2>Same product, different store</h2>
    <p>${n} products on this page are sold at more than one store. The cheapest price is marked; the gap is what you save by picking the right store.</p>
    ${compareGroups()}
  </section>`;
}

function detailView(id) {
  const d = DEALS.find(x => x.id === id);
  if (!d) return `<p class="empty">That deal is not on this page. <a href="#/">Back to all deals</a>.</p>`;
  const rows = d.al ? [{ store: d.store, price: d.sale }, ...d.al]
    .sort((a, b) => a.price - b.price)
    .map(r => `<tr${r.price === d.sale && r.store === d.store ? ' class="best-row"' : ""}><td>${r.store}</td><td>${money(r.price)}</td></tr>`).join("") : "";
  const compareTable = d.al ? `<h3>At other stores</h3><table><thead><tr><th>Store</th><th>Price</th></tr></thead><tbody>${rows}</tbody></table>` : "";
  return `<section class="detail">
    <p><a href="#/">&larr; Back to all deals</a></p>
    <span class="badge ${signalClass(d.sig)}">${d.sig}</span>
    <h2>${d.name}</h2>
    <p class="store">${d.store} &middot; ${d.cat}</p>
    <p class="price big"><span class="sale">${money(d.sale)}</span> <s>${money(d.usual)}</s> <span class="discount">-${cut(d)}%</span></p>
    <p class="save">You save ${money(saved(d))}</p>
    <p class="evidence">${d.ev}</p>
    ${d.code ? `<p>Use code <b>${d.code}</b> at checkout.</p>` : ""}
    ${d.note ? `<p class="note">${d.note}</p>` : ""}
    ${compareTable}
    <p><a class="view-deal" href="${dealUrl(d)}" target="_blank" rel="noopener">View deal at ${d.store} &rarr;</a></p>
    <p class="checked">Checked ${CHECKED} &middot; Price read at ${srcName(d)}: <a href="${SOURCES[d.src].url}" target="_blank" rel="noopener">${SOURCES[d.src].url}</a></p>
  </section>`;
}

const state = { q: "", cat: "All", store: "All", minCut: 0, sig: "All", sort: "cut" };

function render() {
  const hash = location.hash.replace(/^#\/?/, "");
  const view = $("#view");
  if (hash.startsWith("deal/")) { view.innerHTML = detailView(hash.slice(5)); return; }
  if (hash === "compare") { view.innerHTML = compareView(); return; }
  if (hash.startsWith("cat/")) state.cat = decodeURIComponent(hash.slice(4));
  view.innerHTML = listView(state);
  const q = $("#q");
  q.addEventListener("input", () => { state.q = q.value; rerenderGrid(); });
  if (!view.dataset.bound) {
    view.dataset.bound = "1";
    view.addEventListener("click", e => {
      const pill = e.target.closest(".pill");
      if (pill) { state.cat = pill.dataset.cat; render(); }
    });
  }
  ["f-store", "f-cut", "f-sig", "f-sort"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", () => {
      if (id === "f-store") state.store = el.value;
      if (id === "f-cut") state.minCut = Number(el.value);
      if (id === "f-sig") state.sig = el.value;
      if (id === "f-sort") state.sort = el.value;
      render();
    });
  });
}

function rerenderGrid() {
  const list = applyFilters(state);
  const grid = document.querySelector(".grid");
  const count = document.querySelector(".count");
  if (grid) grid.innerHTML = list.length ? list.map(dealCard).join("") : `<p class="empty">No deals match those filters. Loosen one and try again.</p>`;
  if (count) count.textContent = `${list.length} of ${DEALS.length} deals`;
}

window.addEventListener("hashchange", render);
render();
