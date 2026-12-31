// Небо AXIS: одни и те же звёзды складываются в разные созвездия, пока листаешь страницу.
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], root = document.documentElement, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
root.classList.add('js');
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
try { const q = new URLSearchParams(location.search).get('motion'); if (q) localStorage.setItem('axis-motion', q); const s = localStorage.getItem('axis-motion'); if (s) calm = s === 'off'; } catch {}

// ---------- Созвездия ----------
// Каждое описано линиями. Вдоль линий ложится звёздная пыль, в вершинах горят яркие звёзды.
const N = 15000, NODES = 26, rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
function trace(lines, spread, nodes = lines.flat()) {
  const segs = lines.flatMap(l => l.slice(1).map((b, i) => [l[i], b, Math.hypot(b[0] - l[i][0], b[1] - l[i][1])])), sum = segs.reduce((a, s) => a + s[2], 0), out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    let x, y; if (i < NODES) [x, y] = nodes[i % nodes.length]; else {
      let d = rnd() * sum, s = segs[0]; for (s of segs) { if (d < s[2]) break; d -= s[2]; } const k = clamp(d / s[2]), wide = rnd() < 0.2 ? 6 : 1;
      x = s[0][0] + (s[1][0] - s[0][0]) * k + gauss() * spread * wide; y = s[0][1] + (s[1][1] - s[0][1]) * k + gauss() * spread * wide; }
    out.set([x, y, i < NODES ? 0 : gauss() * 0.05], i * 3);
  }
  return out;
}
const word = [[[-1.62, -.42], [-1.27, .42], [-.92, -.42]], [[-1.48, -.09], [-1.06, -.09]], [[-.68, .42], [.06, -.42]], [[.06, .42], [-.68, -.42]], [[.4, .42], [.4, -.42]], [[1.5, .28], [1.32, .42], [.96, .42], [.78, .25], [.86, .06], [1.42, -.08], [1.52, -.26], [1.34, -.42], [.96, -.42], [.76, -.27]]];
const folder = [[[-.8, -.55], [-.8, .52], [-.32, .52], [-.16, .34], [.8, .34], [.8, -.55], [-.8, -.55]], [[-.8, .14], [.8, .14]]];
const wave = new Float32Array(N * 3), clock = new Float32Array(N * 3), planet = new Float32Array(N * 3), galaxy = new Float32Array(N * 3);
for (let i = 0; i < N; i++) {
  const star = i < NODES, u = star ? i / (NODES - 1) : rnd();
  wave.set([(u * 2 - 1) * 1.9, star ? 0 : gauss() * 0.02, star ? 1 : 0.25 + 0.75 * Math.floor(rnd() * 4) / 3], i * 3);           // z: какая из четырёх волн
  // Часы: круг, деления и две стрелки. z=2 часовая, z=3 минутная, поворачивает их шейдер
  const k = rnd(), a = rnd() * TAU; let p;
  if (i < 12) p = [Math.sin(i / 12 * TAU) * .8, Math.cos(i / 12 * TAU) * .8, 0]; else if (star) p = i % 2 ? [0, .44, 2] : [0, .64, 3];
  else if (k < .62) p = [Math.sin(a) * .8 + gauss() * .012, Math.cos(a) * .8 + gauss() * .012, 0]; else if (k < .74) p = [gauss() * .014, rnd() * .44, 2]; else if (k < .9) p = [gauss() * .01, rnd() * .64, 3]; else { const r = .8 + Math.abs(gauss()) * .3; p = [Math.sin(a) * r, Math.cos(a) * r, 0]; }
  clock.set(p, i * 3);
  if (k < .6) { const y = 1 - 2 * rnd(), r = Math.sqrt(1 - y * y); planet.set([Math.cos(a) * r * .62, y * .62, Math.sin(a) * r * .62], i * 3); }
  else { const r = [.88, .98, 1.12][Math.floor(rnd() * 3)] + gauss() * .045; planet.set([Math.cos(a) * r, gauss() * .006, Math.sin(a) * r], i * 3); }
  const r = rnd() < .3 ? Math.abs(gauss()) * .42 : Math.pow(rnd(), .8) * 1.5, arm = Math.floor(rnd() * 3) * TAU / 3, g = arm + r * 3.1 + gauss() * (.62 - r * .2); galaxy.set([Math.cos(g) * r, gauss() * .16 * Math.exp(-r * 2.4), Math.sin(g) * r], i * 3);
}
// Экран с глазом, сердце и просто рассыпанные по небу звёзды
const ring = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * TAU));
const screen = [[[-.95, .62], [.95, .62], [.95, -.48], [-.95, -.48], [-.95, .62]], [[-.16, -.48], [-.22, -.72]], [[.16, -.48], [.22, -.72]], [[-.42, -.72], [.42, -.72]], ring(16, a => [Math.cos(a) * .55, .07 + Math.sin(a) * .3 * (1 - .28 * Math.abs(Math.cos(a)))]), ring(12, a => [Math.cos(a) * .15, .07 + Math.sin(a) * .15])];
const screenNodes = [[-.95, .62], [.95, .62], [.95, -.48], [-.95, -.48], [-.42, -.72], [.42, -.72], [-.55, .07], [.55, .07], [0, .07]];
const beat = ring(40, a => [Math.sin(a) ** 3 * .8, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * .8]);
const plane = [[[-.95, .02], [.95, .62], [.12, -.62], [-.2, -.2], [-.95, .02]], [[.95, .62], [-.2, -.2]], [[-.2, -.2], [-.16, -.66], [.02, -.4]], [[-1.25, -.5], [-.7, -.32]], [[-1.05, -.82], [-.5, -.56]]];
const q3 = .7, q6 = .4, top3 = [[0, .8], [q3, q6], [0, 0], [-q3, q6], [0, .8]], cube = [top3, [[-q3, q6], [-q3, -q6], [0, -.8], [q3, -q6], [q3, q6]], [[0, 0], [0, -.8]], [[-q3, .13], [-.47, 0], [-.47, .13], [-.23, 0], [-.23, -.14], [0, -.27]], [[0, -.27], [.23, -.14], [.23, 0], [.47, 0], [.47, .13], [q3, .13]]];
const dust = new Float32Array(N * 3); for (let i = 0; i < N; i++) dust.set([(rnd() * 2 - 1) * 2.3, (rnd() * 2 - 1) * 1.25, 0], i * 3);
const NAMES = ['word', 'wave', 'folder', 'clock', 'planet', 'galaxy', 'screen', 'heart', 'dust', 'plane', 'cube'], K = NAMES.length;
const SHAPES = [trace(word, .011), wave, trace(folder, .012), clock, planet, galaxy, trace(screen, .011, screenNodes), trace([beat], .016, beat.filter((_, i) => i % 4 === 0 && i < 40)), dust, trace(plane, .012), trace(cube, .012)];

