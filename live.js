'use strict';
/* Тікелей эфир: ережелер (Arena), сервер (LiveHost), үлкен экран (Stage) және ойыншы (Seat) */
Object.assign(I18N, {
  lvTeams: 'Командалар', lvTeams0: 'Жеке ойын', lvTeamsN: '{0} команда', lvTeamSelf: 'Команданы ойыншылар өздері таңдайды', lvTeamPick: 'Командаңызды таңдаңыз', lvTeamYou: 'Сіздің команда: {0}', lvTeamT: 'Командалар кестесі', lvTeamAvg: 'орташа ұпай', lvMembers: '{0} ойыншы',
  lvTeam0: 'Қызыл', lvTeam1: 'Көк', lvTeam2: 'Жасыл', lvTeam3: 'Сары', lvTeam4: 'Күлгін', lvTeam5: 'Қызғылт',
  lvPower: 'Күшейткіштер (50 де 50, қос ұпай)', lvHalf: '50 де 50', lvDouble: 'Қос ұпай', lvHalfP: 'Екі қате жауап жойылады', lvDoubleP: 'Дұрыс жауапқа екі есе ұпай', lvDoubled: 'Қос ұпай', lvReact: 'Телефоннан реакция жіберу', lvNames: 'Әдепсіз аттарды ауыстыру', lvRenamed: 'Бұл атты қолдануға болмайды, сізге жаңа ат берілді: {0}',
  lvHard: 'Соңында қиын сұрақтарды қайталау', lvHardRound: 'Қайталау раунды', lvHardGo: 'Қиын сұрақтарды қайталау ({0})', lvNoTime: 'Шектеусіз', lvDraw: 'Сұрақ саны', lvDrawAll: 'Бәрі ({0})', lvPart_: 'Жартылай дұрыс', lvShareRight: '{0}% дұрыс жауап берді', lvPhones: 'Жауапты телефонда орындаңыз', lvPoll: 'Пікір сұрау: ұпай берілмейді', lvPollDone: 'Пікіріңіз қабылданды', lvTop: 'Жиі жазылған жауаптар', lvMore: 'Қосымша баптау',
  lvLook: 'Кейіпкерді безендіру', lvDiceName: 'Кездейсоқ ат', lvVideo: 'Видео экранда жүріп жатыр', lvHardN: 'Қиын сұрақ болмады',
  lvShow: 'Сұрақ телефонда да көрінсін', lvLook: 'Экранға қараңыз', lvReading: 'Сұрақ оқылуда', lvPart: 'Дұрыс жауап', lvSpeed: 'Жылдамдық', lvBehind: '{0} сізден {1} ұпай алда', lvEqual: '{0} ойыншымен ұпайыңыз тең', lvDrum: 'Жеңімпаздар анықталуда…',
  lvHow: 'Қалай өткіземіз?', lvBoth: 'Сервер және экран', lvBothP: 'Осы құрылғы ойынды жүргізеді, сұрақтар да осында көрінеді.',
  lvOnly: 'Тек сервер', lvOnlyP: 'Осы құрылғы пульт болады. Сыныптағы экран бөлек кодпен қосылады.',
  lvStart: 'Эфирді ашу', lvOpening: 'Ашылуда…', lvTime: 'Бір сұраққа уақыт', lvAuto: 'Келесі сұраққа өзі өтеді', lvMix: 'Сұрақтарды араластыру',
  lvChecking: 'Құрылғы тексерілуде…', lvCan: 'Құрылғы тексерілді: сервер бола алады, {0} ойыншыға дейін', lvCant: 'Бұл құрылғы немесе желі сервер бола алмайды',
  lvC_base: 'браузер', lvC_load: 'қуаты: 100 хабар {0} мс', lvC_rtc: 'тікелей арна', lvC_relay: 'желі: {0} мс', lvC_awake: 'экран ұйықтамайды',
  lvGuestHost: 'Тиын берілуі үшін аккаунтқа кіріңіз. Кірмей де ойнатуға болады.', lvBack: 'Аяқталмаған эфир бар', lvResume: 'Эфирге оралу', lvDrop: 'Эфирді өшіру',
  lvJoinT: 'Ойынға қосылу', lvJoinP: 'Экрандағы 6 саннан тұратын кодты енгізіңіз немесе QR кодты сканерлеңіз.', lvCode: 'Ойын коды', lvJoin: 'Қосылу', lvScreenHint: 'Экран болып қосылу үшін сервердегі 8 саннан тұратын кодты енгізіңіз.',
  lvWho: 'Сізді қалай атаймыз?', lvPick: 'Аватар таңдаңыз', lvEnter: 'Ойынға кіру', lvGuest: 'Аккаунтсыз ойнауға болады. Тиын жинау үшін алдымен кіріңіз.', lvAs: 'Тиын {0} аккаунтына түседі.',
  lvFinding: 'Ойын ізделуде…', lvIn: 'Сіз ойындасыз!', lvWait: 'Ойын басталғанша экранға қараңыз.', lvConnecting: 'Байланыс қалпына келтірілуде…', lvBecame: 'Экран қосылды',
  lvScan: 'Телефонмен сканерлеңіз', lvOr: 'немесе сайтта «Эфир» бетінде кодты енгізіңіз', lvNobody: 'Ойыншыларды күтіп тұрмыз…', lvPlayers: '{0} ойыншы', lvScreenCode: 'Экран коды', lvScreenOn: 'Қосылған экран: {0}',
  lvGo: 'Ойынды бастау', lvNext: 'Келесі', lvPause: 'Үзіліс', lvPlay: 'Жалғастыру', lvAgain: 'Қайта ойнау', lvSet: 'Баптау', lvEnd: 'Эфирді жабу', lvFinish: 'Ойынды аяқтау', lvLock: 'Жаңа ойыншыларды қоспау', lvKick: 'Шығару', lvClosed: 'Жабық',
  lvReady: 'Дайындалыңыз', lvAnswers: 'Жауап берді: {0} / {1}', lvSent: 'Жауап қабылданды', lvLate: 'Жауап бермедіңіз', lvGood: 'Дұрыс!', lvBad: 'Қате', lvGain: '+{0} ұпай', lvPlace: '{0}-орын', lvScore: '{0} ұпай', lvOf: '{0} ойыншының ішінде', lvStreak: 'Қатарынан {0} дұрыс',
  lvTable: 'Кесте', lvFinal: 'Ойын қорытындысы', lvRight: '{0} / {1} дұрыс', lvYou: 'сіз', lvNet: 'Тікелей: {0}, делдалмен: {1}', lvAsleep: 'Экран ұйықтамайды', lvHidden: 'Бұл бетті жаппаңыз: ойын осы құрылғыда жүріп жатыр.',
  lvCoin: '+{0} тиын', lvCoin_wait: 'Тиын есептелуде…', lvCoin_few: 'Тиын 6 ойыншыдан бастап беріледі', lvCoin_login: 'Тиын жинау үшін аккаунтқа кіріңіз', lvCoin_host: 'Сервер аккаунтқа кірмеген, сондықтан тиын берілмейді', lvCoin_full: 'Бүгінгі тиын шегі толды', lvCoin_short: 'Тиын кемінде 4 сұрақты ойынға беріледі', lvCoin_none: 'Бұл жолы тиын берілмеді', lvCoin_err: 'Тиын есептелмеді',
  lvBye: 'Эфир аяқталды', lvByeP: 'Қатысқаныңызға рақмет!', lvHome: 'Басты бетке',
  e_nohost: 'Мұндай кодпен ашық ойын табылмады. Кодты тексеріңіз.', e_lost: 'Сервермен байланыс үзілді.', e_full: 'Ойын толы. Жүргізушіден сұраңыз.', e_locked: 'Жүргізуші жаңа ойыншыларды қоспайды.', e_kicked: 'Жүргізуші сізді ойыннан шығарды.', e_live_net: 'Эфир желісіне қосыла алмадық. Интернетті немесе мектеп желісінің шектеуін тексеріңіз.', e_live_few: 'Эфирге кемінде бір сұрақ керек.', e_live_code: 'Код 6 немесе 8 саннан тұрады.', lvSending: 'Жіберілуде…', lvSoon: 'Келесі сұрақты күтіңіз.', lvLeave: 'Ойыннан шығу',
  e_elsewhere: 'Осы ойынға басқа бетте қосылдыңыз.'
});
const RUN = ['count', 'read', 'ask', 'reveal', 'board'], DRUM = 4300;
/** Сұрақты оқуға берілетін уақыт мәтіннің ұзындығына қарай */
const readTime = text => Math.max(3000, Math.min(9000, 2200 + text.replace(/\\[a-z]+|[${}\\^_]/gi, '').length * 48));
const LIVE_SEC = [10, 20, 30, 45, 60, 90, 0], LIVE_KEY = 'oina_live', LIVE_MIN = 6;
const digits = n => { let s = ''; while (s.length < n) for (const b of bytes(n)) if (b < 250 && s.length < n && (s || b % 10)) s += b % 10; return s; };
const spaced = c => c.replace(c.length === 6 ? /(\d{3})(?=\d)/g : /(\d{4})(?=\d)/g, '$1 ');
/** Орын браузерде 4 сағат сақталады: қойынды жабылса да, QR қайта сканерленсе де, ойыншы өз ұпайына оралады */
const seatBox = {
  key: 'oina_seat',
  get() { try { const v = JSON.parse(localStorage.getItem(this.key)); return v && Date.now() - v.at < 144e5 ? v : null; } catch { return null; } },
  set(v) { try { localStorage.setItem(this.key, JSON.stringify({ ...v, at: Date.now() })); } catch { /* жеке терезе */ } },
  del() { try { localStorage.removeItem(this.key); } catch { /* жабық */ } }
};
const sess = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* орын жоқ */ } }, del(k) { try { sessionStorage.removeItem(k); } catch { /* жабық */ } } };
const someText = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : '';

const secName = v => v ? t('sec', v) : t('lvNoTime');
const TEAM_ART = [['#ffc6ae', '#a8371b'], ['#c6ddfb', '#2a4f94'], ['#c6ecd8', '#17614a'], ['#ffe490', '#6d4c00'], ['#ded7ff', '#5932c8'], ['#facbd9', '#94304f']];
const REACTS = ['heart', 'clap', 'laugh', 'wow', 'flame', 'star'];
/** Реакция суреттері өзіміздікі, телефонның эмодзиіне тәуелді емес */
const reactArt = k => raw({
  heart: '<path d="M20 35Q2 23 5 11q5 -9 15 1q10 -10 15 -1q3 12 -15 24z" fill="#e8694a"/>', star: '<path d="M20 4l5 11l12 1l-9 8l3 12l-11 -6l-11 6l3 -12l-9 -8l12 -1z" fill="#ffd53d"/>',
  flame: '<path d="M20 4q3 9 9 14q6 12 -3 18q-6 3 -12 0q-10 -7 -3 -18q2 4 5 5q-2 -11 4 -19z" fill="#e8694a"/><path d="M20 36q-7 -5 0 -13q7 8 0 13z" fill="#ffd53d"/>',
  laugh: '<circle cx="20" cy="20" r="16" fill="#ffd53d"/><path d="M10 16q3 -5 7 0M23 16q4 -5 7 0" fill="none"/><path d="M10 22h20q-1 11 -10 11t-10 -11z" fill="#201c26"/>', wow: '<circle cx="20" cy="20" r="16" fill="#ffd53d"/><circle cx="14" cy="16" r="2" fill="#201c26"/><circle cx="26" cy="16" r="2" fill="#201c26"/><ellipse cx="20" cy="27" rx="4" ry="5.500" fill="#201c26"/>',
  clap: '<path d="M8 22l9 -13q3 -2 4 1l-3 7l9 -8q3 0 3 3l-6 7l6 -3q3 1 1 4l-9 11q-7 6 -13 0q-4 -4 -1 -9z" fill="#f1c79b"/><path d="M30 6l2 -4M35 11l4 -2M25 5l-1 -4" fill="none"/>'
}[k].replace(/<(path|circle|ellipse)/g, '<$1 stroke="#201c26" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"'), '0 0 40 40', 'react-art');

/* --- әдепсіз аттар ---
   Тексеру осы браузерде жүреді, серверге сұраныс кетпейді. Әріптің орнына сан, бос орын, қайталау қойса да танылады. */
