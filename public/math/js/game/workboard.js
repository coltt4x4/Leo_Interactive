// Classroom-style arithmetic derived only from the active question.
// The model is pure; mounting a board never checks or records an answer.
import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { R } from '../math/rational.js';
import { conceptBoardFor, renderConcept } from './concept-board.js';

const row=(value,operator='',opts={})=>({value:String(value),operator,...opts});
const dp=v=>(String(v).split('.')[1]||'').length;
const integer=(v,places)=>Math.round(Number(v)*10**places);
const fmt=(v,places=0)=>(v/10**places).toFixed(places);
const digit=(n,i)=>Math.floor(n/10**i)%10;
const msg=(key,params={})=>({key:'board.'+key,params});
const label=(m)=>t(m.key,m.params);
const aligned=(v,places)=>fmt(v,places);
const safe=(...ns)=>ns.every(n=>Number.isFinite(Number(n))&&Number(n)>=0);
const questionData=q=>({...q.data,...q.prompt,...q.prompt?.params});

function column(a,b,subtract){
  const places=Math.max(dp(a),dp(b)),x=integer(a,places),y=integer(b,places);
  const n=Math.max(String(x).length,String(y).length,places+1);
  const value=subtract?x-y:x+y;
  if(!safe(x,y,value))return null;
  const carries=Array(n+1).fill(0),result=[],notes=[];
  for(let i=0;i<n;i++){
    const da=digit(x,i),db=digit(y,i),incoming=carries[i];
    let v=subtract?da-incoming-db:da+db+incoming;
    if(subtract&&v<0){carries[i+1]=1;v+=10;}
    else if(!subtract&&v>=10){carries[i+1]=Math.floor(v/10);v%=10;}
    result.push(v);
    const place=i-places;
    const position=place===0?msg('ones'):place===1?msg('tens'):place===2?msg('hundreds'):place===3?msg('thousands'):place===4?msg('tenThousands'):place===5?msg('hundredThousands'):place===-1?msg('tenths'):place===-2?msg('hundredths'):msg('thousandths');
    if(subtract){
      const top=da-incoming+(carries[i+1]?10:0);
      notes.push(msg(carries[i+1]?'subBorrow':'subColumn',{position:position.key,da,db,incoming,top,borrow:carries[i+1],v,calc:(da+(incoming?' − '+incoming:'')+(carries[i+1]?' + 10':'')+' − '+db+' = '+v)}));
    }else notes.push(msg(carries[i+1]?'addCarry':'addColumn',{position:position.key,da,db,incoming,v,carry:carries[i+1],calc:da+' + '+db+(incoming?' + '+incoming:'')+' = '+(da+db+incoming)}));
  }
  const carryDigits=carries.slice(0,n+1).reverse().map(v=>v?String(v):' ').join('');
  const insertPoint=s=>places?s.slice(0,-places)+' '+s.slice(-places):s;
  const header=[...(subtract||!carries.some(Boolean)?[]:[row(insertPoint(carryDigits),'',{kind:'carry',note:msg('carryRow')})]),row(aligned(x,places)),row(aligned(y,places),subtract?'−':'+')];
  const shown=aligned(value,places);
  // The hint works only the rightmost column; the unrevealed digits are not emitted.
  const mask=shown.replace(/\d/g,'?').slice(0,-1)+String(result[0]);
  const hintHeader=header.filter(r=>r.kind!=='carry');
  return {title:msg(subtract?'subtract':'add'),hintTitle:msg('firstColumn'),rows:[...header,row(shown,'',{line:true,kind:'answer'})],hintRows:[...hintHeader,row(mask,'',{line:true,kind:'pending'})],notes,hintNotes:notes.slice(0,1)};
}

