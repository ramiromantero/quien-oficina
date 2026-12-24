import { getStore } from "@netlify/blobs";

// Cada jugador elige su nombre al entrar; no hay lista fija.
const MAX_PLAYERS = 40;
const cleanName = (n) => String(n || "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);

const LEVELS = [
  {
    "name": "Nivel 1 · Tranqui",
    "qs": [
      "¿Quién es el mejor compañero/a?",
      "¿Quién es el alma de la oficina?",
      "¿Quién merece el premio revelación 2026?",
      "¿Quién es el más polifuncional?",
      "¿Quién tiene más paciencia con sus compañeros?",
      "¿A quién le confiarías todos tus ahorros?",
      "¿Quién pasó más tiempo neto en la oficina en 2026?",
      "¿Con quién de la oficina te irías de vacaciones?",
      "¿Quién es el más competitivo?",
      "¿Quién es el más delicado?"
    ]
  },
  {
    "name": "Nivel 2 · Divertidas",
    "qs": [
      "¿Quién usa más palabras en inglés innecesariamente?",
      "¿Quién es el más probable que llegue tarde?",
      "¿Quién se pone más nervioso cuando algo sale mal?",
      "¿Quién tiene más cambios de humor durante la rueda?",
      "¿Quién se queja más durante el día?",
      "¿Quién dice «ahí lo veo» y nunca lo ve?",
      "¿Quién es el más probable que mande una captura al chat equivocado?",
      "¿Quién es el más probable que conteste mal un mail y después se arrepienta?",
      "¿Quién es el más probable que discuta con un cliente?",
      "¿Quién se entera primero de todos los chismes?",
      "¿Quién sabe más internas de la empresa?"
    ]
  },
  {
    "name": "Nivel 3 · Empieza la polémica",
    "qs": [
      "¿Quién se toma todo demasiado personal?",
      "¿Quién es el más calentón?",
      "¿Quién se hace más el ocupado?",
      "¿Quién tiene más cara de estar ocupado cuando no está haciendo nada?",
      "¿Quién tiene más capacidad de hacer sociales en vez de trabajar?",
      "¿Quién trabaja más?",
      "¿Quién parece que trabaja más?",
      "¿Quién tiene más capacidad de vender humo?",
      "¿Quién tiene más ego?",
      "¿Quién se cree jefe sin serlo?",
      "¿Quién se toma más libertades con el jefe?",
      "¿Quién tiene más privilegios en la oficina?"
    ]
  },
  {
    "name": "Nivel 4 · Picantes",
    "qs": [
      "¿Quién es el más borracho?",
      "¿Quién de la oficina tiene más levante?",
      "¿Quién tiene más pinta de tener una doble vida?",
      "¿Quién tiene más chances de casarse por plata?",
      "¿Quién se hace el inocente y es el peor de todos?",
      "¿Quién sería capaz de chamuyarse a un cliente?",
      "¿Quién es el más gato fuera del horario laboral?"
    ]
  }
];

// Sets de preguntas por tipo de grupo. "oficina" es la lista original.
const SETS = {
  oficina: LEVELS,
  amigos: [
  {
    "name": "Nivel 1 · Tranqui",
    "qs": [
      "¿Quién es el mejor para pedirle un favor?",
      "¿Quién es el alma del grupo?",
      "¿Quién organiza siempre las juntadas?",
      "¿Quién da los mejores consejos?",
      "¿A quién llamarías a las 3 de la mañana si tenés un problema?",
      "¿Con quién te irías de viaje un mes?",
      "¿Quién es el más competitivo?",
      "¿Quién cocina mejor?",
      "¿Quién tiene la mejor casa para juntarse?",
      "¿Quién cambió más desde que nos conocemos?"
    ]
  },
  {
    "name": "Nivel 2 · Divertidas",
    "qs": [
      "¿Quién es el más probable que llegue tarde?",
      "¿Quién clava el visto más seguido?",
      "¿Quién dice «estoy llegando» y todavía no salió?",
      "¿Quién se baja de los planes a último momento?",
      "¿Quién manda los audios más largos?",
      "¿Quién es el más probable que mande una captura al chat equivocado?",
      "¿Quién se entera primero de todos los chismes?",
      "¿Quién se queja más?",
      "¿Quién saca fotos y nunca las pasa?",
      "¿Quién es el peor eligiendo dónde comer?"
    ]
  },
  {
    "name": "Nivel 3 · Empieza la polémica",
    "qs": [
      "¿Quién se toma todo demasiado personal?",
      "¿Quién es el más calentón?",
      "¿Quién es el más rata a la hora de dividir la cuenta?",
      "¿Quién debe plata y se hace el distraído?",
      "¿Quién tiene más ego?",
      "¿Quién tiene más capacidad de vender humo?",
      "¿Quién desaparece cuando se pone de novio/a?",
      "¿Quién opina de todo sin saber?",
      "¿Quién es el peor perdedor?",
      "¿Quién cuenta los secretos que le confían?"
    ]
  },
  {
    "name": "Nivel 4 · Picantes",
    "qs": [
      "¿Quién es el más borracho?",
      "¿Quién tiene más levante?",
      "¿Quién tiene más pinta de tener una doble vida?",
      "¿Quién tiene más chances de casarse por plata?",
      "¿Quién se hace el inocente y es el peor de todos?",
      "¿Quién volvería con su ex?",
      "¿Quién es el más gato cuando sale de noche?",
      "¿Quién tiene el peor gusto para elegir pareja?"
    ]
  }
],
  familia: [
  {
    "name": "Nivel 1 · Tranqui",
    "qs": [
      "¿Quién es el alma de la familia?",
      "¿Quién cocina mejor?",
      "¿Quién da los mejores abrazos?",
      "¿Quién da los mejores consejos?",
      "¿A quién llamarías primero si tenés un problema?",
      "¿Quién organiza siempre las reuniones familiares?",
      "¿Quién tiene más paciencia?",
      "¿Quién es el más generoso?",
      "¿Con quién te irías de vacaciones?",
      "¿Quién hace los mejores regalos?"
    ]
  },
  {
    "name": "Nivel 2 · Divertidas",
    "qs": [
      "¿Quién llega siempre tarde a los almuerzos?",
      "¿Quién cuenta siempre la misma anécdota?",
      "¿Quién manda más cadenas y memes al grupo?",
      "¿Quién se duerme primero en la sobremesa?",
      "¿Quién pierde siempre las llaves o el celular?",
      "¿Quién saca más fotos en las reuniones?",
      "¿Quién se entera primero de todos los chismes?",
      "¿Quién se lleva peor con la tecnología?",
      "¿Quién se queja más?",
      "¿Quién se sirve siempre la porción más grande?"
    ]
  },
  {
    "name": "Nivel 3 · Empieza la polémica",
    "qs": [
      "¿Quién es el favorito de la familia?",
      "¿Quién es el más cabeza dura?",
      "¿Quién se toma todo demasiado personal?",
      "¿Quién es el más calentón?",
      "¿Quién nunca lava los platos?",
      "¿Quién es el peor perdedor en los juegos de mesa?",
      "¿Quién opina de todo sin que le pregunten?",
      "¿Quién es el más mandón?",
      "¿Quién se hace el que no escucha cuando hay que ayudar?",
      "¿Quién arranca siempre las discusiones en la mesa?"
    ]
  },
  {
    "name": "Nivel 4 · Picantes",
    "qs": [
      "¿Quién es el más probable que se pase de copas en una fiesta?",
      "¿Quién fue el más rebelde de joven?",
      "¿Quién tiene más secretos guardados?",
      "¿Quién se hace el inocente y es el peor de todos?",
      "¿Quién es el más tacaño?",
      "¿Quién sería capaz de quedarse con toda la herencia?",
      "¿Quién es el más chusma?",
      "¿Quién miente peor?"
    ]
  }
]
};
const setOf = (g) => (Object.hasOwn(SETS, g) ? g : "oficina");

const NUMS = [
  {
    "q": "¿En qué año se inauguró el Obelisco de Buenos Aires?",
    "a": 1936,
    "u": ""
  },
  {
    "q": "¿Cuántos metros mide el Obelisco?",
    "a": 67.5,
    "u": "metros"
  },
  {
    "q": "¿Cuántos huesos tiene el cuerpo humano adulto?",
    "a": 206,
    "u": "huesos"
  },
  {
    "q": "¿Cuántos metros mide la Torre Eiffel, con antena?",
    "a": 330,
    "u": "metros"
  },
  {
    "q": "¿A cuántos kilómetros está la Luna de la Tierra, en promedio?",
    "a": 384400,
    "u": "km"
  },
  {
    "q": "¿En qué año cayó el Muro de Berlín?",
    "a": 1989,
    "u": ""
  },
  {
    "q": "¿Cuántos goles hizo Messi en el año 2012, su récord en un año calendario?",
    "a": 91,
    "u": "goles"
  },
  {
    "q": "¿Cuántas teclas tiene un piano estándar?",
    "a": 88,
    "u": "teclas"
  },
  {
    "q": "¿Cuántos metros mide el Aconcagua?",
    "a": 6961,
    "u": "metros"
  },
  {
    "q": "¿Cuántos metros mide el Everest?",
    "a": 8849,
    "u": "metros"
  },
  {
    "q": "¿Cuántos segundos tiene un día?",
    "a": 86400,
    "u": "segundos"
  },
  {
    "q": "¿Cuántos elementos tiene la tabla periódica?",
    "a": 118,
    "u": "elementos"
  },
  {
    "q": "¿Cuántos kilómetros se corren en una maratón?",
    "a": 42.195,
    "u": "km"
  },
  {
    "q": "¿En qué año se hundió el Titanic?",
    "a": 1912,
    "u": ""
  },
  {
    "q": "¿Cuántos años duró la Guerra de los Cien Años?",
    "a": 116,
    "u": "años"
  },
  {
    "q": "¿Cuántas fichas tiene un juego de dominó clásico?",
    "a": 28,
    "u": "fichas"
  },
  {
    "q": "¿Cuántos kilómetros mide la Gran Muralla China?",
    "a": 21196,
    "u": "km"
  },
  {
    "q": "¿En qué año fundó Juan de Garay la ciudad de Buenos Aires?",
    "a": 1580,
    "u": ""
  },
  {
    "q": "¿Cuántos goles hizo Maradona con la Selección mayor?",
    "a": 34,
    "u": "goles"
  },
  {
    "q": "¿Cuántos escalones hay hasta la cima de la Torre Eiffel?",
    "a": 1665,
    "u": "escalones"
  },
  {
    "q": "¿Cuántos días tarda Marte en dar una vuelta al Sol?",
    "a": 687,
    "u": "días"
  },
  {
    "q": "¿En qué año se estrenó la primera Toy Story?",
    "a": 1995,
    "u": ""
  },
  {
    "q": "¿Cuántos años vivió la reina Isabel II?",
    "a": 96,
    "u": "años"
  },
  {
    "q": "¿En qué año salió a la venta el primer iPhone?",
    "a": 2007,
    "u": ""
  },
  {
    "q": "¿Cuántos kilos pesa el trofeo de la Copa del Mundo?",
    "a": 6.175,
    "u": "kg"
  },
  {
    "q": "¿En qué año se jugó el primer Mundial de fútbol?",
    "a": 1930,
    "u": ""
  },
  {
    "q": "¿Cuántos Oscar ganó la película Titanic?",
    "a": 11,
    "u": "Oscar"
  },
  {
    "q": "¿A cuántos km/h viaja el sonido en el aire, a 20 °C?",
    "a": 1235,
    "u": "km/h"
  },
  {
    "q": "¿Cuántos episodios tiene la serie Friends?",
    "a": 236,
    "u": "episodios"
  },
  {
    "q": "¿En qué año se sancionó la Constitución Argentina?",
    "a": 1853,
    "u": ""
  },
  {
    "q": "¿Cuántos kilómetros de diámetro tiene la Tierra en el ecuador?",
    "a": 12756,
    "u": "km"
  },
  {
    "q": "¿Cuántas casillas tiene el tablero del Monopoly?",
    "a": 40,
    "u": "casillas"
  },
  {
    "q": "¿Cuántos cuadraditos de color tiene un cubo Rubik clásico?",
    "a": 54,
    "u": "cuadraditos"
  },
  {
    "q": "¿Cuántos goles hizo Argentina en el Mundial de Qatar 2022, sin contar penales de las definiciones?",
    "a": 15,
    "u": "goles"
  },
  {
    "q": "¿Cuántos dientes tiene un adulto, contando las muelas de juicio?",
    "a": 32,
    "u": "dientes"
  }
];

const toNum = (t) => {
  t = String(t).trim().replace(/\s/g, "");
  if (!t) return NaN;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  return Number(t);
};
// "pregunta | respuesta unidad"
const parseNumQ = (line) => {
  const i = line.lastIndexOf("|");
  if (i < 0) return null;
  const q = cleanQ(line.slice(0, i));
  const m = line.slice(i + 1).trim().match(/^(-?[\d.,]+)\s*(.*)$/);
  const a = m ? toNum(m[1]) : NaN;
  return q && Number.isFinite(a) ? { q, a, u: m[2].slice(0, 20) } : null;
};
// Más cerca 3 puntos, segundo 2, tercero 1; exacto suma 2 más. Empates comparten puesto.
const rank = (votes, a) => {
  const r = votes
    .map((v) => ({ name: v.voter, value: v.to, diff: Math.round(Math.abs(v.to - a) * 1000) / 1000 }))
    .sort((x, y) => x.diff - y.diff);
  let pos = -1, last = null;
  for (const x of r) {
    if (x.diff !== last) { pos++; last = x.diff; }
    x.rank = pos;
    x.pts = Math.max(3 - pos, 0) + (x.diff === 0 ? 2 : 0);
  }
  return r;
};
const totals = (history) => {
  const t = {};
  history.forEach((h) => (h.results || []).forEach((x) => (t[x.name] = (t[x.name] || 0) + x.pts)));
  return Object.entries(t).sort((a, b) => b[1] - a[1]);
};

const db = () => getStore({ name: "quien-oficina", consistency: "strong" });
const J = (d, status = 200) =>
  Response.json(d, { status, headers: { "cache-control": "no-store" } });
const err = (msg, status = 400) => J({ error: msg }, status);

const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const newCode = () =>
  Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[(Math.random() * 24) | 0]).join("");
