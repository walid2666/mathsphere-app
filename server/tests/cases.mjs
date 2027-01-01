// Hand-written cases for the engine: each kind of state, each kind of request, and lines of steps that are right or wrong. `node tests/cases.mjs`
import { judge, audit, model, unused } from '../engine.js'; import { integrals, measured } from '../curve.js';
const miss = []; let n = 0;
const J = (name, vs, given, want, exp) => { n++; const r = judge({ vars: Object.entries(vs).map(([v, is]) => ({ v, is })), given, want: want.map((w, i) => ({ ref: String(i + 1), e: w[0], v: w[1] })) }), got = r.state + ':' + r.want.map(w => w.k).join(','); if (got !== exp) miss.push(`${name}: ${got}, expected ${exp}`); };
// "check" as the real model wrote it on 2026-12-31 (90 problems): joined lines, missing "let", pairs, names of events. Read rightly, and a wrong value in the same words is never called right
const M = (name, text, exp) => { n++; const m = model(text), r = m && judge(m), got = r ? r.state + ':' + r.want.map(w => w.k).join(',') : 'null'; if (got !== exp) miss.push(`${name}: ${got}, expected ${exp}`); };
M('stops','let L, W: length. L*W = 48. 2*(L+W) = 28. want 1: L -> 8; 6','valid:ok');
M('semicolons','let a, s: count; a = s + 4; s * a = 96; want 1: a -> 12; want 2: s -> 8','valid:ok,ok');
M('semicolons wrong','let a, s: count; a = s + 4; s * a = 96; want 1: a -> 13; want 2: s -> 8','wrong:wrong,ok');
M('no let','x*(x+4) = 96; want 1: x -> -12; 8','valid:ok');
M('pair','2*(L + W) = 28\nL*W = 48\nwant 1: L, W -> 8, 6','valid:ok,ok');
M('pair none','let a, b: length\na*b = 60\n2*(a+b) = 28\nwant 1: a, b -> none','valid:ok,ok');
M('pair in brackets','let m, n: real\nm + n = 5\nm - n = 1\nwant 1: (m, n) -> (3, 2)','valid:ok,ok');
M('pair wrong','let m, n: real\nm + n = 5\nm - n = 1\nwant 1: (m, n) -> (4, 2)','wrong:wrong,ok');
M('and','x - y = 1\nx + y = 5\nwant 1: x -> 3 & y -> 2','valid:ok,ok');
M('free with numbers','let x, y: free\nx + y = 5\nx - y = 1\nwant 1: x -> 3\nwant 1: y -> 2','valid:ok,ok');
M('free, log','let x: free\nx > 2\nlog(x-2)/log(2) + log(x+2)/log(2) = 5\nwant 1: x -> 6','valid:ok');
M('free stays free','let x: free\nwant 1: D(x^3, x, x) -> 3*x^2','valid:ok');
M('both in one','let a, b: count\na + b = 5\na - b = 1\nwant 1: a -> 3; 2','valid:ok');
M('one of two is wrong','let a, b: count\na + b = 5\na - b = 1\nwant 1: a -> 2','wrong:wrong');
M('events','P(A) = 0.5\nP(B) = 0.4\nP(A and B) = 0.2\nwant 1: P(A or B) -> 0.7','valid:ok');
M('events wrong','P(A) = 0.5\nP(B) = 0.4\nP(A and B) = 0.2\nwant 1: P(A or B) -> 0.9','wrong:wrong');
M('events impossible','P(A) = 0.5\nP(B) = 0.4\nP(A and B) = 0.45\nwant 1: P(A or B) -> 0.45','impossible:formal');
M('kinds on one line','let PA: prob, PB: prob\nPA = 0.5\nPB = 1 - PA\nwant 1: PB -> 0.5','valid:ok');
M('units','d = 150 km; v = 60 km/h; want 1: d/v -> 2.5','valid:ok');
M('names with spaces','let x: length\nsquare side = 24\n0 < x < 12\nwant 1: ARGMAX(x*(24-2*x)^2, x, 0, 12) -> 4','valid:ok');
M('own letters beside','let a: length\nlet x: length\nlet V: volume\nV = x*(a - 2*x)^2\n0 < x < a/2\na = 24\nwant 1: ARGMAX(x*(24 - 2*x)^2, x, 0, 12) -> 4','valid:ok');
M('letter e','let e: length\ne * 2 = 3 * 4\nchord(3 + 4, 5)\nwant 1: e -> 6','valid:ok');
M('cos = 2','let t: real\n9^2 = 3^2 + 4^2 + 2*3*4*cos(t)\nwant 1: t -> none','valid:ok');
M('cos = 2 claimed','let t: real\n9^2 = 3^2 + 4^2 + 2*3*4*cos(t)\nwant 1: t -> 48','none:none');
M('abs','let x: free; abs(2*x - 3) + 5 = 2; want 1: x -> none','valid:ok');
M('change','let a, d: count\na = 243\na + d = 222\nwant 1: a + 4*d -> 159','valid:ok');
M('people','let a, d: count\na = 5\na + d = 2\nwant 1: d -> -3','impossible:formal');
{ const U = (name, p, t, exp) => { n++; const g = unused(p, t).join(); if (g !== exp) miss.push(`${name}: ${g}, expected ${exp}`); };
  U('mm', 'مستطيل مساحته ٤٨ سم² ومحيطه ٢٨ سم. أوجد بعديه بالمليمتر.', 'l*w = 4800\n2*(l+w) = 280', ''); U('spaces', 'μ = 25 000، x̅ = 27 000 و S = 5 000.', 'mu = 25000\nx = 27000\nS = 5000', ''); U('percent', 'أضف 1% ثم 3.5%', 'a = 1.01*b*0.035', '');
  U('left out', 'مساحته ٤٨ سم² وكتلته ٩ جم', 'A = 48', '9'); U('one unit', 'طوله ٤٨ سم وعرضه ٥ سم', 'a = 480\nb = 5', '48');
  n++; if (audit([{ t: '', m: 'ط² − ١٤ط + ٤٨ = ٠' }, { t: '', m: 'ط = ٨ أو ط = ٦' }]).bad.length) miss.push('ط unknown'); n++; if (audit([{ t: '', m: '٩ط = ٣٠' }]).bad.length !== 1) miss.push('ط = π'); }
