import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const runtime=await readFile('pages-runtime.js','utf8');
test('static Pages build has entry point and direct browser fuel and route adapters',async()=>{
 const html=await readFile('index.html','utf8');
 assert.match(html,/src="\.\/pages-runtime\.js"/);
 assert.match(html,/id="vehicle"/);
 const calls=[];
 const window={google:{maps:{importLibrary:async name=>{
  assert.equal(name,'routes');
  return {Route:{computeRoutes:async request=>{
   calls.push(request);
   assert.deepEqual(Array.from(request.fields),['distanceMeters']);
   return {routes:[{distanceMeters:request.origin==='A'?16093.44:32186.88}]};
  }}};
 }}}};
 vm.runInNewContext(runtime,{window,URL,URLSearchParams,AbortSignal,fetch:async()=>({ok:true,text:async()=>'date,fuel_type,average_price_pence_per_litre\n2026-12-20,E10,140.2\n2026-12-20,B7_STANDARD,150.3'})});
 const result=await window.journeyPagesRequest('/api/route',{origin:'A',destination:'B',mapsKey:'test'});
 assert.equal(result.miles,30);
 assert.deepEqual(calls.map(c=>[c.origin,c.destination]),[['A','B'],['B','A']]);
 assert.equal((await window.journeyPagesRequest('/api/fuel?type=E10')).price,140.2);
 assert.equal((await window.journeyPagesRequest('/api/fuel?type=B7_STANDARD')).price,150.3);
 await assert.rejects(()=>window.journeyPagesRequest('/api/parking',{}),/Worker backend/);
});


test('fuel adapter downloads current data again after an earlier request',async()=>{
 let price=140,downloads=0;
 const window={};vm.runInNewContext(runtime,{window,URL,URLSearchParams,AbortSignal,fetch:async()=>{downloads++;return {ok:true,text:async()=>'date,fuel_type,average_price_pence_per_litre\n2026-12-20,E10,'+price}}});
 assert.equal((await window.journeyPagesRequest('/api/fuel?type=E10')).price,140);
 price=155;
 assert.equal((await window.journeyPagesRequest('/api/fuel?type=E10&fresh=1')).price,155);
 assert.equal(downloads,2);
});

test('Pages and Worker both display the package release version',async()=>{
 const {version}=JSON.parse(await readFile('package.json','utf8'));
 const staticHtml=await readFile('index.html','utf8');
 const {default:worker}=await import('../dist/index.js');
 const workerHtml=await (await worker.fetch(new Request('https://example.test/'),{})).text();
 for(const html of [staticHtml,workerHtml]){
  assert.ok(html.includes('<span id="appVersion">v'+version+'</span>'));
  assert.ok(!html.includes('__APP_VERSION__'));
 }
 const changelog=await readFile('CHANGELOG.md','utf8');
 assert.ok(changelog.split('\n').includes('## '+version));
});

test('app icon and manifest work on Pages and Worker',async()=>{
 const html=await readFile('index.html','utf8');
 assert.match(html,/rel="apple-touch-icon" href=".\/icons\/icon-180.png"/);
 const manifest=JSON.parse(await readFile('manifest.webmanifest','utf8'));
 assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
 const {default:worker}=await import('../dist/index.js');
 for(const file of ['manifest.webmanifest','app-icon.svg','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png']){
  const expected=await readFile(file);const response=await worker.fetch(new Request('https://example.test/'+file),{});
  assert.equal(response.status,200);assert.deepEqual(Buffer.from(await response.arrayBuffer()),expected);
 }
});
