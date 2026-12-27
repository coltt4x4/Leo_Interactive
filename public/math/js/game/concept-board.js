// Visual teaching aids for the non-column-arithmetic question families.
// These are read-only diagrams derived from the currently displayed question.
import { el, sv } from '../core/dom.js';
import { t, resolve } from '../core/i18n.js';
import { renderVisual } from '../activities/visuals.js';

const m=(key,params={})=>({key:'concept.'+key,params});
const tr=(key,params={})=>t('concept.'+key,params);
const data=q=>({...q.data,...q.prompt,...q.prompt?.params});
const compare=(a,b)=>a>b?'>':a<b?'<':'=';
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const formatTime=(h,min)=>((h%12)||12)+':'+String(min).padStart(2,'0');
const fromMinutes=n=>formatTime(Math.floor(n/60),n%60);
const titles={
 'q.count':'count','q.howManyDots':'count','q.readNumber':'digits','q.matchPairs':'match',
 'q.compareGroups':'compareGroups','q.compareLengths':'length','q.nextInPattern':'pattern','q.skipCount':'pattern','q.ruleSequence':'pattern','q.sortSmallToLarge':'sort',
 'q.whichGreater':'compareDigits','q.whichGreaterDec':'compareDigits',
 'q.whatNumber':'baseTen','q.howManyTens':'baseTen','q.howManyOnes':'baseTen','q.digitInPlace':'place','q.digitInDecimal':'place',
 'q.oddOrEven':'pairs','q.primeOrComposite':'factors','q.isFactor':'testFactors','q.isMultiple':'testMultiples','q.roundTo':'round',
 'q.evaluate':'operations','q.totalInArray':'array','q.howManyRows':'array','q.howManyCols':'array',
 'q.shadedFraction':'fraction','q.pointOnLine':'fractionLine','q.equivalent':'equivalent','q.whichFractionGreater':'compareFractions',
 'q.nameShape':'shape','q.classifyShape':'shape','q.shapesToMake':'compose','q.angleType':'angles','q.measureAngle':'protractor','q.symmetryQuestion':'symmetry',
 'q.areaOf':'area','q.perimeterOf':'perimeter','q.plotPoint':'coordinates','q.coordinatesOf':'coordinates','q.howManyCubes':'volume',
 'q.convertUnits':'conversion','q.howMuchMoney':'money','q.whatTime':'clock','q.setClock':'clock','q.elapsedBetween':'elapsed',
 'q.graphValue':'graph','q.scaledGraphValue':'graph','q.graphDifference':'graph','q.graphMost':'graph','wp.fractionLeft':'paint'
};
export function conceptBoardFor(q){
 const key=titles[q.prompt?.key];if(!key)return null;
 return {title:m(key),concept:q,notes:q.steps,hintNotes:q.steps.slice(0,1)};
}