function multiply(a,b){
  const pa=dp(a),pb=dp(b),places=pa+pb,x=integer(a,pa),y=integer(b,pb);
  if(!safe(x,y))return null;
  // Partial products: each digit's place value is multiplied separately,
  // so 67 × 3 yields 7 × 3 = 21 and 60 × 3 = 180.
  const parts=n=>Array.from({length:String(n).length},(_,i)=>digit(n,i)*10**i).filter(Boolean);
  const xs=parts(x),ys=parts(y),ps=[];
  for(const v of (ys.length?ys:[0]))for(const u of (xs.length?xs:[0]))ps.push({u,v,p:u*v});
  const products=ps.map((p,i)=>row(p.p,i===ps.length-1&&ps.length>1?'+':'',{line:i===0,note:msg('product',{a:p.u,b:p.v,p:p.p})}));
  const total=x*y,header=[row(x),row(y,'×')];
  const rows=[...header,...products,row(total,'',{line:true,kind:'answer'})];
  const hintRows=[...header,...products,row('?','',{line:true,kind:'pending'})];
  const notes=places?[msg('decimalProduct',{a,b,x,y}),msg('decimalPoint',{places,total,answer:fmt(total,places)})]:[msg('sumProducts')];
  if(places)rows.push(row(fmt(total,places),'',{kind:'answer',note:msg('restorePoint',{places})}));
  return {title:msg('multiply'),hintTitle:msg('addProducts'),rows,hintRows,notes,hintNotes:places?[notes[0],msg('addProducts')]:[msg('addProducts')]};
}

function divide(a,b){
  if(!safe(a,b)||Number(b)===0||!Number.isInteger(Number(a))||!Number.isInteger(Number(b)))return null;
  a=Number(a);b=Number(b);
  const digits=String(a).split('').map(Number),quotient=Math.floor(a/b);
  let remainder=0,started=false;
  const body=[],notes=[];
  for(let i=0;i<digits.length;i++){
    const current=remainder*10+digits[i],v=Math.floor(current/b);
    remainder=current-v*b;
    if(!v&&!started&&i<digits.length-1)continue;
    started=true;
    const pad=' '.repeat(digits.length-i-1);
    body.push(row(String(current)+pad,'',{note:msg('divideDigit',{current,b,v})}),row(String(v*b)+pad,'−',{note:msg('product',{a:b,b:v,p:v*b})}),row(String(remainder)+pad,'',{line:true,kind:'remainder'}));
    notes.push(msg('bringDown',{current,b,v,remainder}));
  }
  const first=body.slice(0,3);
  return {title:msg('divide'),hintTitle:msg('divisionHint'),rows:[row(quotient,'',{kind:'quotient'}),row(a,b+' ⟌',{line:true}),...body,row(remainder,'',{kind:'answer',note:msg('remainder')})],
    hintRows:[row('?','',{kind:'quotient'}),row(a,b+' ⟌',{line:true}),...first],notes:[...notes,msg('divisionCheck',{a,b,quotient,remainder})],hintNotes:notes.slice(0,1)};
}

// Fractions are displayed as stacked numbers, not as a text-only answer.
const f=(n,d)=>({n,d}), eq=(...values)=>values;
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function fractions(q,p){
  const k=q.prompt.key;
  let values,mid,end,n,d;
  if(k==='q.addUnlikeFrac'||k==='q.addLikeFrac'||k==='q.subLikeFrac'){
    const unlike=k==='q.addUnlikeFrac',n1=p.a,d1=unlike?p.b:p.den,n2=unlike?p.c:p.b,d2=unlike?p.d:p.den;
    d=d1*d2/gcd(d1,d2);const u=n1*d/d1,v=n2*d/d2,op=k==='q.subLikeFrac'?'−':'+';
    n=op==='−'?u-v:u+v;
    values=eq(f(n1,d1),op,f(n2,d2),'=','?');
    mid=eq(f(u,d),op,f(v,d),'=',f(n,d));
    end=R(n,d);
    const hint=eq(f(u,d),op,f(v,d),'=','?');
    return {title:msg('fraction'),equations:[values,mid,...(end.n===n&&end.d===d?[]:[eq(f(n,d),'=',end.d===1?end.n:f(end.n,end.d))])],hintEquations:[values,hint],notes:[msg('commonDen',{d}),msg('numerators')],hintNotes:[msg('commonDen',{d})]};
  }
  if(k==='q.fracTimesFrac'||k==='q.fracTimesWhole'){
    const a=k==='q.fracTimesFrac'?f(p.a,p.b):f(p.num,p.den),b=k==='q.fracTimesFrac'?f(p.c,p.d):f(p.whole,1);
    n=a.n*b.n;d=a.d*b.d;end=R(n,d);
    return {title:msg('fraction'),equations:[eq(a,'×',b,'=','?'),eq(f(a.n+' × '+b.n,a.d+' × '+b.d),'=',f(n,d)),...(end.n===n&&end.d===d?[]:[eq(f(n,d),'=',end.d===1?end.n:f(end.n,end.d))])],hintEquations:[eq(a,'×',b,'=','?'),eq(f(a.n+' × '+b.n,a.d+' × '+b.d),'=','?')],notes:[msg('fractionMultiply')],hintNotes:[msg('fractionMultiply')]};
  }
  if(k==='q.howManyUnitFractions'){
    return {title:msg('fraction'),equations:[eq(p.whole,'÷',f(1,p.den),'=','?'),eq(p.whole,'×',p.den,'=',p.whole*p.den)],hintEquations:[eq(p.whole,'÷',f(1,p.den),'=','?'),eq(p.whole,'×',p.den,'=','?')],notes:[msg('unitFraction',{den:p.den})],hintNotes:[msg('unitFraction',{den:p.den})]};
  }
  return null;
}

