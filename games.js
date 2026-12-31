'use strict';

/* Ойындар. Бет ауысқанда таймерлер мен перне оқиғалары бірге өшіріледі. */
Object.assign(glyphs,{
  fullscreen:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  pause:'M8 5v14M16 5v14', quit:'M10 4H4v16h6m0-8h11m-5-5 5 5-5 5',
  tick:'M4 12l5 5L20 6', star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z', replay:'M4 10a8 8 0 1 1 1 7m-1-7V4m0 6h6'
});
function control(symbol,label,action){
  return h('button',{type:'button',cls:'control','aria-label':label,title:label,onclick:action},icon(symbol,21));
}
function badge(symbol,content,extra=''){
  return h('span',{cls:'badge '+extra},icon(symbol,19),content);
}
function posterArt(key){
  return h('img',{cls:'poster-cut',alt:'',src:'assets/'+key+'.webp',draggable:'false'});
}
function popPaper(target,large=false){
  if(calm() || !target.animate || !target.isConnected)return;
  const area=target.getBoundingClientRect(), layer=h('div',{cls:'bits','aria-hidden':'true'});
  $app.append(layer);
  const n=large?64:18;
  for(let i=0;i<n;i++){
    const x=area.left+area.width*(large?Math.random():.5), y=area.top+area.height*.48;
    const chip=h('i',{style:'left:'+x+'px;top:'+y+'px'});
    layer.append(chip);
    const speed=(large?520:260)*(Math.random()+.62), vx=(Math.random()-.5)*speed*2, vy=-speed*(.45+Math.random()*.6);
    const duration=large?1.34:.72;
    const frames=Array.from({length:24},(_,j)=>{
      const u=j/23, time=u*duration;
      return {transform:'translate('+vx*time+'px,'+(vy*time+650*time*time)+'px) rotate('+(i%2?1:-1)*u*540+'deg)', opacity:Math.min(1,(1-u)*4)};
    });
    chip.animate(frames,{duration:duration*1000,delay:Math.random()*90,fill:'both'});
  }
  setTimeout(()=>layer.remove(),large?1550:900);
}
function progressRow(current,max,history=[]){
  const row=h('div',{cls:'progress-row','aria-hidden':'true'});
  if(max>28){
    row.append(h('i',{cls:'long-bar',style:'width:'+(current+1)*100/max+'%'}));
  }else for(let i=0;i<max;i++){
    row.append(h('i',{cls:i<current?(history.includes(i)?'missed':'done'):i===current?'here':''}));
  }
  return row;
}
function splitRounds(order) {
  const rounds=[];
  for(let i=0;i<order.length;i+=6) rounds.push(order.slice(i,i+6));
  if(rounds.length>1 && rounds.at(-1).length===1)rounds.at(-1).unshift(rounds.at(-2).pop());
  return rounds;
}
/** Жарыста кезек сынып алдында өтеді, сондықтан ұзақ кроссворд пен пікір сұрау алынбайды */
const raceQuestions=test=>test.questions.filter(q=>sound_(q)&&scored(q)&&kindOf(q)!=='cross');
function cardsOf(test) {
  const seen = new Set();
  return [...(test.pairs || []).map(p => [p.left, p.right]), ...(test.words || []).map(w => [w.w, w.c]), ...test.questions.filter(q => ['mc', 'type', 'multi'].includes(kindOf(q)) && sound_(q)).map(q => [q.text.replace(GAP, '…'), shortAnswer(q)])]
    .filter(([a, b]) => String(a).trim() && String(b).trim() && !seen.has(a) && seen.add(a)).slice(0, 500).map(([a, b], i) => ({ i, a, b }));
}
const canPlay=(test,mode)=>({quiz:()=>test.questions.some(sound_),pairs:()=>pairsOf(test).length>=2,race:()=>raceQuestions(test).length>=4,cross:()=>crossOf(test).length>=4,cards:()=>cardsOf(test).length>=2})[mode]();
function validResume(state,mode,test){
  if(!state)return true;
  const index=(i,max)=>Number.isInteger(i)&&i>=0&&i<=max;
  if(mode==='cross')return typeof state.f==='string'&&index(state.h,1e4);
  if(mode==='cards')return Array.isArray(state.k);
  const all=mode==='pairs'?pairsOf(test).length:mode==='race'?raceQuestions(test).length:test.questions.length;
  if(!Array.isArray(state.order)||new Set(state.order).size!==state.order.length||!state.order.every(i=>index(i,all-1)))return false;
  // Банктен тек бөлігі түседі, сондықтан викторинада рет сұрақ санынан қысқа болуы мүмкін
  const n=state.order.length;
  if(mode==='quiz'?!n:n!==all)return false;
  if(mode==='pairs')return index(state.r,splitRounds(state.order).length)&&index(state.bad,1e6);
  if(!index(state.i,n))return false;
  if(mode==='quiz')return SECS.includes(state.sec)&&index(state.score,n*1000)&&Array.isArray(state.bad)&&state.bad.every(i=>state.order.includes(i));
  return Array.isArray(state.pos)&&state.pos.length>=2&&state.pos.length<=4&&index(state.goal,10)&&state.goal>=2&&state.pos.every(p=>index(p,state.goal));
}
async function playPage(show,id,mode,resume){
  if(!modes.includes(mode))return go('test/'+id);
  const [{card,test},sv]=await Promise.all([getTest(id),resume&&user?getSaves():null,need('sound.js').catch(()=>{})]);
  let state=sv?.find(x=>x.card.id===id&&x.mode===mode)?.state;
  if(state&&(state.v!==card.updated||!validResume(state,mode,test))){state=null;toast(t('changed'));}
  if(!canPlay(test,mode))return go('test/'+id);
  if(mode==='cards')return cardsPage(show,{card,test},state);
  document.title=test.title+' | Ойна';
  const box=h('div',{cls:'play game-'+mode});
  if(!await show(box)||!box.isConnected)return;

  const life=new AbortController(), listen={signal:life.signal}, timers=new Set();
  const g={box,card,test,state,mode,over:false,paused:false,keys:null,snapshot:null,
    after(ms,fn){
      const handle=setTimeout(()=>{timers.delete(handle);if(!life.signal.aborted)fn();},ms);
      timers.add(handle);return handle;
    },
    render(...children){
      box.replaceChildren(...children);
      $app.focus({preventScroll:true});scrollTo(0,0);
    }
  };
  const quit=()=>go('test/'+id);
  const finishScreen=async(score,content,practice,more={})=>{
    g.over=true;g.keys=null;cancelAnimationFrame(g.raf);
    const best=h('p',{cls:'best',role:'status'},user?t('wait'):h('a',{href:'#/login',onclick:()=>afterLogin='test/'+id},t('guest')));
    const pot=qazan('qazan tall',12,75);
    const actions=h('div',{cls:'result-actions'},
      btn([icon('replay',18),t('again')],()=>go('play/'+id+'/'+mode)),
      practice&&btn(t('redoMistakes'),practice,'line'),link(t('otherGame'),'test/'+id,'line'));
    const panel=h('section',{cls:'result print'},
      h('p',{cls:'result-title'},t(mode+'Short'),' · ',rich(card.title)),
      content, actions,best,pot.el);
    g.render(g.top(), panel);
    sfx('fanfare');
    pot.pour(Math.min(72,Math.max(5,score/(mode==='quiz'?175:10))),38);
    popPaper(panel.querySelector('h1'),true);
    const big=panel.querySelector('.big');
    if(big&&!calm()){
      const from=performance.now();
      const up=now=>{
        const u=Math.min(1,(now-from)/900);
        big.textContent=String(Math.round(score*(1-(1-u)**3)));
        if(u<1&&big.isConnected)g.raf=requestAnimationFrame(up);
      };
      g.raf=requestAnimationFrame(up);
    }
    if(!user)return;
    try{
      const r=await api('putSave',{test:id,mode,score,version:card.updated,title:card.title,...more});
      putSaved(card,mode,{best:r.best,last:score,games:r.games});
      if(r.history)putPast({game:r.history,snap:sample(id)||/^D-/.test(id)?id:id+'@'+card.updated,title:card.title,mode:'quiz',score,right:more.right,total:more.total,answers:more.answers});
      best.textContent=(r.record?t('record')+' · ':'')+(mode==='race'?t('saved'):t('best',r.best));
      if(r.history)actions.append(link([icon('history',18),t('history')],'history/'+r.history,'line'));
      afterGame(r,best);
    }catch(e){best.textContent=errText(e);if(e.code==='changed')staleTest(id);}
  };
  g.end=finishScreen;
  function pause(exiting=false){
    if(g.over||g.paused||g.locked)return;
    g.paused=true;
    const began=performance.now();
    const dialog=h('dialog',{cls:'quick rest','aria-labelledby':'rest-title'});
    const back=()=>dialog.close();
    dialog.onclose=()=>{
      dialog.remove();
      g.paused=false;
      if(g.unfreeze)g.unfreeze(performance.now()-began);
    };
    dialog.append(modeArt(mode),h('h2',{id:'rest-title'},t(exiting?'confirmQuit':'paused')),h('p',{},rich(card.title)),btn([icon('play',16),t('cont')],back));
    if(user&&g.snapshot&&!g.practice){
      const save=btn(t('saveExit'),()=>busy(save,async()=>{
        const snap=g.snapshot();
        const warning=dialog.querySelector('.err');
        warning.textContent='';
        dialog.oncancel=e=>e.preventDefault();dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
        try{
          await api('putSave',{test:id,mode,state:{...snap,v:card.updated}});
          putSaved(card,mode,{state:{...snap,v:card.updated}});
          if(!life.signal.aborted){toast(t('saved'));go('saves');}
        }catch(e){warning.textContent=errText(e);if(e.code==='changed')staleTest(id);}
        finally{dialog.oncancel=null;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}
      }),'line');
      dialog.append(save,h('p',{cls:'err',role:'alert'}));
    }
    dialog.append(btn(t('leaveGame'),quit,'quiet sm'));
    box.append(dialog);dialog.showModal();
  }
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{toast(t('screenError'));}
  }
  g.top=()=>h('header',{cls:'play-top'},
    h('div',{cls:'game-brand'},h('img',{src:'assets/logo.svg',alt:''}),'Ойна'),
    h('span',{cls:'play-name'},rich(card.title)),
    document.fullscreenEnabled&&control('fullscreen',t('screen'),fullscreen),
    soundButton('oina_sound'),
    !g.over&&control('pause',t('pause'),()=>pause()),
    btn([icon('quit',18),t('quit')],g.over?quit:()=>pause(true),'line sm leave'));
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||g.paused||g.over||g.locked)return;
    if(e.code==='KeyP'||e.key==='Escape'){e.preventDefault();pause();return;}
    g.keys?.(e);
  },listen);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&g.clockRunning)pause();},listen);
  stopGame=()=>{
    g.cleanup?.();life.abort();box.querySelector('dialog')?.close();
    timers.forEach(clearTimeout);cancelAnimationFrame(g.raf);
    $app.querySelectorAll('.bits').forEach(e=>e.remove());
  };
  ({quiz,pairs,race,cross})[mode](g);
}

