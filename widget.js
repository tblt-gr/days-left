// Comptes à rebours: jusqu'à 6 feuillets d'éphéméride, grille 3 x 2 remplie de haut en bas puis de gauche à droite. Style moderne sobre, blanc et gris.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight, middle = Alignment.CenterVertically;
const K = { ground: P("#F2F3F5", "#111214"), face: P("#FFFFFF", "#1C1E21"), band: P("#E4E6E9", "#2B2E32"), onBand: P("#2B2D31", "#E6E8EB"), ink: P("#16171A", "#F2F3F5"), soft: P("#5E626A", "#A2A7AF"), sheet1: P("#DDE0E4", "#2A2D31"), sheet2: P("#CDD1D6", "#363A3F"), ghost: P("#FFFFFF", "#1C1E21"), mark: P("#3A3D42", "#C9CDD3"), btn: P("#2B2D31", "#E6E8EB"), onBtn: P("#FFFFFF", "#16171A") };
const MAX = 6;

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const day = dayAt(y, +month, +n); if (day >= today && partsOf(day).n === +n) return day; } return undefined; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Lire « Vacances 14/02/2027 », « Noël 25/12 », « Bac 2027-06-15 » ou « Noël 25 décembre ».
const plain = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const MONTHS = ["janv", "fevr", "mars", "avr", "mai", "juin", "juil", "aout", "sept", "oct", "nov", "dec"];
const monthOf = w => { const p = plain(w).replace(/\./g, ""); if (p.length < 3) return 0; const i = MONTHS.findIndex(m => p.startsWith(m) || m.startsWith(p)); return i + 1; };
const parse = text => {
  let m = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return { at: m[0], y: +m[1], mo: +m[2], d: +m[3] };
  m = text.match(/(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[\/.\-]\s*(\d{2,4}))?/);
  if (m) return { at: m[0], y: m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : null, mo: +m[2], d: +m[1] };
  m = text.match(/(\d{1,2})(?:er)?\s+([A-Za-zÀ-ÿ.]+)(?:\s+(\d{4}))?/);
  if (m && monthOf(m[2])) return { at: m[0], y: m[3] ? +m[3] : null, mo: monthOf(m[2]), d: +m[1] };
  return null;
};
const targetOf = (c, now, zone) => (c.y ? dayAt(c.y, c.mo, c.d) : nextOccurrence(c.mo, c.d, now, zone));