const block=(...children)=>el('div',{class:'concept-visual'},children);
const line=(...children)=>el('div',{class:'concept-line'},children);
const tile=(text,kind='')=>el('span',{class:'concept-tile '+kind},String(text));
const tag=(text)=>el('span',{class:'concept-caption'},text);
const eq=(...children)=>el('div',{class:'concept-equation'},children.map(x=>x?.nodeType?x:el('span',{},String(x))));
const outcome=(text,hint)=>tile(hint?'?':text,hint?'pending':'solution');
const frac=(n,d)=>el('span',{class:'board-fraction','aria-label':n+' / '+d},el('span',{},n),el('span',{},d));
function dots(n,shown=n,extraFrom=Infinity,emoji='●'){
 return el('div',{class:'concept-dots'},Array.from({length:n},(_,i)=>el('span',{class:'concept-dot'+(i>=extraFrom?' extra':'')},i<shown?String(i+1):emoji)));
}
function fractionBar(n,d,showLabels=false,paint=false){
 return el('div',{class:'concept-fractionbar',role:'img','aria-label':tr(paint?'paintBar':'fractionBar',{n,d}),style:'grid-template-columns:repeat('+d+',minmax(0,1fr))'},
 Array.from({length:d},(_,i)=>el('span',{class:i<n?'filled':'empty'},showLabels?String(i+1):' ')));
}
function numberLine(low,mid,high,n,hint,answer){
 const pos=(n-low)/(high-low)*100;
 const track=el('div',{class:'concept-numberline'},
 el('div',{class:'concept-track'}),
 ...[[low,0],[mid,50],[high,100]].map(([v,p])=>el('span',{class:'concept-tick',style:'left:'+p+'%'},el('i'),el('span',{},v))),
 el('span',{class:'concept-marker',style:'left:'+pos+'%'},el('span',{},n),el('i')),
 ...(!hint?[el('span',{class:'concept-target',style:'left:'+(answer===low?0:100)+'%'},'★')]:[]));
 return track;
}
function stepSequence(seq,delta,hint,answer){
 const nodes=[];
 seq.forEach((n,i)=>{if(i)nodes.push(el('span',{class:'concept-jump'},(delta>=0?'+':'')+delta+' →'));nodes.push(tile(n));});
 nodes.push(el('span',{class:'concept-jump'},(delta>=0?'+':'')+delta+' →'),outcome(answer,hint));
 return line(...nodes);
}
function placeTable(rows,headers,highlight){
 const table=el('table',{class:'concept-place-table','aria-label':tr('place')});
 if(headers?.length)table.append(el('thead',{},el('tr',{},headers.map((h,i)=>el('th',{class:i===highlight?'active':''},h)))));
 const body=el('tbody');
 for(const row of rows)body.append(el('tr',{},row.map((n,i)=>el('td',{class:i===highlight?'active':''},n))));
 table.append(body);return table;
}
function grid(rows,cols,perimeter=false){
 const cells=[];
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)cells.push(el('span',{class:'concept-cell'+(perimeter?' perimeter':'') ,style:perimeter?'border-top-width:'+(r===0?4:1)+'px;border-bottom-width:'+(r===rows-1?4:1)+'px;border-left-width:'+(c===0?4:1)+'px;border-right-width:'+(c===cols-1?4:1)+'px':''},perimeter?'':String(r*cols+c+1)));
 return el('div',{class:'concept-grid',style:'grid-template-columns:repeat('+cols+',minmax(0,1fr))',role:'img','aria-label':tr('gridLabel',{rows,cols})},cells);
}
function diagram(kind,p){const result=renderVisual(kind,p);return el('div',{class:'concept-diagram'},result);}
function corners(shape,hint){
 const coords={triangle:[[100,20],[180,170],[20,170]],square:[[30,30],[170,30],[170,170],[30,170]],rectangle:[[15,55],[185,55],[185,145],[15,145]],hexagon:[[100,15],[175,57],[175,143],[100,185],[25,143],[25,57]],rhombus:[[100,15],[180,100],[100,185],[20,100]],'triangle-right':[[30,30],[30,170],[170,170]],'triangle-equi':[[100,20],[180,170],[20,170]],trapezoid:[[60,40],[140,40],[185,160],[15,160]],parallelogram:[[55,40],[185,40],[145,160],[15,160]]};
 const shapeSvg=renderVisual('shape',{shape});const vertices=coords[shape]||[];
 vertices.forEach(([x,y],i)=>{shapeSvg.append(sv('circle',{cx:x,cy:y,r:9,fill:'#fffdf5',stroke:'#c77729','stroke-width':2}),sv('text',{x,y:y+4,'text-anchor':'middle','font-size':11,'font-weight':'700',fill:'#78430f'},String(i+1)));});
 return block(el('div',{class:'concept-diagram'},shapeSvg),line(tag(tr('cornerCount')),outcome(vertices.length,hint)));
}
function fractionLine(p,hint){
 const max=Math.max(1,Math.ceil(p.num/p.den)),width=420,pad=30, y=70,dx=(width-pad*2)/(max*p.den);
 const svg=renderVisual('numline',{den:p.den,num:p.num,max});
 const count=hint?Math.min(1,p.num):p.num;
 for(let i=0;i<count;i++){const x=pad+i*dx;svg.append(sv('path',{d:'M'+x+' '+(y-7)+' Q'+(x+dx/2)+' '+(y-34)+' '+(x+dx)+' '+(y-7),stroke:'#247756','stroke-width':2.5,fill:'none'}));}
 return block(el('div',{class:'concept-diagram'},svg),eq(tag(tr('eachJump')),frac(1,p.den)),eq(frac(hint?'?':p.num,p.den)));
}
function coordinate(p,q,hint){
 const pt=q.prompt.key==='q.plotPoint'?{x:p.x,y:p.y,label:'P'}:q.visual.points.find(z=>z.label===p.label);
 const max=q.visual.max,cell=30,pad=34;
 const svg=renderVisual('coords',{points:[pt],max});
 const originX=pad+cell/2,originY=pad+max*cell+cell/2,x=originX+pt.x*cell,y=originY-pt.y*cell;
 svg.append(sv('path',{d:'M'+originX+' '+originY+' H'+x,fill:'none',stroke:'#238153','stroke-width':4,'stroke-dasharray':'6 4'}),
 sv('circle',{cx:originX,cy:originY,r:5,fill:'#247756'}));
 if(!hint||q.prompt.key==='q.plotPoint')svg.append(sv('path',{d:'M'+x+' '+originY+' V'+y,fill:'none',stroke:'#bb6e24','stroke-width':4,'stroke-dasharray':'6 4'}));
 return block(el('div',{class:'concept-diagram'},svg),line(tile(tr('across',{x:pt.x}),'active'),tile(hint&&q.prompt.key==='q.coordinatesOf'?tr('upUnknown'):tr('up',{y:pt.y}),'orange')),eq('(',pt.x,',',hint&&q.prompt.key==='q.coordinatesOf'?'?':pt.y,')'));
}
function graph(p,k,hint){
 const g=p.graph,max=Math.max(...g.values)/g.scale;
 const selected=k==='q.graphMost'?[]:[p.index-1,...(p.index2?[p.index2-1]:[])];
 const win=g.values.indexOf(Math.max(...g.values));
 const rows=g.values.map((v,i)=>{const n=v/g.scale,highlight=selected.includes(i)||(!hint&&k==='q.graphMost'&&i===win);
 const bar=el('div',{class:'concept-graphbar',style:'grid-template-columns:repeat('+max+',minmax(0,1fr))'},
 Array.from({length:max},(_,j)=>el('span',{class:j<n?'filled':'empty'},j<n&&g.picture?g.cats[i]:' ')));
 return el('div',{class:'concept-graphrow'+(highlight?' selected':'')},tag((i+1)+' '+g.cats[i]),bar,tag(hint&&highlight?'?':String(v)));
 });
 let ans=k==='q.graphMost'?g.cats[win]:k==='q.graphDifference'?g.values[p.index-1]-g.values[p.index2-1]:g.values[p.index-1];
 const equation=k==='q.graphMost'?eq(tag(tr('largestBar')),outcome(ans,hint)):k==='q.graphDifference'?eq(g.values[p.index-1],'−',g.values[p.index2-1],'=',outcome(ans,hint)):eq(g.values[p.index-1]/g.scale,'×',g.scale,'=',outcome(ans,hint));
 return block(tag(tr('graphScale',{scale:g.scale})),el('div',{class:'concept-graph'},rows),equation);
}
function elapsed(p,hint){
 const start=(p.h1%12)*60+p.m1,end=(p.h2%12)*60+p.m2,duration=(end-start+720)%720;
 const times=[];for(let i=0;i<=duration;i+=15){if(i)times.push(el('span',{class:'concept-jump'},'+15 →'));times.push(tile(fromMinutes(start+i),i===0?'active':i===duration?'orange':''));if(hint&&i===15&&duration>15){times.push(el('span',{class:'concept-jump'},'… →'),tile(fromMinutes(start+duration),'orange'));break;}}
 return block(line(...times),eq(duration/15,'×',15,'=',outcome(duration,hint),tag(tr('minutes'))));
}

