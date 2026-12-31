'use strict';
/* Карточкалар: аудару (Білемін / Үйренемін) және «Жаттау». Жаттауда әр карточка алдымен таңдаумен, сосын жазумен сұралады */
Object.assign(I18N, {
  cdFlip: 'Карточка', cdLearn: 'Жаттау', cdKnow: 'Білемін', cdStill: 'Үйренемін', cdTurn: 'Аудару үшін басыңыз немесе бос орын пернесін басыңыз', cdLeft: '{0} / {1}', cdKnown: 'Білемін: {0}', cdLearning: 'Үйреніп жүрмін: {0}', cdBack: 'Алдыңғысы', cdMix: 'Араластыру', cdSwap: 'Екі жағын ауыстыру', cdSay: 'Тыңдау', cdAgain: 'Үйреніп жүргендерін қайталау ({0})', cdAll: 'Басынан бастау',
  cdDone: 'Бәрін қарап шықтыңыз', cdDoneP: '{0} карточканың {1} есіңізде.', cdMastered: 'Бәрі есте қалды!', cdMasteredP: '{0} карточканың әрқайсысына екі рет дұрыс жауап бердіңіз.', cdRound: '{0}-айналым', cdNew: 'Жаңа', cdHalf: 'Үйренуде', cdFull: 'Есте', cdPick: 'Дұрыс жауабын таңдаңыз', cdWrite: 'Жауабын жазыңыз', cdSkip: 'Білмеймін', cdNext: 'Жалғастыру', cdRight: 'Дұрысы', cdPairs: 'Жұбын тап', cdOverride: 'Мен дұрыс жаздым', cdRoundP: 'Есте қалғаны: {0} / {1}. Қателескендеріңіз келесі айналымда қайта келеді.'
});
/** Карточка жинағы: жұптар және қысқа жауабы бар сұрақтар */
async function cardsPage(show, { card, test }, state) {
  const deck = cardsOf(test), id = card.id, box = h('div', { cls: 'play cards' });
  if (!await show(box)) return;
  document.title = t('cards') + ' | ' + test.title;
  const key = 'oina_cards_' + id, kept = (() => { try { const z = JSON.parse(localStorage.getItem(key)); return z?.v === card.updated ? z : null; } catch { return null; } })();
  const known = new Set((kept?.k || state?.k || []).filter(i => deck[i])), level = new Map(deck.map(c => [c.i, known.has(c.i) ? 1 : 0]));
  let swap = false, tab = 'flip', dirty = false, scored_ = false, keys = null;
  const life = new AbortController();
  document.addEventListener('keydown', e => { if (!e.altKey && !e.ctrlKey && !e.metaKey && !box.querySelector('dialog')) keys?.(e); }, { signal: life.signal });
  const front = c => swap ? c.b : c.a, back = c => swap ? c.a : c.b;
  const keep = () => { dirty = true; try { localStorage.setItem(key, JSON.stringify({ v: card.updated, k: [...known] })); } catch { /* жабық */ } };
  const send = async () => { if (!user || !dirty) return; dirty = false; const st = { v: card.updated, k: [...known].sort((a, b) => a - b) }; try { await api('putSave', { test: id, mode: 'cards', state: st }); putSaved(card, 'cards', { state: st }); } catch { /* браузердегі көшірмесі бар */ } };
  stopGame = () => { life.abort(); speechSynthesis?.cancel(); if (!scored_) send(); };
  const voice = () => window.speechSynthesis?.getVoices().find(v => v.lang.toLowerCase().startsWith(test.lang === 'en' ? 'en' : 'kk'));
  const say = text => { const v = voice(); if (!v) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/\$[^$]*\$/g, '')); u.voice = v; u.lang = v.lang; speechSynthesis.speak(u); };
  const body = h('div', { cls: 'cards-body' }), tabs = h('div', { cls: 'switch words', role: 'group' }, [['flip', 'cdFlip'], ['learn', 'cdLearn']].map(([k, l]) => h('button', { type: 'button', 'data-k': k, onclick: () => { tab = k; draw(); } }, t(l))));
  box.append(h('header', { cls: 'play-top' }, h('div', { cls: 'game-brand' }, h('img', { src: 'assets/logo.svg', alt: '' }), 'Ойна'), h('span', { cls: 'play-name' }, rich(test.title)), soundButton('oina_sound'), btn([icon('quit', 18), t('quit')], () => go('test/' + id), 'line sm leave')), tabs, body);
  const draw = () => { for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.k === tab)); keys = null; tab === 'flip' ? flipMode(deck.filter(c => !known.has(c.i)).length ? deck.filter(c => !known.has(c.i)) : deck) : learnMode(); };

  /* --- аудару --- */
  function flipMode(list) {
    let at = 0, turned = false; const stack = [];
    const bar = h('div', { cls: 'cards-bar' }, h('i')), n = h('strong', {}), yes = h('span', { cls: 'badge yes-badge' }), no = h('span', { cls: 'badge no-badge' }), side = [h('div', { cls: 'side a print' }), h('div', { cls: 'side b print' })];
    const flipper = h('button', { type: 'button', cls: 'flip-card', 'aria-live': 'polite', onclick: () => turn() }, h('div', { cls: 'flip-in' }, side)), hear = h('button', { type: 'button', cls: 'control', 'aria-label': t('cdSay'), title: t('cdSay'), onclick: () => say(turned ? back(list[at]) : front(list[at])) }, icon('sound', 20));
    const turn = () => { turned = !turned; flipper.classList.toggle('turned', turned); side[0].inert = turned; side[1].inert = !turned; sfx('tap'); };
    const paint = () => {
      const c = list[at]; turned = false; flipper.classList.remove('turned'); side[0].replaceChildren(rich(front(c))); side[1].replaceChildren(rich(back(c)));
      n.textContent = t('cdLeft', at + 1, list.length); bar.firstChild.style.width = 100 * at / list.length + '%'; yes.textContent = t('cdKnown', known.size); no.textContent = t('cdLearning', deck.length - known.size); hear.hidden = !voice();
    };
    const mark = ok => { const c = list[at]; stack.push([c.i, known.has(c.i)]); ok ? known.add(c.i) : known.delete(c.i); level.set(c.i, ok ? Math.max(1, level.get(c.i)) : 0); keep(); sfx(ok ? 'good' : 'tap');
      if (!calm() && flipper.animate) flipper.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${ok ? 130 : -130}px) rotate(${ok ? 9 : -9}deg)`, opacity: 0 }], { duration: 190 }).finished.then(step, step); else step(); };
    const step = () => { at++; if (at >= list.length) return done(); paint(); };
    const undo = () => { if (!stack.length) return; const [i, was] = stack.pop(); was ? known.add(i) : known.delete(i); at--; keep(); paint(); };
    function done() {
      keys = null; const left = deck.filter(c => !known.has(c.i)); popPaper(tabs, true); sfx('fanfare');
      body.replaceChildren(h('section', { cls: 'result print' }, h('h1', {}, t('cdDone')), h('div', { cls: 'big' }, Math.round(100 * known.size / deck.length) + '%'), h('p', {}, t('cdDoneP', deck.length, known.size)), h('div', { cls: 'result-actions' }, left.length > 0 && btn(t('cdAgain', left.length), () => flipMode(left)), btn([icon('cards', 18), t('cdLearn')], () => { tab = 'learn'; draw(); }, left.length ? 'line' : ''), btn(t('cdAll'), () => { known.clear(); keep(); flipMode(deck); }, 'line'), canPlay(test, 'pairs') && link(t('cdPairs'), `play/${id}/pairs`, 'line'))));
      send();
    }
    keys = e => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') { if (e.target.closest?.('.cards-acts button,.switch,.control')) return; e.preventDefault(); turn(); } if (e.key === 'ArrowRight') mark(true); if (e.key === 'ArrowLeft') mark(false); };
    // Саусақпен оңға сырғытса «Білемін», солға сырғытса «Үйренемін»
    let x0 = null; flipper.addEventListener('pointerdown', e => { x0 = e.clientX; }); flipper.addEventListener('pointerup', e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 70) { flipper.dataset.swiped = '1'; mark(d > 0); } }); flipper.addEventListener('click', e => { if (flipper.dataset.swiped) { delete flipper.dataset.swiped; e.stopImmediatePropagation(); } }, true);
    body.replaceChildren(h('div', { cls: 'game-row' }, n, bar, no, yes), flipper, h('p', { cls: 'hint center' }, t('cdTurn')), h('div', { cls: 'cards-acts' }, h('button', { type: 'button', cls: 'btn no-btn', onclick: () => mark(false) }, icon('close', 20), t('cdStill')), h('button', { type: 'button', cls: 'btn yes-btn', onclick: () => mark(true) }, icon('tick', 20), t('cdKnow'))),
      h('div', { cls: 'row center' }, btn([icon('undo', 17), t('cdBack')], undo, 'line sm'), btn([icon('dice', 17), t('cdMix')], () => { list = [...list.slice(0, at), ...shuffle(list.slice(at))]; paint(); }, 'line sm'), btn([icon('flip', 17), t('cdSwap')], () => { swap = !swap; paint(); }, 'line sm'), hear));
    paint();
  }

  /* --- жаттау --- */
  function learnMode() {
    const FULL = 2; let round = 0;
    const meter = h('div', { cls: 'learn-meter' }), show3 = () => { const n = [0, 1, 2].map(v => deck.filter(c => Math.min(level.get(c.i), FULL) === v).length); meter.replaceChildren(...[['cdNew', 0], ['cdHalf', 1], ['cdFull', 2]].map(([k, v]) => h('div', { cls: 'm' + v, style: `flex:${Math.max(n[v], .001)}` }, h('span', {}, t(k), ' ', h('b', {}, String(n[v])))))); };
    const typed = c => back(c).length <= 32 && !/\$/.test(back(c));
    const next = () => {
      const left = deck.filter(c => level.get(c.i) < FULL); show3();
      if (!left.length) return mastered();
      round++; const set = shuffle(left).sort((a, b) => level.get(b.i) - level.get(a.i)).slice(0, 7); ask(shuffle(set), 0);
    };
    function ask(set, k) {
      if (k >= set.length) return pause();
      const c = set[k], write = level.get(c.i) >= 1 && typed(c), say_ = h('div', { cls: 'say', role: 'status' }), slot = h('div', { cls: 'slot' });
      let ended = false, field;
      const finish = (ok, given) => {
        if (ended) return; ended = true; keys = null; level.set(c.i, ok ? level.get(c.i) + 1 : 0); if (level.get(c.i) >= FULL) known.add(c.i); else if (!ok) known.delete(c.i); keep(); show3(); sfx(ok ? 'good' : 'bad');
        say_.classList.add(ok ? 'yes' : 'no'); say_.append(h('strong', {}, t(ok ? 'right_' : 'missShort')), !ok ? h('p', {}, t('cdRight') + ': ', h('b', {}, rich(back(c)))) : '');
        // Емледегі ұсақ айырма үшін әділ болу: оқушы өзі шеше алады
        if (!ok && write && given) say_.append(btn(t('cdOverride'), e => { level.set(c.i, 2); known.add(c.i); keep(); show3(); say_.className = 'say yes'; e.currentTarget.remove(); }, 'line sm'));
        const b = btn([t('cdNext'), icon('arrow', 20)], () => ask(set, k + 1), 'big'); slot.replaceChildren(b); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
      };
      if (write) {
        const P = { kind: 'type', t: '' }; field = widget(P, { submit: () => check(), change: () => { go_.disabled = !field.get(); } });
        const check = () => { const a = field.get(); if (!a || ended) return; const ok = sameText(a, back(c)); field.show({ answers: [back(c)] }, a, ok); field.el.parentNode.querySelector('.solved')?.remove(); finish(ok, a); };
        const go_ = btn(t('kdCheck'), check, 'big'); go_.disabled = true; slot.append(btn(t('cdSkip'), () => { field.lock(); finish(false); }, 'line'), go_);
      } else {
        const wrong = shuffle([...new Set(deck.filter(x => back(x) !== back(c)).map(back))]).slice(0, 3), all = shuffle([back(c), ...wrong]);
        const btns = all.map((x, i) => h('button', { type: 'button', cls: 'ans', style: '--i:' + i, onclick: () => { if (ended) return; btns.forEach((b, j) => { b.disabled = true; b.classList.add(all[j] === back(c) ? 'right' : j === i ? 'wrong' : 'sunk'); }); if (x === back(c)) popPaper(btns[i]); finish(x === back(c)); } }, h('b', {}, LETTERS[i]), rich(x), h('kbd', {}, String(i + 1))));
        field = { el: h('div', { cls: 'answers' }, btns) }; keys = e => btns[Number(e.key) - 1]?.click();
      }
      body.replaceChildren(meter, h('div', { cls: 'stage' }, h('div', { cls: 'ask print' }, h('p', { cls: 'q-how' }, t(write ? 'cdWrite' : 'cdPick')), h('div', { cls: 'q-text' }, rich(front(c)))), h('div', { cls: 'field' }, field.el), h('div', { cls: 'foot-row' }, say_, slot)));
      if (write && matchMedia('(pointer:fine)').matches) field.focus();
    }
    function pause() { const full = deck.filter(c => level.get(c.i) >= FULL).length; if (full === deck.length) return next(); const b = btn([t('cdNext'), icon('arrow', 20)], next, 'big'); body.replaceChildren(meter, h('section', { cls: 'result print' }, h('h1', {}, t('cdRound', round)), h('div', { cls: 'big' }, Math.round(100 * full / deck.length) + '%'), h('p', {}, t('cdRoundP', full, deck.length)), b)); b.focus({ preventScroll: true }); send(); }
    async function mastered() {
      keys = null; scored_ = true; sfx('fanfare'); const note = h('p', { cls: 'best', role: 'status' });
      const panel = h('section', { cls: 'result print' }, icon('tick', 60), h('h1', {}, t('cdMastered')), h('p', {}, t('cdMasteredP', deck.length)), note, h('div', { cls: 'result-actions' }, btn(t('cdAll'), () => { known.clear(); deck.forEach(c => level.set(c.i, 0)); scored_ = false; keep(); draw(); }), link(t('quiz'), `play/${id}/quiz`, 'line'), link(t('toCatalog'), 'catalog', 'line')));
      body.replaceChildren(meter, panel); popPaper(panel.querySelector('h1'), true);
      if (!user) return;
      try { const r = await api('putSave', { test: id, mode: 'cards', score: deck.length * 100, version: card.updated, title: card.title }); dirty = false; putSaved(card, 'cards', { best: r.best, last: deck.length * 100, games: r.games }); afterGame(r, note); } catch (e) { note.textContent = errText(e); }
    }
    if (deck.every(c => level.get(c.i) >= FULL)) deck.forEach(c => level.set(c.i, 0));
    next();
  }
  if (known.size === deck.length) known.clear();
  draw();
}