// ---------- Рисование ----------
const canvas = $('#sky'), gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
const VS = `attribute vec3 s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10; attribute vec4 r; uniform float w[11]; uniform vec4 at[11]; uniform vec2 res,mouse,hands; uniform float t,px,birth,mixing,fade; varying vec3 col; varying float a;
vec2 turn(vec2 p,float g){float c=cos(g),s=sin(g);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
vec2 put(vec3 p,vec4 o){float d=1./(1.-p.z*.28);return p.xy*o.z*d+o.xy;}
void main(){ float asp0=res.x/res.y; vec3 p; vec2 q=vec2(0.); float z=0.;
 q+=w[0]*put(s0,at[0]);
 float e=exp(-s1.x*s1.x*1.1),m=s1.z; p=vec3(s1.x,s1.y+e*m*.36*sin(s1.x*(3.4+m*2.6)-t*(1.1+m)+m*5.)*(.65+.35*sin(t*.9+s1.x*2.)),0.); q+=w[1]*put(p,at[1]);
 q+=w[2]*put(s2,at[2]);
 p=vec3(s3.xy,0.); if(s3.z>2.5)p.xy=turn(p.xy,-hands.y); else if(s3.z>1.5)p.xy=turn(p.xy,-hands.x); q+=w[3]*put(p,at[3]);
 p=s4; p.xz=turn(p.xz,t*.16); p.yz=turn(p.yz,.42); p.xy=turn(p.xy,.3); z=p.z; q+=w[4]*put(p,at[4]);
 float back=w[4]*smoothstep(.15,-.5,z);
 p=s5; p.xz=turn(p.xz,-t*.05); p.yz=turn(p.yz,.62); p.xy=turn(p.xy,-.2); q+=w[5]*put(p,at[5]);
 q+=w[6]*put(s6,at[6]); float pulse=1.+.05*pow(max(0.,sin(t*2.6)),6.)+.03*pow(max(0.,sin(t*2.6-.7)),6.); q+=w[7]*put(s7*vec3(pulse,pulse,1.),at[7]); q+=w[8]*(s8.xy*vec2(max(1.,asp0/2.1),1.)+vec2(sin(t*.05+r.x*6.),cos(t*.04+r.y*6.))*.06);
 p=s9; p.y+=.05*sin(t*1.3); p.x+=.03*sin(t*.8); q+=w[9]*put(p,at[9]); p=s10; p.y+=.03*sin(t*1.1); q+=w[10]*put(p,at[10]);
 // В пути звёзды разлетаются дугой, каждая по-своему
 float fly=mixing*(.25+r.y); q+=vec2(cos(r.x*6.283+t*.25),sin(r.x*6.283+t*.25))*fly*.55;
 q+=vec2(sin(t*.7+r.x*40.),cos(t*.6+r.y*40.))*.0045;
 vec2 far=vec2(cos(r.x*6.283),sin(r.x*6.283))*(1.2+r.y*2.); float b=clamp(birth*1.5-r.z*.5,0.,1.); b=1.-pow(1.-b,4.); q=mix(far,q,b);
 vec2 dm=q-mouse; float l=length(dm); q+=dm/(l+.001)*.075*exp(-l*l*26.);
 float asp=res.x/res.y; gl_Position=vec4(q.x/asp,q.y,0.,1.);
 float star=r.w, tw=.72+.28*sin(t*(1.+r.y*2.4)+r.x*50.); gl_PointSize=px*(star>.5?30.*(1.-w[4]*.45-w[5]*.45):1.9+3.*r.z*r.z*r.z+w[4]*.5)*(.85+.15*tw);
 col=mix(vec3(.66,.79,1.),mix(vec3(1.),vec3(1.,.83,.62),step(.86,r.x)),smoothstep(.15,.6,r.x)); a=(star>.5?1.25:.5+.6*r.z+.25*w[4])*tw*(1.-back*.82)*b*(1.-mixing*.35); a*=fade*(1.-w[8]*(star>.5?.35:.5)); }`;
