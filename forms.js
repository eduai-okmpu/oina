'use strict';
/* Сауалнамалар: құру, сілтемемен жауап алу, нәтижелері */
Object.assign(I18N, {
  fmT: 'Сауалнама', fmNew: 'Жаңа сауалнама', fmNone: 'Әзірге сауалнама жоқ. Сұрақтарын жазып, сілтемесін жіберіңіз: жауап беруге аккаунт керек емес.', fmReplies: '{0} жауап', fmOpen: 'Ашық', fmShut: 'Жабық', fmResults: 'Нәтижелер', fmEdit: 'Өзгерту', fmLink: 'Сілтемені көшіру', fmClose: 'Жабу', fmReopen: 'Қайта ашу', fmQr: 'QR код',
  fmTitle: 'Атауы', fmText: 'Түсіндірме (міндетті емес)', fmThanks: 'Жауаптан кейінгі алғыс сөз', fmThanksPh: 'Жауабыңызға рақмет!', fmQ: 'Сұрақ', fmAdd: 'Сұрақ қосу', fmNeed: 'Міндетті', fmOther: '«Басқа» нұсқасын қосу', fmOther_: 'Басқа', fmOpt: '{0}-нұсқа', fmAddOpt: 'Нұсқа қосу', fmSet: 'Баптаулар',
  fm_one: 'Бір жауап', fm_many: 'Бірнеше жауап', fm_scale: 'Шкала', fm_short: 'Қысқа мәтін', fm_long: 'Толық мәтін', fmMax: 'Шкала', fmLow: 'Төменгі шегінің атауы', fmHigh: 'Жоғарғы шегінің атауы', fmLogin: 'Тек аккаунтпен жауап беруге болады', fmOnce: 'Бір адамнан бір жауап', fmNames: 'Аккаунтпен кіргендердің атын көрсету', fmShow: 'Жауап бергендерге жалпы нәтижені көрсету', fmSend: 'Жіберу', fmBy: 'Авторы: {0}', fmNamed: 'Автор сіздің атыңызды көреді.', fmAnon: 'Жауап атаусыз: автор кім жауап бергенін көрмейді.', fmMust: 'Міндетті сұрақ', fmDone: 'Жауабыңыз қабылданды', fmMine: 'Сіз бұл сауалнамаға жауап бергенсіз', fmPick: 'Таңдаңыз', fmYour: 'Жауабыңыз',
  fmNoReplies: 'Әзірге жауап жоқ. Сілтемені жіберіңіз.', fmCsv: 'CSV жүктеу', fmMean: 'Орташа: {0}', fmSaid: '{0} адам жауап берді', fmRefresh: 'Жаңарту', fmList: 'Жеке жауаптар', fmSaved: 'Сауалнама сақталды', fmChanged: 'Жауаптар бар. Сұрақтарды өзгертсеңіз, бұрынғы жауаптар сәйкес келмей қалуы мүмкін.', fmUp: 'Жоғары', fmDown: 'Төмен', fmWho: 'Аты', fmWhen: 'Уақыты', gWaitShort: 'Дайындалып жатыр…'
});
const formUrl = id => location.href.split('#')[0].split('?')[0] + '#/form/' + id;
const FORM_KIND = ['one', 'many', 'scale', 'short', 'long'];
const blankFq = (kind = 'one') => ({ kind, text: '', need: false, ...(kind === 'one' || kind === 'many' ? { options: ['', ''] } : kind === 'scale' ? { max: 5, low: '', high: '' } : {}) });

async function formsPage(show) {
  document.title = t('mineForms') + ' | Ойна';
  await have('forms');
  const draw = () => { const list = db.forms || []; return show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('mine')), mineTabs('forms'), link([icon('plus'), t('fmNew')], 'formedit')),
    list.length ? h('div', { cls: 'form-list' }, list.map(f => { const shut = btn(t(f.open ? 'fmClose' : 'fmReopen'), () => busy(shut, async () => { const r = await api('openForm', { id: f.id, open: !f.open }); change(() => { f.open = r.open; }); draw(); }), 'line sm');
      return h('article', { cls: 'form-row' }, h('div', { cls: 'form-count' }, h('b', {}, String(f.count)), h('small', {}, t('fmReplies', '').trim())), h('div', {}, h('h3', {}, f.title), h('p', {}, h('span', { cls: 'tag ' + (f.open ? 'on' : 'off') }, t(f.open ? 'fmOpen' : 'fmShut')), ' ', t('dqN_', f.form.questions.length))), h('div', { cls: 'row' }, link(t('fmResults'), 'formview/' + f.id, 'sm'), btn([icon('copy', 17), t('fmLink')], () => copy(formUrl(f.id)), 'line sm'), link(t('fmEdit'), 'formedit/' + f.id, 'line sm'), shut, delBtn(async () => { await api('deleteForm', { id: f.id }); change(() => { db.forms = db.forms.filter(x => x.id !== f.id); }); toast(t('deleted')); draw(); }))); }))
      : h('div', { cls: 'empty' }, icon('form', 40), h('p', {}, t('fmNone')), link([icon('plus'), t('fmNew')], 'formedit')))); };
  show.refresh = draw; await draw();
}

