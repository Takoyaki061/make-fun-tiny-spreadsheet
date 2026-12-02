import{mkdirSync as m,readdirSync as r,readFileSync as f,writeFileSync as w}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),e=v=>v&&v.e,th=v=>{if(e(v))throw v;return v},fl=Math.floor;
const isN=v=>typeof v==='number',isS=v=>typeof v==='string',isB=v=>typeof v==='boolean';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let GS;
function parse(src){
 GS=[];const ts=[];let m;TOK.lastIndex=0;
 while(m=TOK.exec(src))ts.push(m);
 let i=0;
 const op=v=>ts[i]?.[5]===v;
 const prim=()=>{const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const s=t[3].replaceAll('$',''),[p,q]=s.split(':'),a=at(p),b=at(q||p),g=['g',a[0],a[1],b[0],b[1],q?0:1];GS.push(g);return g}
  if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const a=[];while(!op(')')){a.push(cmp());if(op(','))i++}i++;return['f',w,a]}return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w]}
  const x=cmp();i++;return x};
 const un=()=>(op('-')||op('+'))?['u',ts[i++][5],un()]:prim();
 const P=o=>o==='^'?5:'*/'.includes(o)?4:'+-'.includes(o)?3:o==='&'?2:'=<><=>='.includes(o)?1:0;
 const cmp=(p=0)=>{let a=un();for(;op('%');i++)a=['p',a];while(P(ts[i]?.[5])>p){const o=ts[i++][5];a=['b',o,a,cmp(P(o))]}return a};
 return cmp();
}
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function toN(v){if(isN(v))return v;if(v===null)return 0;if(e(v))return v;if(isB(v))return+v;const m=NT.exec(v);return m?+m[1]/(m[2]?100:1):E('#VALUE!')}
const toT=v=>isS(v)?v:v===null?'':e(v)?v:isB(v)?v?'TRUE':'FALSE':v===0?'0':''+(+v.toPrecision(15));
function toB(v){if(isB(v))return v;if(e(v))return v;if(v===null)return false;if(isN(v))return v!==0;return{TRUE:true,FALSE:false}[v.toUpperCase()]??E('#VALUE!')}
function ord(a,b){
 if(a===null)a=isN(b)?0:isS(b)?'':false;
 if(b===null)b=isN(a)?0:isS(a)?'':false;
 const r=v=>isN(v)?0:isS(v)?1:2,ra=r(a),rb=r(b);
 if(ra!==rb)return ra<rb?-1:1;
 if(ra===1){a=a.toLowerCase();b=b.toLowerCase()}
 return a<b?-1:a>b?1:0;
}
const fin=x=>isFinite(x)?x:E('#NUM!');
const ck=(a,l,h)=>a.length<l|a.length>h;
function wb(text){
 const cells=new Map(),order=[],fc=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
  if(s[0]==='='){x.a=parse(s.slice(1));x.g=GS;order.push([ref,c,r]);fc.push(r*32+c)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:s==+s?+s:s;
  cells.set(r*32+c,x);
 }
 const reach=(k,u,s)=>{for(const g of cells.get(u).g){
  if(g[5]){const y=g[2]*32+g[1];if(y===k)return 1;const x=cells.get(y);if(x?.a&&!s.has(y)){s.add(y);if(reach(k,y,s))return 1}}
  else for(const f of fc){const c=f%32,r=(f-c)/32;if(c>=g[1]&&c<=g[3]&&r>=g[2]&&r<=g[4]){if(f===k)return 1;if(!s.has(f)){s.add(f);if(reach(k,f,s))return 1}}}}
  return 0};
 const circ=new Set();
 for(const k of fc)if(reach(k,k,new Set))circ.add(k);
 const get=(c,r)=>{const k=r*32+c,x=cells.get(k);if(!x)return null;if(!x.a)return x.v;if(circ.has(k))return E('#CIRC!');if(x.v!==undefined)return x.v;try{x.v=ev(x.a);x.v??=0}catch(v){x.v=v}return x.v};
 const all=n=>{const o=[];for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)o.push(get(c,r));return o};
 const num=a=>Math.trunc(th(toN(ev(a))));
 const tab=(a,i,l,h)=>ck(a,l,h)||a[i][0]!=='g'?0:a[i];
 const nums=a=>a.flatMap(n=>n[0]==='g'?all(n).map(th).filter(isN):th(toN(ev(n))));
 function look(v,l,t){let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||e(x)||typeof x!==typeof v)continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f}
 function side(a,l){if(ck(a,1,2))return E('#VALUE!');const t=th(toT(ev(a[0])));const n=a[1]?num(a[1]):1;if(n<0)return E('#VALUE!');return l?t.slice(0,n):n?t.slice(-n):''}
 function part(a,k){if(ck(a,1,1))return E('#VALUE!');const n=fl(th(toN(ev(a[0]))));if(n<61|n>2958465)return E('#NUM!');return new Date((n-25569)*864e5)['getUTC'+['FullYear','Month','Date'][k]]()+(k==1)}
 const F={
  SUM:a=>fin(nums(a).reduce((s,v)=>s+v,0)),
  AVERAGE:a=>{const x=nums(a);return x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):E('#DIV/0!')},
  MIN:a=>{const x=nums(a);return x.length?Math.min(...x):0},
  MAX:a=>{const x=nums(a);return x.length?Math.max(...x):0},
  COUNT:a=>a.flatMap(x=>x[0]==='g'?all(x).filter(isN):ev(x)).filter(v=>isN(v)||isB(v)||isS(v)&&!e(toN(v))).length,
  IF:a=>ck(a,2,3)?E('#VALUE!'):th(toB(ev(a[0])))?ev(a[1]):a.length===3?ev(a[2]):false,
  VLOOKUP:a=>{const v=ev(a[0]);th(v);if(v===null)return E('#N/A');const q=tab(a,1,3,4);if(!q)return E('#VALUE!');const col=num(a[2]);const ap=a.length===4?th(toB(ev(a[3]))):true;if(col<1|col>q[3]-q[1]+1)return E(col<1?'#VALUE!':'#REF!');const k=look(v,all([0,q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?E('#N/A'):get(q[1]+col-1,q[2]+k)},
  INDEX:a=>{const q=tab(a,0,2,3);if(!q)return E('#VALUE!');let row=num(a[1]);let col=1;if(a.length===3)col=num(a[2]);else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1}return row<1|col<1?E('#VALUE!'):row>q[4]-q[2]+1|col>q[3]-q[1]+1?E('#REF!'):get(q[1]+col-1,q[2]+row-1)},
  MATCH:a=>{const v=ev(a[0]);th(v);if(v===null)return E('#N/A');const q=tab(a,1,2,3);if(!q)return E('#VALUE!');const t=a.length===3?Math.sign(num(a[2])):1;if(q[2]!==q[4]&&q[1]!==q[3])return E('#N/A');const k=look(v,all(q),t);return k<0?E('#N/A'):k+1},
  CONCAT:a=>a.map(x=>x[0]==='g'?all(x).map(v=>th(toT(v))).join(''):th(toT(ev(x)))).join(''),
  LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
  LEN:a=>ck(a,1,1)?E('#VALUE!'):th(toT(ev(a[0]))).length,
  DATE:a=>{if(ck(a,3,3))return E('#VALUE!');const p=a.map(num);if(p[0]<1900|p[0]>9999)return E('#NUM!');const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s<61|s>2958465?E('#NUM!'):s},
  YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2),
 };
 function bi(o,a,b){
  if(o==='&')return th(toT(a))+th(toT(b));
  if(!'+-*/^'.includes(o)){th(a);th(b);const r=ord(a,b);return o==='='?r===0:o==='<>'?r!==0:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0}
  const x=th(toN(a)),y=th(toN(b)),M={'+':x+y,'-':x-y,'*':x*y};
  if(o in M)return fin(M[o]);
  if(o==='/')return y===0?E('#DIV/0!'):fin(x/y);
  if(x===0&&y<=0)return y===0?E('#NUM!'):E('#DIV/0!');
  return fin(Math.pow(x,y));
 }
 function ev(n){
  const k=n[0];
  return k==='l'?n[1]:k==='g'?n[5]?get(n[1],n[2]):E('#VALUE!'):k==='m'?E('#NAME?'):k==='u'?n[1]==='+'?ev(n[2]):-th(toN(ev(n[2])))||0:k==='p'?th(toN(ev(n[1])))/100:k==='f'?F[n[1]]?F[n[1]](n[2]):E('#NAME?'):bi(n[1],ev(n[2]),ev(n[3]));
 }
 const fmt=v=>isN(v)?String(v||0):isS(v)?JSON.stringify(v):isB(v)?v?'TRUE':'FALSE':v.e;
 return order.map(([f,c,r])=>f+'\t'+fmt(get(c,r))+'\n').join('');
}
for(const id of r(I)){const o=O+'/'+id;m(o,{recursive:true});w(o+'/values.txt',wb(f(I+'/'+id+'/workbook.txt','utf8')))}
