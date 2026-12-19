// Helpers compartidos por host (index.html) y jugadores (play.html)
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

const DEVICE = (() => {
  let d = store.get("device");
  if (!d) { d = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now(); store.set("device", d); }
  return d;
})();

async function api(body) {
  const r = await fetch("/api", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Algo falló, probá de nuevo");
  return j;
}

// Pide el estado cada 1,5 s y llama a cb solo cuando cambia. Devuelve una función para forzar refresco.
function poll(room, cb) {
  let last = "", busy = false;
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      const r = await fetch(`/api?room=${encodeURIComponent(room)}&device=${encodeURIComponent(DEVICE)}`, { cache: "no-store" });
      const txt = await r.text();
      if (txt !== last) { last = txt; const j = JSON.parse(txt); cb(r.ok ? j : { error: j.error || "Error" }); }
    } catch {}
    busy = false;
  };
  tick();
  setInterval(tick, 1500);
  return () => { last = ""; busy = false; tick(); };
}

function winnersOf(t) {
  const max = t[0]?.[1] || 0;
  return { max, names: t.filter((x) => x[1] === max).map((x) => x[0]) };
}

function barsHTML(t) {
  const { max } = winnersOf(t);
  return `<div style="--d:.1s">${t.map(([n, c], i) => `<div class="bar rowin ${c === max ? "win" : ""}" style="--i:${i}"><span>${esc(n)}</span><div class="track"><div class="fill" style="width:${((c / (max || 1)) * 100).toFixed(0)}%"></div></div><span>${c}</span></div>`).join("")}</div>`;
}

function revealHTML(s) {
  const t = s.tally || [];
  const { max, names } = winnersOf(t);
  return `${max ? `<p class="lbl lblin" style="--d:1s">${names.length > 1 ? "Empate entre" : "Ganó"}</p><div class="big winner pop" style="--d:1.1s">${names.map(esc).join(" y ")}</div>` : "<p>Nadie votó.</p>"}
  ${barsHTML(t)}
  <p class="who">${t.reduce((a, x) => a + x[1], 0)} votos</p>
  ${s.detail ? `<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Quién votó a quién</summary>${s.detail.map(([a, b]) => `<div class="who"><b>${esc(a)}</b> → ${esc(b)}</div>`).join("")}</details>` : ""}`;
}

function endHTML(s) {
  const pts = {};
  (s.history || []).forEach((h) => h.tally.forEach(([n, c]) => (pts[n] = (pts[n] || 0) + c)));
  const rank = Object.entries(pts).sort((a, b) => b[1] - a[1]);
  return `<p class="lbl">El más votado de la oficina</p>
  <div class="big winner pop" style="--d:.6s">${esc(rank[0]?.[0] || "—")}</div>
  ${barsHTML(rank)}
  <p class="lbl" style="margin-top:24px">Títulos de la partida</p>
  ${(s.history || []).map((h) => { const w = winnersOf(h.tally); return `<div class="medal"><div>${esc(h.q)}<small>${w.max ? w.names.map(esc).join(" y ") : "Sin votos"}</small></div><b>${w.max}</b></div>`; }).join("")}`;
}

// ---- Modo cifras ----
// Sin unidad se asume un año: se muestra sin separador de miles.
const fmt = (n, u = "x") => (u ? Number(n).toLocaleString("es-AR", { maximumFractionDigits: 3 }) : String(n));
function parseNum(t) {
  t = String(t).trim().replace(/\s/g, "");
  if (!t) return NaN;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  return Number(t);
}
function revealNumHTML(s) {
  const r = s.results || [], best = r.filter((x) => x.rank === 0).map((x) => x.name);
  return `<p class="lbl">Respuesta correcta</p><div class="big winner" style="color:var(--blue)"><span data-to="${Number(s.answer)}" data-u="${esc(s.unit)}">${fmt(s.answer, s.unit)}</span> ${esc(s.unit)}</div>
  ${r.length ? `<p class="lbl lblin" style="--d:1.6s">${best.length > 1 ? "Los que más cerca estuvieron" : "El que más cerca estuvo"}</p><div class="big winner pop" style="--d:1.7s">${best.map(esc).join(" y ")}</div>` : "<p>Nadie respondió.</p>"}
  <div style="--d:2.3s">${r.map((x, i) => `<div class="medal rowin ${x.rank === 0 ? "win" : ""}" style="--i:${i}"><div><b>${esc(x.name)}</b> dijo ${fmt(x.value, s.unit)}<small>${x.diff === 0 ? "Exacto" : "Le erró por " + fmt(x.diff)}</small></div><b>${x.pts ? "+" + x.pts : ""}</b></div>`).join("")}</div>`;
}
function endNumHTML(s) {
  const rk = s.scores || [], w = winnersOf(rk);
  return `<p class="lbl">${w.names.length > 1 ? "Ganadores" : "Ganador"}</p>
  <div class="big winner pop" style="--d:.6s">${w.max ? w.names.map(esc).join(" y ") : "—"}</div>
  ${barsHTML(rk)}
  <p class="who">Más cerca 3 puntos, segundo 2, tercero 1. Respuesta exacta suma 2 más.</p>`;
}
const revealAny = (s) => (s.mode === "cifras" ? revealNumHTML(s) : revealHTML(s));
const endAny = (s) => (s.mode === "cifras" ? endNumHTML(s) : endHTML(s));

// ---- Efectos ----
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function confetti(n = 80) {
  if (calm()) return;
  const cols = ["#ff4d2e", "#2b59ff", "#ffd23f", "#17171c", "#ffffff", "#19c37d"];
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i");
    e.className = "confetti";
    e.style.cssText = `left:${Math.random() * 100}vw;background:${cols[i % cols.length]};--x:${(Math.random() - 0.5) * 30}vw;--r:${Math.random() * 1080 - 540}deg;animation-duration:${1.8 + Math.random() * 1.8}s;animation-delay:${Math.random() * 0.6}s;border-radius:${i % 3 ? 2 : 50}%`;
    e.addEventListener("animationend", () => e.remove());
    document.body.appendChild(e);
  }
}
function tick(el) {
  const to = +el.dataset.to, u = el.dataset.u, int = Number.isInteger(to), t0 = performance.now(), dur = 1300;
  if (calm()) return;
  const step = (t) => {
    const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(k < 1 ? (int ? Math.round(to * e) : Math.round(to * e * 10) / 10) : to, u);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// Se llama después de cada render. Las animaciones de entrada solo corren cuando cambia la fase o la pregunta.
let _key = null, _n = -1;
function fx(app, S, onlyIfMine) {
  if (!S || S.error) return;
  const fresh = S.key !== _key;
  _key = S.key;
  app.classList.toggle("enter", fresh);
  const c = app.querySelector(".count");
  if (c && !fresh && S.voted.length !== _n) c.classList.add("bump");
  _n = S.voted?.length ?? -1;
  if (!fresh) return;
  app.querySelectorAll("[data-to]").forEach(tick);
  let winners = [];
  if (S.phase === "reveal") winners = S.mode === "cifras" ? (S.results || []).filter((x) => x.rank === 0).map((x) => x.name) : winnersOf(S.tally || []).names;
  if (S.phase === "end") winners = S.mode === "cifras" ? winnersOf(S.scores || []).names : ["*"];
  if (!winners.length || (onlyIfMine && S.phase === "reveal" && !winners.includes(S.me))) return;
  setTimeout(() => confetti(S.phase === "end" ? 160 : 70), S.phase === "end" ? 600 : S.mode === "cifras" ? 1700 : 1100);
}