// Si el host cargó su lista, se juega con esa; si no, con los niveles elegidos, en orden.
const pickQs = (levels, custom, group) =>
  custom.length
    ? custom.map((q) => ({ q, lv: null }))
    : SETS[setOf(group)].flatMap((L, i) => (levels.includes(i + 1) ? L.qs.map((q) => ({ q, lv: L.name })) : []));
const cleanQ = (q) => String(q).replace(/^\s*(?:[-*•]+|\d+\s*[.)\-:])\s*/, "").trim().slice(0, 200);

const kState = (r) => `r/${r}/state`;
const kPlayer = (r, n) => `r/${r}/p/${encodeURIComponent(n)}`;
const vk = (s) => `${s.game}.${s.qi}.${s.round}`;
const kVotes = (r, s) => `r/${r}/v/${vk(s)}/`;

async function getPlayers(store, room) {
  const { blobs } = await store.list({ prefix: `r/${room}/p/` });
  return Promise.all(
    blobs.map(async (b) => ({
      name: decodeURIComponent(b.key.split("/").pop()),
      ...(await store.get(b.key, { type: "json" })),
    }))
  );
}

async function getVotes(store, room, s) {
  const { blobs } = await store.list({ prefix: kVotes(room, s) });
  return Promise.all(
    blobs.map(async (b) => ({
      voter: decodeURIComponent(b.key.split("/").pop()),
      ...(await store.get(b.key, { type: "json" })),
    }))
  );
}