widget = {
  initialState: { items: [], next: 1 }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx, a) {
      const s = ctx.state, text = String(a?.text ?? "").trim(), date = parse(text);
      if (!date) {
        const i = s.items.findIndex(c => plain(c.name) === plain(text));
        if (i < 0) throw new Error("Écris un nom et une date, par ex. Noël 25/12");
        s.items.splice(i, 1);
        return;
      }
      if (date.mo < 1 || date.mo > 12 || date.d < 1 || date.d > 31 || (date.y && partsOf(dayAt(date.y, date.mo, date.d)).n !== date.d)) throw new Error("Cette date n'existe pas");
      const name = text.replace(date.at, "").replace(/[\s:,\-–]+$|^[\s:,\-–]+/g, "").replace(/\s+(le|au|du|pour)$/i, "").trim() || "Compteur";
      const same = s.items.find(c => plain(c.name) === plain(name));
      if (same) { Object.assign(same, { y: date.y, mo: date.mo, d: date.d }); return; }
      if (s.items.length >= MAX) throw new Error("6 compteurs au plus : tape le nom d'un compteur pour le retirer");
      s.items.push({ id: s.next++, name: name.slice(0, 60), y: date.y, mo: date.mo, d: date.d });
    },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, fs = ctx.fontScale, E = W < 150 || H < 130 ? 16 : 20, today = dayOf(ctx.now, ctx.timeZone);
    const list = ctx.state.items.map(c => { const t = targetOf(c, ctx.now, ctx.timeZone); return { ...c, t, n: t === undefined ? NaN : t - today }; }), n = list.length;
    const rail = f === "wide";
    const add = FilledIconButton(M.size(40), { onClick: action("add"), colors: IconButtonDefaults.filledIconButtonColors({ containerColor: K.btn, contentColor: K.onBtn }) }, Icon("add", M.size(20), { bold: true, contentDescription: "Ajouter ou retirer un compteur" }));
    const gW = W - 2 * E - (rail ? 48 : 0), gH = H - 2 * E - (rail ? 0 : 48);

    // Un feuillet: la bande grise avec le nom, le nombre de jours en grand, la pile des feuilles qui restent dessous.
    const leaf = (c, m, lh, lwid) => {
      const two = c.name.length * 13 * 0.6 > lwid - 14, band = (two ? 2 : 1) * 13 * 1.3 * fs + 8, body = lh - 6 - band - 4;
      const unitOn = body >= 52 * fs, dateOn = f !== "small" && body >= 96 * fs, moreOn = f !== "small" && body >= 110 * fs && c.n >= 7;
      const side = f !== "small" && lwid >= 220 && body >= 90 && body < 230 && c.n >= 1, dotsOn = f !== "small" && c.n >= 1 && (side || (body >= 230 && lwid >= 80));
      const tw = side ? lwid / 2 - 16 : lwid - 12, words = (unitOn ? 18 * fs : 0) + (dateOn ? 22 * fs : 0) + (moreOn ? 22 * fs : 0);
      const top = Math.max(17, Math.min(side ? 80 : dotsOn ? 72 : 140, tw / (hero => hero.length * 0.62)(c.n >= 1 ? String(c.n) : "Jour J"), ((dotsOn && !side ? body * 0.5 : body) - words) / 1.25));
      const left = side ? body - 24 : (body - words * 1.3 - top * 1.4 - 40) * 0.85;
      const field = m => { const g = Math.min(c.n, 2000), rw = (side ? lwid / 2 - 16 : lwid - 24) * 0.9, rh = left * 0.72; let cols = 4, p = 0; for (let q = 4; q <= Math.min(g, 60); q++) { const s = Math.min(rw / q, rh / Math.ceil(g / q), 40); if (s >= p) [cols, p] = [q, s]; }
        return Box(m, { contentAlignment: Alignment.Center }, Dots(M.size(cols * p, Math.ceil(g / cols) * p).semantics({ contentDescription: g + " feuilles restantes" }), { data: Array.from({ length: g }, (_, i) => (i === 0 ? 1 : 0.35)), columns: cols, gap: 0.3, shape: "circle", color: K.mark, empty: K.sheet1 })); };
      const hero = !(c.n >= 0) ? "Fini" : c.n === 0 ? "Jour J" : String(c.n);
      const unit = !(c.n >= 0) ? "passé" : c.n === 0 ? "aujourd'hui" : c.n === 1 ? "jour" : "jours";
      const more = c.n >= 7 ? Math.floor(c.n / 7) + " sem." + (c.n % 7 ? " " + (c.n % 7) + " j" : "") : "";
      const sheets = c.n >= 2 ? 2 : c.n === 1 ? 1 : 0, small = { fontSize: 13, color: K.soft, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center };
      return Column(m,
        Column(M.weight(1).fillMaxWidth().clip(RoundedCornerShape(12)).background(K.face),
          Box(M.fillMaxWidth().background(K.band).padding({ horizontal: 6, vertical: 4 }), { contentAlignment: Alignment.Center },
            Text(c.name, M.fillMaxWidth(), { fontSize: 13, fontWeight: Medium, color: K.onBand, letterSpacing: 0, maxLines: 2, lineHeight: 16, overflow: TextOverflow.Ellipsis, textAlign: TextAlign.Center })),
          (side ? kids => Row(M.weight(1).fillMaxWidth().padding({ horizontal: 8, vertical: 6 }), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
            Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally }, kids), field(M.weight(1).fillMaxHeight()))
            : kids => Column(M.weight(1).fillMaxWidth().padding({ horizontal: 6, vertical: 2 }), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally }, kids, dotsOn && left >= 40 ? field(M.weight(1).fillMaxWidth().padding({ top: 8 })) : null))([
            Text(hero, M.fillMaxWidth().weight(1, false), { fontSize: top, fontWeight: SemiBold, color: K.ink, letterSpacing: 0, maxLines: 1, textAlign: TextAlign.Center, fontFeatureSettings: "tnum", autoSize: TextAutoSize.StepBased({ minFontSize: 13, maxFontSize: top }) }),
            unitOn ? Text(unit, M.fillMaxWidth(), { ...small, autoSize: TextAutoSize.StepBased({ minFontSize: 10, maxFontSize: 13 }) }) : null,
            dateOn && c.t !== undefined ? Text(sayDay(c.t, ctx.locale, { day: "numeric", month: "short", year: c.y ? "numeric" : undefined }), M.fillMaxWidth().padding({ top: 6 }), { ...small, autoSize: TextAutoSize.StepBased({ minFontSize: 10, maxFontSize: 13 }) }) : null,
            moreOn ? Text(more, M.fillMaxWidth().padding({ top: 4 }), { ...small, autoSize: TextAutoSize.StepBased({ minFontSize: 10, maxFontSize: 13 }) }) : null])),
        Box(M.fillMaxWidth().padding({ horizontal: 6 }).height(3).alpha(sheets >= 1 ? 1 : 0).background(K.sheet1, RoundedCornerShape({ bottomStart: 3, bottomEnd: 3 }))),
        Box(M.fillMaxWidth().padding({ horizontal: 12 }).height(3).alpha(sheets >= 2 ? 1 : 0).background(K.sheet2, RoundedCornerShape({ bottomStart: 3, bottomEnd: 3 }))));
    };

    // La grille: 2 lignes (3 en haut quand c'est étroit), remplie colonne par colonne. Les cases vides ne s'affichent pas.
    const R0 = rail || W >= 300 ? 2 : 3, R = Math.max(1, Math.min(R0, n)), C = Math.ceil(n / R);
    const lw = (gW - (C - 1) * 8) / C, lh = (gH - (R - 1) * 8) / R;
    const bandOf = c => (c.name.length * 13 * 0.6 > lw - 14 ? 2 : 1) * 13 * 1.3 * fs + 8;
    const wordOk = c => Math.max(...c.name.split(/\s+/).map(w => w.length)) * 13 * 0.62 * fs <= lw - 14 && c.name.length * 13 * 0.6 * fs <= 2 * (lw - 14) * 0.85;
    const gridOk = lw >= 60 * fs && C <= 3 && list.every(c => wordOk(c) && lh - 10 - bandOf(c) >= 44 * fs);
    let body;
    if (n === 0) {
      body = Column(M.weight(1).fillMaxWidth().clip(RoundedCornerShape(12)).background(K.ghost),
        Box(M.fillMaxWidth().height(20).background(K.band)),
        Column(M.weight(1).fillMaxWidth().padding({ vertical: 8 }), { verticalArrangement: Arrangement.SpaceEvenly, horizontalAlignment: Alignment.CenterHorizontally },
          gH >= 200 ? Icon("calendar", M.size(Math.min(gW - 32, gH * 0.3, 120)), { tint: K.mark }) : null,
          Text("Ajoute une date", M.fillMaxWidth().padding({ horizontal: 8 }), { fontSize: 13, fontWeight: SemiBold, color: K.ink, letterSpacing: 0, maxLines: 3, textAlign: TextAlign.Center }),
          gH >= 120 && W >= 250 || gH >= 200 ? Text("ex. Noël 25/12", M.fillMaxWidth().padding({ horizontal: 8 }), { fontSize: 13, color: K.soft, letterSpacing: 0, maxLines: 2, textAlign: TextAlign.Center }) : null));
    } else if (gridOk) {
      body = Row(M.weight(1).fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(8) },
        Array.from({ length: C }, (_, col) => Column(M.weight(1).fillMaxHeight(), { verticalArrangement: Arrangement.spacedBy(8) },
          Array.from({ length: R }, (_, row) => { const c = list[col * R + row]; return c ? leaf(c, M.weight(1).fillMaxWidth(), lh, lw) : Spacer(M.weight(1)); }))));
    } else {
      const k = Math.max(1, Math.min(n, Math.floor(gH / (96 * Math.min(fs, 1.3))))), ph = gH / k;
      body = LazyColumn(M.weight(1).fillMaxWidth(), items(list, { key: c => c.id }, c => leaf(c, M.fillMaxWidth().fillParentMaxHeight(1 / k).padding({ bottom: k > 1 ? 6 : 0 }), ph - (k > 1 ? 6 : 0), gW)));
    }

    const root = content => Surface({ color: K.ground, contentColor: K.ink }, content);
    if (rail) return root(Row(M.fillMaxSize().padding(E), { horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1).fillMaxHeight(), body), add));
    return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(8) },
      Row(M.fillMaxWidth().height(40), { verticalAlignment: middle, horizontalArrangement: Arrangement.spacedBy(8) },
        W >= 200 ? Icon("calendar", M.size(20), { tint: K.soft }) : null, Text(W < 250 ? "Jours" : "Jours restants", M.weight(1), { fontSize: 15, color: K.soft, letterSpacing: 0, maxLines: 1 }), add),
      body));
  },
};