export function workboardsFor(q){
  const p=questionData(q),k=q.prompt?.key;
  let boards=[];
  switch(k){
    case 'q.add':case 'q.addDec':boards=[column(p.a,p.b,false)];break;
    case 'q.sub':case 'q.subDec':boards=[column(p.a,p.b,true)];break;
    case 'q.oneMore':boards=[column(p.n,1,false)];break;
    case 'q.oneLess':boards=[column(p.n,1,true)];break;
    case 'q.missingAddend':boards=[column(p.result,p.a,true)];break;
    case 'q.missingSubtrahend':boards=[column(p.a,p.result,true)];break;
    case 'q.mul':case 'q.mulDec':boards=[multiply(p.a,p.b)];break;
    case 'q.div':case 'q.divRemainder':boards=[divide(p.a,p.b)];break;
    case 'q.wpMulPlain':boards=[multiply(p.per,p.groups)];break;
    case 'wp.multiStep':boards=[column(p.a,p.b,true),divide(p.a-p.b,p.c)];break;
    case 'wp.changeFrom':boards=[column(p.paid,p.price,true)];break;
    case 'wp.repeatMeasure':boards=[multiply(p.len,p.times)];break;
    case 'q.combineLengths':boards=[column(p.a,p.b,false)];break;
    default:
      if(p.kind==='add')boards=[column(p.a,p.b,false)];
      else if(p.kind==='sub')boards=[column(p.a,p.b,true)];
      else if(p.kind==='mul')boards=[multiply(p.a,p.b)];
      else if(p.kind==='div')boards=[divide(p.a,p.b)];
      else boards=[fractions(q,p)];
  }
  const written=boards.filter(Boolean);
  if(written.length)return written;
  const concept=conceptBoardFor(q);return concept?[concept]:[];
}

function expression(values){
  return el('div',{class:'board-equation'},values.map(v=>{
    if(typeof v==='object')return el('span',{class:'board-fraction','aria-label':String(v.n)+' / '+String(v.d)},el('span',{},v.n),el('span',{},v.d));
    return el('span',{},String(v));
  }));
}
function makeTable(rows){
  const table=el('table',{class:'board-numbers','aria-label':t('board.calc')});
  const tbody=el('tbody');
  for(const r of rows)tbody.append(el('tr',{class:(r.kind||'')+(r.line?' board-rule':'')},
    el('td',{class:'board-op'},r.operator),
    el('td',{class:'board-number'},r.value),
    el('td',{class:'board-annotation'},r.note?label(r.note):'')));
  table.append(tbody);return table;
}
export function renderWorkboard(q,hint=false){
  const boards=workboardsFor(q);if(!boards.length)return null;
  const panel=el('section',{class:'math-board'+(hint?' math-board-hint':''),'aria-label':t(hint?'board.hint':'board.title')});
  panel.append(el('h3',{},t(hint?'board.hint':'board.title')));
  for(const b of (hint?boards.slice(0,1):boards)){
    const fig=el('figure',{class:'board-figure'},el('figcaption',{},label(b.title)));
    if(b.concept)fig.append(renderConcept(b.concept,hint));
    else if(b.equations)fig.append(el('div',{class:'board-equations'},(hint?b.hintEquations:b.equations).map(expression)));
    else fig.append(makeTable(hint?b.hintRows:b.rows));
    const notes=hint?b.hintNotes:b.notes;
    if(notes?.length)fig.append(el('ol',{class:'board-notes'},notes.map(m=>el('li',{},label(m)))));
    panel.append(fig);
  }
  return panel;
}