/* ---------- құру ---------- */
async function formEdit(show, id) {
  await have('forms');
  const had = id && (db.forms || []).find(f => f.id === id); if (id && !had) throw fail('not_found');
  document.title = t('fmT') + ' | Ойна';
  const f = had ? structuredClone(had.form) : { title: '', text: '', thanks: '', login: false, once: true, names: false, results: false, questions: [blankFq()] };
  let dirty = false; const touch = () => { dirty = true; };
  const bind = (o, k, e) => { e.value = o[k] ?? ''; e.addEventListener('input', () => { o[k] = e.value; touch(); }); return e; }, list = h('div', { cls: 'fq-list' });
  const check = (o, k, label) => { const [row, i] = flip(t(label), !!o[k]); i.onchange = () => { o[k] = i.checked; touch(); }; return row; };
  const draw = focus => { list.replaceChildren(...f.questions.map(card)); if (focus !== undefined) { const e = list.children[focus]; e?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); e?.querySelector('textarea').focus({ preventScroll: true }); } };
  const shift = (i, by) => { const j = i + by; if (j < 0 || j >= f.questions.length) return; const [q] = f.questions.splice(i, 1); f.questions.splice(j, 0, q); touch(); draw(j); };
  function card(q, i) {
    const kind = h('select', { cls: 'kind-pick', 'aria-label': t('edKind'), onchange: () => { f.questions[i] = { ...blankFq(kind.value), text: q.text, need: q.need, ...(q.options && ['one', 'many'].includes(kind.value) ? { options: q.options } : {}) }; touch(); draw(i); } }, FORM_KIND.map(k => h('option', { value: k, selected: k === q.kind }, t('fm_' + k))));
    const mini = (glyph, label, fn) => h('button', { type: 'button', cls: 'mini', title: t(label), 'aria-label': t(label), onclick: fn }, icon(glyph, 18));
    const body = q.options ? h('div', { cls: 'fq-opts' }, q.options.map((o, k) => h('div', { cls: 'fq-opt' }, h('i', { cls: q.kind }), bind(q.options, k, h('input', { maxlength: 200, placeholder: t('fmOpt', k + 1), 'aria-label': t('fmOpt', k + 1), onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); if (q.options.length < 20) { q.options.splice(k + 1, 0, ''); touch(); draw(); list.children[i].querySelectorAll('.fq-opt input')[k + 1].focus(); } } } })), q.options.length > 2 && mini('close', 'del', () => { q.options.splice(k, 1); touch(); draw(); }))), h('div', { cls: 'row' }, q.options.length < 20 && btn([icon('plus', 16), t('fmAddOpt')], () => { q.options.push(''); touch(); draw(); list.children[i].querySelectorAll('.fq-opt input')[q.options.length - 1].focus(); }, 'line sm'), check(q, 'other', 'fmOther')))
      : q.kind === 'scale' ? h('div', { cls: 'three' }, h('label', {}, t('fmMax'), (() => { const s = h('select', { onchange: () => { q.max = Number(s.value); touch(); } }, [5, 7, 10].map(v => h('option', { value: v, selected: v === q.max }, '1 – ' + v))); return s; })()), h('label', {}, t('fmLow'), bind(q, 'low', h('input', { maxlength: 40 }))), h('label', {}, t('fmHigh'), bind(q, 'high', h('input', { maxlength: 40 })))) : null;
    return h('section', { cls: 'panel fq' }, h('div', { cls: 'qh' }, h('h3', {}, t('qN', i + 1)), kind, h('div', { cls: 'q-acts' }, mini('up', 'fmUp', () => shift(i, -1)), mini('down', 'fmDown', () => shift(i, 1)), mini('copy', 'edCopy_', () => { f.questions.splice(i + 1, 0, structuredClone(q)); touch(); draw(i + 1); }), btn(t('del'), () => { f.questions.splice(i, 1); touch(); draw(); }, 'bad sm'))), h('label', {}, t('fmQ'), bind(q, 'text', h('textarea', { rows: 2, maxlength: 500 }))), body, check(q, 'need', 'fmNeed'));
  }
  draw();
  const save = btn(t('save'), () => { if (!f.title.trim()) return toast(t('e_no_title')); busy(save, async () => { const r = await api('saveForm', { id, form: f }); dirty = false; change(() => { const old = db.forms?.find(x => x.id === r.form.id); if (db.forms) db.forms = [{ ...r.form, count: old?.count || 0 }, ...db.forms.filter(x => x.id !== r.form.id)]; }); toast(t('fmSaved')); go('formview/' + r.form.id); }); });
  const leave = e => { if (dirty) e.preventDefault(); }; addEventListener('beforeunload', leave); stopGame = () => removeEventListener('beforeunload', leave);
  await show(h('div', { cls: 'wrap page editor' }, link([icon('back', 17), t('mineForms')], 'forms', 'back'), h('div', { cls: 'head' }, h('h1', {}, had ? f.title : t('fmNew'))), had?.count > 0 && h('p', { cls: 'doubt' }, icon('search', 20), h('span', {}, t('fmChanged'))),
    h('div', { cls: 'panel fm-meta' }, h('label', {}, t('fmTitle'), bind(f, 'title', h('input', { maxlength: 120 }))), h('label', {}, t('fmText'), bind(f, 'text', h('textarea', { rows: 2, maxlength: 1000 })))), list,
    h('div', { cls: 'adder' }, h('strong', {}, t('fmAdd')), h('div', { cls: 'picks-row' }, FORM_KIND.map(k => btn([icon('plus', 17), t('fm_' + k)], () => { if (f.questions.length >= 40) return; f.questions.push(blankFq(k)); touch(); draw(f.questions.length - 1); }, 'line sm')))),
    h('div', { cls: 'panel fm-set' }, h('h3', {}, t('fmSet')), check(f, 'once', 'fmOnce'), check(f, 'login', 'fmLogin'), check(f, 'names', 'fmNames'), check(f, 'results', 'fmShow'), h('label', {}, t('fmThanks'), bind(f, 'thanks', h('input', { maxlength: 300, placeholder: t('fmThanksPh') }))))),
  h('div', { cls: 'bar' }, h('div', { cls: 'wrap row' }, save)));
}

