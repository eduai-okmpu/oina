'use strict';
/* Кейіпкердің сыртқы түрі: көзілдірік (g), бас киім (h), бет (m), фон (b), жақтау (f).
   Бәрі осы жерде векторлық суретпен салынған, бөлек файл жүктелмейді. Жазылуы: «fox~g3h5m1b7f2». */
Object.assign(I18N, {
  lk_a: 'Кейіпкер', lk_g: 'Көзілдірік', lk_h: 'Бас киім', lk_m: 'Бет', lk_b: 'Фон', lk_f: 'Жақтау', lkNone: 'Жоқ', lkDice: 'Кездейсоқ', lkSave: 'Сақтау', lkOpen: 'Кейіпкерді безендіру', lkSaved: 'Кейіпкер сақталды', lkBuy: '{0} тиынға алу', lkLack: 'Тағы {0} тиын керек', lkBought: 'Алынды', lkLocked: 'Дүкеннен алынады', lkFree: 'Тегін'
});
const PAPER = ['#ded7ff', '#c6ecd8', '#ffc6ae', '#ffe490', '#c6ddfb', '#facbd9'], INK = ['#5932c8', '#17614a', '#8b3517', '#6d4c00', '#2a4f94', '#94304f'];
const LOOKS_RE = /^(?:[ghmbf]\d{1,2}){0,6}$/;
const BACK_PRICE = [0, 0, 0, 0, 0, 0, 30, 30, 30, 40, 40, 50, 50, 60, 60, 80], FRAME_PRICE = [0, 0, 30, 30, 40, 40, 50, 60, 60, 80, 80, 100];
const itemPrice = id => (id[0] === 'b' ? BACK_PRICE : id[0] === 'f' ? FRAME_PRICE : [])[Number(id.slice(1))] || 0;
/** Көздің ортасы x, y, арасы, көлбеуі | бастың төбесі x, y, ені, көлбеуі | ауыз x, y */
const ANCHOR = {
  fox: [40, 47, 26, -2, 40, 21, 46, -4, 36, 72], owl: [51, 36, 23, 0, 51, 19, 48, 0, 51, 50], cat: [38, 38, 23, 2, 42, 21, 44, 2, 37, 55], student: [44, 34, 15, 0, 46, 17, 46, 3, 45, 47], muse: [37, 31, 17, -12, 47, 13, 46, 6, 37, 48],
  cactus: [50, 35, 18, 0, 50, 8, 28, 0, 50, 47], hare: [55, 46, 20, 0, 55, 30, 30, 0, 55, 62], hedgehog: [62, 57, 20, 0, 57, 38, 46, 4, 65, 78], horse: [62, 36, 28, 2, 60, 14, 42, 6, 74, 78], camel: [55, 34, 34, -4, 54, 17, 62, 2, 76, 58],
  swan: [68, 17, 14, 14, 62, 7, 26, 8, 74, 30], koala: [35, 52, 24, 2, 45, 32, 58, 4, 37, 76], flask: [52, 62, 22, 0, 55, 6, 26, 0, 52, 78], philosopher: [47, 37, 17, 0, 48, 13, 50, 0, 48, 52], microscope: [54, 66, 20, 0, 78, 6, 24, 28, 54, 82],
  wolf: [64, 36, 22, -4, 60, 19, 40, -2, 74, 58], bear: [62, 29, 24, -5, 57, 12, 48, 2, 73, 43], marmot: [60, 14, 18, -2, 54, 4, 38, 0, 70, 26], raven: [57, 20, 16, 4, 48, 11, 42, -8, 74, 30], panda: [64, 45, 36, -14, 52, 15, 58, -6, 70, 72],
  penguin: [62, 34, 30, 0, 57, 12, 50, 0, 62, 54], artist: [57, 36, 18, 3, 48, 19, 48, -4, 59, 51], grandma: [65, 33, 18, 2, 57, 12, 48, 6, 67, 49], telescope: [40, 40, 18, -26, 84, 6, 24, 60, 46, 54], ammonite: [46, 38, 22, 0, 48, 7, 52, 0, 46, 58],
  eagle: [56, 17, 20, 0, 50, 6, 46, 4, 78, 32], saiga: [62, 46, 22, -3, 55, 34, 42, 2, 78, 76], tiger: [68, 34, 22, 0, 64, 16, 48, 4, 74, 58], tortoise: [71, 26, 18, -10, 64, 13, 40, -4, 78, 38], elephant: [61, 46, 36, 0, 55, 22, 56, 0, 66, 70],
  giraffe: [47, 38, 26, 4, 50, 19, 36, 4, 28, 66], cockatoo: [64, 48, 24, 0, 54, 27, 34, -4, 70, 62], chameleon: [37, 20, 18, 0, 50, 8, 40, 14, 22, 33], listener: [47, 34, 17, 0, 48, 13, 48, 0, 48, 49], poet: [50, 23, 16, 2, 48, 7, 44, 0, 53, 38],
  saturn: [47, 57, 20, 0, 50, 42, 46, 4, 48, 72], lion: [60, 33, 26, 3, 56, 14, 48, 2, 65, 56], frog: [61, 27, 40, 0, 61, 21, 40, 0, 58, 44], octopus: [40, 30, 24, 2, 56, 9, 50, 8, 42, 50], warrior: [63, 40, 16, 4, 56, 21, 50, 2, 66, 54],
  'snow-leopard': [69, 51, 34, 0, 54, 20, 54, 0, 66, 74], joker: [48, 35, 18, 0, 47, 19, 58, 2, 48, 48], rocket: [62, 40, 16, -40, 92, 6, 22, 44, 54, 50], robot: [55, 48, 30, -5, 53, 20, 58, -4, 57, 69], astronaut: [72, 34, 26, 0, 65, 9, 54, 6, 72, 50]
};
const K = '#201c26', W = '#fffdf6', Y = '#ffd53d', R = '#e8694a', V = '#6a48d7', G = '#2f9e7a', B = '#4b6fe0', P = '#f29bb4';
const line = (w = 7) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/* Көзілдірік: көздер (-50,0) және (50,0) нүктелерінде */
const two = f => f(-50) + f(50), arms = (y = -4) => `<path d="M-88 ${y}l-26 -8M88 ${y}l26 -8M-14 ${y}q14 -13 28 0" fill="none" stroke="${W}" stroke-width="17"/><path d="M-88 ${y}l-26 -8M88 ${y}l26 -8M-14 ${y}q14 -13 28 0" fill="none" ${line(8)}/>`;
const GLASSES = [
  arms() + two(x => `<circle cx="${x}" cy="0" r="37" fill="#ffffff55" stroke="${W}" stroke-width="17"/><circle cx="${x}" cy="0" r="37" fill="none" ${line(9)}/>`),
  arms(-14) + two(x => `<path d="M${x - 40} -27h80v28q0 32 -40 32t-40 -32z" fill="${K}" stroke="${W}" stroke-width="8"/><path d="M${x - 27} -14l14 0l-18 26z" fill="#ffffff88"/>`),
  arms(-6) + two(x => `<path d="M${x} 34q-46 -28 -42 -50q6 -24 26 -18q12 4 16 15q4 -11 16 -15q20 -6 26 18q4 22 -42 50z" fill="${R}" stroke="${W}" stroke-width="14"/><path d="M${x} 34q-46 -28 -42 -50q6 -24 26 -18q12 4 16 15q4 -11 16 -15q20 -6 26 18q4 22 -42 50z" fill="${R}" ${line(6)}/><path d="M${x - 24} -18l10 -6" stroke="${W}" stroke-width="7" stroke-linecap="round"/>`),
  arms(-4) + two(x => `<path d="M${x} -46l13 28l31 4l-23 21l6 31l-27 -15l-27 15l6 -31l-23 -21l31 -4z" fill="${Y}" stroke="${W}" stroke-width="15" stroke-linejoin="round"/><path d="M${x} -46l13 28l31 4l-23 21l6 31l-27 -15l-27 15l6 -31l-23 -21l31 -4z" fill="${Y}" ${line(6)}/>`),
  `<circle cx="50" cy="0" r="38" fill="#ffffff66" stroke="${W}" stroke-width="17"/><circle cx="50" cy="0" r="38" fill="#ffffff55" stroke="#b98a12" stroke-width="10"/><path d="M80 24q22 50 4 104" fill="none" stroke="#b98a12" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>`,
  `<path d="M-120 -16h240" stroke="${K}" stroke-width="15"/><path d="M-94 -36h188q13 0 13 18v26q0 34 -44 34q-38 0 -50 -24q-6 -10 -13 -10t-13 10q-12 24 -50 24q-44 0 -44 -34v-26q0 -18 13 -18z" fill="${B}" stroke="${W}" stroke-width="13"/><path d="M-94 -36h188q13 0 13 18v26q0 34 -44 34q-38 0 -50 -24q-6 -10 -13 -10t-13 10q-12 24 -50 24q-44 0 -44 -34v-26q0 -18 13 -18z" fill="#8fc3f7" ${line(8)}/><path d="M-78 -18l30 0l-26 34M24 -18l30 0l-26 34" fill="#ffffffaa"/>`,
  arms(-14) + `<path d="M-92 -30h84v58h-84z" fill="#e5484d" stroke="${W}" stroke-width="10"/><path d="M8 -30h84v58h-84z" fill="#3aa6e8" stroke="${W}" stroke-width="10"/><path d="M-92 -30h84v58h-84zM8 -30h84v58h-84z" fill="none" ${line(8)}/>`,
  arms(-10) + two(x => `<path d="M${x - 44} 14q0 -48 ${x < 0 ? 48 : 40} -46q46 0 ${x < 0 ? 40 : 48} 46q-44 22 -88 0z" fill="${V}" stroke="${W}" stroke-width="13"/><path d="M${x - 44} 14q0 -48 ${x < 0 ? 48 : 40} -46q46 0 ${x < 0 ? 40 : 48} 46q-44 22 -88 0z" fill="${V}" ${line(6)}/><path d="M${x - 24} -8q10 -12 24 -12" stroke="${W}" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  `<path d="M-116 -34h232v34h-20v18h-22v16h-44v-16h-16v-18h-28v18h-16v16h-44v-16h-22v-18h-20z" fill="${K}" stroke="${W}" stroke-width="10"/><path d="M-72 -14h18v14h-18zM-54 0h18v14h-18zM28 -14h18v14h-18zM46 0h18v14h-18z" fill="${W}"/>`,
  `<path d="M-108 -18q108 -62 216 0q14 58 -46 54q-34 -2 -62 -22q-28 20 -62 22q-60 4 -46 -54z" fill="${G}" stroke="${W}" stroke-width="13"/><path d="M-108 -18q108 -62 216 0q14 58 -46 54q-34 -2 -62 -22q-28 20 -62 22q-60 4 -46 -54z" fill="${G}" ${line(6)}/>` + two(x => `<path d="M${x - 24} 3q24 -28 48 0q-24 22 -48 0z" fill="${W}" ${line(5)}/>`)
];
/* Бас киім: жиегінің ортасы (0,0), ені 100 */
const skin = (d, fill, w = 5) => `<path d="${d}" fill="${W}" stroke="${W}" stroke-width="${w + 9}" stroke-linejoin="round"/><path d="${d}" fill="${fill}" ${line(w)}/>`;
const HATS = [
  skin('M-46 4q-4 -52 46 -54q50 2 46 54q-46 -13 -92 0z', B) + skin('M-10 0q52 -20 84 4q8 9 -5 11q-42 -9 -80 2z', '#3553b8') + `<path d="M0 -50v44" ${line(3)} fill="none"/><circle cx="0" cy="-51" r="6" fill="${Y}" ${line(3)}/>`,
  skin('M0 -104l36 108q-36 13 -72 0z', V) + `<path d="M-14 -58l42 32M-24 -26l44 30M-6 -84l20 14" stroke="${Y}" stroke-width="9"/><circle cx="0" cy="-104" r="13" fill="${R}" ${line(4)}/>`,
  skin('M-34 -8v-24q34 -14 68 0v24q-34 14 -68 0z', K) + skin('M0 -66l74 26l-74 26l-74 -26z', K) + `<path d="M0 -40q34 6 56 14v30" fill="none" stroke="${Y}" stroke-width="5"/><path d="M50 2h12l3 20h-18z" fill="${Y}" ${line(3)}/>`,
  skin('M-31 0l-5 -72q36 -12 72 0l-5 72q-31 9 -62 0z', K) + `<path d="M-32 -20q32 9 64 0l1 15q-33 9 -66 0z" fill="${R}"/>` + skin('M-64 -2q64 24 128 0q8 13 -6 17q-58 17 -116 0q-14 -4 -6 -17z', K),
  skin('M-43 3v-46q43 -17 86 0v46q-43 14 -86 0z', G) + `<path d="M-43 -8q43 14 86 0" fill="none" stroke="${Y}" stroke-width="5"/><path d="M-30 -34q10 -14 20 0q-10 15 -20 0zM-10 -36q10 -14 20 0q-10 15 -20 0zM10 -34q10 -14 20 0q-10 15 -20 0z" fill="none" stroke="${Y}" stroke-width="4.500"/><path d="M-43 -43q43 17 86 0" fill="none" ${line(3)}/>`,
  skin('M-46 4l-10 -58l30 22l26 -44l26 44l30 -22l-10 58q-46 12 -92 0z', Y) + `<circle cx="0" cy="-20" r="8" fill="${R}" ${line(3)}/><circle cx="-28" cy="-13" r="6" fill="${B}" ${line(3)}/><circle cx="28" cy="-13" r="6" fill="${B}" ${line(3)}/>`,
  skin('M-44 2q-8 -58 44 -60q52 2 44 60z', R) + skin('M-50 -10h100v20q-50 14 -100 0z', W) + `<path d="M-34 -8v18M-17 -7v20M0 -7v22M17 -7v20M34 -8v18" ${line(3)}/><circle cx="0" cy="-66" r="16" fill="${W}" ${line(4)}/>`,
  skin('M-34 4v-30q-34 -4 -26 -32q8 -20 30 -12q8 -24 30 -22q22 -2 30 22q22 -8 30 12q8 28 -26 32v30q-34 11 -68 0z', W) + `<path d="M-34 -14q34 11 68 0M-14 -28v-16M14 -28v-16" fill="none" ${line(3.5)}/>`,
  skin('M-66 6q30 -10 34 -38q6 -56 44 -74q-6 14 6 22q-10 2 -8 18q2 26 20 40q18 18 36 32q-66 24 -132 0z', V) + `<path d="M-8 -34l5 10l11 1l-8 8l2 11l-10 -5l-10 5l2 -11l-8 -8l11 -1zM16 -62l3 6l7 1l-5 5l1 7l-6 -4l-6 4l1 -7l-5 -5l7 -1z" fill="${Y}"/>`,
  skin('M-4 -12q-44 -40 -56 -14q-8 30 4 40q24 12 52 -14zM4 -12q44 -40 56 -14q8 30 -4 40q-24 12 -52 -14z', P) + `<rect x="-13" y="-22" width="26" height="28" rx="9" fill="${R}" ${line(5)}/>`,
  `<path d="M-52 4q52 -34 104 0" fill="none" stroke="${W}" stroke-width="16"/><path d="M-52 4q52 -34 104 0" fill="none" stroke="${G}" stroke-width="7"/>` + [[-46, 0, R], [-26, -11, Y], [0, -16, P], [26, -11, V], [46, 0, B]].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M0 -14a7 7 0 0 1 12 6a7 7 0 0 1 -1 14a7 7 0 0 1 -11 6a7 7 0 0 1 -11 -6a7 7 0 0 1 -1 -14a7 7 0 0 1 12 -6z" fill="${c}" stroke="${W}" stroke-width="6" paint-order="stroke"/><circle r="4.500" fill="${W}" stroke="${K}" stroke-width="2"/></g>`).join(''),
  `<path d="M-52 26q-8 -84 52 -84q60 0 52 84" fill="none" stroke="${W}" stroke-width="20"/><path d="M-52 26q-8 -84 52 -84q60 0 52 84" fill="none" stroke="${K}" stroke-width="10"/>` + skin('M-66 14q0 -10 12 -10h10v44h-10q-12 0 -12 -10zM66 14q0 -10 -12 -10h-10v44h10q12 0 12 -10z', R),
  skin('M-74 4q22 -12 38 -14q0 -44 36 -44t36 44q16 2 38 14q-74 30 -148 0z', Y) + `<path d="M-36 -10q36 14 72 0l0 10q-36 13 -72 0z" fill="${K}"/>`,
  skin('M-42 0q-4 -50 42 -52q46 2 42 52q-42 -10 -84 0z', W) + `<path d="M-14 -45q14 -3 28 0l4 38q-18 -4 -36 0z" fill="${R}"/><circle cx="0" cy="-25" r="10" fill="${Y}" ${line(3)}/><path d="M-42 0q42 -10 84 0" fill="none" ${line(5)}/>`,
  skin('M-22 -4q-28 -44 -20 -72q26 6 36 62zM22 -4q28 -44 20 -72q-26 6 -36 62z', W) + `<path d="M-23 -16q-14 -28 -12 -44q12 12 19 42zM23 -16q14 -28 12 -44q-12 12 -19 42z" fill="${P}"/>`,
  `<ellipse cx="0" cy="-46" rx="42" ry="13" fill="none" stroke="${W}" stroke-width="20"/><ellipse cx="0" cy="-46" rx="42" ry="13" fill="none" stroke="#c48b0c" stroke-width="12"/><ellipse cx="0" cy="-46" rx="42" ry="13" fill="none" stroke="${Y}" stroke-width="7"/>`
];
/* Бет: ортасы (0,0), ені 100 */
const FACES = [
  skin('M0 -8q-20 -18 -36 -2q-12 12 -30 2q8 28 38 22q18 -4 28 -14q10 10 28 14q30 6 38 -22q-18 10 -30 -2q-16 -16 -36 2z', K, 3),
  skin('M-52 -22q14 6 24 2q14 -10 28 -2q14 -8 28 2q10 4 24 -2q10 78 -52 88q-62 -10 -52 -88z', '#7a4a2a', 4) + `<path d="M-18 6q18 10 36 0" fill="none" stroke="${W}" stroke-width="6" stroke-linecap="round"/><path d="M-26 28l6 20M0 32v24M26 28l-6 20" ${line(3)}/>`,
  `<ellipse cx="-66" cy="-22" rx="20" ry="13" fill="${P}" opacity=".85"/><ellipse cx="66" cy="-22" rx="20" ry="13" fill="${P}" opacity=".85"/><path d="M-28 -4q28 34 56 0" fill="none" stroke="${W}" stroke-width="17" stroke-linecap="round"/><path d="M-28 -4q28 34 56 0" fill="none" ${line(8)}/>`,
  skin('M-34 -8h68q2 26 -34 26t-34 -26z', K, 4) + skin('M-12 4h26v26q0 14 -13 14t-13 -14z', R, 4),
  `<circle cx="0" cy="-26" r="27" fill="${R}" stroke="${W}" stroke-width="9"/><circle cx="0" cy="-26" r="27" fill="${R}" ${line(4)}/><ellipse cx="-9" cy="-35" rx="8" ry="6" fill="#ffffffaa"/>`,
  skin('M-48 -20q48 -18 96 0v32q-20 30 -48 30t-48 -30z', '#9ed3ee', 4) + `<path d="M-48 -14l-34 -14M48 -14l34 -14M-34 0q34 8 68 0M-34 16q34 8 68 0" fill="none" ${line(4)}/>`,
  skin('M0 -2q-14 -18 -32 -6q-6 6 -14 6q18 26 46 24q28 2 46 -24q-8 0 -14 -6q-18 -12 -32 6z', '#d33b5c', 4) + `<path d="M-40 -1q40 9 80 0" fill="none" ${line(3)}/>`,
  skin('M-46 -16h92q0 52 -46 52t-46 -52z', K, 4) + `<path d="M-40 -14h80v13h-80z" fill="${W}"/><path d="M-18 24q18 -16 36 0q-16 14 -36 0z" fill="${R}"/>`,
  `<g transform="rotate(-24)">` + skin('M-46 -14h92q10 14 0 28h-92q-10 -14 0 -28z', '#f1c79b', 4) + `<path d="M-14 -14h28v28h-28z" fill="#e3ab74"/><path d="M-6 -6h.1M6 -6h.1M-6 6h.1M6 6h.1" ${line(5)}/></g>`,
  skin('M-40 0q-16 -46 -58 -52M-40 0q-26 -18 -66 -8M-40 4q-28 4 -56 26M40 0q16 -46 58 -52M40 0q26 -18 66 -8M40 4q28 4 56 26', 'none', 5) + skin('M-15 -14h30q4 14 -15 22q-19 -8 -15 -22z', P, 4),
  `<path d="M10 4l46 44" stroke="${W}" stroke-width="15" stroke-linecap="round"/><path d="M10 4l46 44" ${line(5)}/><circle cx="0" cy="-4" r="27" fill="${P}" stroke="${W}" stroke-width="11"/><circle cx="0" cy="-4" r="27" fill="${P}" ${line(4)}/><path d="M0 -4q12 -10 0 -18q-20 0 -18 20q6 22 28 14q14 -10 8 -26" fill="none" stroke="${R}" stroke-width="6" stroke-linecap="round"/>`,
  skin('M0 -4l14 38q-14 36 -28 0z', K, 4) + `<path d="M-46 -22q24 -14 40 4q6 -4 12 0q16 -18 40 -4q-18 20 -40 6l-6 -2l-6 2q-22 14 -40 -6z" fill="${K}" stroke="${W}" stroke-width="6" paint-order="stroke"/>`
];
const uri = (svg, w = 30, hh = w) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${svg}</svg>`)}") 0 0/${w}% ${hh}%`;
const BACKS = [...PAPER,
  uri('viewBox="0 0 40 40"><rect width="40" height="40" fill="#ffd53d"/><circle cx="20" cy="20" r="9" fill="#e8694a"/>'),
  'repeating-linear-gradient(45deg,#4b6fe0 0 7%,#c6ddfb 7% 14%)', 'repeating-conic-gradient(#ffd53d 0 15deg,#fff3c4 15deg 30deg)',
  uri('viewBox="0 0 30 30"><rect width="30" height="30" fill="#fffdf6"/><path d="M0 0h30v30" fill="none" stroke="#8fb0f0" stroke-width="2"/>'),
  uri('viewBox="0 0 60 60"><rect width="60" height="60" fill="#2f9e7a"/><path d="M8 10l10 5M40 8l-6 9M52 34l-10 2M12 40l4 10M30 26l8 6" stroke="#ffd53d" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="48" r="4" fill="#fffdf6"/><circle cx="50" cy="52" r="4" fill="#f29bb4"/><circle cx="8" cy="26" r="4" fill="#fffdf6"/>'),
  uri('viewBox="0 0 48 24"><rect width="48" height="24" fill="#8fc3f7"/><path d="M0 12q12 -14 24 0t24 0" fill="none" stroke="#2a4f94" stroke-width="5"/>', 40, 20),
  uri('viewBox="0 0 60 60"><rect width="60" height="60" fill="#2a2150"/><path d="M14 8l2 6l6 1l-5 4l2 6l-5 -4l-5 4l2 -6l-5 -4l6 -1zM44 32l2 6l6 1l-5 4l2 6l-5 -4l-5 4l2 -6l-5 -4l6 -1z" fill="#ffd53d"/><circle cx="40" cy="12" r="2" fill="#fff"/><circle cx="18" cy="44" r="2.500" fill="#fff"/>'),
  // Қошқармүйіз өрнегі
  uri('viewBox="0 0 60 60"><rect width="60" height="60" fill="#c8402f"/><path d="M30 54v-22q0 -14 -12 -14q-9 0 -9 8q0 6 6 6q5 0 5 -5M30 32q0 -14 12 -14q9 0 9 8q0 6 -6 6q-5 0 -5 -5M20 54h20M30 16v-10M24 10l6 -6l6 6" fill="none" stroke="#ffe490" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
  'conic-gradient(#201c26 25%,#fffdf6 0 50%,#201c26 0 75%,#fffdf6 0) 0 0/25% 25%',
  'radial-gradient(circle at 25% 20%,#ffffffcc 0 2%,transparent 3%),radial-gradient(circle at 78% 30%,#ffffffaa 0 1.500%,transparent 2.500%),radial-gradient(circle at 62% 12%,#fffc 0 1%,transparent 2%),radial-gradient(circle at 30% 80%,#ff7ab8,transparent 55%),radial-gradient(circle at 80% 70%,#3aa6e8,transparent 60%),#3b1f7a'];
const ringOf = (n, r, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${360 * i / n} 60 60) translate(60 ${60 - r})">${f(i)}</g>`).join('');
const FRAMES = ['', `<circle cx="60" cy="60" r="52" fill="none" stroke="${K}" stroke-width="5"/>`,
  `<circle cx="60" cy="60" r="53" fill="none" stroke="${Y}" stroke-width="8"/><circle cx="60" cy="60" r="53" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="7 8"/>`,
  `<circle cx="60" cy="60" r="55" fill="none" stroke="${V}" stroke-width="4"/><circle cx="60" cy="60" r="50" fill="none" stroke="${Y}" stroke-width="3.500"/>`,
  `<g fill="${G}">${ringOf(20, 53, () => '<circle r="7.500"/>')}</g><circle cx="60" cy="60" r="51" fill="none" stroke="${W}" stroke-width="3"/>`,
  `<circle cx="60" cy="60" r="53" fill="none" stroke="${K}" stroke-width="12"/><circle cx="60" cy="60" r="53" fill="none" stroke="${W}" stroke-width="6" stroke-dasharray="7 6.900"/>`,
  `<circle cx="60" cy="60" r="51" fill="none" stroke="${G}" stroke-width="4"/>` + ringOf(16, 53, i => i > 6 && i < 10 ? '' : `<path d="M0 6q-9 -8 0 -16q9 8 0 16z" transform="rotate(${i < 8 ? 62 : -62})" fill="${G}" stroke="${W}" stroke-width="1.500"/>`),
  `<circle cx="60" cy="60" r="53" fill="none" stroke="#c8402f" stroke-width="12"/>` + ringOf(14, 53, () => `<path d="M0 4.500v-4q0 -4 -4 -4q-3.500 0 -3.500 3M0 .5q0 -4 4 -4q3.500 0 3.500 3" fill="none" stroke="#ffe490" stroke-width="2" stroke-linecap="round"/>`),
  ringOf(14, 51, i => `<path d="M-9 6q-2 -10 4 -14q0 5 4 5q-2 -10 5 -${i % 2 ? 17 : 13}q0 9 5 13q3 5 0 13z" fill="${i % 2 ? R : Y}" stroke="${K}" stroke-width="1.500"/>`) + `<circle cx="60" cy="60" r="49.500" fill="none" stroke="${R}" stroke-width="4"/>`,
  `<circle cx="60" cy="60" r="51" fill="none" stroke="${B}" stroke-width="5"/>` + ringOf(9, 53, i => `<path d="M0 -8l2.500 5l5.500 1l-4 4l1 5.500l-5 -2.500l-5 2.500l1 -5.500l-4 -4l5.500 -1z" fill="${i % 2 ? W : Y}" stroke="${K}" stroke-width="1.500"/>`),
  `<g fill="#d99a14" stroke="${K}" stroke-width="1.500">${ringOf(16, 53, () => '<path d="M-5 6v-11h10v11z"/>')}</g><circle cx="60" cy="60" r="51" fill="none" stroke="${Y}" stroke-width="7"/><circle cx="60" cy="60" r="47.500" fill="none" stroke="${K}" stroke-width="1.500"/><circle cx="60" cy="60" r="54.500" fill="none" stroke="${K}" stroke-width="1.500"/>`,
  ['#e5484d', '#f2a33a', Y, G, B, V].map((c, i) => `<circle cx="60" cy="60" r="53" fill="none" stroke="${c}" stroke-width="9" stroke-dasharray="55.500 277.500" stroke-dashoffset="${-55.5 * i}"/>`).join('') + `<path d="M44 12l-4 -16l10 7l10 -12l10 12l10 -7l-4 16z" fill="${Y}" stroke="${K}" stroke-width="2.500" stroke-linejoin="round"/>`];
const LOOK_SETS = { g: GLASSES, h: HATS, m: FACES, b: BACKS, f: FRAMES };

/** «g3h5» → { g: 3, h: 5 }. Танымайтын нөмірлер алынып тасталады */
function readLook(s) { const out = {}; if (LOOKS_RE.test(s || '')) for (const [, k, n] of (s || '').matchAll(/([ghmbf])(\d{1,2})/g)) if (LOOK_SETS[k][Number(n)] !== undefined) out[k] = Number(n); return out; }
const writeLook = o => ['g', 'h', 'm', 'b', 'f'].filter(k => o[k] !== undefined && o[k] !== null).map(k => k + o[k]).join('');
const splitAva = s => { const [id = '', look = ''] = String(s || '').split('~'); return { id: avaAt(id) >= 0 ? id : '', look: writeLook(readLook(look)) }; };
const joinAva = (id, look) => id + (look ? '~' + look : '');
/** Желіден келген жазу: белгісіз ештеңе өтпейді */
const cleanAva = s => { const { id, look } = splitAva(typeof s === 'string' ? s.slice(0, 40) : ''); return id ? joinAva(id, look) : ''; };
const raw = (markup, box, cls) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', box); e.setAttribute('class', cls); e.innerHTML = markup; return e; };

function face(u, cls = '') {
  const i = avaAt(u.avatar), k = i >= 0 ? i % 6 : [...(u.id || '')].reduce((n, c) => n + c.charCodeAt(0), 0) % 6, L = readLook(u.look), A = ANCHOR[u.avatar];
  const inner = h('span', { cls: 'face-in' + (L.h !== undefined && i >= 0 ? ' hat' : ''), style: `background:${L.b === undefined ? PAPER[k] : BACKS[L.b]};color:${INK[k]}` }, i >= 0 ? avaImg(u.avatar) : [...u.name][0] || '?');
  if (A && (L.g !== undefined || L.h !== undefined || L.m !== undefined)) {
    const at = (x, y, r, w, art) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${w / 100})">${art}</g>`;
    inner.append(raw((L.m === undefined ? '' : at(A[8], A[9], A[3], A[2] * 1.15, FACES[L.m])) + (L.g === undefined ? '' : at(A[0], A[1], A[3], A[2], GLASSES[L.g])) + (L.h === undefined ? '' : at(A[4], A[5], A[7], A[6], HATS[L.h])), '0 0 100 100', 'wear'));
  }
  return h('b', { cls: 'face ' + cls + (i >= 0 ? ' pic' : '') + (L.f ? ' framed' : ''), 'aria-hidden': 'true' }, inner, L.f ? raw(FRAMES[L.f], '0 0 120 120', 'frame') : null);
}