const FS = `precision mediump float; varying vec3 col; varying float a; uniform float px; void main(){ vec2 c=gl_PointCoord*2.-1.; float d=length(c); if(d>1.)discard; float core=smoothstep(1.,.0,d); float c2=core*core; gl_FragColor=vec4(col*a*(c2*.35+c2*c2*c2*1.5),0.); }`;
// Дальнее небо: просто звёзды с разной глубиной
const VB = `attribute vec4 p; uniform vec2 res,shift; uniform float t,px,scroll; varying vec3 col; varying float a; void main(){ float d=.25+p.z*.75; vec2 q=vec2(p.x,mod(p.y+scroll*d*.22,1.))*2.-1.; q+=shift*d*.03; gl_Position=vec4(q,0.,1.); gl_PointSize=px*(1.7+7.*pow(p.z,14.)+1.*p.z); a=(.3+.8*pow(p.z,4.))*(.7+.3*sin(t*(.5+p.w*2.)+p.w*60.)); col=mix(vec3(.7,.82,1.),vec3(1.,.9,.76),step(.8,p.w)); }`;
// Падающая звезда
const VL = `attribute vec2 v; uniform vec4 l; uniform vec2 res; varying vec3 col; varying float a; void main(){ vec2 d=normalize(l.zw),n=vec2(-d.y,d.x); vec2 q=l.xy-d*v.x*.42+n*v.y*.0022*(1.-v.x); q.x/=res.x/res.y; gl_Position=vec4(q,0.,1.); a=(1.-v.x)*(1.-v.x); col=vec3(.9,.95,1.); }`, FL = `precision mediump float; varying vec3 col; varying float a; uniform float glow; void main(){ gl_FragColor=vec4(col*a*glow,0.); }`;
function program(v, f) { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: n => u[n] ??= gl.getUniformLocation(p, n), a: n => gl.getAttribLocation(p, n) }; }
const buffer = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
let stars, sky, meteor, shapes, extra, field, tail, W = 1, H = 1, ratio = 1, small = false, places = new Float32Array(44);
const BACK = 2600;
function start() {
  stars = program(VS, FS); sky = program(VB, FS); meteor = program(VL, FL); shapes = SHAPES.map(buffer);
  const r = new Float32Array(N * 4), f = new Float32Array(BACK * 4); for (let i = 0; i < N; i++) r.set([rnd(), rnd(), rnd(), +(i < NODES)], i * 4); for (let i = 0; i < f.length; i++) f[i] = rnd();
  for (let i = 900; i < BACK; i++) { f[i * 4 + 1] = (f[i * 4] * .55 + .2 + gauss() * .17 + 1) % 1; f[i * 4 + 2] *= .8; }          // Млечный Путь
  extra = buffer(r); field = buffer(f); tail = buffer(new Float32Array([0, 1, 0, -1, 1, 0])); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
}
function size() {
  small = innerWidth <= 820; ratio = Math.min(2, devicePixelRatio || 1); W = canvas.width = Math.round(innerWidth * ratio); H = canvas.height = Math.round(innerHeight * ratio); const a = W / H;
  // x, y, размер каждого созвездия. Высота экрана от -1 до 1
  const wide = s => Math.min(s, a / 1.85), P = small ? [[0, .24, a / 1.8], [0, .22, a * .62], [0, .32, a * .72], [0, .34, a * .78], [0, .32, a * .66], [0, .46, a * .72], [0, .32, a * .66], [0, .34, a * .74], [0, 0, 1], [0, .34, a * .62], [0, .34, a * .74]]
    : [[0, .2, wide(.98)], [0, .22, Math.max(.8, a / 2.3)], [a * .47, 0, wide(.72)], [-a * .46, 0, wide(.84)], [a * .46, 0, wide(.84)], [0, .4, wide(.86)], [a * .46, 0, wide(.76)], [-a * .46, 0, wide(.86)], [0, 0, 1], [a * .46, 0, wide(.74)], [-a * .46, 0, wide(.88)]];
  P.forEach((p, i) => places.set([...p, 0], i * 4)); measure();
}
const faq = $('.faq'), scenes = all('main section:not(.faq)'), texts = all('.t'), mouse = { x: 9, y: 9, tx: 9, ty: 9, sx: 0, sy: 0 };
let now = 0, goal = 0, time = 0, last = 0, born = 0, fall = null, nextFall = 3;
const order = scenes.map(s => NAMES.indexOf(s.dataset.shape)), LAST = scenes.length - 1;
let spans = [];                         // от какой до какой прокрутки каждое созвездие стоит собранным
function measure() {
  const h = innerHeight; spans = scenes.map(s => { const a = s.offsetTop, b = a + s.offsetHeight; if (s.classList.contains('read')) return [a - h * .35, b - h * .65]; const side = !small && /left|right/.test(s.className), m = side ? (a + b) / 2 - h / 2 : b - h; return [m - h * .16, m + h * .16]; });
}
function where() { let i = 0; while (i < LAST && scrollY >= spans[i + 1][0]) i++; return i < LAST ? i + clamp((scrollY - spans[i][1]) / Math.max(1, spans[i + 1][0] - spans[i][1])) : LAST; }
function attr(prog, name, buf, n) { const l = prog.a(name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); }
new ResizeObserver(() => { if (stars) { measure(); next(); } }).observe(document.body);
function draw() {
  const i = Math.min(LAST - 1, Math.floor(now)), f = now - i, k = f * f * (3 - 2 * f), w = new Float32Array(K); w[order[i]] += 1 - k; w[order[i + 1]] += k; const mixing = Math.sin(k * Math.PI);
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const px = ratio * (small ? 1 : Math.max(1, innerHeight / 860));
  for (let j = 0; j < 14; j++) gl.disableVertexAttribArray(j);
  gl.useProgram(sky.p); attr(sky, 'p', field, 4); gl.uniform2f(sky.u('shift'), mouse.sx, mouse.sy); gl.uniform1f(sky.u('t'), time); gl.uniform1f(sky.u('px'), px); gl.uniform1f(sky.u('scroll'), calm ? 0 : scrollY / innerHeight); gl.drawArrays(gl.POINTS, 0, BACK);
  if (fall) { gl.disableVertexAttribArray(sky.a('p')); gl.useProgram(meteor.p); attr(meteor, 'v', tail, 2); gl.uniform2f(meteor.u('res'), W, H); gl.uniform4f(meteor.u('l'), fall.x, fall.y, fall.dx, fall.dy); gl.uniform1f(meteor.u('glow'), Math.sin(clamp(fall.t / .9) * Math.PI)); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.useProgram(stars.p); shapes.forEach((b, j) => attr(stars, 's' + j, b, 3)); attr(stars, 'r', extra, 4);
  gl.uniform1fv(stars.u('w'), w); gl.uniform4fv(stars.u('at'), places); gl.uniform2f(stars.u('res'), W, H); gl.uniform2f(stars.u('mouse'), mouse.x, mouse.y); const d = new Date(), min = d.getMinutes() + d.getSeconds() / 60; gl.uniform2f(stars.u('hands'), (d.getHours() % 12 + min / 60) / 12 * TAU, min / 60 * TAU);
  gl.uniform1f(stars.u('t'), time); gl.uniform1f(stars.u('px'), px); gl.uniform1f(stars.u('birth'), calm ? 1 : clamp(born / 2.6)); gl.uniform1f(stars.u('mixing'), mixing); gl.uniform1f(stars.u('fade'), 1 - .8 * clamp((scrollY - (faq.offsetTop - innerHeight)) / (innerHeight * .5))); gl.drawArrays(gl.POINTS, 0, N);
}
let loop = 0;
function frame(ms) {
  loop = 0; const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; goal = where();
  if (calm) { now = Math.round(goal); time = 4; mouse.x = 9; } else {
    const e = 1 - Math.exp(-dt * 6); now += (goal - now) * e; time += dt; born += dt; mouse.x += (mouse.tx - mouse.x) * e; mouse.y += (mouse.ty - mouse.y) * e; mouse.sx += ((mouse.tx < 8 ? mouse.tx : 0) - mouse.sx) * e * .4; mouse.sy += ((mouse.tx < 8 ? mouse.ty : 0) - mouse.sy) * e * .4;
    if (fall) { fall.t += dt; fall.x += fall.dx * dt; fall.y += fall.dy * dt; if (fall.t > .9) { fall = null; nextFall = 4 + Math.random() * 6; } } else if ((nextFall -= dt) < 0) { const a = W / H, side = Math.random() < .5 ? 1 : -1; fall = { x: -side * a * Math.random() * .8, y: .5 + Math.random() * .5, dx: side * 1.5, dy: -.65, t: 0 }; }
  }
  draw(); if (!calm) next();
}
const next = () => { if (!loop && !document.hidden) loop = requestAnimationFrame(frame); };
try { if (!gl) throw Error('нет WebGL'); start(); size(); next(); addEventListener('resize', () => { size(); next(); }); addEventListener('scroll', next, { passive: true }); document.addEventListener('visibilitychange', () => { last = performance.now(); next(); }); } catch (e) { console.warn(e); root.classList.add('nogl'); }
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const x = (e.clientX / innerWidth * 2 - 1) * innerWidth / innerHeight, y = 1 - e.clientY / innerHeight * 2; if (mouse.tx > 8) { mouse.x = x; mouse.y = y; } mouse.tx = x; mouse.ty = y; }, { passive: true });
document.addEventListener('pointerleave', () => mouse.tx = mouse.ty = 9);

