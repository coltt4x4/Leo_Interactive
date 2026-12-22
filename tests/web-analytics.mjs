import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const production='https://leo-interactive.coltt4x4.workers.dev';
const pages=['public/index.html','public/abc/index.html'];
for (const page of pages) {
  const html=readFileSync(page,'utf8');
  const code=html.match(/<!-- Cloudflare Web Analytics: production hostname only -->\s*<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(code,page);
  for(const [origin,duplicate,expected] of [[production,false,1],[production,true,0],['https://preview.example',false,0],['http://localhost:8000',false,0]]) {
    const scripts=[];
    let onReady;
    const doc={readyState:'loading',querySelector:()=>duplicate?{}:null,createElement:tag=>({tag,setAttribute(name,value){this[name]=value;}}),body:{appendChild:s=>scripts.push(s)},addEventListener:(event,fn,opts)=>{assert.equal(event,'DOMContentLoaded');assert.equal(opts.once,true);onReady=fn}};
    vm.runInNewContext(code,{location:{origin},document:doc});
    assert.equal(scripts.length,0);
    onReady();
    assert.equal(scripts.length,expected);
    if(expected){assert.equal(scripts[0].tag,'script');assert.equal(scripts[0].type,'module');assert.equal(scripts[0].src,'https://static.cloudflareinsights.com/beacon.min.js');assert.deepEqual(JSON.parse(scripts[0]['data-cf-beacon']),{token:'a44dd2c2b6e644e8b0e7d26656231082'});}
  }
}
const sw=readFileSync('public/abc/sw.js','utf8');
assert.ok(sw.includes('v0.1.10-web-analytics'));
assert.ok(!sw.includes('cloudflareinsights.com'));
assert.ok(sw.includes('url.origin !== SCOPE.origin'));
console.log('Analytics hostname, duplicate prevention, beacon attributes and offline-cache checks passed.');