/** answer(ok, жылдамдық 0..1, тарих коды, f). fixed: жауаптардың реті өзгермейді; blind: дұрыс-бұрысы соңында ғана айтылады */
/** Ойын біткенде серверден келген сыйлықтар: тиын, күн сериясы, жетістіктер */
function afterGame(r,after){
  change(()=>keepUser({...(r.balance!==undefined?{coins:r.balance}:{}),...(r.days?{days:r.days}:{})}));
  if(r.balance!==undefined&&(r.coins||r.full))after.after(h('a',{cls:'won',href:'#/avatars'},coin(),h('strong',{},r.coins?'+'+r.coins:t('coinFull')),h('span',{},t('balance',r.balance))));
  if(r.dayUp)after.after(h('a',{cls:'won flame',href:'#/progress'},icon('fire',24),h('strong',{},t('dayN',r.days.now)),h('span',{},t('dayKept'))));
  need('quest.js').then(()=>checkMarks()).catch(()=>{});
}
function askEl(g,q,seconds,answer,next,last,{fixed=false,blind=false}={}){
  const P=pose(q,fixed), pick=isPick(P.kind), video=P.m?.t==='yt';
  // Видеосы бар сұраққа асықтырмаймыз
  if(video)seconds=0;
  seconds=Math.round(seconds*(KIND_TIME[P.kind]||1));
  const timer=h('div',{cls:'time-left'},icon('quiz',21),h('span',{},seconds));
  const strip=h('div',{cls:'time-strip'},h('b'));
  const feedback=h('div',{cls:'say',role:'status'});
  const controls=h('div',{cls:'slot'});
  const text=h('div',{cls:'q-text',tabindex:-1},gapText(q.text));
  const head=h('div',{cls:'ask print'+(P.m?' with-media':'')},
    !P.m&&h('div',{cls:'question-art','aria-hidden':'true'},modeArt(g.mode)),
    seconds?timer:null,mediaEl(P.m),text,!pick&&h('p',{cls:'q-how'},t('kd_'+P.kind)),seconds?strip:null);
  let ended=false,from=performance.now(),field=null,buttons=[];
  g.unfreeze=elapsed=>{from+=elapsed;};
  const finish=raw=>{
    if(ended||g.paused||g.over)return;
    ended=true;g.clockRunning=false;cancelAnimationFrame(g.raf);
    const fraction=video?.5:seconds?Math.max(0,1-(performance.now()-from)/(seconds*1000)):1;
    const a=raw===null?null:cleanAnswer(P,raw), {f,v}=judge(q,P,a), ok=f===1||f===null, sol=solution(q,P);
    const bonus=answer(ok,fraction,v,f);
    g.keys=null;
    if(blind){sfx('tap');buttons.forEach((b,k)=>{b.disabled=true;b.classList.toggle('sunk',k!==a);});field?.lock(a);controls.replaceChildren();return g.after?g.after(220,next):setTimeout(next,220);}
    if(pick)buttons.forEach((b,k)=>{
      b.disabled=true;
      if(P.kind==='poll'){b.classList.add(k===a?'mine':'sunk');return;}
      const right=k===sol.key, wrong=k===a&&!right;
      b.classList.add(right?'right':wrong?'wrong':'sunk');
      if(right||wrong)b.append(icon(right?'tick':'close',24));
    });else{field.show(sol,a,ok);if(P.kind==='type')text.replaceChildren(gapText(q.text,ok?a:sol.answers[0]));}
    if(f!==null){sfx(ok?'good':'bad');if(ok)popPaper(pick?buttons[sol.key]:field.el);}
    feedback.classList.add(ok?'yes':'no');
    feedback.append(h('strong',{},f===null?t('kdThanks'):ok?[t('right_'),bonus?'  +'+bonus:'']:a===null?t('timeUpShort'):f>0&&bonus?[t('kdPart'),'  +'+bonus]:t('missShort')),
      q.explanation?h('p',{},rich(q.explanation)):!ok&&pick?h('p',{},t('correctIs'),' ',trueAnswer(q)):'',
      !ok&&q.simple?h('details',{cls:'simple'},h('summary',{},t('simpler')),h('p',{},rich(q.simple))):'');
    const advance=btn([t(last()?g.practice?'backResult':'finish':'next'),icon('arrow',20)],next,'big');
    controls.replaceChildren(advance);
    advance.focus({preventScroll:true});advance.scrollIntoView({block:'nearest'});
  };
  if(pick){
    buttons=P.o.map((x,k)=>h('button',{type:'button',cls:'ans',style:'--i:'+k,onclick:()=>finish(k)},
      h('b',{},optionMark(q,k)), rich(x),h('kbd',{},String(k+1))));
    g.keys=e=>{const k=Number(e.key)-1;if(k>=0&&k<buttons.length)finish(k);};
  }else{
    const send=btn([t('kdCheck'),icon('arrow',20)],()=>{const a=field.get();if(a!==null)finish(a);},'big');
    const ready=()=>{send.disabled=field.get()===null;};
    field=widget(P,{change:()=>ready(),submit:()=>{if(field.get()!==null)finish(field.get());},type:s=>{if(GAP.test(q.text))text.replaceChildren(gapText(q.text,s));}});
    controls.append(send);ready();
    g.keys=e=>{if(e.key==='Enter'&&!send.disabled&&!e.target.closest?.('button,input'))finish(field.get());else field.key?.(e);};
    if(field.focus&&matchMedia('(pointer:fine)').matches)setTimeout(()=>field.focus(),60);
  }
  if(seconds){
    g.clockRunning=true;
    const tick=()=>{
      if(!g.paused){
        const left=Math.max(0,seconds-(performance.now()-from)/1000);
        timer.lastChild.textContent=String(Math.ceil(left));
        strip.style.setProperty('--time',left/seconds);
        head.classList.toggle('urgent',left<=Math.min(5,seconds*.25));
        // Уақыт біткенде толтырылып қойған жауап есепке алынады
        if(!left){finish(pick?null:(field.draft||field.get)());return;}
      }
      g.raf=requestAnimationFrame(tick);
    };
    g.raf=requestAnimationFrame(tick);
  }
  return h('div',{cls:'stage kind-'+P.kind},head,pick?h('div',{cls:'answers'+(isTf(q)?' tf':'')},buttons):h('div',{cls:'field'},field.el),
    h('div',{cls:'foot-row'},feedback,controls));
}