export function renderConcept(q,hint){
 const p=data(q),k=q.prompt.key,a=q.answer;
 switch(k){
 case 'q.count':case 'q.howManyDots':{
  const n=p.n;return block(dots(n,hint?Math.min(3,n):n),eq(tag(tr('countTotal')),outcome(n,hint)));
 }
 case 'q.readNumber':return block(line(...String(p.n).split('').map(v=>tile(v,'active'))),eq(tag(tr('readTogether')),outcome(p.n,hint)));
 case 'q.matchPairs':return block(...p.pairs.map((pair,i)=>line(dots(pair.dots,hint&&i!==0?0:pair.dots),el('span',{class:'concept-jump'},'→'),tile(hint&&i!==0?'?':pair.n,'active'))));
 case 'q.compareGroups':{const matched=Math.min(p.a,p.b);return block(line(tag(t('v.groupA')),dots(p.a,p.a,matched)),line(tag(t('v.groupB')),dots(p.b,p.b,matched)),eq(p.a,outcome(compare(p.a,p.b),hint),p.b));}
 case 'q.compareLengths':{const unit=t(p.unit),max=Math.max(p.a,p.b);return block(...[p.a,p.b].map((n,i)=>el('div',{class:'concept-lengthrow'},tag(i===0?'A':'B'),el('div',{class:'concept-lengthtrack'},el('div',{class:'concept-lengthfill',style:'width:'+(n/max*100)+'%'},n+' '+unit)))),eq(p.a,outcome(compare(p.a,p.b),hint),p.b),eq(tag(tr('difference')),outcome(Math.abs(p.a-p.b),hint),unit));}
 case 'q.nextInPattern':case 'q.skipCount':case 'q.ruleSequence':{const s=Array.isArray(p.seq)?p.seq:p.seq.split(',').map(Number),delta=s[1]-s[0];return block(stepSequence(s,delta,hint,a));}
 case 'q.sortSmallToLarge':{const sorted=p.items.slice().sort((x,y)=>x.v-y.v);return block(el('div',{class:'concept-sort'},sorted.map((v,i)=>el('div',{},el('span',{class:'concept-size',style:'--s:'+v.v},' '),tag(hint&&i>0?'?':resolve(v.label))))),eq(tag(tr('smallToLarge')),hint?'?':'✓'));}
 case 'q.whichGreater':case 'q.whichGreaterDec':{const aa=String(p.a),bb=String(p.b),dec=k==='q.whichGreaterDec';const digits=Math.max((aa.split('.')[1]||'').length,(bb.split('.')[1]||'').length);const whole=Math.max(aa.split('.')[0].length,bb.split('.')[0].length);const x=(dec?Number(p.a).toFixed(digits):aa).padStart(whole+(dec?digits+1:0),' '),y=(dec?Number(p.b).toFixed(digits):bb).padStart(whole+(dec?digits+1:0),' ');const first=[...x].findIndex((z,i)=>Number(z)!==Number(y[i])&&z!==y[i]);return block(placeTable([[...x],[...y]],null,first),eq(p.a,outcome(compare(Number(p.a),Number(p.b)),hint),p.b));}
 case 'q.whatNumber':case 'q.howManyTens':case 'q.howManyOnes':return block(line(tag(tr('tensRods')),el('div',{class:'concept-rods'},Array.from({length:p.tens},(_,i)=>el('span',{class:'concept-rod'},'10')))),line(tag(tr('onesCubes')),dots(p.ones,hint?0:p.ones)),eq(p.tens,'×',10,'+',p.ones,'=',outcome(p.tens*10+p.ones,hint)),...(k==='q.whatNumber'?[]:[eq(tag(k==='q.howManyTens'?tr('tensRods'):tr('onesCubes')),outcome(a,hint))]));
 case 'q.digitInPlace':{const headers=['board.hundreds','board.tens','board.ones'].map(k=>t(k)),index=['hundreds','tens','ones'].indexOf(p.placeKey.split('.')[1]);return block(placeTable([[...String(p.n)]],headers,index),eq(tag(t(p.placeKey)),outcome(a,hint)));}
 case 'q.digitInDecimal':{const [whole,decimal]=String(p.value).split('.'),heads=[...Array.from({length:whole.length},()=>''),'.',...['board.tenths','board.hundredths','board.thousandths'].slice(0,decimal.length).map(tk=>t(tk))],index=whole.length+1+['tenths','hundredths','thousandths'].indexOf(p.placeKey.split('.')[1]);return block(placeTable([[...whole,'.',...decimal]],heads,index),eq(tag(t(p.placeKey)),outcome(a,hint)));}
 case 'q.oddOrEven':{const n=p.n%10;return block(line(tag(tr('lastDigit')),tile(n,'active')),el('div',{class:'concept-pairs'},Array.from({length:Math.ceil(n/2)},(_,i)=>el('span',{class:'concept-pair'+(i===Math.floor(n/2)&&n%2?' extra':'')},i*2+2<=n?'● ●':'●'))),eq(tag(tr('unpaired')),outcome(n%2,hint)));}
 case 'q.primeOrComposite':{const pairs=[];for(let i=1;i*i<=p.n;i++)if(p.n%i===0)pairs.push([i,p.n/i]);return block(...(hint?pairs.slice(0,1):pairs).map(([i,j])=>eq(i,'×',j,'=',p.n)),...(hint&&p.n>2?[eq(p.n,'÷',2,'=',Math.floor(p.n/2),tag(tr('remainder')),p.n%2)]:[]),eq(tag(tr('factorPairs')),outcome(pairs.length,hint)),eq(outcome(t('opt.'+a),hint)));}
 case 'q.isFactor':case 'q.isMultiple':{const factor=k==='q.isFactor';return block(...q.options.map((o,i)=>{const n=Number(o.value),x=factor?p.n:n,y=factor?n:p.n,r=x%y;return eq(x,'÷',y,'=',tile(hint&&i>0?'?':Math.floor(x/y)),tag(tr('remainder')),tile(hint&&i>0?'?':r,r===0&&(!hint||i===0)?'solution':''));}));}
 case 'q.roundTo':{const low=Math.floor(p.n/p.place)*p.place,high=low+p.place,mid=low+p.place/2;return block(numberLine(low,mid,high,p.n,hint,a),eq(tag(tr('nearest')),outcome(a,hint)));}
 case 'q.evaluate':{const [x,y,z]=p.expr.match(/\d+/g).map(Number),par=p.expr.startsWith('('),plus=p.expr.includes('+');const active=par?x+' + '+y:plus?y+' × '+z:x+' × '+y;
 const result=par?(x+y)+' × '+z:plus?x+' + '+y*z:x*y+' − '+z;return block(eq(p.expr),eq(tag(tr('firstOperation')),tile(active,'active')),eq(result,'=',outcome(a,hint)));}
 case 'q.totalInArray':case 'q.howManyRows':case 'q.howManyCols':return block(tag(tr('gridLabel',{rows:p.rows,cols:p.cols})),grid(p.rows,p.cols),eq(p.rows,'×',p.cols,'=',outcome(p.rows*p.cols,hint)),...(k==='q.totalInArray'?[]:[eq(tag(k==='q.howManyRows'?tr('rows'):tr('columns')),outcome(a,hint))]));
 case 'q.shadedFraction':return block(fractionBar(p.num,p.den,!hint),eq(tag(tr('shaded')),frac(hint?'?':p.num,p.den)),eq(tag(tr('wholeParts')),p.den));
 case 'q.pointOnLine':return fractionLine(p,hint);
 case 'q.equivalent':{const top=p.c==='?',factor=top?p.d/p.b:p.c/p.a;return block(eq(frac(p.a,p.b),tile('×'+factor,'active'),'→',frac(top?(hint?'?':p.a*factor):p.c,top?p.d:(hint?'?':p.b*factor))),eq(tag(tr('sameMultiplier')),factor));}
 case 'q.whichFractionGreater':{const [n1,d1]=p.a.split('/').map(Number),[n2,d2]=p.b.split('/').map(Number),den=d1*d2/gcd(d1,d2),u=n1*den/d1,v=n2*den/d2;return block(eq(frac(n1,d1),'=',frac(u,den)),fractionBar(u,den),eq(frac(n2,d2),'=',frac(v,den)),fractionBar(v,den),eq(frac(u,den),outcome(compare(u,v),hint),frac(v,den)));}
 case 'q.nameShape':case 'q.classifyShape':return corners(p.shape,hint);
 case 'q.shapesToMake':return block(diagram('shapeCompose',q.visual),line(...Array.from({length:p.parts},(_,i)=>tile(hint&&i>0?'●':i+1,'active'))),eq(tag(tr('pieces')),outcome(p.parts,hint)));
 case 'q.angleType':return block(el('div',{class:'concept-side-by-side'},block(diagram('angle',{deg:90}),tag('90°')),block(diagram('angle',{deg:p.deg}),tag(tr('givenAngle')))),eq(hint?'?':p.deg+'°',outcome(compare(p.deg,90),hint),'90°'));
 case 'q.measureAngle':return block(diagram('angle',{deg:p.deg,protractor:true}),eq(tile('5°','active'),'×',hint?'?':p.deg/5,'=',outcome(p.deg+'°',hint)));
 case 'q.symmetryQuestion':{const svg=renderVisual('shape',{shape:p.shape});if(hint||a==='yes')svg.append(sv('line',{x1:100,y1:15,x2:100,y2:185,stroke:'#c77729','stroke-width':3,'stroke-dasharray':'6 4'}));return block(el('div',{class:'concept-diagram'},svg),eq(tag(tr('foldLine')),outcome(a==='yes'?tr('yes'):tr('no'),hint)));}
 case 'q.areaOf':case 'q.perimeterOf':{const per=k==='q.perimeterOf';return block(tag(p.w+' × '+p.h),grid(p.h,p.w,per),per?eq(p.w,'+',p.h,'+',p.w,'+',p.h,'=',outcome(a,hint)):eq(p.w,'×',p.h,'=',outcome(a,hint)));}
 case 'q.plotPoint':case 'q.coordinatesOf':return coordinate(p,q,hint);
 case 'q.howManyCubes':return block(tag(tr('oneLayer')),grid(p.w,p.l),line(...Array.from({length:p.h},(_,i)=>tile(tr('layer',{n:i+1}),'active'))),eq(p.l,'×',p.w,'×',p.h,'=',outcome(a,hint)));
 case 'q.convertUnits':{const factor={'ft:in':12,'yd:ft':3,'cm:mm':10,'m:cm':100,'lb:oz':16,'L:mL':1000}[p.from+':'+p.to];return block(eq(1,t(p.fromKey),'=',factor,t(p.toKey)),line(...Array.from({length:p.n},()=>tile(factor,'active'))),eq(p.n,'×',factor,'=',outcome(a,hint),t(p.toKey)));}
 case 'q.howMuchMoney':{const coins=[...p.coins].sort((a,b)=>b-a);return block(line(...coins.map(v=>el('span',{class:'concept-coin'},v+'¢'))),eq(...coins.flatMap((v,i)=>i?['+',v]:[v]),'=',outcome(a,hint),'¢'));}
 case 'q.whatTime':case 'q.setClock':{const n=p.m/5;return block(diagram('clock',{h:p.h,m:k==='q.setClock'&&hint?0:p.m}),line(...Array.from({length:n+1},(_,i)=>tile(i*5,i===n?'orange':''))),eq(n,'×',5,'=',outcome(p.m,hint)),eq(tag(tr('time')),outcome(formatTime(p.h,p.m),hint)));}
 case 'q.elapsedBetween':return elapsed(p,hint);
 case 'q.graphValue':case 'q.scaledGraphValue':case 'q.graphDifference':case 'q.graphMost':return graph(p,k,hint);
 case 'wp.fractionLeft':return block(fractionBar(p.eaten,p.den,true,true),eq(tag(tr('painted')),frac(p.eaten,p.den)),eq(p.den,'−',p.eaten,'=',outcome(p.den-p.eaten,hint)),eq(tag(tr('unpainted')),frac(hint?'?':p.den-p.eaten,p.den)));
 default:return null;
 }
}
