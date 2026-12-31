'use strict';
/* Робот сахнасы. Әр қимыл бөлек клип (assets/robot/*.mp4), бәрі бір қалыптан басталып, сол қалыпта аяқталады.
   Клипте үш қабат бірінің астына бірі салынған: реңк, пішін, сары. Растр нүктелері мен ақ жиек осы жерде,
   экранның өз өлшемінде салынады, сондықтан сурет кез келген экранда анық шығады.
   WebGL болмаса, браузер видеоны ойнатпаса немесе қозғалыс азайтылған болса, сол қалыптың суреті көрсетіледі. */
const ROBOT = { wait: 'loop', type: 'loop', in: 'check', check: 'loop', out: '', done: 'hold', fail: 'hold' };
function robotStage() {
  const el = h('div', { cls: 'robot-stage', 'aria-hidden': 'true' }), still = h('img', { alt: '', draggable: 'false', src: 'assets/robot/wait.webp' });
  el.append(still);
  let want = 'wait', cur = '', dead = false, moving = false, raf = 0, fade = 1, last = 0;
  const pose = s => { still.src = `assets/robot/${s}.webp`; };
  const flat = () => { moving = false; cancelAnimationFrame(raf); el.classList.remove('live'); pose(want); };
  const api_ = { el, set(s) { want = s; if (!moving) pose(s); }, stop() { dead = true; cancelAnimationFrame(raf); for (const v of Object.values(film)) { v.pause(); v.removeAttribute('src'); v.load(); } } };
  const film = {};
  if (calm()) return api_;
  const canvas = h('canvas', { width: 2, height: 2 }), gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return api_;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }, prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform float k,dpr;
    vec3 pick(sampler2D t){float y=clamp(v.y,.004,.996)/3.;return vec3(texture2D(t,vec2(v.x,y+2./3.)).r,texture2D(t,vec2(v.x,y+1./3.)).r,texture2D(t,vec2(v.x,y)).r);}
    vec4 ink(vec3 s){vec2 q=gl_FragCoord.xy/dpr;float P=6.28318/3.3;float U=(q.x*.788+q.y*.616)*P,W=(-q.x*.616+q.y*.788)*P;float scr=.5+.25*(cos(U)+cos(W));
      float dot_=1./(1.+exp(-(s.x-scr*.86-.03)*8.)),out_=.44*s.x+.56*dot_,yd=.4*s.x+.6/(1.+exp(-(s.x-scr*.62-.02)*8.));
      vec3 INK=vec3(.115,.10,.14),PAP=vec3(.985,.975,.955),YEL=vec3(1.,.835,.10);
      vec3 c=mix(mix(INK,PAP,out_),mix(INK*.9,YEL,yd),smoothstep(.25,.75,s.z));float body=smoothstep(.66,.9,s.y),al=smoothstep(.2,.42,s.y);return vec4(mix(PAP,c,body)*al,al);}
    void main(){gl_FragColor=mix(ink(pick(a)),ink(pick(b)),k);}`));
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return api_;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'p'), U = n => gl.getUniformLocation(prog, n), uk = U('k'), ud = U('dpr'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const tex = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [p, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, p, v); return x; };
  let old = tex(), now = tex(); gl.uniform1i(U('a'), 0); gl.uniform1i(U('b'), 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); });
  const reel = h('div', { cls: 'robot-reel' });
  for (const [k, kind] of Object.entries(ROBOT)) { const v = h('video', { preload: 'auto', src: `assets/robot/${k}.mp4`, tabindex: '-1' }); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.loop = kind === 'loop'; film[k] = v; reel.append(v); }
  el.append(reel, canvas);

  /** Келесі клип: тексеруге «in» арқылы кіреді, одан «out» арқылы шығады */
  const route = () => want === cur ? cur : (cur === 'check' || cur === 'in') && want !== 'check' ? 'out' : want === 'check' ? cur === 'in' ? 'check' : 'in' : want;
  async function play(k) {
    const v = film[k], from = cur; cur = k;
    if (from) { [old, now] = [now, old]; fade = 0; }
    v.playbackRate = k === 'in' || k === 'out' ? 1.2 : 1; if (v.currentTime > .02) v.currentTime = 0;
    try { await v.play(); if (from && from !== cur && from !== k) film[from].pause(); if (!moving && !dead) { moving = true; raf = requestAnimationFrame(frame); } }
    catch (e) { if (e?.name !== 'AbortError' && !dead) flat(); }
  }
  function frame(ms) {
    if (dead) return; raf = requestAnimationFrame(frame);
    const v = film[cur], dt = Math.min(.1, (ms - last) / 1000); last = ms;
    const next = route(), left = v.duration - v.currentTime;
    // Ауысу клипі соңына дейін жүреді; қайталанатыны аяқталуға жақын болса, соны күтеді, әйтпесе жұмсақ ауысады
    if (next !== cur && (cur === 'in' || cur === 'out' ? v.ended || left < .05 : !(left < .6 && left > .06))) play(next);
    const show = film[cur]; if (show.readyState < 2 || show.seeking) return;
    const box = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(box.width * dpr), H = Math.round(box.height * dpr);
    if (W && (canvas.width !== W || canvas.height !== H)) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, canvas.width, canvas.height); fade = Math.min(1, fade + dt / .17);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fade < 1 ? old : now); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, now);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, show); } catch { return flat(); }
    gl.uniform1f(uk, fade * fade * (3 - 2 * fade)); gl.uniform1f(ud, dpr); gl.drawArrays(gl.TRIANGLES, 0, 3); el.classList.add('live');
  }
  const start = () => play(want === 'check' ? 'in' : want);
  film.wait.readyState > 1 ? start() : film.wait.addEventListener('loadeddata', start, { once: true });
  film.wait.addEventListener('error', flat, { once: true });
  return api_;
}