const tally = (votes) => {
  const t = {};
  votes.forEach((v) => (t[v.to] = (t[v.to] || 0) + 1));
  return Object.entries(t).sort((a, b) => b[1] - a[1]);
};

export default async (req) => {
  const store = db();
  const url = new URL(req.url);

  if (req.method === "GET") {
    const room = (url.searchParams.get("room") || "").toUpperCase();
    const device = url.searchParams.get("device") || "";
    const s = await store.get(kState(room), { type: "json" });
    if (!s) return err("No existe esa sala", 404);
    const [players, votes] = await Promise.all([
      getPlayers(store, room),
      s.phase === "vote" || s.phase === "reveal" ? getVotes(store, room, s) : [],
    ]);
    const me = players.find((p) => p.device === device)?.name || null;
    const out = {
      room,
      phase: s.phase,
      qi: s.qi,
      total: s.qs.length,
      q: s.qs[s.qi] ?? null,
      level: s.lv?.[s.qi] ?? null,
      names: players.map((p) => p.name),
      secret: s.secret,
      selfVote: s.selfVote,
      players: players.map((p) => p.name),
      me,
      voted: votes.map((v) => v.voter),
      myVote: votes.find((v) => v.voter === me)?.to ?? null,
      key: `${s.phase}.${vk(s)}`,
    };
    out.mode = s.mode || "votacion";
    if (out.mode === "cifras") {
      out.unit = s.ans[s.qi]?.u || "";
      if (s.phase === "reveal") {
        out.answer = s.ans[s.qi].a;
        out.results = rank(votes, out.answer);
      }
      if (s.phase === "end") out.scores = totals(s.history);
    } else if (s.phase === "reveal") {
      out.tally = tally(votes);
      if (!s.secret) out.detail = votes.map((v) => [v.voter, v.to]);
    }
    if (s.phase === "end") out.history = s.history;
    return J(out);
  }

  if (req.method !== "POST") return err("Método no permitido", 405);
  let b;
  try {
    b = await req.json();
  } catch {
    return err("JSON inválido");
  }

  if (b.action === "create") {
    let room;
    for (let i = 0; i < 10; i++) {
      room = newCode();
      if (!(await store.get(kState(room)))) break;
    }
    const custom = (Array.isArray(b.custom) ? b.custom : [])
      .map(cleanQ)
      .filter(Boolean)
      .slice(0, 100);
    const group = setOf(b.group);
    let levels = (Array.isArray(b.levels) ? b.levels : []).map(Number).filter((n) => n >= 1 && n <= SETS[group].length);
    if (!levels.length) levels = SETS[group].map((_, i) => i + 1);
    const mode = b.mode === "cifras" ? "cifras" : "votacion";
    const count = 10;
    const customNum = mode === "cifras" ? (Array.isArray(b.custom) ? b.custom : []).map((x) => parseNumQ(String(x))).filter(Boolean).slice(0, 100) : [];
    const items = mode === "cifras"
      ? (customNum.length ? customNum : shuffle(NUMS).slice(0, count)).map((x) => ({ q: x.q, lv: null, a: x.a, u: x.u || "" }))
      : pickQs(levels, custom, group);
    const hostKey = crypto.randomUUID();
    await store.setJSON(kState(room), {
      hostKey,
      created: Date.now(),
      phase: "lobby",
      qi: 0,
      game: 1,
      round: 0,

      mode,
      count,
      fixed: customNum.length > 0,
      ans: mode === "cifras" ? items.map(({ a, u }) => ({ a, u })) : null,
      secret: b.secret !== false,
      selfVote: !!b.selfVote,
      qs: items.map((x) => x.q),
      lv: items.map((x) => x.lv),
      history: [],
    });
    return J({ room, hostKey });
  }

  const room = String(b.room || "").toUpperCase();
  const s = await store.get(kState(room), { type: "json" });
  if (!s) return err("No existe esa sala", 404);

  if (b.action === "join") {
    const name = cleanName(b.name);
    if (!name) return err("Escribí tu nombre");
    if (!b.device) return err("Falta el dispositivo");
    const players = await getPlayers(store, room);
    const owner = players.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (owner && owner.device !== b.device) return err(`Ya hay alguien que se llama ${owner.name}. Agregale algo para distinguirte.`, 409);
    if (!players.some((p) => p.device === b.device) && players.length >= MAX_PLAYERS) return err("La sala está llena", 409);
    const prev = players.find((p) => p.device === b.device && p.name !== name);
    if (prev) await store.delete(kPlayer(room, prev.name));
    await store.setJSON(kPlayer(room, name), { device: b.device, at: Date.now() });
    return J({ ok: true });
  }

  if (b.action === "vote") {
    if (s.phase !== "vote") return err("La votación está cerrada", 409);
    const players = await getPlayers(store, room);
    const me = players.find((p) => p.device === b.device);
    if (!me) return err("Primero elegí tu nombre", 403);
    if (s.mode === "cifras") {
      const value = Number(b.value);
      if (!Number.isFinite(value) || Math.abs(value) > 1e12) return err("Poné un número válido");
      await store.setJSON(kVotes(room, s) + encodeURIComponent(me.name), { to: value, at: Date.now() });
      return J({ ok: true });
    }
    if (!players.some((p) => p.name === b.to)) return err("Opción inválida");
    if (!s.selfVote && b.to === me.name) return err("No podés votarte a vos mismo");
    await store.setJSON(kVotes(room, s) + encodeURIComponent(me.name), { to: b.to, at: Date.now() });
    return J({ ok: true });
  }

  // Acciones del host
  if (b.hostKey !== s.hostKey) return err("Solo el host puede hacer eso", 403);

  switch (b.action) {
    case "start":
      s.phase = "vote";
      s.qi = 0;
      s.round = 0;
      break;
    case "reveal":
      if (s.phase !== "vote") return err("No hay votación abierta", 409);
      s.phase = "reveal";
      break;
    case "redo":
      s.round++;
      s.phase = "vote";
      break;
    case "next": {
      if (s.phase !== "reveal") return err("Primero revelá los resultados", 409);
      const vs = await getVotes(store, room, s);
      s.history.push(
        s.mode === "cifras"
          ? { q: s.qs[s.qi], a: s.ans[s.qi].a, u: s.ans[s.qi].u, results: rank(vs, s.ans[s.qi].a) }
          : { q: s.qs[s.qi], tally: tally(vs) }
      );
      s.qi++;
      s.round = 0;
      s.phase = s.qi < s.qs.length ? "vote" : "end";
      break;
    }
    case "skip":
      s.qi++;
      s.round = 0;
      s.phase = s.qi < s.qs.length ? "vote" : "end";
      break;
    case "restart":
      s.game++;
      s.qi = 0;
      s.round = 0;
      s.history = [];
      if (s.mode === "cifras" && !s.fixed) {
        const it = shuffle(NUMS).slice(0, s.count);
        s.qs = it.map((x) => x.q);
        s.lv = it.map(() => null);
        s.ans = it.map(({ a, u }) => ({ a, u }));
      }
      s.phase = "vote";
      break;
    case "release":
      await store.delete(kPlayer(room, String(b.name || "")));
      return J({ ok: true });
    default:
      return err("Acción desconocida");
  }
  await store.setJSON(kState(room), s);
  return J({ ok: true });
};

export const config = { path: "/api" };
