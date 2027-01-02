import {riverWalk} from './river-walk.js';
import {riverFlight} from './river-flight.js';
import {mailFlight} from './mail-flight.js';
import {valeTours} from './vale-journey.js';
import {cloudTours} from './cloud-journey.js';
import {height as oldGround} from './flat.js';
// Only join buildings for which the connecting public route has also been
// surveyed. The machine camera follows the working aisle and the stair turns.
// Input points are in their own site's frame. Output is [east, south, floor].
const path=(f,route=f.route,baseline=0)=>route.map(([u,v,y=baseline])=>[...f.at(u,v),f.y+y]);
export function districtTours(world){
  const rooms=world.interiors,site=k=>rooms.find(f=>f.keys.includes(k));
  const links=[];
  function link(name,origin,target,steps){
    if(!world.shotsExtra[origin]||!world.shotsExtra[target])return;
    let metres=0;
    const track=[];
    for(const point of steps){
      const last=track.at(-1);
      const span=last?Math.hypot(point[0]-last[0],point[1]-last[1]):0;
      if(last&&span<.001)continue;
      metres+=span;track.push(point);
    }
    if(track.length<2)return;
    links.push({name,origin,target,metres,track});
  }
  const tea=site('teagate'),linen=site('laundry'),rice=site('grainfront');
  if(tea&&linen){
    const at=xs=>path(tea,xs);
    const [front]=linen.local(...tea.at(...tea.route[0]));
    const [rear]=linen.local(...tea.property.rearAccess);
    const gate=path(linen,[[-3.312,4.68],[-3.312,7.5],[front,7.5]]);
    link('Laundry to tea works','claim','sifting',[...gate,...path(tea)]);
    link('Laundry to buyer’s room','claim','buyer',[...gate,...path(tea,tea.upperRoute)]);
    if(rice){
      const [turn]=linen.local(...rice.at(0,0));
      link('Tea works to rice shop','sifting','ricebins',[
        ...at([[0,-8.398],[0,-10.672],[0,-11.76]]),
        ...path(linen,[[rear,-15.69],[turn,-15.69]]),...path(rice,[[0,-10.66]]),
        ...path(rice).reverse().slice(0,-2),...path(rice,[[0,3.722]])]);
    }
    if(world.breakfastShop){
      const breakfast=at([[4.839,10.83],[4.839,7.628]]);
      const flat=linen.apartmentTours?.find(t=>t.key==='flat-2a');
      if(flat)link('Breakfast to flat 2A','danbing',flat.key,[
        ...breakfast.slice().reverse(),...path(linen,[[.867,7.5]]),...path(linen,flat.route)]);
      link('Tea works to griddle','sifting','danbing',[
        ...path(tea).reverse(),...at([[-.661,10.83]]),...breakfast]);
    }
  }
  const thread=site('tailor');
  if(thread?.pickup){
    const shop=rooms.find(t=>t.property.id===world.threadLane?.market);
    link('Window desk to garment locker','windowdesk','threadpost',[
      ...path(thread,thread.upperRoute).reverse(),...path(thread,thread.pickup)]);
    if(shop){
      const aisle=path(shop,shop.route.slice(1)).reverse();
      const [x]=thread.local(...aisle.at(-1));
      const closed=thread.shopClosed;
      link(closed?'Grocer to garment locker':'Grocer to alterations',shop.keys[2],closed?'threadpost':'threadsash',[
        ...aisle,...path(thread,[[x,6.43],...(closed?thread.pickup:thread.intake)])]);
    }
  }
  const studio=site('pilotflat');
  if(studio&&linen&&tea){
    const publicWay=path(linen,[[-3.312,4.68],[-3.312,7.5],[-10,7.5],[-10,3.81],[-10,.71],[-10,-5.9]]);
    const [receiving]=linen.local(...tea.property.rearAccess);
    const delivery=path(linen,[[-6.85,-5.9],[-6.85,-11.44],[-6.85,-15.69],[receiving,-15.69]]);
    link('Laundry to Camellia studio','claim','pilotsill',[
      ...publicWay,...path(studio,[studio.unitStops.sill,studio.unitStops.centre,studio.unitStops.workstation])]);
    link('Street receiver to charging wall','camelliapost','camelliacharge',
      path(studio,[[-1.194,5.462],[0,5.462],[0,3.212],[0,-4.815],
        studio.unitStops.sill,studio.unitStops.centre,studio.unitStops.charging]));
    const ap=site('bencao');
    if(ap){
      link('Camellia desk to Bencao Hall','pilotflat','bencaopack',[
        ...path(studio,[studio.unitStops.workstation,studio.unitStops.centre,studio.unitStops.sill]),
        ...publicWay.slice(2).reverse(),...path(ap)]);
      link('Herb shop to laundry arcade','bencaopack','claim',[
        ...path(ap).reverse(),...path(linen,[[-10,7.5],[-10,4.53],[-3.312,4.53],[-3.312,4.68]])]);
      link('Breakfast counter to family balcony','danbing','bencaoporch',[
        ...path(tea,[[4.839,7.628],[4.839,10.83]]),...path(linen,[[-16.54,7.5],[-8,7.5]]),
        ...path(ap,ap.upperRoute)]);
    }
    const bakery=site('yuefang');
    if(bakery){
      // Both trades face the same narrow street. Meet the new shop on
      // axis instead of cutting through the scooter bays at either side.
      const [gate]=linen.local(...bakery.at(...bakery.route[0]));
      const turn=path(linen,[[gate,7.5]]);
      const sample=path(bakery,[bakery.route[1],[-1.468,-2.257]]);
      link('Camellia desk to the deck oven','pilotflat','yuekitchen',[
        ...path(studio,[studio.unitStops.workstation,studio.unitStops.centre,studio.unitStops.sill]),
        ...publicWay.slice(2).reverse(),...turn,...path(bakery).slice(1)]);
      link('Tea samples to pressed cakes','teasamples','yuepetal',[
        ...path(tea,[[tea.route[0][0],2.541],[tea.route[0][0],7.41],[tea.route[0][0],10.83]]),...turn,...sample]);
      const books=site('leafdoor');
      if(books){
        const street=path(books,[[books.route[0][0],3.30]]),aisle=path(books).slice(1);
        link('Bakery to the reading table','yuekitchen','leafreading',[
          ...path(bakery).slice(1).reverse(),...turn,...street,...aisle]);
        link('Camellia desk to the press','pilotflat','leafpress',[
          ...path(studio,[studio.unitStops.workstation,studio.unitStops.centre,studio.unitStops.sill]),
          ...publicWay.slice(2).reverse(),...street,...path(books,books.alternate).slice(1)]);
        link('Paper delivery to the bakery','leafdelivery','yuekitchen',[
          ...path(books,books.freightRoute),...path(books,[[2.53,-9.814]]),...aisle.slice().reverse(),
          ...street,...turn,...path(bakery).slice(1)]);
      }
      const apartment=linen.apartmentTours?.find(t=>t.key==='flat-2a');
      if(apartment)link('Gift box to flat 2A','yuepetal',apartment.key,[
        ...sample.slice().reverse(),...turn,...path(linen,[[.867,7.5]]),...path(linen,apartment.route)]);
    }
    if(studio.courtStop)link('Laundry to parcel counter','claim','laneparcels',[
      ...publicWay,...delivery.slice(0,3),...path(studio,[[-3.271,-14.69],studio.courtStop])]);
    link('Service passage to tea works','claim','sifting',[
      ...publicWay,...delivery,...path(tea,[[0,-11.76],[0,-10.672],[0,-8.398]])]);
  }
  const reading=rooms.find(f=>f.type==='reading');
  if(reading&&world.squareKiosk){
    const pad=world.infrastructure.find(p=>p.site===rooms.indexOf(reading)&&p.role==='charge');
    if(pad)link('Charging court to Civic Press','gazette','pressdrop',
      path(reading,[reading.local(pad.x,pad.z),[.054,7.22],[.054,22.946],[8.14,22.946],[8.14,18.472]]));
    const cafe=site('linden');
    if(cafe){
      // Both arrivals skirt the press terrace. Diners turn at the front
      // pergola, while a delivery continues along the outer colonnade.
      const plaza=[...path(reading,[[0,22.7],[11.22,22.7]]),...path(cafe,[[0,10.2]])];
      link('Reading room to Linden Café',reading.keys[2],'tables',[
        ...path(reading).reverse(),...plaza,
        ...path(cafe,[[0,6.1],[0,3.6],[0,.7],[0,-3.209],[1.576,-3.209]])]);
      if(pad&&cafe.freightRoute){
        const [,v]=reading.local(pad.x,pad.z);
        link('Charging court to café receiving','gazette','rinse',[
          [pad.x,pad.z,pad.y],...path(reading,[[0,v]]),...plaza,...path(cafe,cafe.freightRoute)]);
      }
    }
  }
  const fern=rooms.find(f=>f.fernWing);
  if(fern){
    link('Market to Fern House','fernmarket','ferncollect',path(fern,fern.marketPath));
    link('Deliveries to the wrapping bench','fernmarket','fernpack',path(fern,fern.freightPath));
    link('Wrapped orders to collection','fernpack','ferncollect',path(fern,fern.dispatchPath));
  }
  const canopy=rooms.find(f=>f.type==='home'&&f.looks?.some(view=>view.key==='loggia'));
  const health=site('merantigate');
  if(canopy&&health&&canopy.seedlingRoute){
    const clinic=p=>path(health,p);
    const publicWalk=clinic([[-7.711,8.557],[-3.822,7.751],[0,7.82],[0,3.596],[.34,2.505],[1.36,2.425]]);
    link('Home desk to clinic reception','fernseat','merantidesk',[
      ...path(canopy,canopy.seedlingRoute.slice(0,-1)),...publicWalk]);
    link('Garden pickup to clinic','fernbay','merantihall',[
      ...path(canopy,[[5.311,9.229],[7.48,8.773]]),...publicWalk.slice(0,-2),...clinic([[0,2.904]])]);
    link('Clinic supply lane to receiving','merantisupply','merantireceive',clinic(health.freightRoute));
  }
  const kopi=site('kopidoor');
  if(kopi&&health&&canopy?.seedlingRoute){
    const entrance=path(kopi,[[0,10.29],...kopi.route]);
    const corner=path(health,[[5.874,7.688],[6.523,6.574],[6.538,5.762],[6.771,5.058],[7.18,4.858]]);
    link('Home desk to Kopi House','fernseat','kopitill',[
      ...path(canopy,canopy.seedlingRoute.slice(0,-1)),...path(health,[[-7.711,8.557],[-3.822,7.751],[0,7.82]]),
      ...corner,...entrance]);
    link('Clinic to breakfast tables','merantihall','kopiseating',[
      ...path(health,[[0,2.904],[0,4.59],[0,7.545]]),...corner,...entrance.slice(0,-1),...path(kopi,[[-.30,1.15]])]);
    link('Street shutter to stock delivery','kopigoods','kopireceive',path(kopi,[[3.096,-13.624,-.088],[3.096,-10.52,-.024],...kopi.freightRoute.slice(2)]));
  }
  const teaStore=site('baydoor');
  if(kopi&&teaStore){
    const lane=path(kopi,[[3.096,-6.362],[3.096,-9.389],[3.096,-10.52,-.024],[3.096,-13.624,-.088]]);
    link('Coffee kitchen to tea chests','kopireceive','bayreceive',[
      ...lane,...path(teaStore,[[2.16,7.72,-.088],[2.16,6.29,-.013],...teaStore.freightRoute.slice(1)])]);
    link('Breakfast till to tasting counter','kopitill','baytill',[
      ...path(kopi,[[0,-2.338],[3.096,-2.482]]),...lane,...path(teaStore,[[-2.16,7.72,-.088],[-2.16,6.29,-.013],...teaStore.route.slice(1)])]);
    link('Nursery walk to tea service','baywalk','baystaff',path(teaStore,[
      [-13.56,8.17,-.088],[-12.283,6.51,-.013],[-11.365,6.136,-.013],[-3.113,6.136,-.013],[-2.412,5.986,-.013],[-2.16,5.632,-.013],...teaStore.alternate.slice(1)]));
  }
  if(canopy){
    if(canopy.seedlingRoute)link('Home bench to Fern pickup','plugtray','fernbay',path(canopy,canopy.seedlingRoute));
    const locker=world.infrastructure.find(p=>p.site===rooms.indexOf(canopy)&&p.role==='locker');
    if(locker)link('Parcel lockers to Canopy residence','loggia','sleepgallery',[
      [locker.x,locker.z,locker.y],...path(canopy)]);
  }
  const ops=rooms.find(f=>f.type==='ops'),watch=site('watchhouse');
  if(ops&&watch&&Math.abs(ops.x-380)<.1&&Math.abs(watch.x-399.52)<.1){
    const hall=[...path(ops).reverse(),...[[380,6266.04],[388,6266.04],[388,6270.15],
      [399.52,6270.15],[399.52,6271.75]].map(([x,z])=>[x,z,watch.y])];
    link('Dispatch to signal room',ops.keys[2],watch.keys[2],[...hall,...path(watch)]);
    link('Dispatch to watch flat',ops.keys[2],'windowdesk',[...hall,...path(watch,watch.upperRoute)]);
    const canteen=site('messdoor');
    if(canteen){
      // Stay on the crossing plates and turn clear of the charger.
      // A diagonal from the apartment hits the open cable trench.
      const via=points=>points.map(([x,z])=>[x,z,330.014]);
      const crossing=via([[372.3,6266.04],[372.3,6273.55],[364,6273.55]]);
      link('Watch desk to crew canteen','windowdesk','teaurn',[
        ...path(watch,watch.upperRoute).reverse(),
        ...via([[399.52,6271.75],[399.52,6270.15],[388,6270.15],[388,6266.04]]),
        ...crossing,...path(canteen)]);
      link('Dispatch to breakfast service',ops.keys[2],'teaurn',[
        ...path(ops).reverse(),...via([[380,6271.49],[373.35,6271.49],[371.6,6273.65],[364,6273.65]]),
        ...path(canteen).slice(1)]);
      const yard=site('yarddoor'),bay=site('baydoor');
      if(yard){
        // The return rack is east of the tug lane. The two plates are the
        // only supported turns across the transverse joint on this apron.
        const lane=via([[372.3,6266.04],[372.3,6273.55],[371.6,6273.55],[371.6,6289.54]]);
        const apron=via([[371.6,6294.35],[368.13,6294.35],[364,6294.35]]);
        const hatch=[364,6289.54,329.959];
        link('Sealed trays to Crew Mess','yardpack','yardhatch',[...path(yard).reverse(),hatch]);
        link('Watch flat to provisions','windowdesk','yardpack',[
          ...path(watch,watch.upperRoute).reverse(),
          ...via([[399.52,6271.75],[399.52,6270.15],[388,6270.15],[388,6266.04]]),
          ...lane,...apron,...path(yard)]);
        const rescue=site('rscdoor');
        if(rescue){
          // Bridge the apron joints only at the two fitted bearing plates.
          // The crossing at Watch House lands on the east of the low roof.
          const east=via([[399.52,6270.15],[407.22,6270.15],[407.22,6292.79],[407.22,6296.42]]);
          const west=via([[371.6,6294.35],[378.6,6294.35],[380.25,6296.42],[385.233,6296.42],[390.46,6296.42]]);
          const into=route=>path(rescue,[[route[0][0],9.38,-.18],[route[0][0],7.26,-.176],
            [route[0][0],3.662],...route.slice(1)]);
          link('Signal room to drying island','relay','rsckit',[
            ...path(watch).reverse(),...east,...into(rescue.route)]);
          link('Provisions to inspection bench','yardpack','rscbench',[
            ...path(yard).reverse(),...via([[364,6294.35]]),...west,...into(rescue.alternate)]);
          if(bay)link('Hangar 5 to recovery bay','instruments','rscreceive',[
            ...path(bay).reverse(),...via([[365.85,6132.16],[365.85,6163.29],[372.3,6170.92]]),
            ...lane,...west,...into(rescue.freightRoute)]);
        }
        // Static inspection only. No live runway clearance is inferred.
        if(bay)link('Hangar 5 to receiving','instruments','yardscale',[
          ...path(bay).reverse(),...via([[365.85,6132.16],[365.85,6163.29],[372.3,6170.92]]),
          ...lane,...apron,...via([[357.57,6294.35]]),...path(yard,yard.freightRoute)]);
      }
    }
  }
  const arcade=site('arcade-entry'),flat=site('switchflat');
  if(arcade?.alternate&&flat){
    link('Repair bay to signwriter','gantry','windowdesk',[
      ...path(arcade,arcade.alternate.slice(3)).reverse(),
      ...path(flat,[[-2.772,8.12],[-4.938,8.12]],arcade.y-flat.y),...path(flat,flat.upperRoute)]);
  }
  const wares=site('marketwares'),kitchen=rooms.find(r=>r.type==='noodles');
  if(arcade&&wares?.alternate){
    const lane=points=>points.map(([x,z])=>[x,z,wares.y]);
    const counter=kitchen?.property.fixtures.find(t=>t.role==='cookware return');
    if(flat?.upperRoute&&counter){
      const bay=[counter.x,counter.z+1.267,kitchen.y-.09];
      link('Signwriter to the return counter','windowdesk','inkdrop',[
        ...path(flat,flat.upperRoute).reverse(),
        ...path(flat,[[-4.938,8.12],[-2.772,8.12]],arcade.y-flat.y),
        ...lane([[33.86,5445.62],[counter.x,5445.62]]),bay]);
      link('Returned pans to the press','inkdrop','handles',[
        bay,...lane([[counter.x,5445.62],[counter.x,5448.51]]),...path(wares,wares.alternate.slice(2))]);
    }
    link('Arcade to handle repair','gantry','handles',[
      ...path(arcade).reverse(),...lane([[33.86,5445.62],[28.08,5445.62],[28.08,5448.51]]),
      ...path(wares,wares.alternate.slice(2))]);
    if(kitchen)link('Noodle bar to stock aisle',kitchen.keys[2],'cookware',[
      ...path(kitchen).reverse(),...lane([[28.34,5431.1],[33.246,5431.1],[33.246,5433.401],
        [33.643,5435.45],[33.86,5445.62],[22.6,5445.62]]),...path(wares)]);
  }
  const canalWatch=site('lockdoor'),keeper=site('lockflat');
  if(canalWatch&&keeper){
    const floor=canalWatch.y,walk=pts=>pts.map(([x,z])=>[x,z,floor]);
    const landing=walk([[0,5720.752],[0,5726.1],[0,5730.57]]);
    link('Keeper’s flat to canal watch','lockbed','lockwindow',[
      ...path(keeper).reverse(),...path(canalWatch)]);
    link('Parts bench to lock lookout','locktools','lockview',[
      ...path(canalWatch,canalWatch.freightRoute).reverse(),...landing]);
    const meal=kitchen?.property.fixtures.find(t=>t.role==='cookware return');
    // Switchyard placements vary by seed. Connect the surveyed service
    // counter only on the matching block. Stay on the Fuxing approach.
    if(wares&&meal&&Math.abs(meal.x-28.08)<.02&&Math.abs(meal.z-5441.483)<.02){
      link('Night kitchen to keeper’s hatch','inkdrop','lockmeal',[
        [meal.x,meal.z+1.267,kitchen.y-.09],
        ...walk([[28.08,5445.61],[33.5,5445.5],[39.5,5448],[42.88,5447.75],[49,5448.5],[69,5452.5],
          [70.5,5471],[62,5535],[50.5,5641],[54.5,5674.5],[53,5711.5],[6,5718],
          [2.196,5720.05],[2.196,5722.2]])]);
    }
  }
  const market=site('thalassa'),tideway=site('tideway');
  if(market&&tideway?.upperRoute){
    const taverna=site('almyra');
    if(taverna){
      const toGalley=path(taverna,taverna.freightRoute);
      const provisions=site('kpdoor');
      if(provisions){
        link('Tideway desk to provisions','windowdesk','kptill',[
          ...path(tideway,tideway.upperRoute).reverse(),[-574.86,6968.914,13.06],
          ...path(provisions,provisions.customer)]);
        link('Galley to cold store','almycold','kpcold',[
          ...toGalley.slice().reverse(),[-574.86,6948.78,13.06],
          ...path(provisions,provisions.freightRoute)]);
        link('Fish hall to packing bench','icehouse','kppack',[
          ...path(market).reverse(),...path(provisions)]);
      }
      link('Ice store to taverna delivery','icehouse','almycold',[
        ...path(market).reverse(),...toGalley]);
      link('Tideway desk to dinner terrace','windowdesk','almyparty',[
        ...path(tideway,tideway.upperRoute).reverse(),[-574.86,6968.914,13.06],
        ...path(taverna,taverna.dining)]);
      link('Skiff landing to fish grill','landingslip','almygrill',[
        ...path(market,market.pierRoute).reverse(),...path(market).reverse(),
        ...path(taverna)]);
    }
    link('Net loft to fish market','boathouse','icehouse',[
      ...path(tideway).reverse(),...path(market)]);
    link('Desk to pier market','windowdesk','icehouse',[
      ...path(tideway,tideway.upperRoute).reverse(),[-574.86,6968.914,13.06],...path(market)]);
    const supply=rooms.find(r=>r.type==='supply');
    if(supply&&market.pierRoute){
      const from=path(supply).reverse(),[x,z]=path(market)[0];
      link('Chandlery to skiff landing',supply.keys[2],'landingslip',[
        ...from,[x,from.at(-1)[1],13.06],[x,z,13.06],...path(market).slice(1),...path(market,market.pierRoute)]);
    }
  }
  const folio=site('folio'),bank=rooms.find(f=>f.type==='bank');
  if(folio&&bank){
    // The road around the colonnade folds back at the pond. Keep the last
    // turn in the building's frame to meet the separate tenant entrances.
    const bends=[[-16.92,6800],[-16.92,6787.92],[-41,6787.92],[-41,6779.28],[-65,6779.28],[-65,6781.8]];
    const street=[...path(bank,bank.route.slice(1)).reverse(),...bends.map(([x,z])=>[x,z,folio.y])];
    const [,v]=folio.local(...bends.at(-1));
    const approach=route=>[...street,...path(folio,[[route[0][0],v],...route])];
    link('Exchange to book press',bank.keys[2],'presses',approach(folio.route));
    link('Exchange to pond flat',bank.keys[2],'windowdesk',approach(folio.upperRoute));
  }
  const optics=site('optics');
  if(folio&&optics){
    // The low drone passes at z=6781.8. Stay a metre farther north on
    // the same pavement to clear the overhang at standing eye level.
    const out=path(folio).reverse(),into=path(optics),walk=[6780.8,10.174];
    link('Folio to Pond Optics','presses','glazing',[
      ...out,[out.at(-1)[0],...walk],[into[0][0],...walk],...into]);
  }
  const songrim=site('pondsteps');
  if(optics&&songrim){
    link('Pond Optics to Songrim','glazing','pondwork',[
      ...path(optics).reverse(),[-85.94,6803,10.174],[-86.33,6823.4,10.174],
      [-84.55,6823.4,10.174],...path(songrim)]);
  }
  const sori=site('sori');
  if(sori&&folio&&optics&&songrim){
    // Meet the bridge north of the drone lane. The raised porch and
    // the room share a datum. The path sits 686 mm below it.
    const ground=10.174,low=ground-sori.y;
    const approach=(dest,freight=false)=>{
      const stairs=freight?[[13.95,-2.64,low],[12.64,-2.64,low],[10.711,-2.64,0]]:
        [[.94,9.61,low],[.94,9.041,low],[.94,7.245,0]];
      return path(sori,[...stairs,...dest]);
    };
    const bind=path(folio).reverse(),lens=path(optics).reverse(),desk=path(songrim).reverse();
    link('Folio prints to conservation','presses','soricopy',[
      ...bind,[bind.at(-1)[0],6780.8,ground],[-72.54,6780.8,ground],...approach(sori.freightRoute,true)]);
    link('Pond Optics to the photo gallery','glazing','soriprint',[
      ...lens,[-85.94,6803,ground],[-85.94,6780.8,ground],[-86.25,6767.22,ground],...approach(sori.route)]);
    link('Songrim to the reading room','pondwork','sorireturn',[
      ...desk,[-84.55,6823.4,ground],[-86.33,6823.4,ground],[-85.94,6803,ground],[-86.29,6767.22,ground],...approach(sori.books)]);
  }
  const wine=rooms.find(f=>f.type==='wine'),kiln=rooms.find(f=>f.type==='pottery');
  const shop=site('moinho'),lot=world.mill?.find(h=>h.kind==='store');
  if(shop&&lot){
    // Follow the public wicket and two separate flights up to the door.
    // Mill Road descends through several metres between the shop and bridge.
    const m=lot.setback,d=lot.gate,road=(u,v,h=.05)=>{
      const [x,z]=shop.at(u,v);
      return [x,z,oldGround(x,z)+h];
    };
    const turn=road(d+.582,m-1.19,.036)[2];
    const front=[road(0,m+1.56),road(0,m+.676),road(0,m+.38,.124),
      [...shop.at(0,m-.66),turn],[...shop.at(0,m-1.81),turn],
      [...shop.at(0,2.54),turn+.042],...path(shop)];
    link('Mill Road to the repair bench',lot.key,'millrepair',front);
    // Approach the side loading deck directly from its own gate.
    const [[u]]=shop.freightRoute;
    link('Goods gate to the wet bench','moinhogate','moinhowet',[
      road(u,m+1.324),road(u,m+.68),
      ...path(shop,[[u,m+.408,-.126],[u,m-2.168,.069]]),
      ...path(shop,shop.freightRoute.map(([x,z])=>[x,z,x>lot.width/2||z>0 ? .069 : 0]))]);
    const home=world.verandas,parcel=world.mill.find(h=>h.openings);
    if(home&&parcel){
      const gate=parcel.setback,walk=(v,H=.05)=>{
        const [x,z]=home.at(0,v);
        return [x,z,oldGround(x,z)+H];
      };
      const bottom=walk(gate-1.36,.18)[2];
      const garden=[walk(gate+1.37),walk(gate+.664),walk(gate+.378,.124),
        [...home.at(0,gate-.61),bottom],[...home.at(0,gate-1.81),bottom]];
      const uphill=[];
      for(let z=garden[0][1]-1;z>front[0][1]+1;z-=2)uphill.push([-102,z,oldGround(-102,z)+.05]);
      link('Garden gate to the pilot desk','cvgate','cvdesk',[...garden,...path(home,home.streetRoute)]);
      link('Kitchen to the reading room','cvwash','cvliving',[
        ...path(home,home.alternate.slice(1)).reverse(),...path(home,home.route.slice(1))]);
      link('Pilot desk to cutter repair','cvdesk','millrepair',[
        ...path(home,home.streetRoute).reverse(),...garden.slice().reverse(),...uphill,...front]);
    }
    const atelier=site('azuldoor');
    if(atelier){
      const slope=[];
      for(let z=6631;z>front[0][1]+1;z-=3)slope.push([-102,z,oldGround(-102,z)+.05]);
      link('Painting bench to cutter repair','azulfresco','millrepair',[
        ...path(atelier).reverse(),[-79.84,6653.13,10.03],[-79.53,6656.97,10.03],
        [-92.27,6657.71,10.03],[-97.68,6657.71,10.13],[-102,6658.23,10.05],
        ...slope,...front]);
    }
  }
  const inn=site('innhouse'),bake=site('doce');
  // Keep to the outer edge until the bakery's side passage. Turning back
  // immediately at the inn clips an obstruction on some street layouts.
  if(bake&&inn)link('Inn to terrace bakery','scullery','fornada',[
    ...path(inn).reverse(),[-76.23,6618.565,19.03],[-76.23,6617.41,19.03],...path(bake)]);
  if(wine&&kiln&&world.shotsExtra.tiledwalk){
    const a=path(wine),b=path(kiln),z=6663.46;
    const east=[a[0][0],z,wine.y],west=[b[0][0],z,kiln.y];
    const island=[[-59.65,6660.48,10.31],[-59.65,6661,10.31],[-59.65,6661.4,10.03],[-59.65,z,10.048]];
    link('Wine racks to pottery wheel',wine.keys[2],kiln.keys[2],[...a.slice().reverse(),east,west,...b]);
    link('Tram island to cellar','tiledwalk',wine.keys[2],[...island,east,...a]);
    link('Tram island to pottery','tiledwalk',kiln.keys[2],[...island,west,...b]);
    const tile=site('azuldoor');
    if(tile){
      const aisle=path(tile),side=path(tile,tile.freightRoute),home=path(tile,tile.upperRoute);
      const forecourt=[[-79.53,6656.97,10.03],[-79.84,6653.13,10.03]];
      link('Pottery wheel to painting bench',kiln.keys[2],'azulfresco',[
        ...b.slice().reverse(),...forecourt,...aisle]);
      link('Tram stop to the wash court','tiledwalk','azulreceive',[
        ...island,west,...forecourt,[-81.765,6651.453,10.03],[-81.765,6648.41,10.03],...side]);
      link('Painter’s desk to the sample room','azuldesk','azulchips',[
        ...home.reverse(),...path(tile,tile.collect)]);
    }
  }
  if(world.naru&&folio)riverWalk(world,links);
  for(const tour of world.highStreet||[])link(...tour);
  if(world.naru&&folio){
    links.push(riverFlight(world));
  }
  valeTours(world,link,path);
  cloudTours(world,link,path);
  if(world.cloudCourt&&world.skyBay){
    const flight=mailFlight(world,rooms.find(f=>f.type==='home'));
    if(flight)links.push(flight);
  }
  return links;
}