/* ---------- жауап беру ---------- */
const formKey = () => { let k = store.get('oina_key'); if (!/^[\w-]{16,40}$/.test(k || '')) { k = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); store.set('oina_key', k, true); } return k; };
async function formPage_(show, id) {
  const F = await api('getForm', { id }, true).catch(e => { throw e.code === 'auth' ? fail('not_found') : e; }), f = F.form, a = f.questions.map(() => null);
  document.title = f.title;
  const doneKey = 'oina_form_' + id, before = f.once && !!store.get(doneKey), err = h('p', { cls: 'err', role: 'alert' });
  const thanks = (r, old) => show(h('div', { cls: 'wrap page form-page' }, h('section', { cls: 'form-thanks print' }, icon('tick', 54), h('h1', {}, t(old ? 'fmMine' : 'fmDone')), f.thanks && !old && h('p', {}, f.thanks)), r?.tally && h('div', { cls: 'tallies' }, h('p', { cls: 'hint' }, t('fmSaid', r.count)), f.questions.map((q, i) => ['short', 'long'].includes(q.kind) ? null : h('section', { cls: 'panel' }, h('h3', {}, q.text), chart(q, r.tally[i]))))));
  if (!F.open) return show(h('div', { cls: 'wrap page form-page' }, h('div', { cls: 'empty' }, icon('form', 40), h('h1', {}, f.title), h('p', {}, t('e_form_closed')))));
  if (before) return thanks(null, true);
  if (f.login && !user) return show(h('div', { cls: 'wrap page form-page' }, h('div', { cls: 'empty' }, icon('user', 40), h('h1', {}, f.title), h('p', {}, t('e_form_login')), btn(t('enter'), () => { afterLogin = 'form/' + id; go('login'); }))));
  const field = (q, i) => {
    const name = 'f' + i, set = v => { a[i] = v; box.classList.remove('miss'); };
    let input;
    if (q.kind === 'one' || q.kind === 'many') {
      const many = q.kind === 'many', other = q.other && h('input', { cls: 'fa-other', maxlength: 200, placeholder: t('fmYour'), 'aria-label': t('fmOther_'), oninput: () => { otherBox.checked = true; read(); } }), otherBox = h('input', { type: many ? 'checkbox' : 'radio', name, onchange: () => { read(); if (otherBox.checked) other.focus(); } });
      const opts_ = q.options.map((o, k) => h('label', { cls: 'fa' }, h('input', { type: many ? 'checkbox' : 'radio', name, value: k, onchange: () => read() }), h('span', {}, o)));
      const read = () => { const got = opts_.map((l, k) => l.firstChild.checked ? k : -1).filter(k => k >= 0), own = other && otherBox.checked && other.value.trim(); if (own) got.push(own); set(many ? got.length ? got : null : got.length ? got[0] : null); };
      input = h('div', { cls: 'fas', role: many ? 'group' : 'radiogroup' }, opts_, q.other && h('label', { cls: 'fa' }, otherBox, h('span', {}, t('fmOther_')), other));
    } else if (q.kind === 'scale') input = h('div', { cls: 'scale' }, q.low && h('small', {}, q.low), h('div', { cls: 'scale-row', role: 'radiogroup' }, Array.from({ length: q.max }, (_, k) => h('label', {}, h('input', { type: 'radio', name, value: k + 1, onchange: () => set(k + 1) }), h('span', {}, String(k + 1))))), q.high && h('small', {}, q.high));
    else { const e = h(q.kind === 'long' ? 'textarea' : 'input', { maxlength: q.kind === 'long' ? 2000 : 200, rows: 4, 'aria-label': q.text, placeholder: t('fmYour'), oninput: () => set(e.value.trim() || null) }); input = e; }
    const box = h('section', { cls: 'panel fa-q' }, h('h3', {}, q.text, q.need && h('i', { title: t('fmMust'), 'aria-label': t('fmMust') }, ' *')), input);
    return box;
  };
  const boxes = f.questions.map(field), send = h('button', { cls: 'btn big' }, t('fmSend'));
  await show(h('form', { cls: 'wrap page form-page', novalidate: true, onsubmit: async e => {
    e.preventDefault(); err.textContent = ''; const miss = f.questions.findIndex((q, i) => q.need && a[i] === null);
    if (miss >= 0) { f.questions.forEach((q, i) => boxes[i].classList.toggle('miss', q.need && a[i] === null)); boxes[miss].scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); boxes[miss].querySelector('input,textarea').focus({ preventScroll: true }); err.textContent = t('e_form_need'); return; }
    send.disabled = true; send.textContent = t('wait');
    // Бүкіл сынып бірден жіберсе, сервер кезекке қояды: «бос емес» десе, сәл күтіп қайталаймыз
    for (let k = 0; ; k++) {
      try { const r = await api('answerForm', { id, answers: a, key: formKey() }, true); if (f.once) store.set(doneKey, '1', true); return thanks(r); }
      catch (x) { if (['busy', 'server'].includes(x.code) && k < 4) { await new Promise(r => setTimeout(r, 1200 + Math.random() * 2500 * (k + 1))); continue; } if (x.code === 'form_once') { store.set(doneKey, '1', true); return thanks(null, true); } err.textContent = errText(x); send.disabled = false; send.textContent = t('fmSend'); return; }
    }
  } }, h('header', { cls: 'form-head print' }, h('h1', {}, f.title), f.text && h('p', {}, f.text), h('small', {}, [F.author && t('fmBy', F.author), t(f.names && user ? 'fmNamed' : 'fmAnon')].filter(Boolean).join('. '))), boxes, err, h('div', { cls: 'row' }, send)));
}