function quiz(g){
  const Q=g.test.questions, play=playOf(g.test), id=g.card.id;
  const st={streak:0,peak:0,...(g.state||{order:drawQuestions(g.test,{can:sound_,seen:seenBox.get(id),play}),i:0,bad:[],score:0,sec:Number(opts.quiz??play.sec)})};
  const total=st.order.filter(i=>scored(Q[i])).length;
  let practiceIndex=0,firstResult=null;
  const retry=()=>{cancelAnimationFrame(g.raf);firstResult.querySelector('.big').textContent=String(st.score);g.practice=true;g.over=false;practiceIndex=0;draw();};
  function end(){
    const right=total-st.bad.length, share=total?Math.round(right*100/total):100;
    const review=st.bad.length?h('details',{cls:'review',open:play.answers==='end'},h('summary',{},t('review')+' ('+st.bad.length+')'),
      st.bad.map(i=>h('article',{},h('p',{},gapText(Q[i].text)),h('strong',{},trueAnswer(Q[i])),
        Q[i].explanation&&h('p',{cls:'hint'},rich(Q[i].explanation))))):null;
    seenBox.add(id,st.order,Q.length);
    g.end(st.score,[h('h1',{},t('resT')),h('div',{cls:'big'},String(st.score)),h('p',{},t('correctN',right,total)),
      play.goal>0&&h('p',{cls:'goal '+(share>=play.goal?'ok-text':'err')},t(share>=play.goal?'goalYes':'goalNo',share,play.goal)),
      badge('bolt',t('longest',st.peak)),review],st.bad.length?retry:null,
      // Барлық сұрақтың жауабы белгілі болса ғана тарихқа жазылады
      st.log&&st.log.split(',').length===st.order.length?{answers:st.log,right,total}:{});
    firstResult=g.box.querySelector('.result');
  }
  function draw(){
    const practice=g.practice, order=practice?st.bad:st.order;
    const i=practice?practiceIndex:st.i;
    if(i>=order.length){
      if(!practice)return end();
      g.over=true;g.practice=false;g.render(g.top(),firstResult);return;
    }
    const blind=play.answers==='end'&&!practice;
    const points=badge('star',h('span',{},t('points',st.score)),'score');
    const streak=badge('bolt',h('span',{},t('streak',st.streak)),'streak');
    const progress=progressRow(i,order.length,practice||blind?[]:st.bad.map(n=>st.order.indexOf(n)));
    const hud=h('div',{cls:'game-row'},
      h('strong',{},practice?t('review'):t('question',i+1,order.length)),progress,!practice&&!blind&&[streak,points]);
    g.snapshot=()=>st;
    g.render(g.top(),hud,askEl(g,Q[order[i]],practice?0:st.sec,(ok,fraction,v,f)=>{
      const mark=progress.querySelector('.here');
      if(mark)mark.className=ok||blind?'done':'missed';
      if(practice){practiceIndex++;return;}
      st.log=(st.log?st.log+',':'')+order[i]+':'+v;
      st.i++;
      if(f===null)return 0;
      const add=ok?500+Math.round(fraction*500):Math.round(partOf(f)*500);
      st.score+=add;
      if(ok){st.streak++;st.peak=Math.max(st.peak,st.streak);streak.classList.add('pop');}
      else{st.bad.push(order[i]);st.streak=0;}
      if(add){points.lastChild.textContent=t('points',st.score);points.classList.add('pop');}
      streak.lastChild.textContent=t('streak',st.streak);
      return add;
    },draw,()=>i+1===order.length,{fixed:!play.options,blind}));
  }
  draw();
}

