import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import worker from '../src/worker.mjs';
const db = new DatabaseSync(':memory:');
const sql = readFileSync('migrations/0001_homepage_counter.sql','utf8');
db.exec(sql);
const env = { VISITOR_COUNTER:{prepare(q){return {async first(){return db.prepare(q).get()}}}}, ASSETS:{fetch:()=>new Response('asset')} };
const url='https://example.com/api/homepage-view';
const req=(options={})=>new Request(url,{method:'POST',headers:{Origin:'https://example.com','X-Leo-Counter':'1'},...options});
assert.equal((await worker.fetch(req(),{})).status,503);
assert.equal((await worker.fetch(new Request(url),env)).status,405);
assert.equal((await worker.fetch(req({headers:{Origin:'https://cross.example','X-Leo-Counter':'1'}}),env)).status,403);
assert.equal((await worker.fetch(req({headers:{Origin:'https://example.com'}}),env)).status,403);
assert.equal((await worker.fetch(new Request('https://example.com/abc/'), env)).status,200);
assert.equal(db.prepare('SELECT total FROM homepage_counter').get().total,0);
const first = await worker.fetch(req(),env);
assert.equal(first.headers.get('cache-control'),'no-store');
assert.deepEqual(await first.json(),{total:1});
const parallel=await Promise.all(Array.from({length:10},()=>worker.fetch(req(),env).then(r=>r.json())));
assert.deepEqual(parallel.map(x=>x.total).sort((a,b)=>a-b),Array.from({length:10},(_,i)=>i+2));
db.exec(sql);
assert.equal(db.prepare('SELECT total FROM homepage_counter').get().total,11);
assert.equal((await worker.fetch(req(),{VISITOR_COUNTER:{prepare(){throw Error('quota')}}})).status,503);
const js=readFileSync('public/visitor-counter.js','utf8');
async function simulate(response,path='/',fail=false) {
  const el={textContent:'Unavailable'};
  let calls=0;
  await vm.runInNewContext(js,{document:{getElementById:()=>el,documentElement:{lang:'en'}},location:{pathname:path},AbortController,setTimeout,clearTimeout,Intl,
    fetch:async (url, options)=>{calls++;assert.equal(url,'/api/homepage-view');assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');if(fail)throw Error('offline');return response;}});
  return {calls,text:el.textContent};
}
assert.deepEqual(await simulate({ok:true,json:async()=>({total:1234})}),{calls:1,text:'1,234'});
assert.deepEqual(await simulate({ok:false}),{calls:1,text:'Unavailable'});
assert.deepEqual(await simulate({ok:true,json:async()=>({total:0})}),{calls:1,text:'Unavailable'});
assert.deepEqual(await simulate({},'/',true),{calls:1,text:'Unavailable'});
assert.deepEqual(await simulate({},'/abc/'),{calls:0,text:'Unavailable'});
console.log('Counter checks passed (local SQLite + mocked Worker/browser).');
