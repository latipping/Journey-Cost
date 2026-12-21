import assert from 'node:assert/strict';
import test from 'node:test';
import worker,{parseFuel} from '../dist/index.js';
test('fuel parser picks latest valid date for the requested fuel',()=>{
 const csv='date,fuel_type,average_price_pence_per_litre\n2026-12-19,E10,140.1\n2026-12-20,E10,141.2\n2026-12-20,B7_STANDARD,153.5\n2026-12-20,E5,161';
 assert.deepEqual(parseFuel(csv,'E10'),{date:'2026-12-20',price:141.2});
 assert.deepEqual(parseFuel(csv,'B7_STANDARD'),{date:'2026-12-20',price:153.5});
 assert.deepEqual(parseFuel(csv,'E5'),{date:'2026-12-20',price:161});
 assert.throws(()=>parseFuel(csv,'B7_PREMIUM'));
});
test('round trip uses separate legs and rejects redirects',async()=>{
 const original=globalThis.fetch;
 const details={origin:'Coventry',destination:'Loughborough',mapsKey:'test-key-only'};
 const route=()=>worker.fetch(new Request('https://example.test/api/route',{method:'POST',body:JSON.stringify(details)}),{});
 try{
 const calls=[];
 globalThis.fetch=async(url,opts)=>{
 assert.equal(opts.redirect,'manual');assert.equal(opts.headers['X-Goog-Api-Key'],details.mapsKey);
 const data=JSON.parse(opts.body);calls.push(data);
 return Response.json({routes:[{distanceMeters:data.origin.address==='Coventry'?50000:51000}]});
 };
 const response=await route();
 assert.equal(response.status,200);assert.equal((await response.json()).miles,101000/1609.344);
 assert.deepEqual(calls.map(c=>c.origin.address),['Coventry','Loughborough']);
 globalThis.fetch=async()=>new Response(null,{status:302,headers:{location:'https://example.invalid/'}});
 const denied=await route();assert.equal(denied.status,503);assert.match((await denied.json()).error,/unexpected redirect/);
 } finally{globalThis.fetch=original}
});