function pairs(g){
  const P=pairsOf(g.test);
  const st=g.state||{order:shuffle(P.map((_,i)=>i)),r:0,bad:0};
  const rounds=splitRounds(st.order);
  const draw=()=>{
    if(st.r>=rounds.length){
      const score=Math.max(0,P.length*100-st.bad*20);
      return g.end(score,[h('h1',{},t('resT')),h('div',{cls:'big'},String(score)),
        h('p',{},t('nP',P.length)+' · '+t('mistakes',st.bad))]);
    }
    g.locked=false;
    const ids=rounds[st.r];
    const permutation=a=>Array.isArray(a)&&a.length===ids.length&&new Set(a).size===ids.length&&a.every(k=>ids.includes(k));
    if(!permutation(st.left)||!permutation(st.right)){
      st.left=shuffle(ids);st.right=shuffle(ids);st.matches=[];
    }
    const past=rounds.slice(0,st.r).reduce((a,r)=>a+r.length,0);
    let selected=null,drag=null,matched=0;
    const count=h('strong',{}),mistakes=badge('close',h('span',{},t('mistakes',st.bad)),'mistakes');
    const progress=()=>{count.textContent=t('matches',past+matched,P.length);};
    const note=h('span',{role:'status'},t('pairGuide'));
    const board=h('div',{cls:'pair-board'}), lines=s('svg',{class:'strings','aria-hidden':true});
    const cords=[];
    function point(el){
      return [el.offsetLeft+(el.side==='left'?el.offsetWidth:0),el.offsetTop+el.offsetHeight/2];
    }
    function connect(path,start,end){
      const [x,y]=point(start),[u,v]=end, mid=(x+u)/2;
      path.setAttribute('d','M'+x+' '+y+' C'+mid+' '+y+' '+mid+' '+v+' '+u+' '+v);
    }
    const layout=()=>cords.forEach(({path,l,r})=>connect(path,l,point(r)));
    const observer=new ResizeObserver(layout);
    observer.observe(board);
    const matchedPair=(l,r,animate)=>{
      l.disabled=r.disabled=true;
      l.classList.remove('no');r.classList.remove('no');
      const color=['#6535d6','#037553','#c55228','#3363b5','#9e3e91','#8c641c'][matched];
      const path=s('path',{class:animate?'traced':'',pathLength:1,stroke:color});
      for(const card of [l,r]){
        card.style.setProperty('--thread',color);
        card.classList.add('ok');card.querySelector('.eye').replaceChildren(icon('tick',15));
      }
      matched++;progress();lines.append(path);cords.push({path,l,r});layout();
      if(animate)popPaper(r);
    };
    function deselect(){
      if(selected)selected.setAttribute('aria-pressed','false');
      selected=null;
    }
    function tap(b){
      if(g.paused||g.locked||b.disabled)return;
      if(!selected||selected.side===b.side){
        const same=selected===b;deselect();
        if(!same){selected=b;b.setAttribute('aria-pressed','true');}
        return;
      }
      const l=b.side==='left'?b:selected, r=b.side==='right'?b:selected;
      deselect();
      if(P[l.p].right===P[r.p].right){
        sfx('good');matchedPair(l,r,true);st.matches.push([l.p,r.p]);
        note.textContent=t('paired');note.className='ok-text';
        if(matched===ids.length){
          g.locked=true;g.after(calm()?300:950,()=>{
            observer.disconnect();st.r++;delete st.left;delete st.right;delete st.matches;draw();
          });
        }
      }else{
        sfx('bad');st.bad++;mistakes.lastChild.textContent=t('mistakes',st.bad);
        note.textContent=t('tryPair');note.className='miss-text';
        for(const item of [l,r]){
          item.classList.add('no');g.after(460,()=>item.classList.remove('no'));
        }
      }
    }
    const mk=(i,side,k)=>{
      const card=h('button',{cls:'pc '+side,type:'button','aria-pressed':'false',style:'--i:'+k},
        rich(P[i][side]),h('span',{cls:'eye','aria-hidden':true}));
      card.p=i;card.side=side;
      let skip=false;
      card.onclick=e=>{if(!skip||!e.detail)tap(card);skip=false;};
      card.onpointerdown=e=>{
        if(drag||!e.isPrimary||e.button!==0||card.disabled)return;
        skip=false;card.setPointerCapture(e.pointerId);
        drag={card,x:e.clientX,y:e.clientY,id:e.pointerId};
      };
      card.onpointermove=e=>{
        if(drag?.card!==card||drag.id!==e.pointerId)return;
        if(!drag.path&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
        if(!drag.path){
          deselect();tap(card);
          drag.path=s('path',{class:'loose'});lines.append(drag.path);
        }
        const base=board.getBoundingClientRect();
        connect(drag.path,card,[e.clientX-base.left,e.clientY-base.top]);
        const other=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pc:not(:disabled)');
        drag.target?.classList.remove('target');
        drag.target=other&&other.side!==card.side?other:null;
        drag.target?.classList.add('target');
      };
      card.onpointercancel=card.onlostpointercapture=card.onpointerup=e=>{
        if(drag?.card!==card||drag.id!==e.pointerId)return;
        if(drag.path){
          skip=true;drag.path.remove();drag.target?.classList.remove('target');
          if(e.type==='pointerup'&&drag.target)tap(drag.target);else deselect();
        }
        drag=null;
      };
      return card;
    };
    const left=st.left.map((i,k)=>mk(i,'left',k)),right=st.right.map((i,k)=>mk(i,'right',k));
    for(const card of [...left,...right])observer.observe(card);
    board.append(lines,...left.flatMap((l,k)=>[l,right[k]]));
    const title=h('div',{cls:'pair-intro print'},modeArt('pairs'),
      h('div',{},h('h1',{},t('pairsShort')),note),
      h('div',{cls:'pair-status'},h('span',{},t('round',st.r+1,rounds.length)),count),mistakes);
    g.render(g.top(),title,board);
    const saved=Array.isArray(st.matches)?st.matches:[];
    st.matches=[];progress();
    for(const match of saved){
      if(!Array.isArray(match))continue;
      const l=left.find(b=>b.p===match[0]),r=right.find(b=>b.p===match[1]);
      if(l&&r&&!l.disabled&&!r.disabled&&P[l.p].right===P[r.p].right){
        matchedPair(l,r,false);st.matches.push([l.p,r.p]);
      }
    }
    if(matched===ids.length){observer.disconnect();st.r++;return draw();}
    g.snapshot=()=>st;
    g.keys=e=>{
      const key=Number(e.key)-1;
      if(key>=0&&key<ids.length)tap((selected?.side==='left'?right:left)[key]);
      if(e.key==='Backspace'){e.preventDefault();deselect();}
    };
    g.cleanup=()=>observer.disconnect();
  };
  draw();
}

function race(g){
  const Q=raceQuestions(g.test),n=Math.min(Number(opts.race),Math.floor(Q.length/2));
  const st=g.state||{order:shuffle(Q.map((_,i)=>i)),i:0,pos:Array(n).fill(0),goal:Math.max(2,Math.min(10,Math.ceil(Q.length/n*.7))),
    names:teamNames.slice(0,n)};
  const N=st.pos.length,total=Q.length-Q.length%N;
  const names=st.pos.map((_,i)=>typeof st.names?.[i]==='string'&&st.names[i].trim()||t('team',i+1));
  const over=()=>st.i>=total||(st.i%N===0&&Math.max(...st.pos)>=st.goal);
  const lanes=h('div',{cls:'lanes'});
  const rows=names.map((name,i)=>{
    const plane=s('svg',{viewBox:'0 0 58 42',class:'plane','aria-hidden':true},
      s('path',{d:'M2 3 55 17 12 39 15 23Z',fill:'currentColor',stroke:'#251f2d','stroke-width':2.3,'stroke-linejoin':'round'}),
      s('path',{d:'M2 3 55 17 15 23Z',fill:'white',stroke:'#251f2d','stroke-width':2.1,'stroke-linejoin':'round'}),
      s('path',{d:'M15 23 55 17 21 29 12 39Z',fill:'#231e29'}));
    return h('div',{cls:'lane'},h('strong',{title:name},name),
      h('div',{cls:'track'},h('div',{cls:'runway'},h('div',{cls:'trail'}),
        Array.from({length:st.goal+1},(_,k)=>h('i',{style:'left:'+100*k/st.goal+'%'})),plane),h('b',{cls:'finish-line'})),
      h('span',{cls:'position'}));
  });
  lanes.append(...rows);
  function place(i,active){
    rows[i].classList.toggle('now',active);
    rows[i].style.setProperty('--at',100*st.pos[i]/st.goal+'%');
    rows[i].lastChild.textContent=st.pos[i]+' / '+st.goal;
  }
  const draw=()=>{
    const team=st.i%N;
    rows.forEach((row,i)=>place(i,!over()&&team===i));
    if(over()){
      const score=Math.max(...st.pos),winners=names.filter((_,i)=>st.pos[i]===score);
      return g.end(score,[h('h1',{},t(winners.length>1?'draw':'win',winners.join(', '))),lanes]);
    }
    const raceway=h('div',{cls:'raceway print'},h('div',{cls:'race-title'},modeArt('race'),
      h('strong',{},t('turn',names[team])),h('span',{},t('round',1+Math.floor(st.i/N),total/N))),lanes);
    g.snapshot=()=>st;
    g.render(g.top(),raceway,askEl(g,Q[st.order[st.i]],0,ok=>{
      st.i++;
      if(ok){
        st.pos[team]++;place(team,true);rows[team].classList.add('boost');
        g.after(650,()=>rows[team].classList.remove('boost'));
      }
    },draw,over));
  };
  draw();
}