// Туманность: один раз рисуем маленькую картинку и растягиваем под небом
(() => {
  const w = 320, h = 180, c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d'), im = c.createImageData(w, h), G = Array.from({ length: 4096 }, rnd);
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), g = (i, j) => G[((i & 63) + (j & 63) * 64)]; return (g(X, Y) * (1 - s) + g(X + 1, Y) * s) * (1 - t) + (g(X, Y + 1) * (1 - s) + g(X + 1, Y + 1) * s) * t; };
  const cloud = (x, y) => { let v = 0, k = .5; for (let i = 0; i < 5; i++) { v += noise(x, y) * k; x = x * 2 + 7; y = y * 2 + 3; k /= 2; } return v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = 1 - y / h, band = Math.exp(-(((v - u * .55 - .2) / .24) ** 2)), n = cloud(u * 7, v * 4), m = Math.max(0, cloud(u * 5 + 20, v * 3 + 9) * 1.9 - .55) * band * n, d = (rnd() - .5) * 1.6; im.data.set([5 + m * 48 + d, 8 + m * 66 + d, 16 + m * 120 + d, 255], (y * w + x) * 4); }
  c.putImageData(im, 0, 0); const back = $('#deep'); back.style.backgroundImage = `url(${c.canvas.toDataURL()})`;
})();

