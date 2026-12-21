import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../worker/page.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function start(storage=new Map(),prices={petrol:140,diesel:160}){
 const elements=new Map();let n=0;const calls=[];
 function el(){let v='';const classes=new Set();return {attributes:{},setAttribute(k,v){this.attributes[k]=v},get value(){return v},set value(x){v=String(x)},textContent:'',children:[],classList:{toggle(c,force){const on=force===undefined?!classes.has(c):force;if(on)classes.add(c);else classes.delete(c);return on},add(c){classes.add(c)},remove(c){classes.delete(c)},contains(c){return classes.has(c)}},replaceChildren(){this.children=[]},append(v){this.children.push(v)},focus(){},addEventListener(){},scrollIntoView(){}}}
 for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],el());
 elements.get('parkingMode').value='none';
 const context=vm.createContext({document:{getElementById:id=>elements.get(id),createElement:el},localStorage:{getItem:key=>storage.get(key)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},crypto:{randomUUID:()=>String(++n+storage.size*100)},confirm:()=>true,Intl,Date,URL,console,fetch:async path=>{calls.push(path);return {ok:true,json:async()=>path==='/api/config'?{}:{price:path.includes('E10')?prices.petrol:prices.diesel,date:'2026-12-20'}}}});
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


test('saved journeys restore after reload, refresh fuel and reuse distance; can be updated or removed',async()=>{
 const storage=new Map(),prices={petrol:140,diesel:160};
 let app=start(storage,prices),e=app.elements;
 e.get('newCar').onclick();e.get('carName').value='Diesel car';e.get('carFuel').value='B7_STANDARD';e.get('carMpg').value='50';e.get('carForm').onsubmit({preventDefault(){}});await flush();
 e.get('origin').value='Coventry';e.get('destination').value='Loughborough';e.get('manualMiles').value='100';e.get('manualMiles').oninput();
 e.get('parkingMode').value='manual';e.get('parkingCost').value='5';e.get('parkingCost').oninput();
 e.get('journeyName').value='Work';assert.equal(e.get('saveJourney').disabled,false);
 e.get('saveJourney').onclick();const saved=JSON.parse(storage.get('jc-journeys'));assert.equal(saved[0].name,'Work');assert.equal(saved[0].miles,100);assert.equal(saved[0].parkingCost,5);assert.equal(saved[0].price,undefined);
 app=start(storage,prices);e=app.elements;await flush();prices.diesel=180;
 e.get('savedJourneys').children[0].children[0].onclick();await flush();
 assert.equal(e.get('origin').value,'Coventry');assert.equal(e.get('destination').value,'Loughborough');assert.equal(e.get('miles').textContent,'100.0 mi');assert.equal(e.get('parkingCost').value,'5');
 assert.equal(e.get('total').textContent,'£21.37');assert.ok(app.calls.includes('/api/fuel?type=B7_STANDARD&fresh=1'));assert.ok(!app.calls.includes('/api/route'));
 e.get('saveJourney').onclick();assert.equal(JSON.parse(storage.get('jc-journeys')).length,1);
 e.get('savedJourneys').children[0].children[1].onclick();assert.equal(JSON.parse(storage.get('jc-journeys')).length,0);
});

test('manually entered pump prices recalculate immediately, survive reopening, and can return to UK average',async()=>{
 const storage=new Map(),prices={petrol:140,diesel:160};let app=start(storage,prices),e=app.elements;
 function add(name,fuel,mpg){e.get('newCar').onclick();e.get('carName').value=name;e.get('carFuel').value=fuel;e.get('carMpg').value=mpg;e.get('carForm').onsubmit({preventDefault(){}})}
 add('Diesel','B7_STANDARD',50);await flush();
 e.get('origin').value='Coventry';e.get('destination').value='Loughborough';e.get('manualMiles').value='100';e.get('manualMiles').oninput();
 e.get('price').value='150';e.get('price').oninput();
 assert.equal(e.get('total').textContent,'£13.64');assert.match(e.get('fuelSource').textContent,/Manual pump price/);
 e.get('saveJourney').onclick();
 add('Petrol','E10',40);await flush();assert.equal(e.get('price').value,'140');
 e.get('price').value='130';e.get('price').oninput();assert.equal(e.get('total').textContent,'£14.77');
 app=start(storage,prices);e=app.elements;await flush();assert.equal(e.get('price').value,'130');
 e.get('savedJourneys').children[0].children[0].onclick();await flush();
 assert.equal(e.get('price').value,'150');assert.equal(e.get('total').textContent,'£13.64');
 assert.equal(JSON.parse(storage.get('jc-manual-fuel-prices')).E10,130);
 prices.diesel=170;await e.get('refresh').onclick();assert.equal(e.get('price').value,'170');assert.equal(e.get('total').textContent,'£15.46');
 assert.equal(JSON.parse(storage.get('jc-manual-fuel-prices')).B7_STANDARD,undefined);
 e.get('price').value='';e.get('price').oninput();assert.equal(e.get('total').textContent,'—');
});

test('four navigation screens preserve working journey and library opens the journey view',async()=>{
 const {elements:e}=start();const view=name=>!e.get('screen-'+name).classList.contains('hidden');
 assert.equal(view('vehicles'),true);
 e.get('carName').value='Test vehicle';e.get('carFuel').value='E10';e.get('carMpg').value='40';e.get('carForm').onsubmit({preventDefault(){}});await flush();
 e.get('vehicleJourney').onclick();assert.equal(view('journey'),true);assert.equal(view('vehicles'),false);
 e.get('origin').value='Home';e.get('destination').value='Work';e.get('manualMiles').value='40';e.get('manualMiles').oninput();e.get('saveJourney').onclick();
 e.get('nav-library').onclick();assert.equal(view('library'),true);assert.equal(view('journey'),false);assert.equal(e.get('nav-library').attributes['aria-current'],'page');
 e.get('nav-settings').onclick();assert.equal(view('settings'),true);assert.equal(view('library'),false);
 e.get('nav-vehicles').onclick();assert.equal(view('vehicles'),true);assert.equal(e.get('vehicleList').children.length,1);
 e.get('nav-library').onclick();e.get('savedJourneys').children[0].children[0].onclick();await flush();
 assert.equal(view('journey'),true);assert.equal(view('library'),false);assert.equal(e.get('destination').value,'Work');assert.equal(e.get('miles').textContent,'40.0 mi');
});
