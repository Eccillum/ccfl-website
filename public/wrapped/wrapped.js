(() => {
  "use strict";
  const D = window.WRAPPED_DATA;
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const stage = document.getElementById("stage");
  const host = document.getElementById("host");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const hue = (s) => {
    let h = 0;
    for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360;
    return h;
  };
  const ini = (s) => String(s).replace(/[^A-Za-z0-9 ]/g, "").trim().split(/\s+/).filter((w) => !/^(II|III|IV|Jr)$/i.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  const TI = D.teamInfo || {};
  const tkey = (h) => D.franchise && D.franchise[h] || h;
  const tname = (h) => (TI[tkey(h)] || {}).n || h;
  const HANDLES = Object.keys(TI).concat(Object.keys(D.franchise || {})).sort((a, b) => b.length - a.length);
  const HRE = HANDLES.length ? new RegExp("(?<![A-Za-z0-9])(" + HANDLES.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![A-Za-z0-9])", "g") : null;
  const nm = (t) => HRE ? t.replace(HRE, (m) => {
    const n = tname(m);
    return n === m ? m : esc(n);
  }).replace(/Colts's/g, "Colts'").replace(/Arkansaw's's/g, "Arkansaw's") : t;
  const av = (n, s) => TI[tkey(n)] ? `<span class="av pimg logo" style="--s:calc(${s || 9}*var(--u))"><img src="logos/${TI[tkey(n)].l}" alt="" onerror="this.remove()"></span>` : `<span class="av" style="--h:${hue(n)};${s ? `--s:calc(${s}*var(--u))` : ""}">${esc(String(n).replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase())}</span>`;
  const d = (ms) => `style="--d:${ms}ms"`;
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const cnt = (v, delay = 400, extra = "") => `<span data-count="${v}" data-delay="${delay}" ${extra}>${extra.includes("data-dec") ? Number(v).toFixed(+(/data-dec="(\d)"/.exec(extra) || [0, 0])[1]) : fmt(v)}</span>`;
  function roll(val, delay = 600) {
    let i = 0;
    return String(val).split("").map((ch) => {
      if (/\d/.test(ch)) {
        const dl = delay + i++ * 220;
        return `<span class="rd"><span class="rs" style="--to:-${ch}em;--d:${dl}ms">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<b>${n}</b>`).join("")}</span></span>`;
      }
      return `<span class="rp">${ch === "-" ? "–" : ch}</span>`;
    }).join("");
  }
  const CH = [
    { id: "draft", n: "01", t: "The Draft" },
    { id: "moves", n: "02", t: "The Moves" },
    { id: "season", n: "03", t: "The Season" },
    { id: "you", n: "04", t: "Your Year" },
    { id: "legacy", n: "05", t: "Legacy" },
    { id: "teams", n: "06", t: "Every Team" }
  ];
  const PAL = {
    cover: { bg: "#0a0e13", soft: "#16202b", pop: "#f5b83d", onpop: "#0a0e13", fg: "#f1ece0" },
    draft: { bg: "#0c4630", soft: "#15613f", pop: "#f5b83d", onpop: "#0a0e13", fg: "#f1ece0" },
    moves: { bg: "#a8381a", soft: "#c9512a", pop: "#ffe3a1", onpop: "#0a0e13", fg: "#fff6e6" },
    season: { bg: "#10296a", soft: "#1b3f93", pop: "#f5b83d", onpop: "#0a0e13", fg: "#f1ece0" },
    you: { bg: "#f5b83d", soft: "#ffd06a", pop: "#0a0e13", onpop: "#f5b83d", fg: "#0a0e13" },
    legacy: { bg: "#3f0f22", soft: "#5d1a33", pop: "#f5b83d", onpop: "#0a0e13", fg: "#f1ece0" },
    teams: { bg: "#131a22", soft: "#1d2833", pop: "#5cc8ff", onpop: "#0a0e13", fg: "#f1ece0" }
  };
  function pal(s) {
    const c = PAL[s.ch];
    if (s.tone === "ink") return { ...c, bg: "#0a0e13", soft: "#16202b", fg: "#f1ece0", pop: s.ch === "you" ? "#f5b83d" : c.pop, onpop: "#0a0e13" };
    if (s.tone === "bone") return { ...c, bg: "#f1ece0", soft: "#e0d9c6", fg: "#0a0e13", pop: s.ch === "you" ? "#a8381a" : c.bg, onpop: "#f1ece0" };
    return c;
  }
  const orbs = '<i class="orb" style="--x:-18%;--y:58%;--s:calc(70*var(--u))"></i><i class="orb" style="--x:62%;--y:-10%;--s:calc(48*var(--u));animation-delay:-3s"></i>';
  const BG = {
    lines: () => '<div class="lines"></div>' + orbs,
    field: () => '<div class="bg-field"></div><div class="bg-yard">50</div>',
    stripes: () => '<div class="bg-stripes"></div>' + orbs,
    rays: () => '<div class="bg-rays"></div>',
    rings: () => '<div class="bg-rings"></div>',
    glyph: (n) => `<div class="bg-glyph">${n}</div><div class="lines"></div>`,
    chevrons: () => '<div class="bg-chev"></div>',
    grid: () => '<div class="bg-grid"></div><i class="orb" style="--x:-20%;--y:-6%;--s:calc(60*var(--u))"></i>',
    lights: () => '<div class="bg-lights"><i></i><i></i><i></i></div>'
  };
  const BACK = {
    draft: ["field", "rays", "glyph", "chevrons", "rings"],
    moves: ["stripes", "chevrons", "glyph", "rays", "grid"],
    season: ["lights", "grid", "rings", "stripes", "glyph", "rays"],
    you: ["rays", "rings", "glyph", "stripes", "chevrons"],
    legacy: ["rays", "glyph", "lights", "rings", "chevrons", "stripes"],
    teams: ["grid", "rings", "rays"]
  };
  function decor(s) {
    let h = '<div class="decor">';
    if (s.deco === "ticker" || s.deco === "cover") {
      const t = (s.ticker || "CCFL") + " · ";
      for (let i = 0; i < 4; i++) h += `<div class="tick" style="--y:${4 + i * 26}%;--dur:${46 + i * 9}s;--ad:${i % 2 ? "reverse" : "normal"}">${t.repeat(10)}</div>`;
    } else {
      const k = S.indexOf(s), n = String(k + 1).padStart(2, "0");
      const set = BACK[s.ch] || BACK.teams;
      const v = set[k % set.length];
      h += BG[v](n);
    }
    if (s.deco === "ticker") h += '<svg class="post-deco" viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M20 10v50c0 14 10 24 40 24s40-10 40-24V10M60 84v62M30 146h60"/></svg>';
    return h + "</div>";
  }
  const chapter = (id, line) => {
    const c = CH.find((x) => x.id === id);
    return { ch: id, tone: "chap", deco: "ticker", ticker: c.t, chapter: true, real: true, html: () => `
    <div class="body">
      <div class="kick rise" ${d(100)}>Chapter ${c.n}</div>
      <h2 class="mega rise" ${d(250)}>${c.t}</h2>
      <div class="yr rise" ${d(550)}>${D.season}</div>
      <p class="sub rise" ${d(800)}>${line}</p>
    </div>` };
  };
  const mu = (wk, w, ws, l, ls, pill, delay, dir2 = "fromL") => `
  <div class="mu ${dir2}" ${d(delay)}>
    <div class="muw"><span class="wk">Wk ${wk}</span>${av(w, 7)}<b>${esc(w)}</b><em>${ws}</em></div>
    <div class="mul">${av(l, 6)}<b>${esc(l)}</b><em>${ls}</em></div>
    <span class="pill">${pill}</span>
  </div>`;
  const award = (tag, name, note, delay, bad) => `<div class="award ${bad ? "bad" : ""} rise" ${d(delay)}>${av(name, 11)}<div><small>${tag}</small><b>${esc(name)}</b><em>${note}</em></div></div>`;
  const pimg = (id) => `https://sleepercdn.com/content/nfl/players/thumb/${id}.jpg`;
  const pav = (p, s) => p.id ? `<span class="av pimg" style="--h:${hue(p.n)};--s:calc(${s}*var(--u))"><img src="${pimg(p.id)}" alt="" onerror="this.remove()">${esc(ini(p.n))}</span>` : av(p.n, s);
  const pcard = (tag, p, delay = 200) => `
  <div class="kick rise" ${d(100)}>${tag}</div>
  <div class="pc popin" ${d(delay)}>
    <div class="shot">${p.id ? `<img src="${pimg(p.id)}" alt="" onerror="this.remove()">` : ""}<b>${ini(p.n)}</b><i>Pick ${p.pick}</i></div>
    <div class="plate"><h2>${esc(p.n)}</h2>
      <div class="who">${av(p.h, 9)}<span>${esc(p.h)}</span><em><strong>${p.pts}</strong>pts</em></div></div>
  </div>`;
  function eloChart() {
    const E = D.elo, W = 520, H2 = 300, L = 8, T = 14, R = 112, B = 26, n = E.series[0].v.length;
    const x = (i) => L + (W - L - R) * i / (n - 1), y = (v) => T + (H2 - T - B) * (1 - (v - E.min) / (E.max - E.min));
    let g = "";
    for (let v = E.min; v <= E.max; v += 50) g += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axl" x="${L + 2}" y="${y(v) - 4}">${v}</text>`;
    for (let i = 0; i < n; i += 3) g += `<text class="axl" x="${x(i)}" y="${H2 - 6}" text-anchor="middle">${i === 0 ? "Start" : "Wk " + i}</text>`;
    const ends = E.series.map((s) => ({ s, y: y(s.v[n - 1]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
    let p = "", lb = "";
    E.series.forEach((s, k) => {
      const dd = s.v.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
      p += `<path class="ln" pathLength="1" d="${dd}" stroke="${s.c}" style="--d:${500 + k * 260}ms"/>`;
    });
    ends.forEach((e, k) => {
      lb += `<g class="endlab" style="--d:${2600 + k * 120}ms"><path d="M${W - R} ${y(e.s.v[n - 1])}L${W - R + 5} ${e.y}" stroke="${e.s.c}" stroke-width="1.5" fill="none"/><circle cx="${W - R}" cy="${y(e.s.v[n - 1])}" r="4" fill="${e.s.c}"/><text x="${W - R + 8}" y="${e.y + 4}" style="font-weight:600">${esc(e.s.h.slice(0, 11))}</text><text x="${W - 4}" y="${e.y + 4}" text-anchor="end" class="axl">${e.s.v[n - 1]}</text></g>`;
    });
    return `<svg class="chart" viewBox="0 0 ${W} ${H2}" role="img" aria-label="Elo rating by week for five teams">${g}${p}${lb}</svg>`;
  }
  function confetti(canvas) {
    const ctx = canvas.getContext("2d");
    let alive = true, raf = 0;
    const fit = () => {
      canvas.width = canvas.clientWidth * devicePixelRatio;
      canvas.height = canvas.clientHeight * devicePixelRatio;
    };
    fit();
    const cols = ["#f5b83d", "#ff6b3d", "#5cc8ff", "#5ee59a", "#f1ece0", "#d7c6ff"];
    const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * canvas.width, y: -Math.random() * canvas.height * 0.8, w: (6 + Math.random() * 8) * devicePixelRatio, h: (10 + Math.random() * 10) * devicePixelRatio, vy: (2 + Math.random() * 3.4) * devicePixelRatio, vx: (Math.random() - 0.5) * 2.2 * devicePixelRatio, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, c: cols[Math.random() * cols.length | 0] }));
    const step = () => {
      if (!alive) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ps.forEach((p) => {
        p.x += p.vx + Math.sin(p.y / 60) * 0.6;
        p.y += p.vy;
        p.r += p.vr;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      raf = requestAnimationFrame(step);
    };
    if (reduce) {
      ps.forEach((p) => {
        p.y = Math.random() * canvas.height;
      });
      alive = false;
      ctx.clearRect(0, 0, 1, 1);
      ps.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
    } else step();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }
  const S = [];
  const add = (o) => S.push(o);
  const M = D.moves, SS = D.season_s, Lg = D.legacy;
  const asked = (new URLSearchParams(location.search).get("team") || "").toLowerCase();
  const viewer = Object.keys(D.youBy).find((k) => k.toLowerCase() === asked) || D.viewer;
  const Y = D.youBy[viewer];
  const ELO_LO = Math.min(...Lg.elo.map((x) => x[1])) - 40, ELO_HI = Math.max(...Lg.elo.map((x) => x[1])) + 15;
  add({ ch: "cover", tone: "ink", deco: "cover", ticker: "CCFL WRAPPED", real: true, cover: true, html: () => `
  <div class="body center" style="gap:calc(5*var(--u))">
    <div class="kick rise" ${d(100)}>League year ${D.season}</div>
    <h1 class="mega rise" style="--d:${250}ms;font-size:calc(24*var(--u))">CCFL<br><span>Wrapped</span></h1>
    <svg class="rise" ${d(600)} viewBox="0 0 120 70" style="width:calc(34*var(--u));color:#c2723a;transform:rotate(-14deg)"><use href="#ball"/></svg>
    <p class="sub rise" style="--d:${800}ms;text-align:center">Twelve teams. One season. Every receipt.</p>
    <p class="hint rise" ${d(1200)}>Tap the right edge or press → to begin</p>
  </div>` });
  add(chapter("draft", `${D.draft.players} picks, twelve teams.`));
  add({ ch: "draft", tone: "chap", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>League draft ${D.season}</div>
    <h2 class="hl rise" ${d(250)}>The season started on the clock.</h2>
    <div class="bigrow rise" ${d(600)}><span class="big">${cnt(D.draft.players, 700)}</span><span class="biglab">players<br>came off<br>the board</span></div>
    <p class="sub rise" ${d(1100)}></p>
  </div>` });
  add({ ch: "draft", tone: "ink", real: true, hold: 9e3, html: () => `
  <div class="body">
    <h2 class="hl s rise" ${d(100)}>Who got the most out of their picks?</h2>
    <div class="duel">
      <div class="dcol up rise" ${d(400)}><div class="gauge"><i class="arrow" style="--d:900ms">▲</i></div>${av(D.draft.savant.h, 22)}<small>Best draft</small><b>${esc(D.draft.savant.h)}</b><em>${D.draft.savant.note}</em></div>
      <div class="dcol dn rise" ${d(700)}><div class="gauge"><i class="arrow" style="--d:1200ms">▼</i></div>${av(D.draft.buster.h, 22)}<small>Worst draft</small><b>${esc(D.draft.buster.h)}</b><em>${D.draft.buster.note}</em></div>
    </div>
  </div>` });
  add({ ch: "draft", tone: "bone", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>The class at the top</div>
    <h2 class="hl s rise" ${d(200)}>Five picks who set the pace</h2>
    <div class="rows">${D.draft.top5.map((p, i) => `
      <div class="row ${i % 2 ? "fromR" : "fromL"}" ${d(500 + i * 170)}>
        <span class="num">${i + 1}</span>${pav(p, 9)}
        <div class="txt"><div class="nm">${esc(p.n)}</div><div class="meta">Pick ${p.pick} · ${esc(p.h)} · ${p.pts} pts</div></div>
        <span class="val">#${p.pick}</span>
      </div>`).join("")}</div>
  </div>` });
  add({ ch: "draft", tone: "ink", real: true, html: () => `<div class="body center" style="gap:calc(3*var(--u))">${pcard("Best pick", D.draft.best)}</div>` });
  add({ ch: "draft", tone: "chap", real: true, html: () => `
  <div class="body center" style="gap:calc(3*var(--u))">${pcard("Steal of the draft", D.draft.steal, 150)}
    <div  class="rise" style="--d:${1200}ms;width:100%"><div class="track"><span class="mk" style="--at:${(D.draft.steal.pick / D.draft.players * 100).toFixed(1)}%">${D.draft.steal.pick}</span></div>
    <div class="tl"><span>Pick 1</span><span>Pick ${D.draft.players}</span></div></div>
  </div>` });
  add({ ch: "draft", tone: "ink", real: true, html: () => `<div class="body center" style="gap:calc(3*var(--u))">${pcard("Worst pick", D.draft.worst)}</div>` });
  add(chapter("moves", "Every add, drop and trade."));
  add({ ch: "moves", tone: "chap", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>Across the season</div>
    <h2 class="hl rise" ${d(250)}>The waiver wire.</h2>
    <div class="bigrow rise" ${d(600)}><span class="big" style="font-size:calc(36*var(--u))">${cnt(M.transactions, 700)}</span><span class="biglab">moves<br>logged</span></div>
    <p class="sub rise" ${d(1100)}>Adds, drops and trades, all in one ledger.</p>
  </div>` });
  const tally = (n, start) => {
    let h = "", k = 0;
    for (let g = 0; g < Math.ceil(n / 5); g++) {
      const c = Math.min(5, n - g * 5);
      h += '<span class="tg">';
      for (let i = 0; i < c; i++) h += `<i class="${i === 4 ? "x" : ""}" style="--d:${start + k++ * 55}ms"></i>`;
      h += "</span>";
    }
    return h;
  };
  add({ ch: "moves", tone: "ink", real: true, hold: 1e4, html: () => `
  <div class="body">
    <h2 class="hl s rise" ${d(100)}>Two very different waiver habits</h2>
    ${M.receipts.map((r, k) => `
    <div class="tl2 rise" ${d(400 + k * 300)}>
      <div class="tlh">${av(r.h, 11)}<div><small>${k ? "Fewest claims" : "Most claims"}</small><b>${esc(r.h)}</b></div><strong>${cnt(r.claims, 700 + k * 600)}</strong></div>
      <div class="tally">${tally(r.claims, 900 + k * 1400)}</div>
      <div class="meta">${r.lines.slice(0, 3).map((l) => l[0]).join(", ")}${r.more ? ` and ${r.more + r.lines.length - 3} more` : ""}</div>
    </div>`).join("")}
  </div>` });
  add({ ch: "moves", tone: "bone", real: true, html: () => {
    const top = Math.max(...M.pickups.map((p) => p.pts));
    const rows = [...M.pickups].sort((a, b) => b.pts - a.pts);
    return `<div class="body">
    <div class="kick rise" ${d(100)}>Best free-agent pickups</div>
    <h2 class="hl s rise" ${d(200)}>Points scored after the add</h2>
    <div class="rows" style="gap:calc(3.2*var(--u))">${rows.map((p, i) => `
      <div class="prow rise" ${d(450 + i * 150)}>
        <div class="top2">${pav(p, 7)}<div class="txt"><div class="nm">${esc(p.n)}</div><div class="meta">${esc(p.h)} · Week ${p.wk}${p.cost ? " · " + p.cost : ""}</div></div><span class="val">${cnt(p.pts, 700 + i * 150)} pts</span></div>
        <div class="bar" style="--w:${(p.pts / top * 100).toFixed(1)}%;--d:${700 + i * 150}ms"></div>
      </div>`).join("")}</div>
  </div>`;
  } });
  add({ ch: "moves", tone: "chap", real: true, hold: 11e3, html: () => {
    const P = M.mostAdded, stops = P.stops || [], teams = new Set(stops.map((s) => s.h)).size;
    return `
  <div class="body" style="gap:calc(3*var(--u))">
    <div class="kick rise" ${d(100)}>Most-added player</div>
    <h2 class="hl s rise" ${d(200)}>${P.adds} adds. ${teams} teams.</h2>
    <div class="ma rise" ${d(450)}>
      <div class="ma-head">${P.id ? `<img src="${pimg(P.id)}" alt="" onerror="this.remove()">` : ""}<div><b>${esc(P.n)}</b><span>${P.pos || ""} · ${P.team || ""}</span></div></div>
      <ol>${stops.map((s, i) => `<li class="fromL${s.now ? " now" : ""}" ${d(800 + i * 450)}>${av(s.h, 9)}<div><b>${esc(s.h)}</b><span>${s.when}</span></div><em>${s.held}</em></li>`).join("")}</ol>
    </div>
  </div>`;
  } });
  add({ ch: "moves", tone: "ink", real: true, html: () => {
    const f = M.trades / M.transactions, c = 2 * Math.PI * 45;
    return `<div class="body center" style="gap:calc(5*var(--u))">
    <h2 class="hl rise" ${d(100)}>${M.trades <= 10 ? "Only " : ""}${M.trades} trades.</h2>
    <div class="donut rise" ${d(300)}><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="45" stroke="color-mix(in srgb,#f1ece0 16%,transparent)"/><circle cx="60" cy="60" r="45" stroke="var(--pop)" pathLength="1" stroke-dasharray="${f.toFixed(4)} 1" style="animation:sweep 1.6s ease-out .8s both"/></svg>
      <div class="mid"><div>${cnt(M.trades, 700)}<small>of ${M.transactions} moves</small></div></div></div>
    <p class="sub rise" style="--d:${1300}ms;text-align:center">That is about ${Math.round(f * 100)}% of the ledger.${f <= 0.05 ? "" : ""}</p>
  </div>`;
  } });
  function routeMap() {
    const names = D.teams.map((t) => t.h);
    const cx = 180, cy = 170, rx = 128, ry = 110, pos = {};
    names.forEach((n, i) => {
      const a = -Math.PI / 2 + i / names.length * Math.PI * 2;
      pos[n] = [cx + rx * Math.cos(a), cy + ry * Math.sin(a), a];
    });
    const arc = (a, b, bend) => {
      const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * bend, my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * bend;
      return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    };
    const seen = {}, bends = [0.55, 1.05, 0.8, 1.3];
    const routes = M.flyer.routes.map(([a, b]) => {
      const k = [a, b].sort().join("|");
      seen[k] = seen[k] || 0;
      const bend = bends[seen[k]++ % bends.length] - names.indexOf(b) % 3 * 0.04;
      return [a, b, bend];
    });
    let s = "";
    routes.forEach(([a, b, bend], i) => {
      s += `<path class="ln" pathLength="1" d="${arc(a, b, bend)}" stroke="#ffe3a1" style="--d:${900 + i * 900}ms;stroke-width:3"/>`;
    });
    names.forEach((n) => {
      const [x, y, a] = pos[n], me = D.youBy[n]?.trades === 0, hot = n === M.flyer.h, left = Math.cos(a) < -0.3, mid = Math.abs(Math.cos(a)) <= 0.3;
      s += `<g class="${me ? "endlab" : ""}" style="--d:300ms"><circle cx="${x}" cy="${y}" r="${hot ? 8 : 6}" fill="${hot ? "#ffe3a1" : me ? "none" : "#fff6e6"}" ${me ? 'stroke="#ffe3a1" stroke-width="2" stroke-dasharray="3 3"' : ""}/>
      <text x="${x + (mid ? 0 : left ? -12 : 12)}" y="${y + (mid ? Math.sin(a) < 0 ? -12 : 20 : 4)}" text-anchor="${mid ? "middle" : left ? "end" : "start"}" style="font-size:10px;font-weight:${hot || me ? 600 : 500};opacity:${hot || me ? 1 : 0.8}">${n.slice(0, 12)}</text></g>`;
    });
    return `<svg class="chart" viewBox="0 0 360 340" role="img" aria-label="Trade routes for ${esc(M.flyer.h)}, the most active trader. ${esc(M.homebody.h)} traded the least.">${s}</svg>`;
  }
  add({ ch: "moves", tone: "chap", real: true, hold: 1e4, html: () => `
  <div class="body" style="gap:calc(3*var(--u))">
    <div class="kick rise" ${d(100)}>Trade routes</div>
    <h2 class="hl s rise" ${d(200)}>One busy trader. ${M.homebody.tied ? `${M.homebody.tied + 1} who sat out.` : "One who held tight."}</h2>
    <div class="rise" style="--d:400ms;width:78%;align-self:center">${routeMap()}</div>
    ${award("Most active trader", M.flyer.h, `${M.flyer.trades} trades with ${M.flyer.teams} ${M.flyer.teams === 1 ? "team" : "teams"}.`, 3600)}
    ${award(M.homebody.trades === 0 ? "Never traded" : "Fewest trades", M.homebody.h, M.homebody.tied ? `Tied with ${M.homebody.tied} other${M.homebody.tied === 1 ? "" : "s"}.` : "Nobody else sat out as long.", 3900, true)}
  </div>` });
  const tradeCard = (t, i) => {
    const sum = (s) => s.assets.reduce((n, x) => n + x[1], 0), aT = sum(t.a), bT = sum(t.b);
    const win = t.winner === "a" ? t.a.h : t.b.h, title = `The ${t.kind.replace(/\b\w/g, (c) => c.toUpperCase())}`;
    const day = t.date.replace(/, \d{4}$/, ""), no = String(i + 1).padStart(4, "0");
    const foot = `<div class="mc-foot"><span>R ${no}<br>CCFL • EN · tap to flip</span><span>CCFL Season Wrapped ${D.season}<br>Private league edition</span></div>`;
    const orb = (n) => {
      const m = /\b(\d)(st|nd|rd|th)\b/.exec(n);
      return m ? `<b class="mc-orb">${m[1]}</b>` : '<b class="mc-orb player"><i></i></b>';
    };
    const chip2 = (n, v) => {
      const p = /^(.*?)( \(.*\))$/.exec(n);
      return `<span class="mc-chip">${orb(n)}<span>${p ? `${esc(p[1])}<em>${esc(p[2])}</em>` : esc(n)}</span>${v === void 0 ? "" : `<strong>${fmt(v)}</strong>`}</span>`;
    };
    const flavor = {
      "Biggest swap": `${t.moved} assets changed hands, more than in any other deal this season.`,
      "Most lopsided": `The widest gap of the season: ${t.pct}% apart in value.`,
      "Most even": `Only ${t.pct}% apart in value.`,
      "Most firsts": "Four first-round picks, one deal, zero patience.",
      "Latest deal": "The last trade of the season so far."
    }[t.kind] || "";
    const art = `<svg viewBox="0 0 538 337" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="mcsky${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2d10"/><stop offset="1" stop-color="#1c3a34"/></linearGradient>
      <radialGradient id="mcglow${i}"><stop offset="0" stop-color="#f2dc8e" stop-opacity=".45"/><stop offset="1" stop-color="#f2dc8e" stop-opacity="0"/></radialGradient></defs>
      <rect width="538" height="337" fill="url(#mcsky${i})"/><circle cx="269" cy="160" r="150" fill="url(#mcglow${i})"/>
      <path transform="translate(0,26)" d="M0 262L30 246L44 252L70 226L84 232L112 250L150 236L176 252L210 232L246 250L290 228L330 248L372 230L410 250L452 232L490 250L538 238V337H0Z" fill="#000" opacity=".55"/>
      <path d="M0 296L52 280L96 292L150 272L204 290L262 276L320 292L380 274L440 290L494 278L538 290V337H0Z" fill="#07070b"/>
      <g fill="none" stroke="#f2dc8e" stroke-width="4.5" stroke-linecap="round"><path d="M166 118Q269 26 366 104"/><path d="M372 214Q269 296 188 208"/></g>
      <polygon fill="#f2dc8e" points="0,0 -20,-10 -20,10" transform="translate(372,108) rotate(38.5)"/><polygon fill="#f2dc8e" points="0,0 -20,-10 -20,10" transform="translate(182,204) rotate(-133.4)"/>
      ${[40, 398].map((x) => `<g transform="translate(${x},62)"><path d="M0 0H100V86Q100 124 50 146Q0 124 0 86Z" fill="#0c0c14" stroke="#f2dc8e" stroke-width="3.5"/><path d="M8 8H92V84Q92 116 50 135Q8 116 8 84Z" fill="none" stroke="#f2dc8e" stroke-width="1.2" opacity=".6"/></g>`).join("")}
      <g font-family="Cinzel,serif" font-weight="700" text-anchor="middle" fill="#fff" class="mc-names"><text x="90" y="238" font-size="16">${esc(t.a.h)}</text><text x="448" y="238" font-size="16">${esc(t.b.h)}</text>
      <text x="269" y="172" font-size="72">${t.moved}</text><text x="269" y="198" font-size="14" letter-spacing="3" fill="#f2dc8e">ASSETS MOVED</text></g></svg>`;
    const sends = (s) => `<div class="mc-side"><h4>${esc(s.h)} sends</h4><div class="mc-chips">${s.assets.map(([n]) => chip2(n)).join("")}</div></div>`;
    const gets = (s, from, total2) => `<div class="mc-side"><h4>${esc(s.h)} gets</h4><div class="mc-list">${from.assets.map(([n, v]) => chip2(n, v)).join("")}</div><div class="mc-total"><span>Total</span><span>${fmt(total2)}</span></div></div>`;
    return `<div class="slot"><div class="tcard" role="button" tabindex="0" data-act="flip" aria-label="Flip trade card ${i + 1}">
    <div class="tin">
      <div class="mc"><div class="mc-frame"></div>
        <div class="mc-bar mc-title"><h3>${title}</h3><div class="mc-cost"><b class="mc-orb">${t.moved}</b>${av(t.a.h, 9)}${av(t.b.h, 9)}</div></div>
        <div class="mc-art">${art}<div class="mc-logo l">${av(t.a.h, 9)}</div><div class="mc-logo r">${av(t.b.h, 9)}</div></div>
        <div class="mc-bar mc-type"><h3>Trade — ${day}</h3><i class="mc-gem"></i></div>
        <div class="mc-text">${sends(t.a)}<hr>${sends(t.b)}<p>${flavor}</p></div>
        <div class="mc-pt">${t.a.assets.length}/${t.b.assets.length}</div>${foot}</div>
      <div class="mc back"><div class="mc-frame"></div>
        <div class="mc-bar mc-title"><h3>The Trade Log</h3><div class="mc-cost">${day}</div></div>
        <div class="mc-text full">${gets(t.a, t.b, bT)}<hr>${gets(t.b, t.a, aT)}
          <div class="mc-tug"><i style="width:${(bT / (aT + bT) * 100).toFixed(1)}%"></i></div>
          <p>${esc(win)} won by ${fmt(t.edge)}.</p></div>
        <div class="mc-pt">${t.pct}%</div>${foot}</div>
    </div></div></div>`;
  };
  add({ ch: "moves", tone: "ink", real: true, hold: 16e3, html: () => `
  <div class="body" style="gap:calc(3*var(--u))">
    <div class="kick rise" ${d(100)}>Trade desk</div>
    <h2 class="hl s rise" ${d(200)}>The big swaps</h2>
    <div class="deckwrap rise" ${d(500)}>
      <div class="deck">${M.tradeCards.map(tradeCard).join("")}</div>
      <div class="dctl"><button class="darr l" data-act="deck" data-dir="-1" aria-label="Previous trade">‹</button><span class="dcount"></span><button class="darr r" data-act="deck" data-dir="1" aria-label="Next trade">›</button></div>
    </div>
  </div>` });
  add(chapter("season", "Thirteen weeks of drama, and the numbers behind it."));
  add({ ch: "season", tone: "chap", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>Games played</div>
    <h2 class="hl rise" ${d(250)}>The season on the field.</h2>
    <div class="bigrow rise" ${d(600)}><span class="big">${cnt(SS.games, 700)}</span><span class="biglab">fantasy<br>games</span></div>
    <p class="sub rise" ${d(1100)}></p>
  </div>` });
  add({ ch: "season", tone: "ink", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>Nail-biters</div>
    <h2 class="hl s rise" ${d(200)}>Decided by the last stat correction</h2>
    <div class="mus">${SS.nailbiters.map((g, i) => mu(g.wk, g.w, g.ws, g.l, g.ls, `By ${g.m.toFixed(2)}`, 500 + i * 220, i % 2 ? "fromR" : "fromL")).join("")}</div>
  </div>` });
  add({ ch: "season", tone: "bone", real: true, hold: 9e3, html: () => {
    const g = SS.nailbiters[0];
    return `
  <div class="body center">
    <div class="kick rise" ${d(100)}>Closest game of the year</div>
    <div class="sb" aria-label="${g.m.toFixed(2)} points">${roll(g.m.toFixed(2), 500)}</div>
    <div class="ptag rise" style="--d:${2100}ms;background:var(--pop);color:var(--onpop)">points</div>
    <h2 class="hl rise" ${d(2200)}>${esc(g.w)}</h2>
    <p class="sub rise" style="--d:${2400}ms;text-align:center">Beat ${esc(g.l)} in Week ${g.wk}, ${g.ws} to ${g.ls}.</p>
  </div>`;
  } });
  add({ ch: "season", tone: "chap", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>The upsets</div>
    <h2 class="hl s rise" ${d(200)}>The upsets</h2>
    <div class="mus">${SS.upsets.map((g, i) => mu(g.wk, g.w, g.ws, g.l, g.ls, `${g.p}% win prob`, 500 + i * 220, i % 2 ? "fromR" : "fromL")).join("")}</div>
  </div>` });
  add({ ch: "season", tone: "ink", real: true, html: () => {
    const g = SS.upsets[0];
    return `
  <div class="body" style="gap:calc(3.6*var(--u))">
    <div class="kick rise" ${d(100)}>Biggest upset</div>
    <div class="wpl rise" ${d(250)}><span>${cnt(g.p, 500, 'data-suf="%"')}</span><span style="opacity:.55">${100 - g.p}%</span></div>
    <div class="wp rise" ${d(300)}><i style="--w:${g.p}%"></i></div>
    <h2 class="hl rise" ${d(900)}>${esc(g.w)}</h2>
    <p class="sub rise" ${d(1100)}>Had a ${g.p}% chance to beat ${esc(g.l)} in Week ${g.wk}. Won ${g.ws} to ${g.ls}.</p>
  </div>`;
  } });
  add({ ch: "season", tone: "bone", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>Twelve teams, one league</div>
    <h2 class="hl rise" ${d(250)}>Superlatives.</h2>
    <p class="sub rise" ${d(700)}>Best offense, worst defense, and the single biggest night.</p>
  </div>` });
  add({ ch: "season", tone: "ink", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>Superlatives</div>
    <h2 class="hl s rise" ${d(200)}>Season highs and lows</h2>
    <div class="rows">${SS.marks.map((m, i) => `
      <div class="row ${i % 2 ? "fromR" : "fromL"}" ${d(500 + i * 190)}>${av(m.h, 10)}
        <div class="txt"><div class="nm">${esc(m.h)}</div><div class="meta">${m.t}</div></div>
        <span class="val">${m.v}</span></div>`).join("")}</div>
  </div>` });
  const luck = (kind, o, delay) => `
  <div class="body center" style="gap:calc(3.4*var(--u))">
    <div class="ptag popin" ${d(100)}>${kind}</div>
    ${av(o.h, 34)}
    <h2 class="hl rise" style="--d:500ms;font-size:calc(${o.h.length > 10 ? 9 : 13}*var(--u));max-width:92%;overflow-wrap:anywhere;text-align:center">${esc(o.h)}</h2>
    <p class="sub rise" style="--d:${700}ms;text-align:center">Played to a record of ${o.real.replace("-", "–")}. On ${esc(o.via)}'s schedule, the record would be:</p>
    <div class="sb sm" aria-label="${o.alt}">${roll(o.alt, delay)}</div>
  </div>`;
  add({ ch: "season", tone: "chap", real: true, hold: 9e3, html: () => luck("Lucky", SS.lucky, 1e3) });
  add({ ch: "season", tone: "ink", real: true, hold: 9e3, html: () => luck("Unlucky", SS.unlucky, 1e3) });
  add({ ch: "season", tone: "bone", real: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>Top of the table</div>
    <h2 class="hl s rise" ${d(200)}>Best records</h2>
    <div class="rows">${SS.top.map((t, i) => `
      <div class="row fromL" ${d(500 + i * 190)}><span class="num">${i + 1}</span>${av(t.h, 10)}
        <div class="txt"><div class="nm">${esc(t.h)}</div><div class="meta">${t.ppg} points per game</div></div>
        <span class="val">${t.w}–${t.l}</span></div>`).join("")}</div>
  </div>` });
  const H = D.hist.map(([y, h, w, l, pf, pl]) => ({ y, h, w, l, pf, pl, f: D.franchise[h] || h }));
  const T26 = H.filter((r) => r.y === 2026).sort((a, b) => b.w - a.w || b.pf - a.pf);
  const PF26 = [...T26].sort((a, b) => b.pf - a.pf);
  const ALL = [...H].sort((a, b) => b.w - a.w || b.pf - a.pf);
  const seasonsOf = (f) => H.filter((r) => r.f === f).sort((a, b) => a.y - b.y);
  const franchises = T26.map((r) => r.f);
  const allTime = (f) => {
    const s = seasonsOf(f);
    const w = s.reduce((a, r) => a + r.w, 0), l = s.reduce((a, r) => a + r.l, 0);
    return { w, l, pct: w / (w + l), seasons: s.length, titles: s.filter((r) => r.pl === 1).length, best: [...s].sort((a, b) => b.w - a.w || b.pf - a.pf)[0] };
  };
  const given = franchises.find((f) => f.toLowerCase() === asked || (D.franchise[f] || f).toLowerCase() === asked);
  let sel = given || franchises[0], locked = !!given;
  const placeTag = (p) => p === 1 ? "Champion" : p === 2 ? "Runner-up" : p === 3 ? "Third" : "";
  const G = (n) => n.toLocaleString("en-US");
  add(chapter("you", locked ? "Your season, and how it stacks up over the years." : "Pick your team. See your four seasons."));
  add({ ch: "you", tone: "ink", real: true, picker: true, html: () => `
  <div class="body" style="gap:calc(3.6*var(--u))">
    <div class="kick rise" ${d(100)}>Your year</div>
    <h2 class="hl s rise" ${d(200)}>Which team is yours?</h2>
    <div class="pickgrid">${franchises.map((f, i) => `<button class="pk popin${f === sel ? " on" : ""}" data-act="pick" data-h="${esc(f)}" style="--d:${300 + i * 60}ms">${av(f, 8)}<span>${esc(f)}</span></button>`).join("")}</div>
    <p class="sub rise" ${d(1100)}>Tap a team and the next slides tell its story.</p>
  </div>` });
  add({ ch: "you", tone: "chap", real: true, html: () => {
    const r = T26.find((x) => x.f === sel), rk = T26.indexOf(r) + 1, pk = PF26.indexOf(r) + 1;
    return `<div class="body center" style="gap:calc(3.4*var(--u))">
    <div class="kick rise" ${d(100)}>${esc(sel)} · ${D.season}</div>
    <div class="ring rise" style="--d:250ms;--p:${(r.w / (r.w + r.l)).toFixed(3)}"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" pathLength="1"/></svg><div class="mid"><div>${r.w}–${r.l}<small>${r.w + r.l} games</small></div></div></div>
    <p class="sub rise" style="--d:1500ms;text-align:center">No. ${rk} in the standings and No. ${pk} in points scored, with ${G(r.pf)} total.</p>
  </div>`;
  } });
  add({ ch: "you", tone: "ink", real: true, html: () => {
    const max = PF26[0].pf, min = 1300;
    return `<div class="body" style="gap:calc(2.6*var(--u))">
    <div class="kick rise" ${d(100)}>Points scored</div>
    <h2 class="hl s rise" ${d(200)}>Where ${esc(sel)} lands in the league</h2>
    <div class="rows" style="gap:calc(1.5*var(--u))">${PF26.map((r, i) => `<div class="stat" style="grid-template-columns:calc(24*var(--u)) 1fr calc(11*var(--u));${r.f === sel ? "" : "opacity:.45"}"><span style="font-size:calc(2.5*var(--u))">${esc(r.f)}</span><div class="tr"><i style="--w:${((r.pf - min) / (max - min) * 100).toFixed(0)}%;--d:${400 + i * 80}ms"></i></div><b>${G(r.pf)}</b></div>`).join("")}</div>
  </div>`;
  } });
  add({ ch: "you", tone: "chap", real: true, html: () => {
    const s = seasonsOf(sel);
    return `<div class="body" style="gap:calc(3*var(--u))">
    <div class="kick rise" ${d(100)}>Season by season</div>
    <h2 class="hl s rise" ${d(200)}>${esc(sel)}'s record, ${s[0].y} to ${s[s.length - 1].y}</h2>
    <div class="cols">${s.map((r, i) => `<div class="col"><div class="cv">${r.w}–${r.l}</div><div class="cb" style="--h:${(r.w / 13 * 100).toFixed(0)}%;--d:${500 + i * 220}ms">${r.pl ? `<em>${placeTag(r.pl)}</em>` : ""}</div><div class="cy">${r.y}${r.h !== r.f ? `<small>as ${esc(r.h)}</small>` : ""}</div></div>`).join("")}</div>
    <p class="sub rise" ${d(1300)}>${s.length === 1 ? "This is the first season under this handle." : `${s.length} seasons in the league's four-year history.`}</p>
  </div>`;
  } });
  add({ ch: "you", tone: "bone", real: true, html: () => {
    const b = allTime(sel).best, rank = ALL.indexOf(b) + 1;
    return `<div class="body center" style="gap:calc(3.4*var(--u))">
    <div class="kick rise" ${d(100)}>Best season</div>
    <div class="mega rise" style="--d:300ms;font-size:calc(30*var(--u))">#${cnt(rank, 500)}</div>
    <p class="sub rise" style="--d:900ms;text-align:center">of ${H.length} team-seasons since 2023.<br>${esc(sel)} in ${b.y}: ${b.w}–${b.l}, ${G(b.pf)} points${b.pl ? ", " + placeTag(b.pl).toLowerCase() : ""}.</p>
  </div>`;
  } });
  add({ ch: "you", tone: "ink", real: true, hold: 14e3, html: () => {
    const r = T26.find((x) => x.f === sel), a = allTime(sel);
    return `<div class="body" style="gap:calc(3.4*var(--u))">
    <div class="kick rise" ${d(100)}>${esc(sel)} in one card</div>
    <div class="tiles">${[["2026 record", `${r.w}–${r.l}`], ["Points", G(r.pf)], ["All-time", `${a.w}–${a.l}`], ["Titles", a.titles]].map(([k, v], i) => `<div class="tile popin" ${d(300 + i * 150)}><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    <div style="display:flex;gap:calc(2.4*var(--u));flex-wrap:wrap"><button class="btn" data-act="copy" id="copybtn">Share my card</button><button class="btn alt" data-act="pick-again">Pick another team</button></div>
  </div>`;
  } });
  add(chapter("legacy", "Four seasons of league history, in one place."));
  add({ ch: "legacy", tone: "ink", real: true, html: () => `
  <div class="body" style="gap:calc(3.4*var(--u))">
    <div class="kick rise" ${d(100)}>Since 2023</div>
    <h2 class="hl s rise" ${d(200)}>Couch Coaching Football League, by the numbers</h2>
    <div class="tiles">${[["Seasons", 4], ["Regular-season games", 312], ["Titles won", D.banners.filter((b) => b.champ).length], ["Different champions", new Set(D.banners.filter((b) => b.champ).map((b) => b.champ)).size]].map(([k, v], i) => `<div class="tile popin" ${d(400 + i * 170)}><small>${k}</small><b>${cnt(v, 700 + i * 170)}</b></div>`).join("")}</div>
    <p class="sub rise" ${d(1300)}></p>
  </div>` });
  add({ ch: "legacy", tone: "ink", real: true, html: () => {
    const titles = {};
    H.filter((r) => r.pl === 1).forEach((r) => titles[r.f] = (titles[r.f] || 0) + 1);
    const ru = {};
    H.filter((r) => r.pl === 2).forEach((r) => ru[r.f] = (ru[r.f] || 0) + 1);
    const rows = Object.entries(titles).sort((a, b) => b[1] - a[1]);
    return `<div class="body">
    <div class="kick rise" ${d(100)}>The mantel</div>
    <h2 class="hl s rise" ${d(200)}>Who has the hardware</h2>
    <div class="shelf">${rows.map(([n, c], i) => `<div class="shr"><span class="nmx">${esc(n)}</span><div class="cups">${Array.from({ length: c }, (_, k) => `<svg viewBox="0 0 64 80" style="--d:${600 + i * 200 + k * 160}ms"><use href="#cup"/></svg>`).join("")}</div></div>`).join("")}</div>
    ${huntHtml()}
    <p class="sub rise" ${d(1400)}>Runner-ups so far: ${Object.entries(ru).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${esc(n)} ×${c}`).join(", ")}.</p>
  </div>`;
  } });
  add({ ch: "legacy", tone: "chap", real: true, html: () => {
    const hi = D.season_s.marks;
    const best = ALL[0], bestPF = [...H].sort((a, b) => b.pf - a.pf)[0], worstPF = [...H].sort((a, b) => a.pf - b.pf)[0], reg = [...H].sort((a, b) => b.w - a.w || b.pf - a.pf)[0];
    const rows = [
      ["Best regular season", reg.h, `${reg.w}–${reg.l} · ${reg.y}`],
      ["Most points in a season", bestPF.h, `${G(bestPF.pf)} · ${bestPF.y}`],
      ["Fewest points in a season", worstPF.h, `${G(worstPF.pf)} · ${worstPF.y}`],
      ["Most championships", "MDN97", "2"]
    ];
    return `<div class="body">
    <div class="kick rise" ${d(100)}>Record book</div>
    <h2 class="hl s rise" ${d(200)}>Marks still standing</h2>
    <div class="rows">${rows.map(([k, who, v], i) => `<div class="row fromR" ${d(500 + i * 220)}><div class="txt"><div class="meta" style="margin:0 0 calc(.6*var(--u))">${k}</div><div class="nm" style="font-size:calc(5*var(--u))">${esc(who)}</div></div><span class="val" style="font-size:calc(4.4*var(--u))">${v}</span></div>`).join("")}</div>
  </div>`;
  } });
  add({ ch: "legacy", tone: "bone", real: true, html: () => `
  <div class="body" style="gap:calc(2.6*var(--u))">
    <div class="kick rise" ${d(100)}>Greatest seasons</div>
    <h2 class="hl s rise" ${d(200)}>The seven best team-seasons ever</h2>
    <div class="rows" style="gap:calc(1.4*var(--u))">${ALL.slice(0, 7).map((r, i) => `<div class="row fromL" ${d(400 + i * 130)} style="padding:calc(1.4*var(--u)) calc(3*var(--u))"><span class="num">${i + 1}</span><div class="txt"><div class="nm" style="font-size:calc(3.8*var(--u))">${esc(r.h)} <span style="opacity:.6">${r.y}</span></div><div class="meta">${G(r.pf)} points${r.pl ? " · " + placeTag(r.pl) : ""}</div></div><span class="val">${r.w}–${r.l}</span></div>`).join("")}</div>
  </div>` });
  add({ ch: "legacy", tone: "ink", real: true, html: () => {
    let best = null;
    franchises.forEach((f) => {
      const s = seasonsOf(f);
      for (let i = 1; i < s.length; i++) {
        const dw = s[i].w - s[i - 1].w;
        if (s[i].y - s[i - 1].y === 1 && (!best || dw > best.dw)) best = { f, dw, a: s[i - 1], b: s[i] };
      }
    });
    return `<div class="body center" style="gap:calc(3.4*var(--u))">
    <div class="kick rise" ${d(100)}>Most improved</div>
    <h2 class="hl rise" style="--d:250ms;text-align:center">${esc(best.f)}</h2>
    <div class="turn">
      <div class="rec was rise" ${d(600)}><small>${best.a.y}</small><b>${best.a.w}–${best.a.l}</b></div>
      <i class="rise" ${d(850)} aria-hidden="true">▼</i>
      <div class="rec now rise" ${d(1100)}><small>${best.b.y}</small><b>${best.b.w}–${best.b.l}</b></div>
    </div>
    <p class="sub rise" style="--d:1400ms;text-align:center">+${best.dw} wins in one season${best.a.h !== best.b.h ? `, after taking over from ${esc(best.a.h).replace(/^./, "$&<wbr>")}` : ""}.</p>
  </div>`;
  } });
  add({ ch: "legacy", tone: "chap", real: true, html: () => {
    const rows = franchises.map((f) => ({ f, ...allTime(f) })).sort((a, b) => b.pct - a.pct);
    return `<div class="body" style="gap:calc(2.6*var(--u))">
    <div class="kick rise" ${d(100)}>All-time table</div>
    <h2 class="hl s rise" ${d(200)}>Win rate across every season</h2>
    <div class="rows" style="gap:calc(1.5*var(--u))">${rows.map((r, i) => `<div class="stat" style="grid-template-columns:calc(24*var(--u)) 1fr calc(18*var(--u))"><span style="font-size:calc(2.5*var(--u))">${esc(r.f)}</span><div class="tr"><i style="--w:${(r.pct * 100).toFixed(0)}%;--d:${400 + i * 80}ms"></i></div><b>${r.w}–${r.l}</b></div>`).join("")}</div>
    <p class="sub rise" ${d(1500)}>Only managers' seasons under their current handle are counted.</p>
  </div>`;
  } });
  add(chapter("teams", "Twelve cards. Swipe through every team in the league."));
  add({ ch: "teams", tone: "ink", real: true, hold: 2e4, html: () => `
  <div class="body" style="gap:calc(3*var(--u))">
    <div class="kick rise" ${d(100)}>League cards</div>
    <h2 class="hl s rise" ${d(200)}>All twelve teams</h2>
    <div class="deckwrap rise" ${d(400)}>
      <div class="tdeck" id="tdeck">${T26.map((t, i) => {
    const a = allTime(t.f);
    return `
        <div class="tc" style="--h:${hue(t.f)}"><div class="rk">${String(i + 1).padStart(2, "0")}</div><div class="nmx">${esc(t.f)}</div><div class="aw">${a.titles ? a.titles + "× champion" : `Best: ${a.best.y}, ${a.best.w}–${a.best.l}`}</div>
        <dl><div><dt>${D.season} record</dt><dd>${t.w}–${t.l}</dd></div><div><dt>Points for</dt><dd>${G(t.pf)}</dd></div><div><dt>All-time</dt><dd>${a.w}–${a.l}</dd></div><div><dt>Seasons</dt><dd>${a.seasons}</dd></div></dl></div>`;
  }).join("")}</div>
      <div class="dctl"><button class="darr l" data-act="deck" data-dir="-1" aria-label="Previous team">‹</button><span class="dcount"></span><button class="darr r" data-act="deck" data-dir="1" aria-label="Next team">›</button></div>
    </div>
  </div>` });
  add({ ch: "teams", tone: "chap", real: true, hold: 12e3, html: () => `
  <div class="body" style="gap:calc(2.2*var(--u))">
    <div class="kick rise" ${d(100)}>The league card</div>
    <h2 class="hl s rise" ${d(200)}>${D.season} in one frame</h2>
    <div class="rows lc" style="gap:calc(1.2*var(--u))">${T26.slice(0, 5).map((r, i) => `<div class="row fromL" ${d(400 + i * 150)} style="padding:calc(1.8*var(--u)) calc(3*var(--u))"><span class="num">${i + 1}</span>${av(r.f, 8)}<div class="txt"><div class="nm" style="font-size:calc(4*var(--u))">${esc(r.f)}</div></div><span class="val">${r.w}–${r.l}</span></div>`).join("")}</div>
    <div class="tiles four">${[["Most points", D.recapStats.mostPoints], ["Fewest points", D.recapStats.fewestPoints], ["Trades", D.recapStats.trades], ["Waiver adds", D.recapStats.claims]].map(([k, v], i) => `<div class="tile popin" ${d(1200 + i * 130)}><small>${k}</small><b style="font-size:calc(${String(v).length > 5 ? 5.2 : 9}*var(--u))">${v}</b></div>`).join("")}</div>
    <div style="display:flex;gap:calc(2.4*var(--u))"><button class="btn" data-act="copy-league" id="copyleague">Share league card</button></div>
  </div>` });
  add({ ch: "teams", tone: "ink", real: true, last: true, html: () => `
  <div class="body">
    <div class="kick rise" ${d(100)}>That's a wrap</div>
    <h2 class="mega rise" style="--d:${250}ms;font-size:calc(22*var(--u))">See you in<br><span>${D.season + 1}</span></h2>
    <p class="sub rise" ${d(700)}>The rookie draft is the Saturday of Labor Day weekend. Waivers reset the first Monday of August.</p>
    <div class="rise" style="--d:${1e3}ms;display:flex;gap:calc(2.4*var(--u))"><button class="btn" data-act="restart">Replay</button></div>
  </div>` });
  const total = S.length;
  let idx = 0, dir = 1, auto = false, tm = 0, fx = null, ignoreHash = false;
  const segsEl = document.getElementById("segs"), chlabel = document.getElementById("chlabel"), chip = document.getElementById("chip");
  const btnPrev = document.getElementById("btn-prev"), btnNext = document.getElementById("btn-next"), icoAuto = document.getElementById("ico-auto");
  segsEl.innerHTML = CH.map(() => '<div class="seg"><i></i></div>').join("");
  const segs = [...segsEl.querySelectorAll("i")];
  const chIdx = CH.map((c) => S.map((s, i) => s.ch === c.id ? i : -1).filter((i) => i >= 0));
  const deckAt = (sc) => {
    const x = sc.scrollLeft + sc.children[0].offsetLeft;
    let best = 0;
    [...sc.children].forEach((c, i) => {
      if (Math.abs(c.offsetLeft - x) < Math.abs(sc.children[best].offsetLeft - x)) best = i;
    });
    return best;
  };
  const deckShow = (sc, i) => {
    const out = sc.closest(".deckwrap").querySelector(".dcount");
    if (out) out.textContent = `${i + 1} / ${sc.children.length}`;
  };
  function hydrate(el) {
    el.querySelectorAll(".deck,.tdeck").forEach((sc) => {
      if (!sc.children.length) return;
      deckShow(sc, 0);
      let t = 0;
      sc.addEventListener("scroll", () => {
        clearTimeout(t);
        t = setTimeout(() => deckShow(sc, deckAt(sc)), 120);
      }, { passive: true });
    });
    if (reduce) return;
    el.querySelectorAll("[data-count]").forEach((n) => {
      const to = parseFloat(n.dataset.count), dec = +n.dataset.dec || 0, del = +n.dataset.delay || 300, dur = +n.dataset.dur || 1200, suf = n.dataset.suf || "";
      const set = (v) => {
        n.textContent = Number(v.toFixed(dec)).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      };
      set(0);
      const t0 = performance.now() + del;
      const tick = (now) => {
        if (!n.isConnected) return;
        const k = Math.min(1, Math.max(0, (now - t0) / dur));
        set(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  const rail = document.getElementById("rail");
  function buildRail() {
    rail.innerHTML = '<div class="rt">Chapters</div>' + CH.map((c, i) => `<button data-ch="${i}"><b>${c.n}</b><span>${c.t}</span></button>`).join("");
    rail.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const list = chIdx[+b.dataset.ch];
      if (!list || !list.length) return;
      dir = list[0] > idx ? 1 : -1;
      idx = list[0];
      render();
    });
  }
  function chrome(s) {
    const p = pal(s);
    document.body.style.setProperty("--sbg", p.bg);
    document.body.style.setProperty("--acc", p.pop);
    if (!rail.firstChild) buildRail();
    rail.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", CH[i] && CH[i].id === s.ch));
    stage.dataset.ink = p.fg === "#0a0e13" ? "dark" : "light";
    const c = CH.findIndex((x) => x.id === s.ch);
    segs.forEach((b, i) => {
      const list = chIdx[i];
      const at = list.indexOf(idx);
      b.style.width = (c > i ? 100 : c === i ? (at + 1) / list.length * 100 : 0) + "%";
    });
    chlabel.textContent = c >= 0 ? `${CH[c].n} · ${CH[c].t}` : "";
    if (s.chapter || s.cover || s.last) {
      chip.textContent = "";
      chip.style.display = "none";
    } else {
      chip.style.display = "";
      chip.className = "datachip" + (s.real === true ? "" : " sample");
      chip.textContent = s.real === true ? `${D.season} league data` : s.real === "mix" ? "Part sample data" : "Sample data";
    }
    btnPrev.disabled = idx === 0;
    btnNext.disabled = idx === total - 1;
  }
  const wideMQ = window.matchMedia("(min-width:1000px) and (min-aspect-ratio:5/4)");
  const TXT = /(^|\s)(kick|hl|mega|yr|sub|ptag|pname|hint|addbtn|wpl)(\s|$)/;
  function widen(el) {
    if (!wideMQ.matches) return;
    const b = el.querySelector(".body");
    if (!b || b.querySelector(":scope>.pc")) return;
    const kids = [...b.children], t = [], v = [];
    kids.forEach((k) => (TXT.test(k.getAttribute("class") || "") ? t : v).push(k));
    const ct = document.createElement("div");
    ct.className = "colt";
    t.forEach((k) => ct.appendChild(k));
    b.appendChild(ct);
    if (v.length) {
      const cv = document.createElement("div");
      cv.className = "colv";
      v.forEach((k) => cv.appendChild(k));
      b.appendChild(cv);
    } else b.classList.add("solo");
  }
  wideMQ.addEventListener("change", () => render());
  function render() {
    if (fx) {
      fx();
      fx = null;
    }
    const s = S[idx], p = pal(s);
    host.innerHTML = `<section class="slide" data-i="${idx}" style="--sbg:${p.bg};--soft:${p.soft};--pop:${p.pop};--onpop:${p.onpop};--fg:${p.fg};--ox:${dir > 0 ? "88%" : "12%"}">${decor(s)}${nm(s.html())}</section>`;
    const el = host.firstElementChild;
    widen(el);
    hydrate(el);
    if (s.after) fx = s.after(el) || null;
    chrome(s);
    clearTimeout(tm);
    if (auto && idx < total - 1) tm = setTimeout(() => go(1), s.hold || 7200);
    else if (auto) setAuto(false);
    try {
      const h = "#slide-" + (idx + 1);
      if (location.hash !== h) {
        ignoreHash = true;
        location.hash = h;
      }
    } catch (e) {
    }
  }
  function go(n) {
    let t = Math.max(0, Math.min(total - 1, idx + n));
    if (locked && S[t] && S[t].picker) t = Math.max(0, Math.min(total - 1, t + (n > 0 ? 1 : -1)));
    if (t === idx) return;
    dir = n > 0 ? 1 : -1;
    idx = t;
    render();
  }
  function setAuto(v) {
    auto = v;
    icoAuto.setAttribute("d", v ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z");
    document.getElementById("btn-auto").setAttribute("aria-label", v ? "Pause slideshow" : "Play slideshow");
    clearTimeout(tm);
    if (v) {
      const s = S[idx];
      tm = setTimeout(() => go(1), s.hold || 7200);
    }
  }
  const CARDW = 1080, CARDH = 1350;
  const DISP = '"Big Shoulders Display", Impact, sans-serif', MONO = '"IBM Plex Mono", monospace';
  const plain = (t) => HRE ? String(t).replace(HRE, (m) => tname(m)) : String(t);
  function write(g, text, x, y, size, colour, o = {}) {
    let px = size;
    const set = () => {
      g.font = `${o.weight || 900} ${px}px ${o.font || DISP}`;
    };
    set();
    if (o.max) while (px > 20 && g.measureText(text).width > o.max) {
      px -= 2;
      set();
    }
    g.fillStyle = colour;
    g.textAlign = o.align || "center";
    g.textBaseline = "alphabetic";
    g.fillText(text, x, y);
  }
  function box(g, x, y, w, h, r, fill) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
  }
  const logo = (handle) => new Promise((done) => {
    const t = TI[tkey(handle)];
    if (!t) return done(null);
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = `logos/${t.l}`;
  });
  function disc(g, img, x, y, r) {
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = "#1a212b";
    g.fill();
    g.clip();
    if (img) g.drawImage(img, x - r, y - r, r * 2, r * 2);
    g.restore();
  }
  async function blank() {
    await Promise.all([`900 80px ${DISP}`, `600 30px ${MONO}`].map((f) => document.fonts.load(f).catch(() => {
    })));
    const c = document.createElement("canvas");
    c.width = CARDW;
    c.height = CARDH;
    const g = c.getContext("2d");
    g.fillStyle = "#0a0e13";
    g.fillRect(0, 0, CARDW, CARDH);
    const glow = g.createRadialGradient(CARDW / 2, 0, 0, CARDW / 2, 0, 900);
    glow.addColorStop(0, "rgba(245,184,61,.28)");
    glow.addColorStop(1, "rgba(245,184,61,0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, CARDW, CARDH);
    g.strokeStyle = "#f5b83d";
    g.lineWidth = 10;
    g.beginPath();
    g.roundRect(30, 30, CARDW - 60, CARDH - 60, 48);
    g.stroke();
    write(g, `CCFL WRAPPED  ·  ${D.season}`, CARDW / 2, 128, 34, "#f5b83d", { font: MONO, weight: 600 });
    write(g, "ccfl.football/wrapped", CARDW / 2, CARDH - 78, 30, "rgba(241,236,224,.7)", { font: MONO, weight: 600 });
    return { c, g };
  }
  function tile(g, x, y, w, label, value) {
    box(g, x, y, w, 180, 28, "rgba(241,236,224,.09)");
    write(g, label.toUpperCase(), x + w / 2, y + 52, 26, "rgba(241,236,224,.65)", { font: MONO, weight: 600, max: w - 40 });
    write(g, String(value), x + w / 2, y + 143, 82, "#f1ece0", { max: w - 40 });
  }
  async function teamCard() {
    const r = T26.find((x) => x.f === sel), at = allTime(sel);
    const [{ c, g }, img] = await Promise.all([blank(), logo(sel)]);
    disc(g, img, CARDW / 2, 340, 160);
    g.strokeStyle = "#f5b83d";
    g.lineWidth = 8;
    g.beginPath();
    g.arc(CARDW / 2, 340, 168, 0, Math.PI * 2);
    g.stroke();
    write(g, tname(sel).toUpperCase(), CARDW / 2, 625, 110, "#f1ece0", { max: CARDW - 140 });
    write(g, `${r.w}–${r.l}`, CARDW / 2, 880, 260, "#f5b83d");
    write(g, `${D.season} RECORD`, CARDW / 2, 938, 30, "rgba(241,236,224,.65)", { font: MONO, weight: 600 });
    tile(g, 90, 1e3, 280, "Points", G(r.pf));
    tile(g, 400, 1e3, 280, "All-time", `${at.w}–${at.l}`);
    tile(g, 710, 1e3, 280, "Titles", at.titles);
    return c;
  }
  async function leagueCard() {
    const top = T26.slice(0, 5);
    const [{ c, g }, ...imgs] = await Promise.all([blank(), ...top.map((r) => logo(r.f))]);
    write(g, "TOP OF THE LEAGUE", CARDW / 2, 250, 100, "#f1ece0", { max: CARDW - 140 });
    top.forEach((r, i) => {
      const y = 300 + i * 132;
      box(g, 90, y, CARDW - 180, 114, 28, i ? "rgba(241,236,224,.09)" : "rgba(245,184,61,.24)");
      write(g, String(i + 1), 148, y + 82, 70, "#f5b83d");
      disc(g, imgs[i], 250, y + 57, 44);
      write(g, tname(r.f).toUpperCase(), 322, y + 80, 62, "#f1ece0", { align: "left", max: 470 });
      write(g, `${r.w}–${r.l}`, CARDW - 126, y + 80, 62, "#f5b83d", { align: "right" });
    });
    tile(g, 90, 990, 440, "Trades", D.recapStats.trades);
    tile(g, 550, 990, 440, "Waiver adds", D.recapStats.claims);
    write(g, `MOST POINTS: ${plain(D.recapStats.mostPoints).toUpperCase()}`, CARDW / 2, 1225, 44, "#f1ece0", { max: CARDW - 140 });
    return c;
  }
  async function shareCard(btn, draw, name) {
    setAuto(false);
    const say = (t) => {
      btn.textContent = t;
    };
    say("Making image…");
    const png = draw().then((c) => new Promise((res, rej) => c.toBlob((b) => b ? res(b) : rej(new Error("no image")), "image/png")));
    const phone = window.matchMedia("(pointer:coarse)").matches;
    if (phone && navigator.canShare) {
      const file = new File([await png], name, { type: "image/png" });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: "https://ccfl.football/wrapped" });
          say("Shared");
          return;
        } catch (err) {
          if (err.name === "AbortError") {
            say("Share again");
            return;
          }
        }
      }
    } else {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
        say("Copied");
        return;
      } catch (err) {
      }
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await png);
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 4e3);
    say("Image saved");
  }
  stage.addEventListener("change", (e) => {
    if (e.target.id !== "viewsel") return;
    const u = new URL(location.href);
    u.searchParams.set("team", e.target.value);
    u.hash = "#slide-" + (idx + 1);
    location.href = u.toString();
    location.reload();
  });
  stage.addEventListener("click", (e) => {
    const a = e.target.closest("[data-act]");
    if (!a) return;
    const act = a.dataset.act;
    if (act === "next") go(1);
    else if (act === "prev") go(-1);
    else if (act === "auto") setAuto(!auto);
    else if (act === "restart") {
      idx = 0;
      dir = -1;
      render();
    } else if (act === "flip") a.classList.toggle("flipped");
    else if (act === "deck") {
      setAuto(false);
      const sc = a.closest(".deckwrap").querySelector(".deck,.tdeck"), n = sc.children.length;
      const to = (deckAt(sc) + Number(a.dataset.dir) + n) % n;
      sc.scrollTo({ left: sc.children[to].offsetLeft - sc.children[0].offsetLeft, behavior: reduce ? "auto" : "smooth" });
      deckShow(sc, to);
    } else if (act === "pick") {
      sel = franchises.find((f) => f === a.dataset.h || tname(f) === a.dataset.h) || sel;
      go(1);
    } else if (act === "pick-again") {
      locked = false;
      dir = -1;
      idx = S.findIndex((s) => s.ch === "you" && !s.chapter);
      render();
    } else if (act === "copy-league") shareCard(a, leagueCard, `ccfl-${D.season}-league.png`);
    else if (act === "copy") shareCard(a, teamCard, `ccfl-${D.season}-${tname(sel).replace(/[^A-Za-z0-9]+/g, "-").toLowerCase()}.png`);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("tcard")) {
      e.preventDefault();
      e.target.classList.toggle("flipped");
      return;
    }
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "p" || e.key === "P") setAuto(!auto);
    else if (e.key === "Home") {
      idx = 0;
      dir = -1;
      render();
    }
  });
  let tx = null, ty = 0, tIn = false;
  stage.addEventListener("touchstart", (e) => {
    tx = e.touches[0].clientX;
    ty = e.touches[0].clientY;
    tIn = !!e.target.closest(".deck,.tdeck");
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (tx === null || tIn) {
      tx = null;
      return;
    }
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    tx = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  window.addEventListener("hashchange", () => {
    if (ignoreHash) {
      ignoreHash = false;
      return;
    }
    const m = /^#slide-(\d+)$/.exec(location.hash);
    if (m) {
      const t = Math.min(total, Math.max(1, +m[1])) - 1;
      if (t !== idx) {
        dir = t > idx ? 1 : -1;
        idx = t;
        render();
      }
    }
  });
  const LEAGUE = "1312254606092279808";
  function huntHtml() {
    const h = D.hunt;
    if (!h) return "";
    const side = (t) => `<span>${av(t, 9)}<b>${esc(t)}</b></span>`;
    const row = (a, word, b) => `<div class="hg">${side(a)}<i>${word}</i>${side(b)}</div>`;
    const body = h.champion ? `<h3>${D.season} champion</h3>${row(h.champion, "beat", h.runner)}` : `<h3>Still in the hunt · ${h.week} ${h.round}</h3>${h.games.map(([a, b]) => row(a, "vs", b)).join("")}${h.byes && h.byes.length ? `<p>Bye: ${h.byes.map(esc).join(", ")}</p>` : ""}`;
    return `<div class="hunt rise" ${d(1100)}>${body}</div>`;
  }
  function huntFrom(bracket, name, start, roundType) {
    const by = {};
    bracket.forEach((m) => {
      by[m.m] = m;
    });
    const side = (m, k) => {
      if (m[k]) return m[k];
      const f = m[`${k}_from`];
      if (!f) return null;
      const src = by[f.w || f.l];
      return src && (f.w ? src.w : src.l) || null;
    };
    const path = bracket.filter((m) => !m.p || m.p === 1);
    if (!path.length) return null;
    const last = Math.max(...path.map((m) => m.r)), final = path.find((m) => m.p === 1);
    if (final && final.w) return { champion: name(final.w), runner: name(final.l) };
    const open = path.filter((m) => !m.w);
    if (!open.length) return null;
    const r = Math.min(...open.map((m) => m.r));
    const games = path.filter((m) => m.r === r).map((m) => [side(m, "t1"), side(m, "t2")]);
    if (games.some(([a, b]) => !a || !b)) return null;
    const playing = new Set(games.flat());
    const byes = [...new Set(path.filter((m) => m.r > r).flatMap((m) => [m.t1, m.t2]).filter((t) => t && !playing.has(t)))];
    const week = start + r - 1;
    return {
      week: r === last && roundType === 1 ? `Weeks ${week}–${week + 1}` : `Week ${week}`,
      round: r === last ? "final" : r === last - 1 ? "semifinals" : "first round",
      games: games.map((g) => g.map(name)),
      byes: byes.map(name)
    };
  }
  async function followPlayoffs() {
    const get = async (path) => {
      const r = await fetch(`https://api.sleeper.app/v1/league/${LEAGUE}${path}`);
      if (!r.ok) throw new Error(r.status);
      return r.json();
    };
    try {
      const [league, users, rosters, bracket] = await Promise.all([get(""), get("/users"), get("/rosters"), get("/winners_bracket")]);
      const name = (id) => {
        const owner = rosters.find((x) => x.roster_id === id);
        const u = owner && users.find((x) => x.user_id === owner.owner_id);
        if (!u) throw new Error("unknown team");
        return u.display_name;
      };
      const next = huntFrom(bracket, name, league.settings.playoff_week_start, league.settings.playoff_round_type);
      if (!next) return;
      const changed = JSON.stringify(next) !== JSON.stringify(D.hunt);
      D.hunt = next;
      if (next.champion) {
        const banner = D.banners.find((x) => x.y === D.season);
        if (banner) {
          banner.champ = next.champion;
          banner.runner = next.runner;
        }
        H.forEach((r) => {
          if (r.y === D.season && r.f === next.champion) r.pl = 1;
          if (r.y === D.season && r.f === next.runner) r.pl = 2;
        });
      }
      if (changed && S[idx].ch === "legacy") render();
    } catch (err) {
    }
  }
  followPlayoffs();
  const m0 = /^#slide-(\d+)$/.exec(location.hash || "");
  if (m0) idx = Math.min(total, Math.max(1, +m0[1])) - 1;
  render();
  window.__wrapped = { go: (n) => {
    idx = n;
    render();
  }, total };
})();