/** Кейіпкер шеберханасы. owned: ашық заттар; buy(id) берілсе, жабық зат осы жерден алынады */
function lookBox({ avatar, look, owned = [], coins = 0, avatars, change: tell, buy }) {
  let id = avatar || 'fox', L = readLook(look), tab = 'a';
  const view_ = h('div', { cls: 'lk-view' }), tabs = h('div', { cls: 'lk-tabs switch words', role: 'group' }), grid = h('div', { cls: 'lk-grid' }), foot = h('div', { cls: 'lk-foot' });
  const open = thing => !itemPrice(thing) || owned.includes(thing);
  const now = () => writeLook(L), show_ = () => { view_.replaceChildren(face({ avatar: id, look: now(), name: '?' }, 'huge')); };
  const pick = (k, n) => { foot.replaceChildren(); if (k === 'a') id = n; else if (n === null) delete L[k]; else L[k] = n; const locked = k !== 'a' && n !== null && !open(k + n); show_(); mark(); if (locked) shop(k + n); else tell?.(id, now()); };
  /** Жабық затты киіп көруге болады, бірақ сақталмайды */
  function shop(thing) {
    const price = itemPrice(thing), lack = price - coins;
    foot.replaceChildren(!buy ? h('p', { cls: 'hint' }, t('lkLocked')) : lack > 0 ? h('p', { cls: 'hint' }, coin(), ' ', t('lkLack', lack)) : btn([coin(), t('lkBuy', price)], async e => { const b = e.currentTarget; b.disabled = true; try { const u = await buy(thing); owned = u.owned; coins = u.coins; toast(t('lkBought'), true); foot.replaceChildren(); draw(); tell?.(id, now()); popPaper(view_, true); } catch (x) { toast(errText(x)); b.disabled = false; } }));
  }
  const mark = () => { for (const b of grid.children) b.setAttribute('aria-pressed', String(tab === 'a' ? b.dataset.v === id : b.dataset.v === String(L[tab] ?? ''))); };
  function draw() {
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.k === tab));
    const cell = (v, u, locked, label) => h('button', { type: 'button', cls: 'lk-item' + (locked ? ' locked' : ''), 'data-v': v, 'aria-label': label, onclick: () => pick(tab, tab === 'a' ? v : v === '' ? null : Number(v)) }, face(u, 'large'), locked > 0 && h("span", { cls: "price" }, coin(), String(locked)));
    grid.replaceChildren(...(tab === 'a' ? avatars.map(a => cell(a[0], { avatar: a[0], look: now(), name: '?' }, 0, a[1])) : [cell('', { avatar: id, look: writeLook({ ...L, [tab]: undefined }), name: '?' }, 0, t('lkNone')), ...LOOK_SETS[tab].map((_, n) => tab === 'f' && !n ? null : cell(String(n), { avatar: id, look: writeLook({ ...L, [tab]: n }), name: '?' }, open(tab + n) ? 0 : itemPrice(tab + n), t('lk_' + tab) + ' ' + (n + 1))).filter(Boolean)]));
    mark();
  }
  tabs.append(...['a', 'g', 'h', 'm', 'b', 'f'].map(k => h('button', { type: 'button', 'data-k': k, onclick: () => { tab = k; foot.replaceChildren(); draw(); } }, t('lk_' + k))));
  const dice = btn([icon('dice', 18), t('lkDice')], () => { const any = a => a[Math.floor(Math.random() * a.length)]; id = any(avatars)[0]; L = {}; for (const k of ['g', 'h', 'm', 'b', 'f']) { const free = LOOK_SETS[k].map((_, n) => n).filter(n => open(k + n) && !(k === 'f' && !n)); if (free.length && Math.random() < (k === 'b' ? 1 : .55)) L[k] = any(free); } foot.replaceChildren(); show_(); draw(); tell?.(id, now()); if (!calm() && view_.animate) view_.animate([{ transform: 'rotate(-7deg) scale(.9)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.42,.45,1)' }); }, 'line sm');
  show_(); draw();
  return h('div', { cls: 'lk' }, h('div', { cls: 'lk-side' }, view_, dice, foot), h('div', { cls: 'lk-main' }, tabs, grid));
}
