/* Browser-only adapters for GitHub Pages. No server credentials are embedded. */
(function (root) {
  const urls = [
    'https://raw.githubusercontent.com/iamburny/uk-fuel-prices/main/data/uk-fuel-prices-daily.csv',
    'https://fueltracker.uk/fuel-prices/history/uk-fuel-prices-daily.csv'
  ];
  const fuelTypes = new Set(['B7_STANDARD','B7_PREMIUM','E10','E5']);
  let csvPromise, mapsPromise, loadedKey;
  function parseFuel(text, type) {
    const lines = text.trim().split(/\r?\n/);
    const headers = lines.shift().replace(/^\uFEFF/,'').split(',').map(x=>x.replace(/"/g,'').trim());
    const d=headers.indexOf('date'), f=headers.indexOf('fuel_type'), p=headers.indexOf('average_price_pence_per_litre');
    if(Math.min(d,f,p)<0)throw Error('Unexpected fuel data');
    let latest=null;
    for(const line of lines){
      const cells=line.split(',').map(x=>x.replace(/"/g,'').trim()), price=Number(cells[p]);
      if(cells[f]===type&&/^\d{4}-\d{2}-\d{2}$/.test(cells[d])&&price>0&&price<500&&(!latest||cells[d]>latest.date))latest={date:cells[d],price:Math.round(price*10)/10};
    }
    if(!latest)throw Error('No data for selected fuel');
    return latest;
  }
  async function getFuel(type){
    if(!fuelTypes.has(type))throw Error('Unsupported fuel type.');
    if(!csvPromise)csvPromise=(async()=>{
      for(const url of urls){
        try{
          const response=await fetch(url,{signal:AbortSignal.timeout(12000),cache:'no-cache'});
          if(response.ok)return await response.text();
        }catch{}
      }
      throw Error('Daily fuel data unavailable. Enter a pump price manually.');
    })().catch(error=>{csvPromise=null;throw error});
    try{return parseFuel(await csvPromise,type)}catch(e){csvPromise=null;throw e}
  }
  function loadMaps(key){
    if(!key)throw Error('Add your Google Maps browser API key in Live service setup, or enter round-trip miles manually.');
    if(loadedKey&&loadedKey!==key)throw Error('Refresh the page to use your replacement Google Maps key.');
    if(root.google?.maps?.importLibrary)return Promise.resolve();
    if(mapsPromise)return mapsPromise;
    loadedKey=key;
    mapsPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      let timeout;
      const finish=(error)=>{clearTimeout(timeout);delete root.jcMapsReady;error?reject(error):resolve()};
      root.jcMapsReady=()=>finish();
      root.gm_authFailure=()=>finish(Error('Google Maps rejected this key. Check billing, enabled APIs and website restrictions.'));
      script.onerror=()=>finish(Error('Could not load Google Maps.'));
      timeout=setTimeout(()=>finish(Error('Google Maps timed out. Refresh the page and try again.')),20000);
      const url=new URL('https://maps.googleapis.com/maps/api/js');
      url.search=new URLSearchParams({key,v:'weekly',loading:'async',callback:'jcMapsReady',region:'GB',language:'en-GB'}).toString();
      script.src=url.href;script.async=true;document.head.append(script);
    });
    return mapsPromise;
  }
  async function route(body){
    await loadMaps(body.mapsKey);
    const {Route}=await root.google.maps.importLibrary('routes');
    async function leg(origin,destination){
      const response=await Route.computeRoutes({origin,destination,travelMode:'DRIVING',fields:['distanceMeters']});
      const metres=response.routes?.[0]?.distanceMeters;
      if(!Number.isFinite(metres)||metres<0)throw Error('No driving route found.');
      return metres;
    }
    const [out,back]=await Promise.all([leg(body.origin,body.destination),leg(body.destination,body.origin)]);
    return {miles:(out+back)/1609.344,outbound:out/1609.344,return:back/1609.344};
  }
  root.journeyPagesRequest=async (path,body)=>{
    if(path==='/api/config')return {routes:false,parking:false};
    if(path.startsWith('/api/fuel?'))return getFuel(new URL(path,'https://example.test').searchParams.get('type'));
    if(path==='/api/route')return route(body);
    throw Error('This service requires the optional Worker backend.');
  };
})(window);