/* ---------- нәтижелер ---------- */
/** Көлденең бағандар: саны мен пайызы жазылған, түс жалғыз белгі емес */
function chart(q, counts) {
  const all = counts.reduce((a, b) => a + b, 0), most = Math.max(1, ...counts), names = q.kind === 'scale' ? counts.map((_, i) => String(i + 1)) : [...q.options, ...(q.other ? [t('fmOther_')] : [])];
  return h('ul', { cls: 'bars' + (q.kind === 'scale' ? ' upright' : '') }, counts.map((n, i) => h('li', { style: `--w:${n / most}` }, h('span', {}, names[i]), h('i', {}), h('b', {}, String(n), h('small', {}, all ? Math.round(100 * n / all) + '%' : '0%')))));
}
async function formView(show, id) {
  await have('forms');
  const F = (db.forms || []).find(f => f.id === id); if (!F) throw fail('not_found');
  document.title = F.title + ' | ' + t('fmResults');
  let { replies } = await api('formReplies', { id }); change(() => { F.count = replies.length; });
  const f = F.form, url = formUrl(id), body = h('div', { cls: 'tallies' });
  const said = (q, v) => v === null || v === undefined ? '' : q.kind === 'one' ? typeof v === 'number' ? q.options[v] ?? '' : v : q.kind === 'many' ? v.map(x => typeof x === 'number' ? q.options[x] ?? '' : x).join('; ') : String(v);
  const csvB = btn([icon('down', 17), t('fmCsv')], () => csv(), 'line sm');
  const draw = () => {
    csvB.hidden = !replies.length;
    body.replaceChildren(...(replies.length ? [...f.questions.map((q, i) => {
      const got = replies.map(r => r.a[i]).filter(v => v !== null && v !== undefined); let view_;
      if (q.kind === 'scale') { const c = Array.from({ length: q.max }, (_, k) => got.filter(v => v === k + 1).length); view_ = [got.length > 0 && h('p', { cls: 'mean' }, t('fmMean', (got.reduce((a, b) => a + b, 0) / got.length).toFixed(1).replace('.', ',')), h('small', {}, [q.low, q.high].filter(Boolean).join(' – '))), chart(q, c)]; }
      else if (q.options) { const flat = got.flat(), c = q.options.map((_, k) => flat.filter(v => v === k).length); if (q.other) c.push(flat.filter(v => typeof v === 'string').length); view_ = [chart(q, c), q.other && flat.some(v => typeof v === 'string') && h('ul', { cls: 'texts' }, flat.filter(v => typeof v === 'string').map(v => h('li', {}, v)))]; }
      else view_ = h('ul', { cls: 'texts' }, got.map(v => h('li', {}, v)));
      return h('section', { cls: 'panel' }, h('h3', {}, q.text), h('p', { cls: 'hint' }, t('fmSaid', got.length)), view_);
    }), h('details', { cls: 'panel' }, h('summary', {}, h('strong', {}, t('fmList'))), h('div', { cls: 'table-wrap' }, h('table', { cls: 'reply-table' }, h('thead', {}, h('tr', {}, h('th', {}, t('fmWhen')), f.names && h('th', {}, t('fmWho')), f.questions.map(q => h('th', {}, q.text)))), h('tbody', {}, replies.map(r => h('tr', {}, h('td', {}, stampText(r.at)), f.names && h('td', {}, r.name), f.questions.map((q, i) => h('td', {}, said(q, r.a[i]))))))))) ] : [h('div', { cls: 'empty' }, icon('form', 40), h('p', {}, t('fmNoReplies')))]));
  };
  const csv = () => { const esc = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }; saveFile('sauanama.csv', '\ufeff' + [[t('fmWhen'), ...(f.names ? [t('fmWho')] : []), ...f.questions.map(q => q.text)], ...replies.map(r => [stampText(r.at), ...(f.names ? [r.name] : []), ...f.questions.map((q, i) => said(q, r.a[i]))])].map(l => l.map(esc).join(';')).join('\r\n'), 'text/csv'); };
  const again = btn([icon('replay', 17), t('fmRefresh')], () => busy(again, async () => { replies = (await api('formReplies', { id })).replies; change(() => { F.count = replies.length; }); n.textContent = t('fmReplies', replies.length); draw(); }), 'line sm');
  const n = h('span', { cls: 'counter' }, t('fmReplies', replies.length));
  const qr = btn(t('fmQr'), async () => { await need('live-net.js'); const q = qrPath(url), d = h('dialog', { cls: 'quick', onclose: () => d.remove() }, h('button', { cls: 'close', type: 'button', 'aria-label': t('close'), onclick: () => d.close() }, icon('close')), h('h2', {}, F.title), s('svg', { viewBox: `-3 -3 ${q.size + 6} ${q.size + 6}`, class: 'form-qr', role: 'img', 'aria-label': 'QR' }, s('path', { d: q.d })), h('p', { cls: 'hint' }, url)); document.body.append(d); d.showModal(); }, 'line sm');
  draw();
  await show(h('div', { cls: 'wrap page' }, link([icon('back', 17), t('mineForms')], 'forms', 'back'), h('div', { cls: 'head' }, h('div', {}, h('h1', {}, F.title), n)), h('div', { cls: 'share print' }, icon('form', 30), h('code', {}, url), h('div', { cls: 'row' }, btn([icon('copy', 17), t('fmLink')], () => copy(url), 'sm'), qr, link(t('fmEdit'), 'formedit/' + id, 'line sm'), again, csvB)), body));
}