J('ref circle',{s:'length',r:'length',E:'length'},['s=8','2*r=8*sqrt(3)/3','3*4=2*E','chord(7,r)'],[['E','6']],'impossible:formal');
J('sum',{a:'real',b:'real'},['a+b=10','a-b=2'],[['a*b','24']],'valid:ok');
J('sum wrong',{a:'real',b:'real'},['a+b=10','a-b=2'],[['a*b','25']],'wrong:wrong');
J('quad miss',{x:'real'},['x^2=9'],[['x','3']],'wrong:more');
J('quad len',{x:'length'},['x^2=9'],[['x','3']],'valid:ok');
J('quad both len',{x:'length'},['x^2=9'],[['x','3;-3']],'wrong:extra');
J('double',{x:'real'},['x^2-6*x+9=0'],[['x','3']],'valid:ok');
J('trig',{x:'real'},['2*sin(x*deg)=1','0<=x<360'],[['x','30;150']],'valid:ok');
J('trig miss',{x:'real'},['2*sin(x*deg)=1','0<=x<360'],[['x','30']],'wrong:more');
J('nonlin',{x:'length',y:'length'},['x*y=48','2*(x+y)=28'],[['max(x,y)','8'],['min(x,y)','6']],'valid:ok,ok');
J('under',{x:'length',y:'length'},['x*y=48'],[['x','8']],'lack:lack');
J('under fixed',{x:'real',y:'real',z:'real'},['x+y+z=9','z=2'],[['x+y','7']],'valid:ok');
J('tri bad',{A:'area'},['tri(3,4,9)','A=1'],[['A','1']],'impossible:formal');
J('tri ok',{A:'area'},['tri(3,4,5)','A=sqrt(6*3*2*1)'],[['A','6']],'valid:ok');
J('prob bad',{p:'prob',q:'real'},['p=1.4','q=1-p'],[['q','-0.4']],'impossible:formal');
J('parallel',{x:'real',y:'real'},['x+y=5','x+y=7'],[['x','1']],'none:none');
J('contradiction',{x:'real'},['x=5','x=7'],[['x','5']],'none:none');
J('none',{x:'real'},['2*x+3=2*x+5'],[['x','none']],'valid:ok');
J('int',{x:'free'},[],[['D(x^3*exp(x),x,x)','3*x^2*exp(x)+x^3*exp(x)']],'valid:ok');
J('int2',{x:'free'},[],[['D(x^3,x,x)','2*x^2']],'wrong:wrong');
J('defint',{},[],[['I(x^2,x,0,3)','9']],'valid:ok');
J('lim',{},[],[['L(sin(3*x)/x,x,0)','3']],'valid:ok');
J('liminf',{},[],[['L((3*x^2+1)/(x^2-5),x,inf)','3']],'valid:ok');
J('ineq',{x:'free'},[],[['x^2-4<0','x>-2 & x<2']],'valid:ok');
J('ineq bad',{x:'free'},[],[['-2*x<6','x<-3']],'wrong:wrong');
J('ineq closed',{x:'free'},[],[['x^2-5*x+6>=0','x<=2 | x>=3']],'valid:ok');
J('ineq closed bad',{x:'free'},[],[['x^2-5*x+6>=0','x<2 | x>3']],'wrong:wrong');
J('box max',{V:'volume',x:'length'},['x=ARGMAX(4*(12-t)^2*t,t,0,12)','V=4*(12-x)^2*x'],[['x','4'],['V','1024']],'valid:ok,ok');
J('identity',{x:'free'},[],[['cos(x)^4-sin(x)^4','1-2*sin(x)^2']],'valid:ok');
J('statics',{T:'force',W:'real',a:'real'},['W=10','T*cos(30*deg)=a','T*sin(30*deg)=W'],[['T','20'],['a','10*sqrt(3)']],'valid:ok,ok');
J('stats',{},[],[['sd(8,9,7,6,5)','sqrt(2)'],['median(3,1,2)','2']],'valid:ok,ok');
J('count',{n:'count'},['3*n=10'],[['n','10/3']],'impossible:formal');
J('exp',{x:'real'},['2^x=32'],[['x','5']],'valid:ok');
J('rounded',{x:'real'},['x=sqrt(2)'],[['x','1.41']],'valid:ok');
J('identity given',{a:'free',b:'free'},[],[['(a+b)^2','a^2+2*a*b+b^2']],'valid:ok');
J('nCr',{},[],[['nCr(13,5)','1287']],'valid:ok');
J('abs',{x:'real'},['abs(x-1)=3'],[['x','4;-2']],'valid:ok');
J('sys3',{x:'real',y:'real',z:'real'},['x+y+z=6','2*x-y+z=3','x+2*y-z=2'],[['x','1'],['y','2'],['z','3']],'valid:ok,ok,ok');
M('unknown function','let x: real\nD(f, x) = 6*x + 2\nf(0) = 1\nwant 1: f(3) -> 34','open:');M('unknown function, by its integral','let x: real\nD(f, x) = 6*x + 2\nf(0) = 1\nwant 1: 1 + I(6*x + 2, x, 0, 3) -> 34','valid:ok');
// a missing datum: "lack" is right without it, refuted with it, and the value is confirmed only with it
J("cloth lack",{p:"money",q:"money"},["18*p+12*q=1590"],[["p",'lack']],'valid:ok');J("cloth guessed",{p:"money",q:"money"},["18*p+12*q=1590"],[["p","53"]],'lack:lack');J("cloth given",{p:"money",q:"money"},["18*p+12*q=1590", "q=53"],[["p","53"]],'valid:ok');J("cloth known",{p:"money",q:"money"},["18*p+12*q=1590", "q=53"],[["p",'lack']],'wrong:known');
J("rectangle lack",{x:"length",y:"length"},["x*y=48"],[["x",'lack']],'valid:ok');J("rectangle guessed",{x:"length",y:"length"},["x*y=48"],[["x","8"]],'lack:lack');J("rectangle given",{x:"length",y:"length"},["x*y=48", "y=6"],[["x","8"]],'valid:ok');J("rectangle known",{x:"length",y:"length"},["x*y=48", "y=6"],[["x",'lack']],'wrong:known');
J("triangle side lack",{c:"length",t:"angle"},["c^2=100-96*cos(t)"],[["c",'lack']],'valid:ok');J("triangle side guessed",{c:"length",t:"angle"},["c^2=100-96*cos(t)"],[["c","10"]],'lack:lack');J("triangle side given",{c:"length",t:"angle"},["c^2=100-96*cos(t)", "t=90*pi/180"],[["c","10"]],'valid:ok');J("triangle side known",{c:"length",t:"angle"},["c^2=100-96*cos(t)", "t=90*pi/180"],[["c",'lack']],'wrong:known');
J("mean lack",{a:"real",b:"real"},["(4+a+b+9)/4=7"],[["a",'lack']],'valid:ok');J("mean guessed",{a:"real",b:"real"},["(4+a+b+9)/4=7"],[["a","7"]],'lack:lack');J("mean given",{a:"real",b:"real"},["(4+a+b+9)/4=7", "b=8"],[["a","7"]],'valid:ok');J("mean known",{a:"real",b:"real"},["(4+a+b+9)/4=7", "b=8"],[["a",'lack']],'wrong:known');
J("union lack",{u:"prob",i:"prob"},["u=0.5+0.4-i"],[["u",'lack']],'open:open');J("union guessed",{u:"prob",i:"prob"},["u=0.5+0.4-i"],[["u","0.7"]],'open:open');J("union given",{u:"prob",i:"prob"},["u=0.5+0.4-i", "i=0.2"],[["u","0.7"]],'valid:ok');J("union known",{u:"prob",i:"prob"},["u=0.5+0.4-i", "i=0.2"],[["u",'lack']],'wrong:known');
J("force lack",{F:"pos",a:"pos",m:"pos"},["F=m*a", "a=3"],[["F",'lack']],'valid:ok');J("force guessed",{F:"pos",a:"pos",m:"pos"},["F=m*a", "a=3"],[["F","12"]],'lack:lack');J("force given",{F:"pos",a:"pos",m:"pos"},["F=m*a", "a=3", "m=4"],[["F","12"]],'valid:ok');J("force known",{F:"pos",a:"pos",m:"pos"},["F=m*a", "a=3", "m=4"],[["F",'lack']],'wrong:known');
J("sequence lack",{a:"real",d:"real"},["a+4*d=17"],[["a",'lack']],'valid:ok');J("sequence guessed",{a:"real",d:"real"},["a+4*d=17"],[["a","5"]],'lack:lack');J("sequence given",{a:"real",d:"real"},["a+4*d=17", "d=3"],[["a","5"]],'valid:ok');J("sequence known",{a:"real",d:"real"},["a+4*d=17", "d=3"],[["a",'lack']],'wrong:known');
J("line lack",{m:"real",k:"real"},["5=2*m+k"],[["m",'lack']],'valid:ok');J("line guessed",{m:"real",k:"real"},["5=2*m+k"],[["m","2"]],'lack:lack');J("line given",{m:"real",k:"real"},["5=2*m+k", "k=1"],[["m","2"]],'valid:ok');J("line known",{m:"real",k:"real"},["5=2*m+k", "k=1"],[["m",'lack']],'wrong:known');
J("constant of integration lack",{C:"real",y:"real"},["y=4+C"],[["y",'lack']],'valid:ok');J("constant of integration guessed",{C:"real",y:"real"},["y=4+C"],[["y","7"]],'lack:lack');J("constant of integration given",{C:"real",y:"real"},["y=4+C", "C=3"],[["y","7"]],'valid:ok');J("constant of integration known",{C:"real",y:"real"},["y=4+C", "C=3"],[["y",'lack']],'wrong:known');
// lines of steps: right ones are never flagged, wrong ones always
const right = ['8 m = 800 cm','3t = 12\nt = 4','٣ × ٤ = ١٢ سم²','V = 1/3 × π × 6² × 8 = 96π ≈ 301.59 cm³','2 1/2 = 5/2','sin 30° = 1/2','5! = 120','50% = 0.5','1,250 + 250 = 1500','(2)/(3) + (1)/(6) = (5)/(6)','x = −3 = −3','7/3 = 2.33','√(9 + 16) = 5','2³ = 8','جا ٣٠° = ١/٢'], wrong = ['3 × 4 = 13','٣ × ٤ = ١١ سم²','√(9 + 16) = 7','V = 1/3 × π × 6² × 8 = 90π','sin 30° = √3/2','x = 12 − 5 = 6','(2)/(3) + (1)/(6) = (3)/(9)','2³ = 6','0.5 × 9.8 = 4.8 N','7/3 = 2.34'];
for (const m of right) { n++; if (audit([{ m }]).bad.length) miss.push('false alarm: ' + m); } for (const m of wrong) { n++; if (!audit([{ m }]).bad.length) miss.push('missed: ' + m); }
// integrals that are written with their value, and what a region holds, worked out from the problem alone (Walid, 2027-01-01: a second reader of the numbers)
const good = ['A = ∫_2^5 (1 − (x−3)²/(x−1)) dx = 15/2 − 8 ln 2 ≈ 1.955', 'V = π ∫₀⁴ x dx\n= 8π وحدة مكعبة', 'A = ∫_0^π sin x dx = [−cos x]_0^π = 2', 'A = ∫_{−1}^{3} (2x + 3 − x²) dx = 32/3 ≈ 10.67', '∫_1^e (1/x) dx = 1', '∫_0^(π/2) cos²x dx = π/4', '∫_0^4 √y dy = 16/3', '∫_٠^٢ (س) دس = [س²/٢]_٠^٢ = ٤/٢ = ٢', '∫_0^a x dx = a²/2'], off = ['A = ∫_2^5 (1 − (x−3)²/(x−1)) dx = 15/2 − 4 ln 2', '∫_0^1 x² dx = 1/2', 'V = π ∫_0^4 x dx = 9π', 'V = π ∫_0^4 x dx\n= 8π\n= 24π', '∫_0^4 √y dy ≈ 5.4'];
for (const m of good) { n++; if (integrals([{ m }]).bad.length) miss.push('integral, false alarm: ' + m); } for (const m of off) { n++; if (!integrals([{ m }]).bad.length) miss.push('integral, missed: ' + m); }
for (const [q, k, v] of [['أوجد مساحة المنطقة المحصورة بين المنحنيين y = x² و y = 2x + 3', 'area', 32 / 3], ['أوجد حجم الجسم الناشئ من دوران المنطقة المحصورة بين y = x² و y = 2x دورة كاملة حول محور الصادات', 'vol', 8 * Math.PI / 3], ['Find the area of the region bounded by y = √x, the x-axis and x = 4', 'area', 16 / 3], ['أوجد مساحة مثلث قاعدته 6 وارتفاعه 4', '', 0]]) { n++; const r = measured(q); if (v ? !r || Math.abs(r[k] - v) > 1e-3 : r) miss.push('measured: ' + q + ' ' + JSON.stringify(r)); }
export { n, miss };
if (process.argv[1] === import.meta.filename) { console.log(`cases ${n}, failed ${miss.length}`); miss.forEach(m => console.log('  ' + m)); process.exit(miss.length ? 1 : 0); }