const RUDE = ['хуй', 'хуе', 'хуя', 'хуи', 'пизд', 'ебат', 'ебан', 'ебал', 'ебуч', 'ебло', 'уеб', 'выеб', 'заеб', 'наеб', 'долбо', 'блят', 'бляд', 'сука', 'суки', 'сучк', 'мудак', 'мудил', 'пидор', 'пидар', 'педик', 'гандон', 'гондон', 'шлюх', 'дроч', 'залуп', 'жопа', 'говно', 'дерьм', 'член', 'трах', 'нацис', 'гитлер', 'қотақ', 'котак', 'көтак', 'котиң', 'сігей', 'сикей', 'сигей', 'сіктір', 'сиктир', 'амың', 'амін', 'жәлеп', 'жалеп', 'қаншық', 'каншык', 'шешең', 'ақымақ', 'малғұн', 'боқ', 'fuck', 'shit', 'bitch', 'dick', 'cock', 'pussy', 'cunt', 'nigg', 'fag', 'whore', 'slut', 'porn', 'sex', 'penis', 'vagin', 'hitler', 'nazi', 'rape', 'asshole', 'huy', 'hui', 'pizd', 'blyat', 'blyad', 'suka', 'kotak', 'qotaq', 'siktir', 'sikei', 'ebal', 'eblan', 'pidor', 'gandon'];
/** Ішінде осындай тіркес бар, бірақ әдепті сөздер */
const POLITE = /шешендік|боқсыз|sussex|essex|scunthorpe|cocktail|хлебал|требов|хребет|потреб|учреб|dickens|shitake|шешенқара/gi;
function rude(name) {
  const base = String(name).toLowerCase().normalize('NFKC').replace(POLITE, ''), tidy = s => s.replace(/(.)\1+/g, '$1');
  const cyr = base.replace(/[@]/g, 'а').replace(/0/g, 'о').replace(/3/g, 'з').replace(/[1!|]/g, 'и').replace(/6/g, 'б').replace(/4/g, 'ч').replace(/[abcehkmoptxy]/g, c => ({ a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у' })[c]);
  const lat = base.replace(/[@4]/g, 'a').replace(/0/g, 'o').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/[$5]/g, 's').replace(/7/g, 't');
  // Қысқа сөздер тек бөлек тұрса ғана саналады: әйтпесе «Мұратбоқай» сияқты аттар түсіп қалады
  const hit = s => { const glued = tidy(s.replace(/[^\p{L}]/gu, '')), parts = s.split(/[^\p{L}]+/u), words = [...parts, parts.reduce((o, x) => { x.length === 1 ? o[o.length - 1] += x : o.push(''); return o; }, [''])].flat().map(tidy); return RUDE.some(r => { const w = tidy(r); return w.length <= 4 && !/^(хуй|пизд|блят|бляд|fuck|cunt|nigg|pizd|уеб|дроч)$/.test(w) ? words.some(x => x === w || (w.length === 4 && x.startsWith(w) && x.length <= 6)) : glued.includes(w); }); };
  return hit(base) || hit(cyr) || hit(lat);
}
const NICK = [['Көңілді', 'Жылдам', 'Батыл', 'Ақылды', 'Сабырлы', 'Өжет', 'Шапшаң', 'Зерек', 'Жарқын', 'Күлегеш', 'Тапқыр', 'Мықты'], ['түлкі', 'үкі', 'барыс', 'қыран', 'тұлпар', 'тасбақа', 'аққу', 'қоян', 'сайғақ', 'кірпі', 'дельфин', 'арлан']];
const nick = () => NICK.map(a => a[Math.floor(Math.random() * a.length)]).join(' ');

/* ================= Ережелер ================= */
/** Ойынның жалғыз шынайы күйі. Экранмен де, желімен де тікелей жұмыс істемейді. */
class Arena {
  /** out: { cast(), me(player), extra(), final(), save() } */
  constructor({ title, questions, opt, out, clock, cap }) {
    Object.assign(this, { title, Q: questions, opt, out, clock, cap, players: new Map(), known: new Set(), banned: new Set(), next: 1, ph: 'lobby', i: -1, order: [], v: 0, lock: false, hold: false, game: b64(bytes(12)) });
  }
  get list() { return [...this.players.values()]; }
  get n() { return this.base || this.Q.length; }
  /** Нәтижеде «7 / 8 дұрыс» деу үшін: қойылған сұрақтар, пікір сұрауларынсыз */
  get asked() { return this.order.slice(0, Math.min(this.i + 1, this.base ?? this.i + 1)).filter(i => scored(this.Q[i])).length; }
  join(m) {
    const secret = someText(m.s, 40); let name = someText(m.name, 24);
    if (secret.length < 16) return 'net';
    let p = this.list.find(x => x.secret === secret);
    if (this.banned.has(secret) || (m.id && this.banned.has(m.id))) return 'kicked';
    if (!p) {
      if (this.lock && !this.known.has(secret)) return 'locked';
      if (this.players.size >= this.cap) return 'full';
      if (name.length < 2) return 'name_format';
      const swap = this.opt.names !== false && rude(name); if (swap) name = nick();
      const used = new Set(this.list.map(x => x.name.toLowerCase()));
      let own = name; for (let k = 2; used.has(own.toLowerCase()); k++) own = name.slice(0, 21) + ' ' + k;
      p = { no: this.next++, secret, name: own, score: 0, time: 0, right: 0, streak: 0, tries: 0, place: 0, was: 0, last: null, rev: 0, log: [], hist: '', team: -1, pow: { half: 1, dbl: 1 }, ...(swap ? { renamed: 1 } : {}) };
      this.players.set(p.no, p); this.known.add(secret);
    }
    p.ava = cleanAva(m.ava);
    if (this.opt.teams && !(p.team >= 0 && p.team < this.opt.teams) && (!this.opt.pick || this.ph !== 'lobby')) this.seat(p);
    this.badge(p, m);
    p.on = true;
    this.out.extra(); this.out.save();
    return p;
  }
  /** Ең аз адамы бар командаға отырғызады */
  seat(p) { const n = Array(this.opt.teams).fill(0); for (const x of this.list) if (x !== p && x.team >= 0 && x.team < n.length) n[x.team]++; p.team = n.indexOf(Math.min(...n)); }
  teamUp() { for (const p of this.list) if (!this.opt.teams) p.team = -1; else if (!(p.team >= 0 && p.team < this.opt.teams)) this.seat(p); }
  joinTeam(p, n) { if (this.ph === 'lobby' && this.opt.pick && Number.isInteger(n) && n >= 0 && n < this.opt.teams) { p.team = n; this.out.me(p); this.out.extra(); this.out.save(); } }
  /** Командада адам саны әртүрлі болуы мүмкін, сондықтан орташа ұпай салыстырылады */
  teams() {
    const all = Array.from({ length: this.opt.teams || 0 }, (_, i) => [i, 0, 0]);
    for (const p of this.list) if (all[p.team] && (p.tries || p.on)) { all[p.team][1] += p.score; all[p.team][2]++; }
    return all.map(([i, sum, n]) => [i, n ? Math.round(sum / n) : 0, n]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  }
  /** Күшейткіш: жауап бергенге дейін, әр түрі ойынға бір рет, ұзақ ойынның ортасында тағы біреуі беріледі */
  boost(p, k) {
    if (!this.opt.power || this.ph !== 'ask' || this.hold || p.last || !(p.pow?.[k] > 0) || this.P.kind === 'poll') return this.out.me(p);
    if (k === 'half') { if (this.P.kind !== 'mc' || this.P.o.length < 3 || p.cut) return this.out.me(p); const bad = shuffle(this.P.o.map((_, i) => i).filter(i => i !== this.sol.key)); p.cut = bad.slice(0, Math.floor(this.P.o.length / 2)); }
    else if (k === 'dbl') { if (p.dbl) return this.out.me(p); p.dbl = 1; } else return;
    p.pow[k]--; this.out.me(p);
  }
  /** Тиынға арналған рұқсат кейінірек те келуі мүмкін: аккаунт тексеріліп біткен соң */
  badge(p, m) { if (typeof m.id === 'string' && /^U-[A-Z0-9]{8}$/.test(m.id)) { p.uid = m.id; p.pass = someText(m.pass, 60); } }
  back(p) { p.on = true; this.out.extra(); }
  /** gone: ойыншы «шығу» басты. Жай ғана үнсіз қалған адамның орны мен ұпайы сақталады */
  left(p, gone) { p.on = false; if (gone && this.ph === 'lobby') this.players.delete(p.no); this.out.extra(); this.full(); }
  kick(no) { const p = this.players.get(no); if (p) { this.players.delete(no); this.banned.add(p.secret); if (p.uid) this.banned.add(p.uid); this.out.extra(); this.full(); } return p; }

  /* --- кезеңдер --- */
  phase(ph, ms, then) {
    this.clock.clear(this.timer);
    this.ph = ph; this.hold = false; this.then = then; this.ends = ms ? performance.now() + ms : 0;
    this.timer = ms ? this.clock.after(ms, then) : 0;
    this.v++; this.out.cast(); this.out.extra(); this.out.save();
  }
  start(only) {
    const can = this.Q.map((_, i) => i).filter(i => sound_(this.Q[i])), n = this.opt.draw > 0 ? Math.min(this.opt.draw, can.length) : can.length;
    // Банктен кездейсоқ бөлігі алынады, ал араластыру өшірулі болса, реті сақталады
    const got = n < can.length ? shuffle(can).slice(0, n) : can;
    this.order = only || (this.opt.mix ? shuffle(got) : got.sort((a, b) => a - b)); this.base = this.order.length; this.stats = {};
    this.teamUp();
    for (const p of this.list) Object.assign(p, { pow: { half: 1, dbl: 1 }, cut: null, dbl: 0, score: 0, time: 0, right: 0, streak: 0, tries: 0, place: 0, was: 0, last: null, coin: null, hist: '', log: [] });
    this.i = -1; this.game = b64(bytes(12)); this.phase('count', 3000, () => this.ask());
  }
  ask() {
    if (this.i + 1 >= this.order.length && !this.again_()) return this.finish();
    this.i++; this.setQ();
    if (this.base >= 10 && this.i === Math.floor(this.base / 2)) for (const p of this.list) if (p.pow) { p.pow.half++; p.pow.dbl++; }
    // Алдымен сұрақтың өзі ғана көрінеді: оқып үлгеру керек, жылдамдық жауаптар шыққаннан бастап есептеледі
    this.phase('read', this.clip(), () => this.open());
  }
  /** Видео болса, оқу кезеңі видеоның ұзақтығына созылады. Соңы белгісіз видеодан кейін жүргізуші «Келесі» басады */
  clip() { const m = this.P.m; return m?.t === 'yt' ? m.to ? Math.min(180, m.to - (m.from || 0) + 3) * 1000 : 0 : readTime(this.q.t || '') + (m ? 1500 : 0); }
  /** Негізгі бөлім біткенде сыныптың кемінде жартысы қателескен сұрақтар (бесеуге дейін) тағы бір рет беріледі */
  hardest() { return Object.entries(this.stats || {}).filter(([, s]) => s.n && s.sum / s.n < .5).sort((a, b) => a[1].sum / a[1].n - b[1].sum / b[1].n).map(([i]) => Number(i)); }
  again_() { if (!this.opt.hard || this.order.length !== this.base) return false; const list = this.hardest().slice(0, 5); this.order = [...this.order, ...list]; return list.length > 0; }
  setQ() {
    const q = this.Q[this.order[this.i]];
    this.P = pose(q, this.opt.fixed); this.sol = solution(q, this.P);
    const { kind, t: text, ...rest } = poseOpen(this.P);
    this.q = { t: text, kind, ...rest };
    this.ex = q.explanation || '';
    this.sec = Math.round(this.opt.sec * (KIND_TIME[kind] || 1));
    for (const p of this.list) { p.last = null; p.cut = null; p.dbl = 0; }
  }
  open() { this.t0 = performance.now(); this.phase('ask', this.sec ? this.sec * 1000 + 700 : 0, () => this.reveal()); }
  /** Жауаптың уақытын сервер өлшейді. Ойыншының өз өлшемі желі кідірісін ғана түзетеді */
  answer(p, m) {
    const o = this.ph === 'ask' ? cleanAnswer(this.P, m.o) : null;
    if (this.ph !== 'ask' || this.hold || p.last || m.q !== this.i || o === null || p.cut?.includes(o)) return this.out.me(p);
    const here = performance.now() - this.t0, e = Math.max(0, here - 700, Math.min(here, Number.isFinite(m.e) ? m.e : here));
    p.last = { o, e: this.sec ? Math.min(e, this.sec * 1000) : e };
    p.tries++;
    this.out.me(p); this.out.extra(); this.full();
  }
  /** Барлығы жауап берсе, уақыттың біткенін күтпейміз */
  full() {
    if (this.ph !== 'ask' || this.hold) return;
    const on = this.list.filter(p => p.on);
    if (!on.length || on.some(p => !p.last)) return;
    this.clock.clear(this.timer); this.ends = performance.now() + 450; this.timer = this.clock.after(450, () => this.reveal());
  }
  reveal() {
    if (this.ph !== 'ask') return;
    const Q = this.order[this.i], q = this.Q[Q], main = this.i < this.base, st = { n: 0, sum: 0 }, said = new Map();
    this.bars = ['mc', 'tf', 'poll', 'multi'].includes(this.P.kind) ? this.P.o.map(() => 0) : null;
    for (const p of this.list) {
      const a = p.last ||= { o: null, e: this.sec * 1000 }, { f, v } = judge(q, this.P, a.o);
      a.f = f; a.ok = f === 1; a.add = 0; a.done = true;
      if (a.o !== null) { st.n++; st.sum += f || 0; if (this.bars) for (const k of [a.o].flat()) this.bars[k]++; if (this.P.kind === 'type') { const w = a.o.toLowerCase(); said.set(w, (said.get(w) || 0) + 1); } }
      p.time += a.e;
      // Қайталау раунды тарихқа екінші рет жазылмайды
      if (main) (p.log ||= []).push([Q, v]);
      if (f === null) continue;
      if (a.ok) {
        // 500 дұрыс жауапқа, 500-ге дейін жылдамдыққа, қатарынан екіншісінен бастап әр дұрысқа тағы 100 (ең көбі 500)
        if (main) p.right++; p.streak++;
        a.speed = !this.sec || a.e < 500 ? 500 : Math.round(500 * (1 - a.e / (this.sec * 1000)));
        a.bonus = Math.min(p.streak - 1, 5) * 100;
        a.add = (500 + a.speed) * (p.dbl ? 2 : 1) + a.bonus;
      } else { p.streak = 0; a.add = Math.round(partOf(f) * 500) * (p.dbl ? 2 : 1); }
      // Қайталау раундында ұпайдың жартысы беріледі: ол жеңімпазды емес, есте қалғанын шешеді
      if (!main) a.add = Math.round(a.add / 2);
      p.score += a.add;
    }
    if (main && this.P.kind !== 'poll') (this.stats ||= {})[Q] = st;
    this.share = this.P.kind === 'poll' || !st.n ? null : Math.round(100 * st.sum / st.n);
    this.said = [...said].sort((a, b) => b[1] - a[1]).slice(0, 5);
    this.rank();
    this.phase('reveal', this.opt.auto ? this.ex || this.P.kind === 'cross' || this.P.kind === 'sort' ? 8000 : 5000 : 0, () => this.board());
  }
  rank() {
    this.table = this.list.sort((a, b) => b.score - a.score || a.time - b.time || a.no - b.no);
    this.table.forEach((p, k) => { p.was = p.place || k + 1; p.place = k + 1; });
  }
  board() { if (this.i + 1 >= this.order.length && !this.again_()) return this.finish(); if (this.P.kind === 'poll') return this.ask(); this.phase('board', this.opt.auto ? 4500 : 0, () => this.ask()); }
  finish() { this.rank(); this.phase('final', DRUM, () => {}); this.out.final(); }
  /** Ойын біткен соң тек қиын сұрақтармен жаңа ойын */
  hardGame() { const list = this.hardest(); if (this.ph === 'final' && list.length && this.list.some(p => p.on)) this.start(list); }
  again() { this.i = -1; this.order = []; for (const p of this.list) if (!p.on && !p.tries) this.players.delete(p.no); this.phase('lobby', 0); }
  forward() {
    if (this.hold) this.pause();
    ({ lobby: () => this.list.some(p => p.on) && this.start(), count: () => this.ask(), read: () => this.open(), ask: () => this.reveal(), reveal: () => this.board(), board: () => this.ask() })[this.ph]?.();
  }
  pause() {
    if (!RUN.includes(this.ph)) return;
    if (this.hold) {
      this.hold = false;
      const off = performance.now() - this.froze; this.t0 += off;
      if (this.ends) { this.ends += off; this.timer = this.clock.after(this.ends - performance.now(), this.then); }
    } else { this.hold = true; this.froze = performance.now(); this.clock.clear(this.timer); }
    this.v++; this.out.cast(); this.out.extra();
  }
  set(o) {
    if (LIVE_SEC.includes(o.sec)) this.opt.sec = o.sec;
    for (const k of ['power', 'react', 'names', 'hard', 'pick']) if (typeof o[k] === 'boolean') this.opt[k] = o[k];
    if (Number.isInteger(o.teams) && o.teams >= 0 && o.teams <= 6 && o.teams !== 1 && this.ph === 'lobby') { this.opt.teams = o.teams; for (const p of this.list) p.team = -1; if (!this.opt.pick) this.teamUp(); for (const p of this.list) this.out.me(p); this.v++; this.out.cast(); }
    if (Number.isInteger(o.draw) && o.draw >= 0 && o.draw <= 1000 && this.ph === 'lobby') this.opt.draw = o.draw;
    if (typeof o.mix === 'boolean') this.opt.mix = o.mix;
    if (typeof o.lock === 'boolean') this.lock = o.lock;
    if (typeof o.show === 'boolean') this.opt.show = o.show;
    if (typeof o.auto === 'boolean' && o.auto !== this.opt.auto) {
      this.opt.auto = o.auto;
      // Нәтиже көрініп тұрғанда ауыстырылса, таймер бірден іске қосылады не тоқтайды
      if (this.ph === 'reveal' || this.ph === 'board') {
        this.clock.clear(this.timer);
        this.ends = o.auto ? (this.hold ? this.froze : performance.now()) + 3500 : 0;
        if (o.auto && !this.hold) this.timer = this.clock.after(3500, this.then);
      }
    }
    this.out.extra(); this.out.save();
  }
  /** next пен pause батырма салынған кезеңнің нөмірін әкеледі: қос басу келесі кезеңді аттап кетпейді */
  command(c, x) { ({ next: () => x === this.v && this.forward(), pause: () => x === this.v && this.pause(), again: () => this.ph === 'final' && this.again(), hard: () => this.hardGame(), finish: () => RUN.includes(this.ph) && this.i >= 0 && this.finish(), set: () => x && typeof x === 'object' && this.set(x) })[c]?.(); }

  /* --- желіге шығатын көріністер --- */
  /** hide: сұрақ тек үлкен экранда көрінетін режимде ойыншыға мәтін жіберілмейді */
  view(hide) {
    const s = { ph: this.ph, i: this.i, n: this.n, title: this.title, hold: this.hold, ...(this.opt.teams ? { teams_: this.opt.teams, pick: !!this.opt.pick } : {}), ...(this.opt.react !== false ? { react: 1 } : {}) };
    if (this.i >= this.base && this.base) s.extra = [this.i - this.base, this.order.length - this.base];
    if (this.ph === 'lobby') return s;
    s.sec = this.sec; s.left = Math.max(0, (this.ends || 0) - (this.hold ? this.froze : performance.now()));
    const { t: text, m, ...rest } = this.q || {};
    if (this.ph === 'read') { s.all = this.clip(); s.q = { kind: rest.kind, ...(hide ? { hide } : { t: text }), ...(m && !hide ? { m } : {}) }; }
    if (this.ph === 'ask' || this.ph === 'reveal') {
      // Мәтін жасырылса да, реттеу мен топтаудың сөздері телефонға керек
      const bare = hide && isPick(rest.kind) || hide && rest.kind === 'multi';
      s.q = hide ? { hide, ...rest, ...(bare ? { o: rest.o.map((x, k) => this.ph === 'reveal' && (k === this.sol.key || this.sol.keys?.includes(k)) ? x : '') } : {}) } : { t: text, ...(m ? { m } : {}), ...rest };
      if (this.ph === 'ask') { s.left = Math.max(0, s.left - 700); if (this.opt.power) s.power = 1; }
    }
    if (this.ph === 'reveal') Object.assign(s, { key: this.sol.key, sol: this.sol, ex: this.ex, bars: this.bars, share: this.share, said: this.said });
    if (this.opt.teams && ['board', 'final'].includes(this.ph)) s.teams = this.teams();
    if (this.ph === 'final') s.hard = this.hardest().length;
    if (this.ph === 'board') s.top = this.table.slice(0, 5).map(p => [p.no, p.name, p.ava, p.score, p.last?.add || 0, p.was, p.streak, p.team]);
    if (this.ph === 'final') s.n = this.asked;
    if (this.ph === 'final') s.top = this.table.map(p => [p.no, p.name, p.ava, p.score, p.right, 0, 0, p.team]);
    return s;
  }
  mine(p) {
    const a = p.last, up = this.table?.[p.place - 2];
    return { no: p.no, rev: p.rev, name: p.name, ava: p.ava, i: this.i, score: p.score, place: p.place, of: this.players.size, streak: p.streak, right: p.right, o: a ? a.o : null, team: p.team, ...(this.opt.power ? { pow: p.pow, cut: p.cut || null, dbl: p.dbl || 0 } : {}), ...(p.renamed ? { renamed: 1 } : {}), ...(a?.done ? { ok: a.ok, f: a.f, add: a.add, speed: a.speed, bonus: a.bonus } : {}), ...(p.place > 1 && up ? { up: [up.name, up.score - p.score] } : {}), coin: p.coin || null, hist: p.hist || '' };
  }
  extra() {
    return { v: this.v, opt: this.opt, lock: this.lock, ph: this.ph, hold: this.hold, on: this.list.filter(p => p.on).length, done: this.list.filter(p => p.on && p.last).length, people: this.list.map(p => [p.no, p.name, p.ava, p.on ? 1 : 0, p.score, p.last ? 1 : 0, p.team]) };
  }
  dump() { return { title: this.title, Q: this.Q, opt: this.opt, lock: this.lock, ph: this.ph, i: this.i, order: this.order, base: this.base, stats: this.stats, next: this.next, game: this.game, paid: this.paid, v: this.v, known: [...this.known], banned: [...this.banned], players: this.list.map(({ on, ...p }) => p) }; }
  /** Бет жаңарса, сол сұрақ қайта қойылады */
  revive(d) {
    Object.assign(this, { lock: d.lock, i: d.i, order: d.order, base: d.base ?? d.order.length, stats: d.stats || {}, next: d.next, game: d.game, paid: d.paid, known: new Set(d.known), banned: new Set(d.banned), v: (d.v || 0) + 20 });
    // Нөмірлер тек өседі, сондықтан ойыншы ескі күйді жаңасынан ажырата алады
    for (const p of d.players) this.players.set(p.no, { ...p, on: false, rev: p.rev + 20 });
    if (d.ph === 'lobby') return;
    this.rank();
    if (d.ph === 'final') { this.ph = 'final'; this.v++; return; }
    if (this.i < 0) { this.ph = 'count'; this.then = () => this.ask(); }
    else if (d.ph === 'read' || d.ph === 'ask') { this.setQ(); this.ph = 'read'; this.then = () => this.open(); } else { this.setQ(); this.ph = 'board'; this.then = () => this.ask(); }
    this.v++; this.hold = true; this.froze = performance.now(); this.ends = this.froze + 3000; this.t0 = this.froze;
  }
}

/* ================= Ортақ бөлшектер ================= */
const liveFace = (ava, name, cls) => { const { id, look } = splitAva(ava); return face({ avatar: id, look, name: name || '?', id: name }, cls); };
const teamCss = n => n >= 0 && TEAM_ART[n] ? `--team:${TEAM_ART[n][0]};--team-ink:${TEAM_ART[n][1]}` : '';
const teamTag = n => n >= 0 && TEAM_ART[n] ? h('span', { cls: 'team-tag', style: teamCss(n) }, t('lvTeam' + n)) : null;
const answersCls = q => 'answers' + (q.kind === 'tf' ? ' tf' : '');
const question = S => S.extra ? t('lvHardRound') + ' · ' + t('question', S.extra[0] + 1, S.extra[1]) : t('question', S.i + 1, S.n);
const progressOf = S => S.extra ? progressRow(...S.extra) : progressRow(S.i, S.n);
const put = (box, ...kids) => box.replaceChildren(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false));
const setPlaying = on => document.body.classList.toggle('playing', on);
/** Уақыт жолағы CSS анимациясымен жүреді, JS тек секундты жаңартады */
function liveTimer(S) {
  if (!S.sec) return null;
  const sec = h('span', {}), chip = h('div', { cls: 'time-left' }, icon('quiz', 21), sec), bar = h('b'), strip = h('div', { cls: 'time-strip' }, bar);
  const end = performance.now() + S.left, all = S.sec * 1000;
  const tick = () => {
    const left = S.hold ? S.left : Math.max(0, end - performance.now());
    sec.textContent = String(Math.ceil(left / 1000));
    chip.parentNode?.classList.toggle('urgent', left <= 5000);
    if (!S.hold && left > 0 && chip.isConnected) setTimeout(tick, left % 1000 + 15);
  };
  bar.style.transform = `scaleX(${S.left / all})`;
  if (!S.hold && bar.animate) bar.animate([{ transform: `scaleX(${S.left / all})` }, { transform: 'scaleX(0)' }], { duration: S.left, fill: 'forwards' });
  queueMicrotask(tick);
  return [chip, strip];
}
function liveCount(S) {
  const num = h('strong', { cls: 'lv-num' });
  const end = performance.now() + S.left;
  const tick = () => {
    const left = end - performance.now(), k = Math.ceil(left / 1000);
    if (k > 0) { num.textContent = String(k); if (!calm() && num.animate) num.animate([{ transform: 'scale(1.5)', opacity: .2 }, { transform: 'scale(1)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.42,.45,1)' }); }
    if (!S.hold && left > 1000) setTimeout(() => num.isConnected && tick(), left % 1000 + 10);
  };
  tick();
  return h('div', { cls: 'lv-count print' }, h('p', {}, rich(S.title)), num, h('p', {}, t('lvReady')));
}
/** Сұрақ жалғыз көрсетіледі, жауаптары әлі жоқ */
function liveRead(S, stage) {
  const bar = h('b'), all = S.all || S.left;
  bar.style.transform = `scaleX(${1 - S.left / all})`;
  if (!S.hold && bar.animate) bar.animate([{ transform: `scaleX(${1 - S.left / all})` }, { transform: 'scaleX(1)' }], { duration: S.left, fill: 'forwards' });
  const media = mediaEl(S.q.m, { play: stage, quiet: !stage });
  return h('div', { cls: 'lv-count lv-read print' + (media ? ' has-media' : '') }, h('p', {}, question(S), S.q.kind !== 'mc' && h('span', { cls: 'badge' }, t('kind_' + S.q.kind))), media, S.q.hide ? h('h1', {}, t('lvLook')) : [h('div', { cls: 'q-text' }, gapText(S.q.t || t('kind_' + S.q.kind))), !stage && S.q.m?.t === 'yt' && h('p', {}, t('lvVideo'))], S.left > 0 && h('div', { cls: 'time-strip' }, bar));
}
/** Командалар кестесі: ең ұзын бағана ең жоғары орташа ұпай */
function teamBoard(teams, mine = -1) {
  const most = Math.max(1, ...teams.map(x => x[1]));
  return h('ol', { cls: 'team-board' }, teams.map(([n, score, size], k) => h('li', { cls: n === mine ? 'mine' : '', style: teamCss(n) + `;--w:${Math.max(.04, score / most)}` }, h('b', {}, String(k + 1)), h('div', {}, h('strong', {}, t('lvTeam' + n), n === mine && h('small', {}, t('lvYou'))), h('small', {}, t('lvMembers', size)), h('i')), h('span', {}, String(score)))));
}
/** Ұпай санағышы: ескі мәннен жаңасына жүгіріп жетеді */
function countUp(el, from, to, wait = 0, ms = 700) {
  if (calm() || from === to) { el.textContent = String(to); return; }
  el.textContent = String(from);
  const at = performance.now() + wait, step = now => { const u = Math.max(0, Math.min(1, (now - at) / ms)); el.textContent = String(Math.round(from + (to - from) * (1 - (1 - u) ** 3))); if (u < 1 && el.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function rankRow([no, name, ava, score, extra, was, streak, team], place, tail, mine) {
  return h('li', { cls: 'lv-row' + (mine ? ' mine' : '') + (team >= 0 ? ' teamed' : ''), 'data-no': no, style: teamCss(team) }, h('b', { cls: 'lv-place' }, String(place)), liveFace(ava, name), h('span', { cls: 'lv-name' }, name, mine && h('small', {}, t('lvYou'))), tail && h('small', { cls: 'lv-tail' }, tail), h('strong', {}, String(score)));
}
/** slow: үшінші, екінші, бірінші орын кезекпен шығады */
function podium(top, slow) {
  const box = h('div', { cls: 'lv-podium' + (slow ? ' slow' : '') });
  for (const k of [1, 0, 2]) { const p = top[k]; if (p) box.append(h('div', { cls: 'lv-step s' + (k + 1) }, liveFace(p[2], p[1], 'huge'), h('strong', {}, p[1]), h('span', {}, t('lvScore', p[3])), h('i', {}, String(k + 1)))); }
  return box;
}
const fullTable = (S, no) => h('ol', { cls: 'lv-table' }, S.top.map((r, k) => rankRow(r, k + 1, t('lvRight', r[4], S.n), r[0] === no)));

/* ================= Үлкен экран және пульт ================= */
/** Сервердің өзінде де, бөлек экранда да жұмыс істейді. send(cmd, val) бұйрықты серверге береді */
class Stage {
  constructor(box, send, { pult = false, host = false, code = '', screen = '' }) {
    Object.assign(this, { box, send, pult, host, code, screen, X: null, S: null });
    this.main = h('div', { cls: 'lv-main' }); this.bar = h('div', { cls: 'lv-bar' });
    this.state = h('span', { cls: 'hint lv-state', role: 'status' });
    this.name = h('span', { cls: 'play-name' });
    const top = h('header', { cls: 'play-top' }, h('div', { cls: 'game-brand' }, h('img', { src: 'assets/logo.svg', alt: '' }), 'Ойна'), this.name, this.chip = h('span', { cls: 'lv-chip' }), !pult && soundButton('oina_sound'), document.fullscreenEnabled && control('fullscreen', t('screen'), () => this.full()));
    box.replaceChildren(top, this.main, this.bar, this.state);
    box.classList.toggle('pult', pult);
  }
  async full() { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch { toast(t('screenError')); } }
  setCode(code, screen, print) { this.code = code; this.print = print || ''; this.screen = screen || ''; this.chip.replaceChildren(t('lvCode') + ': ', h('b', {}, spaced(code))); }
  shared(S) {
    const was = this.S?.ph; this.S = S; this.cue(S, was);
    this.name.replaceChildren(rich(S.title));
    this.main.className = 'lv-main ph-' + S.ph; this.live = null;
    (this.pult && S.ph !== 'final' ? this.desk : this[S.ph]).call(this, S);
    if (this.X) this.extra({ ...this.X, ph: S.ph, hold: S.hold, done: S.hold ? this.X.done : 0 });
  }
  extra(X) {
    if (!X) return;
    this.X = X;
    this.live?.(X);
    this.controls(X);
    if (this.dialog?.open) this.fill?.(X);
  }
  /** Дыбысты тек үлкен экран шығарады, пульт үнсіз */
  cue(S, was) {
    clearTimeout(this.beeps);
    if (this.pult) return;
    Sound.use('oina_sound');
    Sound.music(S.hold ? null : { lobby: 'lobby', ask: 'think' }[S.ph]);
    if (S.hold || was === S.ph) return;
    const beep = (name, left) => { if (left > 0) this.beeps = setTimeout(() => { sfx(name); beep(name, left - 1); }, 1000); };
    if (S.ph === 'count') { sfx('count'); beep('count', 2); }
    if (S.ph === 'read') sfx('read');
    if (S.ph === 'ask') { sfx('go'); if (S.left > 6000) this.beeps = setTimeout(() => { sfx('tick'); beep('tick', 4); }, S.left - 5000); }
    if (S.ph === 'reveal') sfx('gong');
    if (S.ph === 'board') sfx('board');
    if (S.ph === 'final') { if (S.left > 2000) { sfx('drum'); this.beeps = setTimeout(() => sfx('fanfare'), Math.max(0, S.left - 900)); } else sfx('fanfare'); }
  }
  quiet() { clearTimeout(this.beeps); if (!this.pult) Sound.stop(); }
  /* --- көріністер --- */
  lobby() {
    const url = location.href.split('#')[0].split('?')[0] + '#/live/' + this.code + (this.print && '/' + this.print), q = qrPath(url);
    const qr = s('svg', { class: 'lv-qr', viewBox: `-3 -3 ${q.size + 6} ${q.size + 6}`, role: 'img', 'aria-label': 'QR ' + this.code }, s('path', { d: q.d }));
    const crowd = h('div', { cls: 'lv-crowd' }), head = h('h2', {});
    put(this.main, h('section', { cls: 'lv-door print' }, qr, h('div', {}, h('p', {}, t('lvScan')), h('strong', { cls: 'lv-code' }, spaced(this.code)), h('p', {}, t('lvOr')), h('p', { cls: 'lv-url' }, url.split('#')[0].replace(/^https?:\/\//, '')))), h('section', { cls: 'lv-hall' }, head, crowd));
    let before = null;
    this.live = X => {
      const n = X.people.length;
      head.textContent = n ? t('lvPlayers', n) : t('lvNobody'); this.crowd(crowd, X);
      if (before !== null && n > before && !this.pult) sfx('join');
      before = n;
    };
  }
  /** Тек өзгерген ойыншылар ғана қосылады не өшіріледі */
  crowd(box, X) {
    const want = new Map(X.people.map(p => [String(p[0]), p]));
    for (const e of [...box.children]) if (!want.has(e.dataset.no)) e.remove(); else want.delete(e.dataset.no);
    for (const p of X.people) { const e = want.has(String(p[0])) ? null : box.querySelector(`[data-no="${p[0]}"]`); if (!e) continue; e.classList.toggle('off', !p[3]); e.style.cssText = teamCss(p[6]); e.classList.toggle('teamed', p[6] >= 0); if (e.dataset.ava !== p[2]) { e.dataset.ava = p[2]; e.firstChild.replaceWith(liveFace(p[2], p[1])); } }
    if (X.opt?.teams) [...box.children].sort((a, b) => (X.people.find(p => String(p[0]) === a.dataset.no)?.[6] ?? 9) - (X.people.find(p => String(p[0]) === b.dataset.no)?.[6] ?? 9)).forEach((e, i) => { if (box.children[i] !== e) box.insertBefore(e, box.children[i]); });
    for (const p of want.values()) box.append(h('div', { cls: 'lv-guest' + (p[6] >= 0 ? ' teamed' : ''), 'data-no': p[0], 'data-ava': p[2], style: teamCss(p[6]) }, liveFace(p[2], p[1]), h('span', {}, p[1])));
  }
  count(S) { put(this.main, liveCount(S)); }
  read(S) { put(this.main, liveRead(S, true)); }
  ask(S) {
    const n = h('span', { cls: 'badge' }, '');
    const ask = h('div', { cls: 'ask print' + (S.q.m?.t === 'img' ? ' with-media' : '') }, liveTimer(S), S.q.m?.t === 'img' && mediaEl(S.q.m), h('div', {}, h('div', { cls: 'q-text' }, gapText(S.q.t || t('kind_' + S.q.kind))), !['mc', 'tf'].includes(S.q.kind) && h('p', { cls: 'q-how' }, t(S.q.kind === 'poll' ? 'lvPoll' : 'kd_' + S.q.kind))));
    put(this.main, h('div', { cls: 'game-row' }, h('strong', {}, question(S)), progressOf(S), n), ask, this.field(S.q));
    this.live = X => { n.textContent = t('lvAnswers', X.done, X.on); };
  }
  reveal(S) {
    const sol = S.sol || {}, k = S.q.kind, most = Math.max(1, ...(S.bars || [])), good = i => k === 'poll' ? null : k === 'multi' ? sol.keys.includes(i) : i === sol.key;
    const field = S.bars ? h('div', { cls: answersCls(S.q) }, S.q.o.map((o, i) => h('div', { cls: 'ans ' + (good(i) === null ? '' : good(i) ? 'right' : 'sunk') }, h('b', {}, optionMark(S.q, i)), rich(o), h('span', { cls: 'lv-votes' }, String(S.bars[i])), h('i', { cls: 'lv-fill', style: `--w:${S.bars[i] / most}` })))) : this.solved(S);
    put(this.main, h('div', { cls: 'game-row' }, h('strong', {}, question(S)), progressOf(S), S.share !== null && S.share !== undefined && h('span', { cls: 'badge' }, t('lvShareRight', S.share))),
      h('div', { cls: 'ask print small' }, h('div', { cls: 'q-text' }, gapText(S.q.t || t('kind_' + k), k === 'type' ? sol.answers[0] : '')), S.ex && h('p', { cls: 'lv-ex' }, rich(S.ex))), field);
  }
  /** Телефонда орындалатын сұрақтың экрандағы көрінісі */
  field(q) {
    if (['mc', 'tf', 'multi', 'poll'].includes(q.kind)) return h('div', { cls: answersCls(q) }, q.o.map((o, k) => h('div', { cls: 'ans', style: `--i:${k}` }, h('b', {}, optionMark(q, k)), rich(o))));
    if (q.kind === 'order') return h('div', { cls: 'lv-chips' }, q.o.map((o, k) => h('div', { cls: 'chip', style: `--i:${k}` }, rich(o))));
    if (q.kind === 'sort') return h('div', {}, h('div', { cls: 'lv-chips' }, q.o.map((o, k) => h('div', { cls: 'chip', style: `--i:${k}` }, rich(o)))), h('div', { cls: 'bins' }, q.g.map((g, i) => h('section', { cls: 'bin', style: `--field:${['#ffe18c', '#c6ecd8', '#ffc6ae', '#c6ddfb'][i]}` }, h('div', { cls: 'bin-name' }, rich(g))))));
    if (q.kind === 'cross') { const b = crossBoard(q.c, { mini: true }); requestAnimationFrame(() => b.lock()); return b.el; }
    return h('p', { cls: 'lv-phones' }, icon('type', 40), t('lvPhones'));
  }
  solved(S) {
    const { sol, q } = S;
    if (q.kind === 'order') return h('ol', { cls: 'order dead' }, sol.seq.map((k, i) => h('li', { cls: 'order-row right' }, h('b', {}, String(i + 1)), rich(q.o[k]))));
    if (q.kind === 'sort') return h('div', { cls: 'bins' }, q.g.map((g, i) => h('section', { cls: 'bin', style: `--field:${['#ffe18c', '#c6ecd8', '#ffc6ae', '#c6ddfb'][i]}` }, h('div', { cls: 'bin-name' }, rich(g)), h('div', { cls: 'bin-in' }, q.o.map((o, k) => sol.to[k] === i && h('span', { cls: 'chip' }, rich(o)))))));
    if (q.kind === 'cross') { const b = crossBoard(q.c, { mini: true }); requestAnimationFrame(() => { b.lock(); b.fill(sol.words); b.reveal(sol.words); }); return b.el; }
    return h('div', { cls: 'lv-typed' }, h('div', { cls: 'lv-right' }, sol.answers.map(a => h('strong', {}, rich(a)))), S.said?.length > 0 && h('div', {}, h('p', { cls: 'hint' }, t('lvTop')), h('div', { cls: 'lv-chips' }, S.said.map(([w, n]) => h('span', { cls: 'chip ' + (sol.answers.some(a => sameText(a, w)) ? 'right' : 'wrong') }, w, h('b', {}, String(n)))))));
  }
  /** Телефоннан келген реакциялар экранның төменінен ұшады */
  react(list) {
    if (this.pult || calm()) return;
    for (const [k, name] of list) { if (!REACTS.includes(k) || this.box.querySelectorAll('.fly').length > 24) return; const e = h('div', { cls: 'fly', style: `left:${4 + Math.random() * 90}%;--tilt:${Math.random() * 40 - 20}deg` }, reactArt(k), h('small', {}, name)); this.box.append(e); e.addEventListener('animationend', x => x.target === e && e.remove()); }
  }
  board(S) {
    const rows = S.top.map((r, k) => { const e = rankRow(r, k + 1, r[4] ? '+' + r[4] : ''); if (r[6] > 1) e.querySelector('.lv-name').append(h('small', { cls: 'lv-fire' }, icon('fire', 18), String(r[6]))); return e; }), list = h('ol', { cls: 'lv-table wide' }, rows);
    put(this.main, h('section', { cls: 'lv-panel print' + (S.teams ? ' two' : '') }, S.teams && h('div', {}, h('h1', {}, t('lvTeamT')), teamBoard(S.teams)), h('div', {}, h('h1', {}, t('lvTable')), list)));
    rows.forEach((e, k) => countUp(e.lastChild, S.top[k][3] - S.top[k][4], S.top[k][3], 250));
    if (calm() || !list.animate) return;
    const step = rows.length > 1 ? rows[1].offsetTop - rows[0].offsetTop : 0;
    rows.forEach((e, k) => { const from = (Math.min(S.top[k][5], 7) - 1 - k) * step; e.animate([{ transform: `translateY(${from}px)`, opacity: S.top[k][5] > 5 ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 750, delay: 250, fill: 'backwards', easing: 'cubic-bezier(.3,1.2,.4,1)' }); });
  }
  final(S) {
    const slow = S.left > 2000 && !this.pult && !calm(), pod = podium(S.top, slow), table = fullTable(S);
    if (slow) table.classList.add('later');
    put(this.main, h('section', { cls: 'lv-panel print final' + (S.teams ? ' with-teams' : '') }, h('h1', {}, t('lvFinal')), S.teams && h('div', { cls: slow ? 'later' : '' }, teamBoard(S.teams)), pod), table);
    if (slow) setTimeout(() => pod.isConnected && popPaper(pod, true), S.left - 700); else popPaper(pod, true);
  }
  /** «Тек сервер» режимі: сұрақтың қысқа көрінісі, кодтар және ойыншылар */
  desk(S) {
    const people = h('div', { cls: 'lv-people' }), head = h('h2', {}), now = h('p', { cls: 'lv-now' }), scr = h('p', { cls: 'hint' }), prog = h('p', { cls: 'hint' });
    put(this.main, 
      h('div', { cls: 'lv-codes' }, h('section', { cls: 'lv-pass print' }, h('p', {}, t('lvCode')), h('strong', {}, spaced(this.code))), h('section', { cls: 'lv-pass print alt' }, h('p', {}, t('lvScreenCode')), h('strong', {}, spaced(this.screen)), scr)),
      S.ph !== 'lobby' && h('section', { cls: 'panel' }, S.i >= 0 && h('p', { cls: 'hint' }, question(S)), S.q && h('div', { cls: 'lv-mini' }, gapText(S.q.t || t('kind_' + S.q.kind))), S.ph === 'reveal' && (isPick(S.q.kind) ? S.q.kind !== 'poll' && h('p', { cls: 'ok-text' }, t('correctIs') + ' ', rich(S.q.o[S.key])) : S.share !== null && h('p', { cls: 'ok-text' }, t('lvShareRight', S.share))), now, prog),
      h('section', { cls: 'panel' }, head, people));
    this.live = X => {
      head.textContent = X.people.length ? t('lvPlayers', X.people.length) : t('lvNobody');
      scr.textContent = t('lvScreenOn', X.screens || 0);
      now.textContent = S.ph === 'ask' ? t('lvAnswers', X.done, X.on) : S.hold ? t('paused') : { count: t('lvReady'), read: t('lvReading'), board: t('lvTable') }[S.ph] || '';
      this.persons(people, X);
    };
  }
  /** Жолдар қайта салынбайды, тек өзгерген жері жаңарады: батырма мен фокус орнында қалады */
  persons(box, X) {
    const rows = box.rows ||= new Map(), seen = new Set();
    for (const [no, name, ava, on, score, done] of X.people) {
      seen.add(no);
      let r = rows.get(no);
      if (!r) {
        const kick = h('button', { type: 'button', cls: 'control', title: t('lvKick'), 'aria-label': t('lvKick') + ': ' + name, onclick: () => {
          if (r.armed) return this.send('kick', no);
          r.armed = setTimeout(() => { r.armed = 0; kick.classList.remove('sure'); }, 3000); kick.classList.add('sure');
        } }, icon('close', 16));
        r = { tick: icon('tick', 16), score: h('small', {}), armed: 0 };
        r.el = h('div', { cls: 'lv-person' }, liveFace(ava, name), h('span', {}, name), r.tick, r.score, kick);
        rows.set(no, r); box.append(r.el);
      }
      r.el.classList.toggle('off', !on);
      r.tick.style.display = done && X.ph === 'ask' ? '' : 'none';
      if (r.score.textContent !== String(score)) r.score.textContent = String(score);
    }
    for (const [no, r] of rows) if (!seen.has(no)) { clearTimeout(r.armed); r.el.remove(); rows.delete(no); }
  }
  /* --- басқару --- */
  controls(X) {
    if (X.v !== this.barV) { this.barV = X.v; this.barAt = performance.now(); }
    const hard = this.S?.hard || 0, key = [X.ph, X.hold, X.on > 0, hard].join();
    this.state.textContent = X.net ? [t('lvNet', ...X.net), X.awake && t('lvAsleep')].filter(Boolean).join(' · ') + (this.host ? '. ' + t('lvHidden') : '') : '';
    if (key === this.keyed) return;
    this.keyed = key;
    const run = RUN.includes(X.ph), go = X.ph === 'lobby' ? 'lvGo' : 'lvNext';
    const main = X.ph === 'final' ? btn([icon('replay', 18), t('lvAgain')], () => this.send('again')) : btn([icon(X.ph === 'lobby' ? 'play' : 'arrow', 18), t(go)], () => this.press('next'));
    if (X.ph === 'lobby') main.disabled = !X.on;
    this.bar.replaceChildren(main, ...(X.ph === 'final' && hard ? [btn(t('lvHardGo', hard), () => this.send('hard'), 'line')] : []), ...(run ? [btn([icon(X.hold ? 'play' : 'pause', 18), t(X.hold ? 'lvPlay' : 'lvPause')], () => this.press('pause'), 'line')] : []), btn(t('lvSet'), () => this.settings(), 'line'), this.close());
  }
  /** Кезең енді ғана ауысса, екінші басу есептелмейді */
  press(cmd) { if (performance.now() - this.barAt > 450 || this.X.ph === 'lobby') this.send(cmd, this.X.v); }
  close() { return this.twice(t('lvEnd'), () => this.send('close'), 'line lv-off'); }
  twice(label, fn, cls) { const b = btn(label, () => { if (b.dataset.on) return fn(); b.dataset.on = 1; b.textContent = t('sure'); setTimeout(() => { delete b.dataset.on; b.textContent = label; }, 3500); }, cls); return b; }
  settings() {
    const X = this.X;
    const lock = (() => { const i = h('input', { type: 'checkbox', checked: X.lock, onchange: () => this.send('set', { lock: i.checked }) }); return h('label', { cls: 'check' }, i, t('lvLock')); })();
    const people = h('div', { cls: 'lv-people' }), run = RUN.includes(X.ph);
    const d = this.dialog = h('dialog', { cls: 'quick lv-set', 'aria-labelledby': 'lvSetT', onclose: () => { d.remove(); this.dialog = null; } },
      h('button', { cls: 'close', type: 'button', 'aria-label': t('close'), onclick: () => d.close() }, icon('close')), h('h2', { id: 'lvSetT' }, t('lvSet')),
      liveOptions({ ...X.opt }, (k, v) => this.send('set', { [k]: v }), { lobby: X.ph === 'lobby' }), lock,
      this.screen && h('p', { cls: 'hint' }, t('lvScreenCode') + ': ', h('b', {}, spaced(this.screen))), people, run && this.twice(t('lvFinish'), () => { d.close(); this.send('finish'); }, 'line'));
    this.fill = x => this.persons(people, x);
    this.fill(X); this.box.append(d); d.showModal();
  }
}

/** Эфир баптаулары: ашылу бетінде де, ойын ішіндегі терезеде де бірдей. total: сұрақ саны белгілі болса, қаншасын алуды таңдауға болады */
function liveOptions(opt, set, { lobby = true, total = 0 } = {}) {
  const flag = (label, name, on = opt[name]) => { const i = h('input', { type: 'checkbox', role: 'switch', cls: 'flip', checked: on, onchange: () => set(name, i.checked) }); return h('label', { cls: 'flip-row' }, i, h('span', {}, t(label))); };
  const pick = (name, list, num = true) => { const e = h('select', { onchange: () => set(name, num ? Number(e.value) : e.value) }, list.map(([v, l]) => h('option', { value: String(v), selected: v === opt[name] }, l))); return e; };
  const self = flag('lvTeamSelf', 'pick', !!opt.pick), teams = pick('teams', [0, 2, 3, 4, 5, 6].map(v => [v, v ? t('lvTeamsN', v) : t('lvTeams0')]));
  const turn = () => { self.hidden = teams.value === '0'; }; teams.addEventListener('change', turn); opt.teams ||= 0; teams.value = String(opt.teams); turn();
  const draws = [5, 10, 15, 20, 30, 50, 100].filter(v => v < total); if (opt.draw > 0 && opt.draw < total && !draws.includes(opt.draw)) draws.push(opt.draw);
  return h('div', { cls: 'lv-options' }, h('div', { cls: 'three' }, h('label', {}, t('lvTime'), pick('sec', LIVE_SEC.map(v => [v, secName(v)]))), lobby && h('label', {}, t('lvTeams'), teams), lobby && draws.length > 0 && h('label', {}, t('lvDraw'), pick('draw', [[0, t('lvDrawAll', total)], ...draws.sort((a, b) => a - b).map(v => [v, String(v)])]))), lobby && self,
    h('div', { cls: 'lv-flags' }, flag('lvAuto', 'auto'), flag('lvMix', 'mix'), flag('lvShow', 'show', opt.show !== false), flag('lvPower', 'power', !!opt.power), flag('lvReact', 'react', opt.react !== false), flag('lvNames', 'names', opt.names !== false), flag('lvHard', 'hard', !!opt.hard)));
}

/* ================= Сервер ================= */
async function hostPage(show, id, back) {
  const saved = sess.get(LIVE_KEY);
  if (back === 'go' && saved && Date.now() - saved.at < 36e5) return hostRun(show, saved);
  const { card, test } = await getTest(id);
  const total = test.questions.filter(sound_).length;
  if (!total) throw fail('live_few');
  document.title = t('live') + ' | ' + test.title;
  // Соңғы рет таңдаған баптаулар сақталады, ал сұрақ саны мен реті тесттің өз баптауынан алынады
  const play = playOf(test), last = (() => { try { return JSON.parse(store.get('oina_live_opt')) || {}; } catch { return {}; } })();
  const opt = { sec: 20, auto: true, show: true, teams: 0, pick: false, power: false, react: true, names: true, hard: false, ...last, mix: play.order !== 'fixed', fixed: !play.options, draw: play.draw > 0 && play.draw < total ? play.draw : 0 }; let both = true, probe = null;
  const go = btn([icon('play', 18), t('lvStart')], async () => {
    go.disabled = true; go.replaceChildren(t('lvOpening')); err.textContent = ''; { const { mix, fixed, draw, ...rest } = opt; store.set('oina_live_opt', JSON.stringify(rest), true); }
    try { await hostRun(show, { id, both, ver: card.updated, cap: probe.cap, key: null, code: digits(6), screen: digits(8), arena: { title: test.title, Q: test.questions, opt, lock: false, ph: 'lobby', i: -1, order: [], next: 1, game: b64(bytes(12)), players: [] } }); }
    catch (e) { if (!e.code) console.error(e); err.textContent = errText(e); go.disabled = false; go.replaceChildren(icon('play', 18), t('lvStart')); }
  }, 'big');
  go.disabled = true;
  const err = h('p', { cls: 'err', role: 'alert' }), check = h('div', { cls: 'lv-check', role: 'status' }, h('p', {}, t('lvChecking')));
  const way = (on, title, text, glyph) => { const b = h('button', { type: 'button', cls: 'lv-way', 'aria-pressed': String(both === on), onclick: () => { both = on; for (const e of b.parentNode.children) e.setAttribute('aria-pressed', String(e === b)); } }, icon(glyph, 30), h('strong', {}, t(title)), h('span', {}, t(text))); return b; };
  if (!await show(h('div', { cls: 'wrap page lv-setup' }, link([icon('back', 17), rich(test.title)], 'test/' + id, 'back'), h('h1', {}, t('live')),
    saved && Date.now() - saved.at < 36e5 && h('div', { cls: 'panel lv-saved' }, h('p', {}, t('lvBack') + ': ', h('b', {}, saved.arena.title)), link(t('lvResume'), `host/${saved.id}/go`, 'sm')),
    h('h2', {}, t('lvHow')), h('div', { cls: 'lv-ways' }, way(true, 'lvBoth', 'lvBothP', 'fullscreen'), way(false, 'lvOnly', 'lvOnlyP', 'list')),
    h('div', { cls: 'panel' }, liveOptions(opt, (k, v) => { opt[k] = v; }, { total })),
    h('div', { cls: 'lv-launch' }, go, check), err, !user && h('p', { cls: 'hint' }, t('lvGuestHost'))))) return;
  probe = await probeDevice().catch(e => { console.error(e); return { ok: false }; });
  check.replaceChildren(h('p', { cls: probe.ok ? 'ok-text' : 'err' }, icon(probe.ok ? 'tick' : 'close', 16), ' ', probe.ok ? t('lvCan', probe.cap) : t('lvCant')),
    h('p', { cls: 'hint' }, ['base', 'load', 'rtc', 'relay', 'awake'].map(k => h('span', { cls: probe[k] || (k === 'load' && probe.base) ? '' : 'no' }, t('lvC_' + k, probe[k] || '–')))));
  go.disabled = !probe.ok;
}

async function hostRun(show, d) {
  const clock = new Clock(), awake = new Awake(), screens = new Set(), seats = new Map();
  const box = h('div', { cls: 'play live' });
  let stage, paying, closing = false, later = 0, saver = 0;
  const net = () => { let a = 0, b = 0; for (const p of hub.pipes.values()) if (p.member) p.direct ? a++ : b++; return [a, b]; };
  /** Экрандарға арналған хабар жиналып, секундына 5 реттен көп кетпейді */
  const extra = () => { later ||= clock.after(200, () => { later = 0; pushExtra(); }); };
  const pushExtra = () => { const X = { ...arena.extra(), net: net(), screens: screens.size, awake: !!awake.ok, code: d.code, screen: d.screen, print: hub.print }; stage?.extra(X); if (screens.size) hub.cast({ t: 'x', x: X }, 's'); };
  const save = () => { saver ||= clock.after(400, () => { saver = 0; if (!closing) sess.set(LIVE_KEY, { ...d, at: Date.now(), arena: arena.dump() }); }); };
  const packS = role => ({ t: 's', v: arena.v, s: arena.view(role === 'p' && arena.opt.show === false) });
  const me = p => { p.rev++; seats.get(p.no)?.send({ t: 'p', v: arena.v, p: arena.mine(p) }); };
  const cast = () => {
    // Жеке нәтиже алдымен кетеді, сонда ойыншы екеуін бірге көреді
    if (arena.ph !== 'count') for (const p of arena.list) me(p);
    const m = packS('s'); hub.cast(m, 's'); hub.cast(packS('p'), 'p'); stage?.shared(m.s);
  };
  const arena = new Arena({ title: d.arena.title, questions: d.arena.Q, opt: { ...d.arena.opt }, clock, cap: d.cap, out: { cast, me, extra, save, final: () => { paying = pay(); } } });
  /** Реакциялар 250 мс жиналып, бір хабармен кетеді. Бір ойыншы секундына екеуден артық жібере алмайды */
  let cheers = [], cheering = 0;
  const cheer = (p, k) => { const now = performance.now(); if (arena.opt.react === false || !REACTS.includes(k) || now - (p.cheered || 0) < 500 || arena.ph === 'ask' || arena.ph === 'read') return; p.cheered = now; if (cheers.length < 14) cheers.push([k, p.name]); cheering ||= clock.after(250, () => { cheering = 0; const list = cheers; cheers = []; stage?.react(list); if (screens.size) hub.cast({ t: 'r', r: list }, 's'); }); };
  const say = (pipe, why) => { pipe.send({ t: 'no', why }); clock.after(600, () => hub.drop(pipe)); };
  /** Ойын соңында бір-ақ сұраныс: тиын да, әр ойыншының жауаптар тарихы да бірге кетеді */
  async function pay() {
    const table = arena.table, real = table.filter(p => p.tries > 0), game = arena.game, n = arena.asked;
    if (arena.paid === game) return;
    const tell = (p, coin) => { p.coin = coin; if (arena.game === game) me(p); };
    const none = !token ? 'host' : real.length < LIVE_MIN ? 'few' : n < 4 ? 'short' : '';
    for (const p of table) tell(p, { why: none || (p.uid ? 'wait' : 'login') });
    if (!token) return;
    // Аккаунты әлі тексеріліп жатқандарға аз уақыт береміз
    if (real.some(p => !p.uid && p.on)) { hub.cast({ t: 'who' }, 'p'); await new Promise(r => setTimeout(r, 2500)); if (arena.game !== game) return; }
    const list = real.filter(p => p.uid && p.pass);
    if (!list.length) return;
    for (let k = 0; k < 3 && !(closing && k); k++) {
      try {
        const { given, saved } = await api('liveReward', { game, test: d.id, version: d.ver, title: d.arena.title, players: real.length, total: n,
          list: list.map(p => [p.uid, p.pass, p.place, p.score, p.right, p.log.map(x => x.join(':')).join(',')]) }, true);
        arena.paid = game;
        for (const p of list) { const g = given[p.uid]; if (saved && g) p.hist = game; tell(p, none ? { why: none } : g ? { got: g[0], sum: g[1], why: g[0] ? '' : p.score ? 'full' : 'none' } : { why: 'none' }); }
        return save();
      } catch (e) { if (!['net', 'busy', 'server'].includes(e.code)) break; await new Promise(r => setTimeout(r, 2500 * (k + 1))); }
    }
    for (const p of list) tell(p, { why: none || 'err' });
  }
  const command = (c, x) => {
    if (closing) return;
    if (c === 'close') return shut();
    if (c === 'kick') { const p = arena.kick(x); if (p) { const s = seats.get(p.no); seats.delete(p.no); save(); if (s) say(s, 'kicked'); } return; }
    arena.command(c, x);
  };
  const hub = new Hub([{ code: d.code, role: 'p' }, { code: d.screen, role: 's' }], {
    net: extra,
    /** Әр 4 секунд сайын ойыншы қай күйді көріп тұрғанын айтады. Хабар жолда жоғалса, қайта жіберіледі */
    sync(pipe, x) {
      if (pipe.role === 's') { if (x.v !== arena.v) { pushExtra(); pipe.send(packS('s')); } return; }
      const p = pipe.player;
      if (x.v !== arena.v || x.r !== p.rev) { pipe.send({ t: 'p', v: arena.v, p: arena.mine(p) }); if (x.v !== arena.v) pipe.send(packS('p')); }
    },
    away(pipe) { if (pipe.player && seats.get(pipe.player.no) === pipe) arena.left(pipe.player); extra(); },
    back(pipe) { if (pipe.player && seats.get(pipe.player.no) === pipe) arena.back(pipe.player); extra(); },
    gone(pipe, left) { screens.delete(pipe); if (pipe.player && seats.get(pipe.player.no) === pipe) { seats.delete(pipe.player.no); arena.left(pipe.player, left); } extra(); },
    msg(pipe, m) {
      if (pipe.role === 's') {
        if (m.t === 'join' && !pipe.member) { if (screens.size >= 4) return say(pipe, 'full'); pipe.member = true; screens.add(pipe); pushExtra(); pipe.send(packS('s')); }
        else if (m.t === 'c' && pipe.member) command(m.c, m.x);
        return;
      }
      if (m.t === 'join' && !pipe.member) {
        const p = arena.join(m);
        if (typeof p === 'string') return say(pipe, p);
        const old = seats.get(p.no); seats.set(p.no, pipe);
        pipe.member = true; pipe.player = p;
        if (old) say(old, 'elsewhere');
        pipe.send({ t: 'p', v: arena.v, p: arena.mine(p) }); pipe.send(packS('p'));
      } else if (m.t === 'a' && pipe.player) arena.answer(pipe.player, m);
      else if (m.t === 'u' && pipe.player) arena.boost(pipe.player, m.k);
      else if (m.t === 'team' && pipe.player) arena.joinTeam(pipe.player, m.n);
      else if (m.t === 'r' && pipe.player) cheer(pipe.player, m.k);
      else if (m.t === 'id' && pipe.player) arena.badge(pipe.player, m);
    }
  }, clock, d.cap, d.key);
  const free = () => { awake.stop(); clock.stop(); removeEventListener('beforeunload', ask); };
  const ask = e => e.preventDefault();
  async function shut() {
    // Ойын ортасында жабылса да, берілген жауаптар тарихта қалады
    clock.clear(arena.timer);
    if (RUN.includes(arena.ph) && arena.list.some(p => p.log?.length)) { arena.rank(); if (arena.ph === 'read' || arena.ph === 'ask') arena.i--; paying = pay(); }
    closing = true; sess.del(LIVE_KEY); stage?.quiet();
    box.querySelector('dialog')?.close();
    const last = arena.ph === 'final' ? arena.view() : null;
    stopGame = null;
    // Есептеліп жатқан тиынның жауабын аз ғана күтеміз
    await Promise.race([paying, new Promise(r => setTimeout(r, 6000))]);
    await hub.close(true); free();
    if (!box.isConnected) return;
    setPlaying(false); toast(t('lvBye'));
    if (last) box.replaceChildren(h('div', { cls: 'lv-main ph-final' }, h('section', { cls: 'lv-panel print final' }, h('h1', {}, t('lvFinal')), podium(last.top)), fullTable(last)), h('div', { cls: 'lv-bar' }, link(t('lvHome'), ''))); else go('test/' + d.id);
  }
  try { await hub.open(); } catch (e) { hub.close(); free(); throw e; }
  d.key = { jwk: hub.pair.jwk, pub: hub.pair.pub };
  if (d.arena.ph !== 'lobby' || d.arena.players.length) arena.revive(d.arena);
  if (!await show(box) || !box.isConnected) { hub.close(); free(); return; }
  setPlaying(true); scrollTo(0, 0);
  addEventListener('beforeunload', ask);
  // Беттен кетсе, байланыс жабылады, бірақ эфирге осы қойындыда оралуға болады
  stopGame = () => { if (closing) return; closing = true; stage?.quiet(); sess.set(LIVE_KEY, { ...d, at: Date.now(), arena: arena.dump() }); hub.close(); free(); };
  stage = new Stage(box, command, { pult: !d.both, host: true }); stage.setCode(d.code, d.screen, hub.print);
  stage.shared(arena.view()); pushExtra(); save();
  if (arena.ph === 'final') paying = pay();
}

/* ================= Ойыншы ================= */
/** Қатар екі рет басу керек: байқаусызда шығып кетпейді */
function leaveBtn() {
  const b = control('quit', t('lvLeave'), () => { if (b.classList.contains('sure')) return go(''); b.classList.add('sure'); toast(t('sure'), true); setTimeout(() => b.classList.remove('sure'), 3000); });
  return b;
}
class Seat {
  constructor(box, link, code) { Object.assign(this, { box, link, code, S: null, P: null, v: -1, rev: -1, seen: -1 }); this.main = h('div', { cls: 'lv-main' }); this.note = h('div', { cls: 'lv-lost', role: 'status', hidden: true }, loader(), t('lvConnecting')); this.head = h('header', { cls: 'lv-me' }); this.exit = leaveBtn(); this.voice = soundButton('oina_phone_sound'); Sound.use('oina_phone_sound'); box.replaceChildren(this.head, this.main, this.note); }
  lost(on) { this.note.hidden = !on; }
  /** Екі жолмен келген хабарлардың реті ауысуы мүмкін, сондықтан ескісі қабылданбайды */
  mine(P, v) {
    if (P.rev <= this.rev) return;
    this.P = P; this.rev = P.rev; this.header();
    if (this.v === v) { const late = this.seen !== v; this.seen = v; this.draw(late); } else this.next = v;
  }
  shared(S, v) {
    if (v <= this.v) return;
    this.S = S; this.v = v; this.at = performance.now(); if (this.next === v) this.seen = v;
    if (S.ph !== 'ask') this.sent = null;
    this.draw(true);
    if (this.sent && !S.hold) this.push();
  }
  get acked() { const m = this.sent; return !m || (this.P.i === m.q && this.P.o !== null); }
  header() { const P = this.P; if (P.renamed && !this.renamed) { this.renamed = true; toast(t('lvRenamed', P.name)); } put(this.head, liveFace(P.ava, P.name), h('strong', {}, P.name), teamTag(P.team), P.place > 0 && h('span', { cls: 'badge' }, t('lvPlace', P.place)), h('span', { cls: 'badge score' }, icon('star', 17), String(P.score)), this.voice, this.exit); }
  /** fresh: жаңа кезең. Әйтпесе сол кезеңнің ішіндегі жаңарту ғана */
  draw(fresh) {
    const { S, P } = this;
    if (!S || !P) return;
    if (S.ph === 'ask' && (this.buttons || this.field) && this.drawn === this.v) return this.mark(P.o);
    if (!fresh && ['count', 'read', 'board'].includes(S.ph)) return;
    this.buttons = this.field = null; this.drawn = this.v; clearTimeout(this.last);
    this.main.className = 'lv-main seat ph-' + S.ph;
    put(this.main, this[S.ph](S, P));
    if (S.react && ['lobby', 'reveal', 'board', 'final'].includes(S.ph) && !S.hold) this.main.append(this.cheers ||= h('div', { cls: 'lv-reacts', role: 'group', 'aria-label': t('lvReact') }, REACTS.map(k => h('button', { type: 'button', 'aria-label': k, onclick: e => { if (performance.now() - (this.sentAt || 0) < 520) return; this.sentAt = performance.now(); this.link.send({ t: 'r', k }); const b = e.currentTarget; if (!calm() && b.animate) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) translateY(-8px)' }, { transform: 'scale(1)' }], { duration: 300 }); } }, reactArt(k)))));
    if (S.hold) this.main.append(h('div', { cls: 'lv-hold' }, icon('pause', 30), t('paused')));
  }
  lobby(S, P) { return h('section', { cls: 'lv-panel print' }, liveFace(P.ava, P.name, 'huge'), h('h1', {}, t('lvIn')), S.teams_ ? S.pick ? [h('p', {}, t('lvTeamPick')), h('div', { cls: 'team-pick', role: 'group' }, Array.from({ length: S.teams_ }, (_, n) => h('button', { type: 'button', style: teamCss(n), 'aria-pressed': String(P.team === n), onclick: () => this.link.send({ t: 'team', n }) }, t('lvTeam' + n))))] : P.team >= 0 && h('p', {}, t('lvTeamYou', t('lvTeam' + P.team))) : null, h('p', {}, t('lvWait'))); }
  count(S) { return liveCount(S); }
  read(S) { return liveRead(S); }
  ask(S, P) {
    const q = S.q, pick = isPick(q.kind);
    this.say = h('p', { cls: 'lv-say', role: 'status' }); let area;
    if (pick) { this.buttons = q.o.map((o, k) => h('button', { type: 'button', cls: 'ans' + (q.hide ? ' bare' : ''), 'aria-label': q.hide ? t('opt', k + 1) : null, onclick: () => this.pick(k) }, h('b', {}, optionMark(q, k)), q.hide ? null : rich(o))); area = h('div', { cls: answersCls(q) }, this.buttons); }
    else {
      const send = btn([t('kdCheck'), icon('arrow', 20)], () => { const a = this.field.get(); if (a !== null) this.pick(a); }, 'big'); send.disabled = true;
      this.field = widget({ ...q, t: q.t || '' }, { change: () => { send.disabled = this.field.get() === null; }, submit: () => { const a = this.field.get(); if (a !== null) this.pick(a); } }); this.sendBtn = send; send.disabled = this.field.get() === null;
      area = h('div', { cls: 'field' + (q.hide ? ' bare-field' : '') }, this.field.el, h('div', { cls: 'field-send' }, send));
      // Уақыт бітер алдында толтырылған жауап өзі кетеді
      const left = S.left - (performance.now() - this.at);
      if (S.sec && !S.hold) this.last = setTimeout(() => { if (this.S === S && !this.sent) { const a = (this.field.draft || this.field.get)(); if (a !== null) this.pick(a); } }, Math.max(0, left - 350));
    }
    this.boosts = S.power && q.kind !== 'poll' ? h('div', { cls: 'lv-boosts' }, [['half', 'lvHalf', 'lvHalfP'], ['dbl', 'lvDouble', 'lvDoubleP']].filter(([k]) => k !== 'half' || (q.kind === 'mc' && q.o.length >= 3)).map(([k, a, b]) => h('button', { type: 'button', 'data-k': k, title: t(b), onclick: () => this.link.send({ t: 'u', k, q: S.i }) }, icon(k === 'half' ? 'half' : 'double', 20), h('span', {}, t(a)), h('b', {})))) : null;
    queueMicrotask(() => this.mark(P.i === S.i && P.o !== null ? P.o : this.sent?.q === S.i ? this.sent.o : null));
    const pic = !q.hide && S.q.m?.t === 'img' && mediaEl(S.q.m);
    return [h('div', { cls: 'ask print' }, liveTimer(S), pic, h('div', { cls: 'q-text' }, q.hide ? t('lvLook') : gapText(q.t || t('kind_' + q.kind))), !pick && h('p', { cls: 'q-how' }, t('kd_' + q.kind))), this.boosts, area, this.say];
  }
  pick(o) {
    if (this.sent?.q === this.S.i || this.S.hold) return;
    const used = (this.S.sec ? this.S.sec * 1000 - this.S.left : 0) + performance.now() - this.at;
    this.sent = { t: 'a', q: this.S.i, o, e: Math.round(used) };
    navigator.vibrate?.(15); sfx('tap');
    this.mark(o); this.push();
  }
  /** Сервер растағанша жауап қайта жіберіледі */
  push() {
    const m = this.sent;
    if (this.acked || this.S.ph !== 'ask' || this.S.i !== m.q || this.S.hold) return;
    clearTimeout(this.retry);
    this.link.send(m); this.retry = setTimeout(() => this.sent === m && this.push(), 1200);
  }
  mark(o) {
    const P = this.P;
    if (this.boosts) for (const b of this.boosts.children) { const k = b.dataset.k, n = P.pow?.[k] || 0, on = k === 'dbl' ? P.dbl : !!P.cut; b.classList.toggle('used', !!on); b.lastChild.textContent = on ? '✓' : String(n); b.disabled = !!on || !n || o !== null; }
    if (this.buttons && P.cut && P.i === this.S.i) P.cut.forEach(k => { const b = this.buttons[k]; if (b) { b.disabled = true; b.classList.add('cut'); } });
    if (o === null || !(this.buttons || this.field)) return;
    if (this.buttons) this.buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('mine', k === o); b.classList.toggle('sunk', k !== o); });
    else { this.field.lock(o); this.sendBtn.hidden = true; }
    this.say.textContent = t(this.acked ? 'lvSent' : 'lvSending');
  }
  reveal(S, P) {
    if (!P.place) return this.early(P);
    const fresh = P.i === S.i && 'ok' in P, k = S.q.kind, ok = fresh && P.ok, none = !fresh || P.o === null, part = fresh && !ok && P.add > 0, sol = S.sol || {}, sum = h('p', { cls: 'lv-gain' });
    if (k === 'poll') return h('section', { cls: 'lv-panel print' }, icon('poll', 54), h('h1', {}, t(none ? 'lvLate' : 'lvPollDone')));
    const parts = ok && h('ul', { cls: 'lv-parts' }, h('li', {}, icon('tick', 18), t('lvPart'), h('b', {}, '500')), S.sec > 0 && h('li', {}, icon('bolt', 18), t('lvSpeed'), h('b', {}, '+' + P.speed)), P.dbl && h('li', { cls: 'hot' }, icon('double', 18), t('lvDoubled'), h('b', {}, '×2')), P.bonus > 0 && h('li', { cls: 'hot' }, icon('fire', 18), t('lvStreak', P.streak), h('b', {}, '+' + P.bonus)));
    const right = isPick(k) ? h('b', {}, S.q.hide && k !== 'tf' ? LETTERS[S.key] + '. ' : '', rich(S.q.o[S.key])) : k === 'multi' ? h('b', {}, listOf(sol.keys.map(i => (S.q.hide ? LETTERS[i] + '. ' : '') + S.q.o[i]))) : k === 'type' ? h('b', {}, listOf(sol.answers)) : k === 'order' ? h('ol', { cls: 'said' }, sol.seq.map(i => h('li', {}, rich(S.q.o[i])))) : k === 'sort' ? h('span', { cls: 'said' }, S.q.g.map((g, i) => h('span', {}, h('b', {}, rich(g)), ': ', S.q.o.filter((_, j) => sol.to[j] === i).join(', ')))) : h('b', {}, listOf(sol.words));
    const panel = h('section', { cls: 'lv-panel print ' + (ok ? 'good' : part ? 'half' : 'bad') }, icon(ok ? 'tick' : part ? 'half' : 'close', 54), h('h1', {}, t(none ? 'lvLate' : ok ? 'lvGood' : part ? 'lvPart_' : 'lvBad')), (ok || part) && sum, parts, !ok && h('div', { cls: 'lv-solution' }, t('correctIs') + ' ', right),
      S.ex && h('p', { cls: 'lv-ex' }, rich(S.ex)), h('p', { cls: 'lv-rank' }, t('lvPlace', P.place), P.up && h('small', {}, P.up[1] > 0 ? t('lvBehind', P.up[0], P.up[1]) : t('lvEqual', P.up[0]))));
    if (part) countUp(sum, 0, P.add, 0, 600);
    if (ok) countUp(sum, 0, P.add, 0, 600);
    if (this.told !== S.i) { this.told = S.i; sfx(ok ? 'good' : 'bad'); if (ok) queueMicrotask(() => popPaper(panel)); navigator.vibrate?.(ok ? [20, 40, 20] : 60); }
    return panel;
  }
  /** Ойын ортасында қосылған адам әлі кестеде жоқ */
  early(P) { return h('section', { cls: 'lv-panel print' }, liveFace(P.ava, P.name, 'huge'), h('h1', {}, t('lvIn')), h('p', {}, t('lvSoon'))); }
  board(S, P) { if (!P.place) return this.early(P); return h('section', { cls: 'lv-panel print' }, h('h1', {}, t('lvPlace', P.place)), h('p', {}, t('lvOf', P.of)), S.teams && teamBoard(S.teams, P.team), h('ol', { cls: 'lv-table' }, S.top.map((r, k) => rankRow(r, k + 1, r[4] ? '+' + r[4] : '', r[0] === P.no)))); }
  coin(P) {
    const c = P.coin; if (!c) return null;
    if (c.got) { if (user && this.paid !== c.sum) { this.paid = c.sum; change(() => keepUser({ coins: c.sum })); } return h('div', { cls: 'won' }, coin(), h('strong', {}, t('lvCoin', c.got)), h('span', {}, t('balance', c.sum))); }
    return h('p', { cls: 'hint' }, t('lvCoin_' + (['wait', 'few', 'login', 'host', 'full', 'short', 'err'].includes(c.why) ? c.why : 'none')));
  }
  final(S, P) {
    // Экрандағы барабан біткенше телефон нәтижені алдын ала айтып қоймайды
    const wait = S.left - (performance.now() - this.at);
    if (wait > 300) {
      clearTimeout(this.drum); this.drum = setTimeout(() => { if (this.S === S && this.main.isConnected) this.draw(true); }, wait);
      return h('section', { cls: 'lv-panel print' }, h('h1', {}, t('lvDrum')), loader());
    }
    if (!P.place) return [this.early(P), fullTable(S, P.no)];
    const panel = h('section', { cls: 'lv-panel print final' }, h('p', {}, t('lvFinal')), liveFace(P.ava, P.name, 'huge'), h('h1', {}, t('lvPlace', P.place)), h('p', {}, t('lvScore', P.score) + ' · ' + t('lvRight', P.right, S.n)), S.teams && teamBoard(S.teams, P.team), this.coin(P), P.hist && (this.kept ||= (staleAll(), 1)) && link([icon('history', 18), t('fixMist')], 'history/' + P.hist, 'line'));
    if (!this.cheer) { this.cheer = true; sfx('fanfare'); if (P.place <= 3) queueMicrotask(() => popPaper(panel, true)); }
    return [panel, fullTable(S, P.no)];
  }
}

/* ================= Қосылу ================= */
const codeInput = props => h('input', { cls: 'lv-input', inputmode: 'numeric', autocomplete: 'off', maxlength: 11, placeholder: '000 000', 'aria-label': t('lvCode'), oninput: e => { const v = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = v.replace(v.length > 6 ? /(\d{4})(?=\d)/ : /(\d{3})(?=\d)/, '$1 '); }, ...props });
async function livePage(show, code = '', print = '') {
  document.title = t('live') + ' | Ойна';
  code = code.replace(/\D/g, '');
  if (code.length === 8) return beScreen(show, code);
  if (code.length === 6) return bePlayer(show, code, /^[\w-]{8}$/.test(print) ? print : '');
  const saved = sess.get(LIVE_KEY), i = codeInput({ required: true, value: code }), err = h('p', { cls: 'err', role: 'alert' });
  const old = saved && Date.now() - saved.at < 36e5 && h('div', { cls: 'panel lv-saved' }, h('p', {}, t('lvBack') + ': ', h('b', {}, saved.arena.title)), h('div', { cls: 'row' }, link(t('lvResume'), `host/${saved.id}/go`, 'sm'), btn(t('lvDrop'), () => { sess.del(LIVE_KEY); old.remove(); }, 'line sm')));
  await show(h('div', { cls: 'wrap page' }, old || null, h('div', { cls: 'auth lv-join' }, h('div', { cls: 'auth-art print' }, figure()), h('form', { cls: 'form', onsubmit: e => { e.preventDefault(); const v = i.value.replace(/\D/g, ''); if (v.length !== 6 && v.length !== 8) { err.textContent = t('e_live_code'); return; } go('live/' + v); } },
    h('h1', {}, t('lvJoinT')), h('p', {}, t('lvJoinP')), i, err, h('button', { cls: 'btn big' }, t('lvJoin')), h('p', { cls: 'hint' }, t('lvScreenHint'))))));
  i.focus({ preventScroll: true });
}
function endPage(box, title, text, more) { box.replaceChildren(h('div', { cls: 'lv-main' }, h('section', { cls: 'lv-panel print' }, h('h1', {}, title), text && h('p', {}, text), h('div', { cls: 'row' }, more, link(t('lvHome'), '', 'line'))))); }
/** Байланыс пен ұйықтамауды бірге ашып-жабады. Беттен кеткенде бәрі тазарады */
function attach(code, on, pin, patient) {
  const awake = new Awake(), link = new Link(code, on, pin, patient);
  let hid = 0;
  const see = e => { if (document.hidden) hid = Date.now(); else if (e.type !== 'visibilitychange' || Date.now() - hid > 1500) link.wake(); };
  const all = f => { f(document, 'visibilitychange'); f(window, 'online'); f(window, 'pageshow'); };
  all((x, n) => x.addEventListener(n, see));
  const off = say => { all((x, n) => x.removeEventListener(n, see)); awake.stop(); link.close(say); };
  return { link, off };
}

async function beScreen(show, code) {
  const box = h('div', { cls: 'play live' }, h('div', { cls: 'lv-main' }, h('p', { cls: 'lv-find', role: 'status' }, loader(), t('lvFinding'))));
  if (!await show(box)) return;
  setPlaying(true);
  let stage, v = -1, conn, timer;
  const over = (title, text) => { clearTimeout(timer); stage?.quiet(); conn.off(); stopGame = null; if (box.isConnected) { setPlaying(false); endPage(box, title, text); } };
  conn = attach(code, {
    state: () => ({ v }),
    open() { box.classList.remove('cut'); conn.link.send({ t: 'join' }); },
    down() { box.classList.add('cut'); },
    fail(c) { over(t(I18N['e_' + c] ? 'e_' + c : 'e_net')); },
    msg(m) {
      if (m.t === 'x') { stage ||= new Stage(box, (c, x) => conn.link.send({ t: 'c', c, x }), {}); if (stage.code !== m.x.code) { stage.setCode(m.x.code, m.x.screen, m.x.print); toast(t('lvBecame'), true); } if (stage.S) stage.extra(m.x); else stage.X = m.x; }
      else if (m.t === 's' && stage && m.v > v) { v = m.v; stage.shared(m.s); }
      else if (m.t === 'r' && Array.isArray(m.r)) stage?.react(m.r);
      else if (m.t === 'no') over(t(I18N['e_' + m.why] ? 'e_' + m.why : 'e_net'));
      else if (m.t === 'bye') { const S = stage?.S; over(t('lvBye'), t('lvByeP')); if (S?.ph === 'final') box.firstChild.append(fullTable(S)); }
    }
  });
  stopGame = () => { clearTimeout(timer); stage?.quiet(); conn.off(true); };
}

async function bePlayer(show, code, print) {
  const kept = seatBox.get(), mine = kept?.code === code ? kept : null;
  let me = mine?.me || null, secret = mine?.s || b64(bytes(18)), up = false, seat = null, conn;
  const box = h('div', { cls: 'play live phone' });
  const status = h('p', { cls: 'hint lv-find', role: 'status' }, t('lvFinding'));
  const name = h('input', { required: true, minlength: 2, maxlength: 24, value: user?.name.slice(0, 24) || '', autocomplete: 'nickname', 'aria-label': t('name') });
  const free = AVATARS.filter(a => !a[2] || user?.owned?.includes(a[0]));
  let kit = (() => { const last = splitAva(store.get('oina_ava') || ''); if (user?.avatar) return { id: user.avatar, look: user.look || '' }; return last.id && free.some(a => a[0] === last.id) ? last : { id: free[Math.floor(Math.random() * free.length)][0], look: '' }; })();
  const builder = lookBox({ avatar: kit.id, look: kit.look, avatars: free, owned: user?.owned || [], coins: user?.coins || 0, change: (id, look) => { kit = { id, look }; } });
  const diceName = h('button', { type: 'button', cls: 'control', title: t('lvDiceName'), 'aria-label': t('lvDiceName'), onclick: () => { name.value = nick(); } }, icon('dice', 22));
  const keep = () => seatBox.set({ code, s: secret, me, pin: conn?.link.pin || print || mine?.pin || '' });
  const enter = h('button', { cls: 'btn big' }, t('lvEnter'));
  const form = h('form', { cls: 'form', onsubmit: e => { e.preventDefault(); const n = name.value.trim(); if (n.length < 2) return; me = { name: n, ava: joinAva(kit.id, kit.look) }; store.set('oina_ava', me.ava, true); enter.disabled = true; enter.textContent = t('wait'); keep(); if (up) join(); } },
    h('p', { cls: 'hint' }, t('lvCode') + ': ' + spaced(code)), h('h1', {}, t('lvWho')), h('div', { cls: 'lv-namer' }, name, diceName), builder, enter, status, h('p', { cls: 'hint' }, user ? t('lvAs', user.name) : [t('lvGuest') + ' ', h('a', { href: '#/login', onclick: () => { afterLogin = 'live/' + code + (print && '/' + print); } }, t('enter'))]));
  const wait = h('div', { cls: 'lv-main' }, h('p', { cls: 'lv-find' }, loader(), t('lvFinding')), h('div', { cls: 'row lv-bar' }, link(t('lvLeave'), '', 'line')));
  box.append(me ? wait : h('div', { cls: 'lv-main' }, form));
  if (!await show(box)) return;
  setPlaying(true);
  const badge = () => user?.pass ? { id: user.id, pass: user.pass } : {};
  const join = () => { keep(); conn.link.send({ t: 'join', s: secret, name: me.name, ava: me.ava, ...badge() }); };
  // Аккаунт ойынға кірген соң тексеріліп бітсе, рұқсатты кейін жібереміз
  onUser = () => { if (seat && user?.pass) conn.link.send({ t: 'id', ...badge() }); };
  const over = (title, text, again, hold) => {
    conn.off(); clearTimeout(seat?.drum); clearTimeout(seat?.retry); stopGame = onUser = null; if (!again && !hold) seatBox.del();
    if (!box.isConnected) return;
    setPlaying(false); drawTop(); endPage(box, title, text, again && btn(t('retry'), () => go('live/' + code + (print && '/' + print))));
  };
  conn = attach(code, {
    state: () => seat ? { v: seat.v, r: seat.rev } : {},
    open() { up = true; status.textContent = ''; seat?.lost(false); if (me) join(); },
    down() { up = false; seat?.lost(true); },
    fail(c) { over(t(I18N['e_' + c] ? 'e_' + c : 'e_net'), '', c === 'net' || c === 'lost' || !!mine); },
    msg(m) {
      if (m.t === 'p') { if (!seat) { seat = new Seat(box, conn.link, code); $app.focus({ preventScroll: true }); scrollTo(0, 0); } seat.mine(m.p, m.v); }
      else if (m.t === 's' && seat) seat.shared(m.s, m.v);
      else if (m.t === 'who') onUser?.();
      else if (m.t === 'no') over(t(I18N['e_' + m.why] ? 'e_' + m.why : 'e_net'), '', m.why === 'full', m.why === 'kicked');
      else if (m.t === 'bye') {
        const { S, P } = seat || {};
        over(t('lvBye'), t('lvByeP'));
        if (S?.ph === 'final' && box.isConnected) { S.left = 0; put(box, h('div', { cls: 'lv-main seat ph-final' }, seat.final(S, P), h('div', { cls: 'row lv-bar' }, link(t('lvHome'), '')))); }
      }
    }
  }, print || mine?.pin || '', !!me);
  stopGame = () => { onUser = null; conn.off(true); };
}
