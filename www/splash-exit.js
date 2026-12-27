/* How the opening screen goes away (Walid 2026-12-27: six ways, a random one each time, none twice before all six were seen):
   cubes, a rain of numbers, the gold solid, a curve with the area under it, compasses, a golden spiral.
   The opening screen is frozen, turned into one picture and drawn on a see-through WebGL canvas over the app.
   run() answers false when anything is missing or slow (no WebGL, reduced motion...), and home.js uses its plain fade. */
(function () {
  'use strict';
  const WAIT = 700;                    // longest wait for the picture, in ms
  const KEY = 'mwk.spexit';
  const SIGNS = '0123456789+−×÷=√π∑∞%∫xyΔ٣٥٧٩<>∠';      // 32 signs, 8 in a row

  /* every fx() answers a premultiplied colour: alpha 0 shows the app underneath */
  const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p*.5+.5; v.y = 1.-v.y; gl_Position = vec4(p,0.,1.); }`;
  const HEAD = `
precision highp float;
varying vec2 v;
uniform sampler2D uSplash, uSigns;
uniform float uTime, uEnd, uTall;
const vec3 GOLD = vec3(.91,.74,.42);
const float TAU = 6.28318;
vec3 splashAt(vec2 q){ return texture2D(uSplash, clamp(vec2(q.x, q.y/uTall),0.,1.)).rgb; }
float hash(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
float ease(float k){ k = clamp(k,0.,1.); return k*k*(3.-2.*k); }
float line(float d, float w){ return smoothstep(w, w*.35, abs(d)); }
`;
  const MAIN = `
void main(){
  vec4 c = uTime <= 0. ? vec4(splashAt(vec2(v.x, v.y*uTall)),1.) : clamp(fx(),0.,1.);
  gl_FragColor = vec4(c.rgb, max(c.a, max(c.r, max(c.g, c.b))));
}`;
  const DIGITS = `
/* a rain of numbers and signs eats the splash */
vec4 fx(){
  float n = 15., k = uTime/uEnd;
  vec2 q = vec2(v.x, v.y*uTall), g = vec2(q.x*n, q.y*n/1.25), id = floor(g), in_ = fract(g);
  float rows = uTall*n/1.25, lag = hash(vec2(id.x,3.))*.25, rush = 1.+hash(vec2(id.x,8.))*.25;
  float head = (k*1.24-lag)*rush*(rows+17.)-1., age = head-id.y;
  if (age < 0.) return vec4(splashAt(q),1.);
  float len = 8.+hash(vec2(id.x,5.))*5., f = clamp(age/len,0.,1.);
  float flick = floor(uTime*(5.+9.*hash(id))+hash(id*1.7)*9.);
  float sign_ = floor(hash(id+flick*7.3)*31.99);
  vec2 cell = vec2(mod(sign_,8.), floor(sign_/8.));
  float ink = texture2D(uSigns, (cell+clamp(in_,.02,.98))/vec2(8.,4.)).r;
  vec3 was = splashAt((id+.5)/vec2(n,n/1.25));
  vec3 tint = mix(GOLD, was*1.5+.12, .35);
  float head_ = exp(-age*1.1);
  vec3 col = tint*ink*(1.-smoothstep(.45,1.,f))*1.05 + vec3(1.,.95,.82)*ink*head_;
  return vec4(col + GOLD*.22*head_, 1.-smoothstep(.30,1.,f));
}`;
  const SOLID = `
/* the gold solid of the splash grows as a frame, and we fly through one of its faces */
vec4 fx(){
  vec2 q = vec2(v.x, v.y*uTall), start = vec2(.5,.375*uTall), mid = vec2(.5,.5*uTall);
  float k = uTime/uEnd, pop = ease(k/.36), fly = pow(clamp((k-.34)/.66,0.,1.),3.3);
  vec2 c = mix(start, mid, ease((k-.25)/.5));
  float size = mix(.02,.33,pop)*(1.+fly*13.);
  vec2 p = (q-c)/size;
  /* turn so that at the end one face looks straight at us */
  float a = (1.-ease(k/.86))*3.6, b = (1.-ease(k/.86))*-2.1;
  mat3 ry = mat3(cos(a),0.,-sin(a), 0.,1.,0., sin(a),0.,cos(a));
  mat3 rx = mat3(1.,0.,0., 0.,cos(b),sin(b), 0.,-sin(b),cos(b));
  mat3 r = ry*rx;
  vec3 ro = vec3(p,4.), rd = vec3(-p*.13,-1.);          /* a little perspective */
  float near = -1e3, second = -1e3, far = 1e3, far2 = 1e3; vec3 nn = vec3(0.,0.,1.);
  for (int i = 0; i < 12; i++) {
    float fi = float(i), s = fi < 6. ? 1. : -1., j = fi < 6. ? fi : fi-6.;
    vec3 n = j < .5 ? vec3(0.,0.,1.) : vec3(.894427*cos((j-1.)*1.256637), .894427*sin((j-1.)*1.256637), .447214);
    n = r*(n*s);
    float dn = dot(rd,n), h = (1.-dot(ro,n))/dn;
    if (dn < 0.) { if (h > near) { second = near; near = h; nn = n; } else second = max(second,h); }
    else { if (h < far) { far2 = far; far = h; } else far2 = min(far2,h); }
  }
  float zoom = 1.+.5*fly;
  vec3 out_ = splashAt(c+(q-c)/zoom)*(1.-.55*pop);
  float gap = far-near;
  if (gap < 0.) return vec4(out_ + GOLD*.45*pop*exp(gap*5.)*(1.-fly),1.);
  float edge = min(near-second, gap*1.6), hid = far2-far;
  vec3 hit = ro+rd*near;
  float lit = .35+.65*max(0.,dot(nn,normalize(vec3(-.45,-.6,.75))));
  float shine = pow(max(0.,dot(nn,normalize(vec3(-.2,-.35,1.)))),14.);
  float w = .15*(1.-.35*fly);
  float bar = smoothstep(w,w*.82,edge), rib = smoothstep(.09,.05,hid)*(1.-bar)*(1.-ease(k*1.5-.3));
  /* the faces are glass: only a little shade and shine over the app */
  vec4 glass = vec4(vec3(.9,.95,1.)*shine*.22*(1.-fly), .28*(1.-ease(k*1.3-.2)));
  glass = mix(glass, vec4(GOLD*.45,1.), rib*.8);
  float ridge = smoothstep(w,0.,edge);
  vec3 metal = mix(vec3(.30,.19,.06), vec3(1.,.86,.55), lit*(.55+.45*ridge)) + shine*.35;
  return mix(glass, vec4(metal,1.), bar);
}`;
  const PLOT = `
/* a curve is drawn on graph paper, and the area under it is the app */
float curve(float x, float t){
  float k = t/uEnd, rise = ease((k-.20)/.80);
  float amp = .20*ease(k/.22)*(1.-rise*rise*.6);
  return mix(.13, uTall+.32, pow(rise,1.25)) + amp*sin(x*TAU*1.25-t*5.2) + amp*.32*sin(x*TAU*2.6+t*3.4);
}
vec4 fx(){
  vec2 q = vec2(v.x, v.y*uTall); float up = uTall-q.y, k = uTime/uEnd;
  float drawn = ease(k/.24)*1.08, seen = step(q.x,drawn);
  float bars = 16., mid = (floor(q.x*bars)+.5)/bars, smooth_ = ease((k-.42)/.26);
  float y = curve(q.x,uTime), top = mix(curve(mid,uTime), y, smooth_);
  /* the bars stand up one after the other */
  top *= mix(ease((k*1.9-.18-mid*.42)/.34),1.,smooth_);
  float slope = (curve(q.x+.004,uTime)-curve(q.x-.004,uTime))/.008;
  float d = (up-y)/sqrt(1.+slope*slope);
  float show = ease(k/.16)*(1.-ease((k-.72)/.28));
  vec2 g = abs(fract(vec2(q.x,up)*10.+.5)-.5)/10., big = abs(fract(vec2(q.x,up)*2.+.5)-.5)/2.;
  float grid = (line(min(g.x,g.y),.0022)*.16 + line(min(big.x,big.y),.003)*.26)*show;
  bool under = up < top;
  vec3 col = under ? vec3(0.) : splashAt(q)*(1.-.35*show); float al = under ? 0. : 1.;
  col += GOLD*grid*(under ? .35 : 1.);
  if (under) {
    float side = abs(fract(q.x*bars+.5)-.5)/bars;
    col += GOLD*(line(side,.003)*.55+.10)*(1.-smooth_)*show + GOLD*.16*exp(-(top-up)*9.)*show;
  } else if (up < top+.004) col += GOLD*(1.-smooth_);
  float on = seen*(1.-ease((k-.93)/.07));
  vec4 c = mix(vec4(col,al), vec4(1.,.90,.66,1.), line(d,.0085)*on);
  c.rgb += GOLD*exp(-abs(d)*34.)*.65*on;
  float tip = length(vec2(q.x-min(drawn,1.), up-curve(min(drawn,1.),uTime)));
  c.rgb += vec3(1.,.93,.75)*exp(-tip*42.)*1.2*(1.-ease((k-.2)/.1));
  return c;
}`;
  const COMPASS = `
/* a pair of compasses draws a circle; the part it has passed opens like a slice of pie */
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
vec4 fx(){
  vec2 q = vec2(v.x, v.y*uTall), c = vec2(.5,.5*uTall), p = q-c;
  float k = uTime/uEnd, turn = ease((k-.06)/.50), open = pow(clamp((k-.56)/.44,0.,1.),2.3);
  float R = .36*(1.+.02*sin(open*3.14159)) + open*(length(c)*1.12-.36), r = length(p);
  float a = atan(p.x,-p.y); a = a < 0. ? a+TAU : a;       /* from the top, clockwise */
  float now = turn*TAU, show = ease(k/.08), leave = 1.-ease((k-.56)/.12);
  bool passed = a < now || turn >= 1.;
  bool inside = r < R && passed;
  vec4 col = inside ? vec4(0.) : vec4(splashAt(q)*(1.-.45*show),1.);
  /* protractor marks around the circle */
  float deg = a/TAU*72., m = abs(fract(deg+.5)-.5)/72.*TAU*r, big = step(abs(mod(floor(deg+.5),6.)),.5);
  float tick = line(m,.0032)*step(R+.022,r)*step(r,R+.042+.024*big);
  col.rgb += GOLD*tick*(passed ? 1. : .28)*show*(1.-open*.6);
  /* the thin guide, the drawn circle, and the slice's two straight sides */
  col.rgb += GOLD*line(r-R,.0025)*.25*show;
  if (passed) { col = mix(col, vec4(1.,.88,.60,1.), line(r-R,.0085)); col.rgb += GOLD*exp(-abs(r-R)*32.)*.5; }
  vec2 dir = vec2(sin(now),-cos(now)), tip = dir*R;
  float still = 1.-step(1.,turn);
  col = mix(col, vec4(GOLD,1.), line(seg(p,vec2(0.),vec2(0.,-R)),.004)*still*show);
  /* the compasses: two legs that meet above the page */
  vec2 hinge = tip*.5+vec2(0.,-.34)+vec2(dir.x*.02,0.);
  vec2 lift = vec2(0.,-.9)*(1.-ease(k/.10)) + vec2(0.,-1.5)*ease((k-.57)/.16);
  vec2 pc = p-lift;
  float legA = seg(pc,vec2(0.),hinge), legB = seg(pc,tip,hinge);
  float shade = seg(pc-vec2(.022,.03),vec2(0.),hinge); shade = min(shade, seg(pc-vec2(.022,.03),tip,hinge));
  col = mix(col, vec4(0.,0.,0.,1.), .45*smoothstep(.03,.0,shade));
  float ta = clamp(length(pc)/length(hinge),0.,1.), tb = clamp(length(pc-tip)/length(hinge-tip),0.,1.);
  float wa = mix(.003,.0135,smoothstep(0.,.35,ta)), wb = mix(.003,.0135,smoothstep(0.,.35,tb));
  vec3 steel = mix(vec3(.45,.47,.52), vec3(.96,.97,1.), smoothstep(wa,0.,legA));
  col = mix(col, vec4(steel,1.), smoothstep(wa,wa-.003,legA));
  vec3 brass = mix(vec3(.42,.28,.10), vec3(1.,.88,.58), smoothstep(wb,0.,legB));
  col = mix(col, vec4(brass,1.), smoothstep(wb,wb-.003,legB));
  float knob = length(pc-hinge);
  col = mix(col, vec4(mix(vec3(1.,.90,.62),vec3(.45,.30,.10),smoothstep(0.,.034,length(pc-hinge+vec2(.008,.010)))),1.), smoothstep(.032,.029,knob));
  float cap = seg(pc,hinge+vec2(0.,-.03),hinge+vec2(0.,-.075));
  col = mix(col, vec4(mix(vec3(1.,.88,.58),vec3(.42,.28,.10),smoothstep(0.,.012,cap)),1.), smoothstep(.012,.009,cap));
  col.rgb += vec3(1.,.93,.75)*exp(-length(p-tip)*48.)*still*show;
  return col;
}`;
  const SPIRAL = `
/* a golden spiral winds out of the middle */
vec4 fx(){
  vec2 q = vec2(v.x, v.y*uTall), c = vec2(.5,.5*uTall), p = q-c;
  float k = uTime/uEnd, r = max(length(p),.0008), grow = .19;             /* close to the golden spiral, two turns of it */
  float go = ease(k*.96+.02), spin = k*k*2.2;
  float turns = atan(p.y,p.x)/TAU - log(r)*grow*1.75 + spin;
  float s = fract(turns);
  float w = clamp(go*1.2 - r*.62*(1.-go), 0., 1.);
  float px = r*TAU/sqrt(1.+pow(TAU*grow*1.75,2.));                          /* how wide one turn is on the screen */
  float e = min(s, abs(s-w))*px; e = min(e, (1.-s)*px);
  float tw = go*go*1.3*exp(-r*1.2);
  vec2 bent = mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*p;
  vec3 a = splashAt(clamp(c+bent*(1.+.25*go),vec2(0.),vec2(1.,uTall)))*(1.-.45*go);
  bool in_ = s < w;
  float live = step(.001,w)*(1.-step(.999,w))*smoothstep(0.,.08,k);
  vec4 col = in_ ? vec4(0.,0.,0.,.35*exp(-e*22.)*live) : vec4(a*(1.-.35*exp(-e*16.)*live),1.);
  float th = .0025+.0075*min(1.,r*2.2);
  col = mix(col, vec4(mix(vec3(.80,.58,.24),vec3(1.,.93,.72),smoothstep(th,0.,e)),1.), smoothstep(th,th*.6,e)*live);
  col.rgb += GOLD*exp(-e*38.)*.38*live;
  col.rgb += vec3(1.,.9,.65)*exp(-r*26.)*(1.-ease(k*1.8))*smoothstep(0.,.06,k)*.9;
  return col;
}`;
  /* the picture is a wall of cubes; each one turns, and its next side is open to the app */
  const CUBE_VERT = `
precision highp float;
attribute vec3 aPos; attribute vec3 aNormal; attribute vec2 aMid; attribute vec2 aUv; attribute float aFace;
uniform float uTime, uEnd, uTall, uSize;
varying vec2 vUv, vIn; varying float vFace, vLit, vShine;
void main(){
  vec2 mid = aMid;
  float k = uTime/uEnd, wait = (mid.x*.45 + mid.y/uTall)/1.45*.50;
  float g = clamp((k-.03-wait)/.45,0.,1.), t = g*g*(3.-2.*g);
  float a = -t*1.570796, up = sin(g*3.14159);
  mat3 r = mat3(cos(a),0.,-sin(a), 0.,1.,0., sin(a),0.,cos(a));
  float tip = up*.42; mat3 rx = mat3(1.,0.,0., 0.,cos(tip),sin(tip), 0.,-sin(tip),cos(tip));
  vec3 p = rx*(r*(aPos*uSize*(1.-.16*up)));
  p.z += up*.30 - uSize*.5;                    /* at rest the front side is exactly on the screen */
  p.xy += mid;
  vec3 n = rx*(r*aNormal);
  float still = 1.-smoothstep(0.,.12,up);
  vLit = mix(.40+.75*max(0.,dot(n,normalize(vec3(-.35,-.45,.85)))), 1., still);
  vShine = pow(max(0.,dot(n,normalize(vec3(-.5,-.25,.85)))),30.)*(1.-still);
  vUv = aUv; vIn = aPos.xy*step(.5,abs(aNormal.z)) + aPos.zy*step(.5,abs(aNormal.x)) + aPos.xz*step(.5,abs(aNormal.y));
  vFace = aFace;
  float w = 1.-p.z*.62; vec2 c = vec2(.5,.5*uTall);
  vec2 s = (p.xy-c)*vec2(2.,-2./uTall);
  gl_Position = vec4(s, -p.z*.8*w, w);
}`;
  const CUBE_FRAG = `
precision highp float;
uniform sampler2D uSplash; uniform float uTime, uEnd;
varying vec2 vUv, vIn; varying float vFace, vLit, vShine;
void main(){
  float rim = .5-max(abs(vIn.x),abs(vIn.y)), k = uTime/uEnd;
  float show = smoothstep(0.,.10,k)*(1.-smoothstep(.84,1.,k));
  /* the app's side is a window in a gold frame */
  vec4 c = vFace < .5 ? vec4(texture2D(uSplash,clamp(vUv,0.,1.)).rgb,1.) : vFace < 1.5 ? vec4(0.,0.,0.,1.-clamp(vLit,0.,1.)) : vec4(.62,.44,.18,1.);
  c.rgb = c.rgb*vLit + vec3(1.,.93,.78)*vShine*.22;
  c = mix(c, vec4(vec3(.95,.77,.43)*(.45+.7*vLit),1.), smoothstep(.035,.018,rim)*show*.85);
  c = clamp(c,0.,1.);
  gl_FragColor = vec4(c.rgb, max(c.a, max(c.r, max(c.g, c.b))));
}`;
  const STYLES = [
    { name: 'cubes', end: 1.8, cubes: true }, { name: 'digits', end: 1.8, src: DIGITS }, { name: 'solid', end: 1.8, src: SOLID },
    { name: 'plot', end: 1.8, src: PLOT }, { name: 'compass', end: 1.9, src: COMPASS }, { name: 'spiral', end: 1.7, src: SPIRAL }
  ];
  /* one corner = position, normal, cube centre, picture place, side (0 splash, 1 app, 2 gold) */
  function cubeWall(tall) {
    const cols = 5, size = 1 / cols, rows = Math.ceil(tall / size), y0 = (tall - rows * size) / 2, out = [];
    const sides = [[[0, 0, 1], [1, 0, 0], 0], [[1, 0, 0], [0, 0, -1], 1], [[-1, 0, 0], [0, 0, 1], 2], [[0, 0, -1], [-1, 0, 0], 2]]
      .map(([n, right, face]) => [n, right, [0, 1, 0], face])
      .concat([[[0, 1, 0], [1, 0, 0], [0, 0, -1], 2], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 2]]);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const mx = (i + .5) * size, my = y0 + (j + .5) * size;
      for (const [n, right, down, face] of sides)
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
          const pos = n.map((x, d) => (x + right[d] * a + down[d] * b) / 2);
          out.push(...pos, ...n, mx, my, mx + a * size / 2, (my + b * size / 2) / tall, face);
        }
    }
    return { data: new Float32Array(out), size };
  }
  function signSheet() {
    const c = document.createElement('canvas'), n = 64; c.width = n * 8; c.height = n * 4;
    const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 50px system-ui, Arial, sans-serif';
    [...SIGNS].forEach((g, i) => x.fillText(g, (i % 8 + .5) * n, (Math.floor(i / 8) + .54) * n, n * .9));
    return c;
  }

  /* ---------- the picture ---------- */
  /* Copies the frozen screen. Every element carries its own computed style, because a page opened from the phone's files
     may not read its stylesheets. The 3D canvas can't be copied that way: it is drawn first, under the text. */
  async function photograph(sp, hero) {
    const W = sp.clientWidth, H = sp.clientHeight, from = [sp, ...sp.querySelectorAll('*')];
    const copy = sp.cloneNode(true), to = [copy, ...copy.querySelectorAll('*')], gone = [];
    from.forEach((e, i) => {
      if (e.tagName === 'CANVAS') { gone.push(to[i]); return; }
      const s = getComputedStyle(e); let css = '';
      for (const k of s) if (!/^(animation|transition)/.test(k)) css += k + ':' + s.getPropertyValue(k) + ';';
      to[i].setAttribute('style', css + 'animation:none;transition:none');
    });
    gone.forEach(c => c.remove());
    if (hero) copy.style.background = 'none';
    Object.assign(copy.style, { position: 'absolute', left: '0', top: '0', right: 'auto', bottom: 'auto', width: W + 'px', height: H + 'px', opacity: '1' });
    const svg = async node => {
      const xml = new XMLSerializer().serializeToString(node), pic = new Image();
      pic.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><foreignObject x="0" y="0" width="100%" height="100%">' + xml + '</foreignObject></svg>');
      await pic.decode(); return pic;
    };
    const jobs = [svg(copy)];
    if (hero) { const back = document.createElement('div'); back.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;background:' + getComputedStyle(sp).background; jobs.push(svg(back)); }
    const [front, back] = await Promise.all(jobs);
    const d = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas');
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    const x = cv.getContext('2d', { willReadFrequently: true });
    if (back) {
      x.drawImage(back, 0, 0, cv.width, cv.height);
      const a = sp.getBoundingClientRect(), b = hero.canvas.getBoundingClientRect();
      hero.draw(); // a WebGL picture can only be read right after it is drawn
      x.drawImage(hero.canvas, (b.left - a.left) * d, (b.top - a.top) * d, b.width * d, b.height * d);
    }
    x.drawImage(front, 0, 0, cv.width, cv.height);
    // an empty or unreadable picture must never replace the screen
    if (x.getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data[3] < 250) throw new Error('empty picture');
    return cv;
  }

  /* ---------- drawing ---------- */
  function engine(style) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:201;pointer-events:none;display:block';
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: !!style.cubes });
    if (!gl) throw new Error('no webgl');
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, style.cubes ? CUBE_VERT : VERT], [gl.FRAGMENT_SHADER, style.cubes ? CUBE_FRAG : HEAD + style.src + MAIN]].forEach(([type, src]) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('shader ' + gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const U = n => gl.getUniformLocation(prog, n), uTime = U('uTime');
    const texture = (unit, pic) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
      [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']].forEach(([k, val]) => gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[val]));
    };
    const buffer = (data, list, stride) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      let at = 0; list.forEach(([n, size]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, at * 4); at += size; });
    };
    gl.uniform1f(U('uEnd'), style.end); gl.uniform1i(U('uSplash'), 0);
    if (style.src === DIGITS) { texture(1, signSheet()); gl.uniform1i(U('uSigns'), 1); }
    let wall = null;
    return {
      canvas,
      load(pic) {
        canvas.width = pic.width; canvas.height = pic.height; gl.viewport(0, 0, pic.width, pic.height);
        const tall = pic.height / pic.width;
        texture(0, pic); gl.uniform1f(U('uTall'), tall);
        if (style.cubes) {
          wall = cubeWall(tall); gl.uniform1f(U('uSize'), wall.size);
          buffer(wall.data, [['aPos', 3], ['aNormal', 3], ['aMid', 2], ['aUv', 2], ['aFace', 1]], 11);
          gl.enable(gl.DEPTH_TEST);
        } else buffer(new Float32Array([-1, -1, 3, -1, -1, 3]), [['p', 2]], 2);
        if (gl.getError()) throw new Error('texture');
      },
      draw(t) {
        gl.uniform1f(uTime, t);
        if (!style.cubes) { gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, wall.data.length / 11);   // no blending: an open side hides the cubes behind it
      },
      free() { canvas.remove(); try { gl.getExtension('WEBGL_lose_context').loseContext(); } catch (e) { /* the browser frees it later */ } }
    };
  }

  /* a shuffled deck, so none comes back before all six have been seen */
  function next() {
    const n = STYLES.length, mix = () => { const d = STYLES.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no storage */ }
    if (!s || !Array.isArray(s.d) || s.d.length !== n || new Set(s.d).size !== n || !s.d.every(x => STYLES[x])) s = { d: mix(), p: 0 };
    if (!(s.p >= 0 && s.p < n)) { const last = s.d[n - 1]; s = { d: mix(), p: 0 }; if (s.d[0] === last) s.d.reverse(); }
    const pick = s.d[s.p]; s.p++;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* no storage */ }
    return pick;
  }

  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let made = null;                     // the engine, built while the opening screen is still standing
  const make = i => { const style = STYLES[i === undefined ? next() : i]; made = { style, gl: engine(style) }; };
  function prepare(i) { if (made || calm()) return; try { make(i); } catch (e) { /* run() will say no */ } }

  /* answers true when the screen has gone, false when home.js should fade it itself */
  async function run(sp, hero) {
    if (calm() || document.hidden || !sp.isConnected) { if (made) made.gl.free(); made = null; return false; }
    let timer = 0;
    try {
      if (!made) make();
      const { style, gl } = made;
      sp.querySelectorAll('*').forEach(e => { e.style.animationPlayState = 'paused'; });
      if (hero) hero.hold();
      const limit = new Promise((_, no) => { timer = setTimeout(() => no(new Error('slow')), WAIT); });
      const pic = await Promise.race([photograph(sp, hero), limit]); clearTimeout(timer);
      if (!sp.isConnected) throw new Error('gone');
      gl.load(pic); gl.draw(0);
      document.body.appendChild(gl.canvas);
      await new Promise((ok, no) => {
        let start = 0;
        const stop = setTimeout(ok, style.end * 1000 + 1200);   // never stay longer, even if frames stop
        const frame = now => {
          try {
            window.MWAct = performance.now();                    // full speed (index.html slows drawing down when nothing is touched)
            if (!start) { start = now; sp.style.display = 'none'; }
            const t = (now - start) / 1000;
            if (t >= style.end) { clearTimeout(stop); ok(); return; }
            gl.draw(Math.max(.0001, t)); requestAnimationFrame(frame);
          } catch (e) { clearTimeout(stop); no(e); }
        };
        requestAnimationFrame(frame);
      });
      gl.free(); made = null;
      return true;
    } catch (e) {
      clearTimeout(timer); if (made) made.gl.free(); made = null; sp.style.display = '';
      return false;
    }
  }

  window.SplashExit = { prepare, run, photograph, engine, STYLES };
})();
