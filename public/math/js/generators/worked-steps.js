// Build a worked solution from the question actually being displayed.
// All explanatory text is represented as localization keys. No new random
// values, state changes, answer submission, network requests or evaluation.
import { R } from '../math/rational.js';
const w=(key,params={})=>({key:'worked.'+key,params});
const math=calc=>w('calculation',{calc});
const time=(h,m)=>h+':'+String(m).padStart(2,'0');
const relation=(a,b)=>a>b?'>':a<b?'<':'=';
const parts=n=>String(n).split('').map((v,i,all)=>Number(v)*10**(all.length-i-1)).filter(Boolean);
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const lcm=(a,b)=>a*b/gcd(a,b);
const fraction=(n,d)=>n+'/'+d;
const fractionSteps=(n,d)=>{
  const simplified=R(n,d), divisor=gcd(n,d);
  return divisor>1?[w('reduceFraction',{n,d,divisor,result:simplified.toString()})]:[];
};
function answerFor(q){
  if(q.activity==='match')return w('matchFinished');
  if(q.activity==='sort')return w('sortFinished');
  const opt=q.options?.find(o=>String(o.value)===String(q.answer));
  if(opt)return w('answer',{answer:typeof opt.label==='object'?opt.label.key:opt.label});
  const a=q.answer;
  if(a&&typeof a==='object'){
    if('q' in a)return w('answerRemainder',{q:a.q,r:a.r});
    if('h' in a)return w('answer',{answer:time(a.h,a.m)});
    if('n' in a)return w('answer',{answer:fraction(a.n,a.d)});
    if('x' in a)return w('answer',{answer:'('+a.x+', '+a.y+')'});
  }
  return w('answer',{answer:String(a)});
}
function count(n){
  return [w('countEach'),n===0?w('noObjects'):w('countSequence',{sequence:Array.from({length:n},(_,i)=>i+1).join(', '),n})];
}
function addSub(a,b,subtract=false){
  a=Number(a);b=Number(b);
  const op=subtract?'−':'+', direction=subtract?'worked.backward':'worked.forward';
  if(b<=10){
    const seq=Array.from({length:b},(_,i)=>a+(subtract?-1:1)*(i+1));
    return [w('startCount',{a,b,direction}),b===0?w('noChange',{a}):w('countMoves',{sequence:seq.join(', ')}),math(a+' '+op+' '+b+' = '+(subtract?a-b:a+b))];
  }
  const p=parts(b);let running=a;
  return [w('splitNumber',{b,parts:p.join(' + ')}),w('applyParts',{a,operation:subtract?'worked.subtract':'worked.add'}),...p.map(x=>{const next=running+(subtract?-x:x),calc=running+' '+op+' '+x+' = '+next;running=next;return math(calc);})];
}
function multiply(a,b){
  if(a<=12 && b<=12){
    return [w('equalGroups',{groups:a,per:b}),math(Array(a).fill(b).join(' + ')+' = '+(a*b))];
  }
  const p=parts(b), pp=p.map(x=>a*x);
  return [w('splitNumber',{b,parts:p.join(' + ')}),w('partialProducts',{a}),...p.map((x,i)=>math(a+' × '+x+' = '+pp[i])),math(pp.join(' + ')+' = '+(a*b))];
}
function divide(a,b){
  const quotient=Math.floor(a/b),r=a%b;
  if(quotient<=12){
    return [w('divideGroups',{a,b}),w('completeGroups',{b,q:quotient,product:b*quotient}),math(a+' − '+b*quotient+' = '+r),w('checkDivision',{b,q:quotient,r,a})];
  }
  let rem=0;
  const steps=[w('longDivision',{a,b})];
  for(const d of String(a)){
    const current=rem*10+Number(d), digit=Math.floor(current/b);
    rem=current-b*digit;
    steps.push(w('divisionDigit',{digitIn:d,current,b,digit,product:digit*b,rem}));
  }
  steps.push(w('checkDivision',{b,q:quotient,r,a}));return steps;
}
function decimal(a,b,op){
  const as=String(a),bs=String(b);
  const pa=(as.split('.')[1]||'').length,pb=(bs.split('.')[1]||'').length;
  const dp=Math.max(pa,pb), factor=10**dp;
  if(op==='×'){
    const x=Math.round(Number(a)*10**pa),y=Math.round(Number(b)*10**pb),product=x*y;
    return [w('decimalRemove',{a,b,x,y}),math(x+' × '+y+' = '+product),w('decimalRestoreProduct',{pa,pb,places:pa+pb,product,result:product/10**(pa+pb)})];
  }
  const x=Math.round(Number(a)*factor),y=Math.round(Number(b)*factor),result=op==='+'?x+y:x-y;
  return [w('decimalAlign',{a,b,factor,x,y}),math(x+' '+op+' '+y+' = '+result),w('decimalRestore',{result,factor,answer:result/factor})];
}
function compareNumbers(a,b,decimalMode=false){
  if(decimalMode){
    const dp=Math.max((String(a).split('.')[1]||'').length,(String(b).split('.')[1]||'').length);
    const scale=10**dp,x=Math.round(Number(a)*scale),y=Math.round(Number(b)*scale);
    return [w('decimalCompare',{a,b,scale,x,y}),math(x+' '+relation(x,y)+' '+y),math(a+' '+relation(Number(a),Number(b))+' '+b)];
  }
  const len=Math.max(String(a).length,String(b).length),x=String(a).padStart(len,'0'),y=String(b).padStart(len,'0'),i=[...x].findIndex((d,j)=>d!==y[j]);
  return [w('comparePlace',{a,b}),i<0?w('sameDigits'):w('firstDifference',{place:10**(len-i-1),a:x[i],b:y[i]}),math(a+' '+relation(a,b)+' '+b)];
}
function pattern(seq){
  const by=seq[1]-seq[0],last=seq[seq.length-1],diffs=seq.slice(1).map((x,i)=>x+' − '+seq[i]+' = '+(x-seq[i]));
  return [w('findDifference'),math(diffs.join('; ')),w('patternRule',{by}),math(last+' + '+by+' = '+(last+by))];
}
function commonFractions(n1,d1,n2,d2){
  const den=lcm(d1,d2),x=n1*(den/d1),y=n2*(den/d2);
  return {den,x,y,steps:d1===d2?[w('sameDen',{den})]:[w('commonDen',{d1,d2,den}),math(fraction(n1,d1)+' = '+fraction(x,den)+'; '+fraction(n2,d2)+' = '+fraction(y,den))]};
}
function shapeSteps(shape){
  const features={
    circle:'shapeCircle',oval:'shapeOval',triangle:'shapeTriangle',square:'shapeSquare',rectangle:'shapeRectangle',
    hexagon:'shapeHexagon',rhombus:'shapeRhombus','triangle-right':'shapeRight','triangle-equi':'shapeEquilateral',
    trapezoid:'shapeTrapezoid',parallelogram:'shapeParallelogram'
  };
  return [w('inspectShape'),w(features[shape])];
}
export function workedSteps(q){
  const p={...q.data,...q.prompt,...q.prompt?.params},k=q.prompt?.key,a=q.answer;
  let s;
  switch(k){
    case 'q.count':case 'q.howManyDots':s=count(p.n);break;
    case 'q.readNumber':s=[w('readDigits',{digits:String(p.n).split('').join(' · ')}),w('matchDigits',{n:p.n})];break;
    case 'q.matchPairs':s=[w('matchMethod'),...p.pairs.map(x=>w('matchCount',{sequence:Array.from({length:x.dots},(_,i)=>i+1).join(', '),n:x.n}))];break;
    case 'q.compareGroups':s=[w('groupCounts',{a:p.a,b:p.b}),math(p.a+' '+relation(p.a,p.b)+' '+p.b),w('groupCompare',{difference:Math.abs(p.a-p.b)})];break;
    case 'q.compareLengths':s=[w('compareBars',{a:p.a,b:p.b,unit:p.unit}),math(p.a+' '+relation(p.a,p.b)+' '+p.b),w('lengthDifference',{difference:Math.abs(p.a-p.b),unit:p.unit})];break;
    case 'q.nextInPattern':case 'q.skipCount':case 'q.ruleSequence':s=pattern(Array.isArray(p.seq)?p.seq:p.seq.split(',').map(Number));break;
    case 'q.sortSmallToLarge':s=[w('sortMethod'),w('sortOrder')];break;
    case 'q.add':s=addSub(p.a,p.b);break;
    case 'q.sub':s=addSub(p.a,p.b,true);break;
    case 'q.oneMore':s=addSub(p.n,1);break;
    case 'q.oneLess':s=addSub(p.n,1,true);break;
    case 'q.missingAddend':case 'q.missingSubtrahend':{
      const missing=k==='q.missingAddend'?p.result-p.a:p.a-p.result;
      s=[w(k==='q.missingAddend'?'undoAdd':'undoSub'),...addSub(k==='q.missingAddend'?p.result:p.a,k==='q.missingAddend'?p.a:p.result,true),w('checkEquation',{calc:p.a+(k==='q.missingAddend'?' + ':' − ')+missing+' = '+p.result})];break;
    }
    case 'q.mul':s=multiply(p.a,p.b);break;
    case 'q.div':case 'q.divRemainder':s=divide(p.a,p.b);break;
    case 'q.whichGreater':s=compareNumbers(p.a,p.b);break;
    case 'q.whichGreaterDec':s=compareNumbers(p.a,p.b,true);break;
    case 'q.whatNumber':case 'q.howManyTens':case 'q.howManyOnes':
      s=[w('tensRods',{tens:p.tens,value:p.tens*10}),w('onesCubes',{ones:p.ones}),math(p.tens*10+' + '+p.ones+' = '+(p.tens*10+p.ones)),w(k==='q.whatNumber'?'askTotal':k==='q.howManyTens'?'askTens':'askOnes')];break;
    case 'q.digitInPlace':{
      const n=p.n;s=[w('placeChart',{hundreds:Math.floor(n/100),tens:Math.floor(n/10)%10,ones:n%10}),w('choosePlace',{place:p.placeKey,digit:a})];break;
    }
    case 'q.digitInDecimal':{
      const digits=(String(p.value).split('.')[1]||'').padEnd(3,'0');
      s=[w('decimalChart',{tenths:digits[0],hundredths:digits[1],thousandths:digits[2]}),w('choosePlace',{place:p.placeKey,digit:a})];break;
    }
    case 'q.oddOrEven':{
      const digit=p.n%10;s=[w('onesDigit',{n:p.n,digit}),w('pairRule'),w('pairCount',{n:p.n,pairs:Math.floor(p.n/2),left:p.n%2})];break;
    }
    case 'q.primeOrComposite':{
      const fs=Array.from({length:p.n},(_,i)=>i+1).filter(x=>p.n%x===0);
      s=[w('factorRule'),w('listFactors',{n:p.n,fs:fs.join(', '),count:fs.length}),w(a==='prime'?'primeRule':'compositeRule')];break;
    }
    case 'q.isFactor':s=[w('factorRule'),math(p.n+' ÷ '+a+' = '+p.n/a),w('zeroRemainder')];break;
    case 'q.isMultiple':s=[w('multipleRule',{n:p.n}),math(p.n+' × '+a/p.n+' = '+a),w('multipleCheck',{n:p.n,a})];break;
    case 'q.roundTo':{
      const low=Math.floor(p.n/p.place)*p.place,high=low+p.place,mid=low+p.place/2;
      s=[w('roundNeighbors',{n:p.n,low,high}),w('midpoint',{mid}),w(p.n>=mid?'roundUp':'roundDown',{n:p.n,mid,answer:a})];break;
    }
    case 'q.evaluate':{
      const nums=p.expr.match(/\d+/g).map(Number),[a1,b1,c1]=nums;
      if(p.expr.startsWith('('))s=[w('parenthesesFirst'),math(a1+' + '+b1+' = '+(a1+b1)),math((a1+b1)+' × '+c1+' = '+a)];
      else if(p.expr.includes('+'))s=[w('multiplyFirst'),math(b1+' × '+c1+' = '+b1*c1),math(a1+' + '+b1*c1+' = '+a)];
      else s=[w('multiplyFirst'),math(a1+' × '+b1+' = '+a1*b1),math(a1*b1+' − '+c1+' = '+a)];
      break;
    }
    case 'q.totalInArray':case 'q.howManyRows':case 'q.howManyCols':
      s=[w('arrayRows',{rows:p.rows}),w('arrayCols',{cols:p.cols}),math(p.rows+' × '+p.cols+' = '+p.rows*p.cols),w(k==='q.totalInArray'?'askTotal':k==='q.howManyRows'?'askRows':'askCols')];break;
    case 'q.addDec':s=decimal(p.a,p.b,'+');break;
    case 'q.subDec':s=decimal(p.a,p.b,'−');break;
    case 'q.mulDec':s=decimal(p.a,p.b,'×');break;
    case 'q.shadedFraction':s=[w('fractionDen',{den:p.den}),w('fractionNum',{num:p.num}),w('fractionWrite',{num:p.num,den:p.den})];break;
    case 'q.pointOnLine':s=[w('lineDen',{den:p.den}),w('lineJumps',{den:p.den,num:p.num}),w('fractionWrite',{num:p.num,den:p.den})];break;
    case 'q.equivalent':{
      const missingTop=p.c==='?',known=missingTop?p.d:p.c,start=missingTop?p.b:p.a,factor=known/start;
      s=[w('sameFraction'),math(known+' ÷ '+start+' = '+factor),w('scaleFraction',{factor}),math(fraction(p.a,p.b)+' = '+fraction(p.a*factor,p.b*factor))];break;
    }
    case 'q.whichFractionGreater':{
      const [n1,d1]=p.a.split('/').map(Number),[n2,d2]=p.b.split('/').map(Number),f=commonFractions(n1,d1,n2,d2);
      s=[...f.steps,w('compareNumerators',{x:f.x,y:f.y,den:f.den}),math(p.a+' '+relation(f.x,f.y)+' '+p.b)];break;
    }
    case 'q.addLikeFrac':case 'q.subLikeFrac':{
      const op=k==='q.addLikeFrac'?'+':'−',n=op==='+'?p.a+p.b:p.a-p.b;
      s=[w('sameDen',{den:p.den}),math(p.a+' '+op+' '+p.b+' = '+n),w('keepDen',{n,den:p.den}),...fractionSteps(n,p.den)];break;
    }
    case 'q.addUnlikeFrac':{
      const f=commonFractions(p.a,p.b,p.c,p.d),n=f.x+f.y;
      s=[...f.steps,math(f.x+' + '+f.y+' = '+n),w('keepDen',{n,den:f.den}),...fractionSteps(n,f.den)];break;
    }
    case 'q.fracTimesWhole':{
      const n=p.whole*p.num;
      s=[w('fractionGroups',{whole:p.whole,num:p.num,den:p.den}),math(p.whole+' × '+p.num+' = '+n),w('keepDen',{n,den:p.den}),...fractionSteps(n,p.den)];break;
    }
    case 'q.fracTimesFrac':{
      const n=p.a*p.c,d=p.b*p.d;
      s=[w('multiplyTops'),math(p.a+' × '+p.c+' = '+n),w('multiplyBottoms'),math(p.b+' × '+p.d+' = '+d),w('fractionWrite',{num:n,den:d}),...fractionSteps(n,d)];break;
    }
    case 'q.howManyUnitFractions':s=[w('unitParts',{den:p.den}),w('wholeGroups',{whole:p.whole,den:p.den}),math(p.whole+' × '+p.den+' = '+p.whole*p.den)];break;
    case 'q.nameShape':case 'q.classifyShape':s=shapeSteps(p.shape);break;
    case 'q.shapesToMake':s=[w('composeMethod',{shape:p.targetKey}),w('countPieces',{parts:p.parts,sequence:Array.from({length:p.parts},(_,i)=>i+1).join(', ')})];break;
    case 'q.angleType':s=[w('angleRight'),w('angleCompare',{deg:p.deg,comparison:relation(p.deg,90)}),w(p.deg<90?'angleAcute':p.deg===90?'angleExactlyRight':'angleObtuse')];break;
    case 'q.measureAngle':s=[w('protractorZero'),w('protractorRead',{deg:p.deg})];break;
    case 'q.symmetryQuestion':s=[w('symmetryFold'),w(a==='yes'?'symmetryYes':'symmetryNo')];break;
    case 'q.areaOf':s=[w('areaFormula',{w:p.w,h:p.h}),math(p.w+' × '+p.h+' = '+p.w*p.h),w('areaUnits')];break;
    case 'q.perimeterOf':s=[w('perimeterFormula'),math(p.w+' + '+p.h+' + '+p.w+' + '+p.h+' = '+2*(p.w+p.h)),w('perimeterUnits')];break;
    case 'q.plotPoint':case 'q.coordinatesOf':{
      const pt=k==='q.plotPoint'?{x:p.x,y:p.y}:q.visual.points.find(pt=>pt.label===p.label);
      s=[w(k==='q.plotPoint'?'origin':'findPoint',{label:p.label}),w('across',{x:pt.x}),w('up',{y:pt.y}),w('coordOrder',{x:pt.x,y:pt.y})];break;
    }
    case 'q.howManyCubes':s=[w('layerSize',{l:p.l,w:p.w}),math(p.l+' × '+p.w+' = '+p.l*p.w),w('layers',{h:p.h,each:p.l*p.w}),math(p.l*p.w+' × '+p.h+' = '+p.l*p.w*p.h)];break;
    case 'q.convertUnits':{
      const factor={'ft:in':12,'yd:ft':3,'cm:mm':10,'m:cm':100,'lb:oz':16,'L:mL':1000}[p.from+':'+p.to];
      s=[w('convertFact',{from:p.fromKey,to:p.toKey,factor}),w('convertMultiply',{n:p.n,factor}),math(p.n+' × '+factor+' = '+p.n*factor)];break;
    }
    case 'q.combineLengths':s=[w('sameUnit',{unit:p.unit}),...addSub(p.a,p.b)];break;
    case 'q.howMuchMoney':{
      const coins=[...p.coins].sort((a,b)=>b-a);let total=0;
      s=[w('coinValues',{coins:coins.join(', ')}),...coins.map(c=>{const old=total;total+=c;return math(old+' + '+c+' = '+total);}),w('moneyUnits',{total})];break;
    }
    case 'q.whatTime':case 'q.setClock':{
      s=[w(k==='q.whatTime'?'clockHour':'clockSetHour',{h:p.h}),w('clockMarks',{marks:p.m/5}),math(p.m/5+' × 5 = '+p.m),w('clockCombine',{time:time(p.h,p.m)})];break;
    }
    case 'q.elapsedBetween':{
      const start=(p.h1%12)*60+p.m1,end=(p.h2%12)*60+p.m2;const elapsed=(end-start+720)%720;
      s=[w('elapsedStart',{start:time(p.h1,p.m1),end:time(p.h2,p.m2)}),w('minutesFrom12',{h1:p.h1,m1:p.m1,start,h2:p.h2,m2:p.m2,end}),...(end<start?[w('clockWrap'),math(end+' + 720 − '+start+' = '+elapsed)]:[math(end+' − '+start+' = '+elapsed)])];break;
    }
    case 'q.graphValue':case 'q.scaledGraphValue':{
      const v=p.graph.values[p.index-1],scale=p.graph.scale;
      s=[w('graphItem',{index:p.index}),w('graphRead',{value:v}),w('graphScale',{scale,units:v/scale}),math(v/scale+' × '+scale+' = '+v)];break;
    }
    case 'q.graphDifference':{
      const va=p.graph.values[p.index-1],vb=p.graph.values[p.index2-1];
      s=[w('graphTwo',{i:p.index,j:p.index2,a:va,b:vb}),w('differenceMethod'),math(va+' − '+vb+' = '+(va-vb))];break;
    }
    case 'q.graphMost':{
      const vals=p.graph.values;
      s=[w('graphAll',{values:vals.map((v,i)=>(i+1)+': '+v).join(', ')}),w('graphLargest',{value:Math.max(...vals),index:vals.indexOf(Math.max(...vals))+1})];break;
    }
    case 'q.wpMulPlain':s=[w('wordGroup',{groups:p.groups,per:p.per}),...multiply(p.groups,p.per)];break;
    case 'wp.multiStep':s=[w('storyRemove',{a:p.a,b:p.b}),...addSub(p.a,p.b,true),w('storyShare',{left:p.a-p.b,c:p.c}),...divide(p.a-p.b,p.c)];break;
    case 'wp.changeFrom':s=[w('changeSetup',{paid:p.paid,price:p.price}),...addSub(p.paid,p.price,true),w('changeUnits')];break;
    case 'wp.repeatMeasure':s=[w('ropeSetup',{len:p.len,times:p.times}),...decimal(p.len,p.times,'×'),w('metreUnits')];break;
    case 'wp.fractionLeft':s=[w('boardParts',{den:p.den,eaten:p.eaten}),math(p.den+' − '+p.eaten+' = '+(p.den-p.eaten)),w('keepDen',{n:p.den-p.eaten,den:p.den})];break;
    default:
      if(p.kind==='add')s=[w('wordJoin',{a:p.a,b:p.b}),...addSub(p.a,p.b)];
      else if(p.kind==='sub')s=[w('wordRemove',{a:p.a,b:p.b}),...addSub(p.a,p.b,true)];
      else if(p.kind==='mul')s=[w('wordGroup',{groups:p.a,per:p.b}),...multiply(p.a,p.b)];
      else if(p.kind==='div')s=[w(k==='wp.divShare'?'shareFriends':'fillBags',{a:p.a,b:p.b}),...divide(p.a,p.b)];
      else return null; // New, unknown generator: retain its own original authored steps.
  }
  return [...s,answerFor(q)];
}