// ---------- Текст ----------
const eyes = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-4% 0px -8%' }); setTimeout(() => texts.forEach(t => eyes.observe(t)), calm ? 0 : 500);
new IntersectionObserver(l => root.classList.toggle('away', !l[0].isIntersecting), { rootMargin: '-45% 0px 0px' }).observe($('#top'));
const PHRASES = ['Аксис, наведи порядок в загрузках', 'Аксис, открой блокнот', 'Аксис, найди файл реферат', 'Аксис, включи песню Imagine', 'Аксис, окно влево', 'Аксис, громкость сорок'], line = $('#phrase');
let which = 0, seen = false; new IntersectionObserver(l => seen = l[0].isIntersecting).observe(line);
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => { for (;;) { await wait(2600); if (calm || !seen || document.hidden) continue; for (let n = line.textContent.length; n >= 7; n--) { line.textContent = PHRASES[which].slice(0, n); await wait(14); } which = (which + 1) % PHRASES.length; for (let n = 7; n <= PHRASES[which].length; n++) { line.textContent = PHRASES[which].slice(0, n); await wait(38); } } })();
const button = $('#motion'); function motion() { root.classList.toggle('still', calm); button.textContent = calm ? 'Включить анимации' : 'Без анимаций'; if (gl) { last = performance.now(); next(); } }
button.onclick = () => { calm = !calm; born = 9; try { localStorage.setItem('axis-motion', calm ? 'off' : 'on'); } catch {} motion(); }; motion();
fetch('download/latest.json').then(r => r.json()).then(i => { $('#get').href = i.url ?? 'download/' + i.file; $('#meta').textContent = `Версия ${i.version}, ${Math.round(i.size / 1e6)} МБ. Windows 10 и 11`; $('#sha').textContent = i.sha256; $('#cmd').textContent = 'Get-FileHash ' + i.file; }).catch(() => {});
