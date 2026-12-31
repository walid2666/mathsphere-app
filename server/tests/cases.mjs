// Hand-written cases for the engine: each kind of state, each kind of request, and lines of steps that are right or wrong. `node tests/cases.mjs`
import { judge, audit } from '../engine.js';
const miss = []; let n = 0;
const J = (name, vs, given, want, exp) => { n++; const r = judge({ vars: Object.entries(vs).map(([v, is]) => ({ v, is })), given, want: want.map((w, i) => ({ ref: String(i + 1), e: w[0], v: w[1] })) }), got = r.state + ':' + r.want.map(w => w.k).join(','); if (got !== exp) miss.push(`${name}: ${got}, expected ${exp}`); };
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
// lines of steps: right ones are never flagged, wrong ones always
const right = ['8 m = 800 cm','3t = 12\nt = 4','٣ × ٤ = ١٢ سم²','V = 1/3 × π × 6² × 8 = 96π ≈ 301.59 cm³','2 1/2 = 5/2','sin 30° = 1/2','5! = 120','50% = 0.5','1,250 + 250 = 1500','(2)/(3) + (1)/(6) = (5)/(6)','x = −3 = −3','7/3 = 2.33','√(9 + 16) = 5','2³ = 8','جا ٣٠° = ١/٢'], wrong = ['3 × 4 = 13','٣ × ٤ = ١١ سم²','√(9 + 16) = 7','V = 1/3 × π × 6² × 8 = 90π','sin 30° = √3/2','x = 12 − 5 = 6','(2)/(3) + (1)/(6) = (3)/(9)','2³ = 6','0.5 × 9.8 = 4.8 N','7/3 = 2.34'];
for (const m of right) { n++; if (audit([{ m }]).bad.length) miss.push('false alarm: ' + m); } for (const m of wrong) { n++; if (!audit([{ m }]).bad.length) miss.push('missed: ' + m); }
export { n, miss };
if (process.argv[1] === import.meta.filename) { console.log(`cases ${n}, failed ${miss.length}`); miss.forEach(m => console.log('  ' + m)); process.exit(miss.length ? 1 : 0); }
