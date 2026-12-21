import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../worker/page.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function start(storage=new Map()){
 const elements=new Map();let n=0;const calls=[];
 function el(){let v='';return {get value(){return v},set value(x){v=String(x)},textContent:'',children:[],classList:{toggle(){},add(){},remove(){}},replaceChildren(){this.children=[]},append(v){this.children.push(v)},focus(){},addEventListener(){},scrollIntoView(){}}}
 for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],el());
 elements.get('parkingMode').value='none';
 const context=vm.createContext({document:{getElementById:id=>elements.get(id),createElement:el},localStorage:{getItem:key=>storage.get(key)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},crypto:{randomUUID:()=>String(++n+storage.size*100)},confirm:()=>true,Intl,Date,URL,console,fetch:async path=>{calls.push(path);return {ok:true,json:async()=>path==='/api/config'?{}:{price:path.includes('E10')?140:160,date:'2026-12-20'}}}});
 vm.runInContext(code,context);
 return {elements,calls,context,storage};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('add, switch, edit, persist and delete vehicle profiles; calculate corresponding fuel cost',async()=>{
 let {elements:e,storage,context,calls}=start();
 const add=(name,reg,fuel,mpg)=>{e.get('newCar').onclick();e.get('carName').value=name;e.get('carReg').value=reg;e.get('carFuel').value=fuel;e.get('carMpg').value=String(mpg);e.get('carForm').onsubmit({preventDefault(){}})};
 assert.equal(e.get('plate').textContent,'');
 add('Diesel car','AB12 CDE','B7_STANDARD',50);await flush();
 e.get('manualMiles').value='100';e.get('manualMiles').oninput();
 assert.equal(e.get('fuelCost').textContent,'£14.55');
 add('Petrol car','','E10',40);await flush();
 assert.equal(e.get('fuelCost').textContent,'£15.91');assert.equal(e.get('plate').textContent,'');
 assert.ok(calls.includes('/api/fuel?type=E10'));
 const cars=JSON.parse(storage.get('jc-cars'));assert.equal(cars.length,2);
 e.get('vehicle').value=cars[0].id;e.get('vehicle').onchange();await flush();
 assert.equal(e.get('fuelCost').textContent,'£14.55');
 e.get('editCar').onclick();e.get('carMpg').value='60';e.get('carForm').onsubmit({preventDefault(){}});
 assert.equal(JSON.parse(storage.get('jc-cars'))[0].mpg,60);
 const loaded=start(storage);await flush();assert.equal(loaded.elements.get('vehicle').value,cars[0].id);
 loaded.elements.get('editCar').onclick();loaded.elements.get('deleteCar').onclick();await flush();
 assert.equal(JSON.parse(storage.get('jc-cars')).length,1);assert.equal(loaded.elements.get('vehicle').value,cars[1].id);
});
