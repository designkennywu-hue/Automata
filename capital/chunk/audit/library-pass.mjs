// One world per biome for the room, movement and draw-cost checks. From capital:
// node chunk/audit/library-pass.mjs city square
// With no names the test covers all eleven default environments.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {verifyRooms} from './rooms.mjs';
import {verifyApproaches} from './approaches.mjs';
import {verifyProfiles} from './turned-profiles.mjs';
import {cityLeases} from '../../src/chunk/city-blocks.js';

const minimum={city:26,square:7,wall:6,town:11,suburb:12,future:8,oldtown:7,under:6,towers:13,coast:6,monument:6};
const requested=process.argv.slice(2);
const sums={rooms:{},machine:{},profiles:{}};
function check(name,scene){
  const {world:w}=scene;
  // A disappearing shop can otherwise reduce the denominator and leave all
  // remaining checks green. Keep the default map's known addresses covered.
  assert(w.interiors.length>=minimum[name],name+' lost one or more primary sites');
  if(name==='city'){
    for(const [type,x,z] of cityLeases)
      assert(w.interiors.some(f=>f.type===type&&Math.hypot(f.x-x,f.z-z)<.025),'Review '+type+' at '+x+', '+z);
    for(const key of ['threadlane','lanepost','pilotflat','laneparcels','grainfront','teagate','danbing','laundry','bencao','bencaopilot','camelliacover','bencaoscooters','yuefang','yueseal','yueblinds','leafdoor','leafreading','leafdelivery','leafpress','camwayrow','camwaysill','camwaydial','camwaylid'])
      assert(w.shotsExtra[key],key+' is no longer available');
  }
  const poses=w.shotsExtra;
  if(name==='oldtown')assert(w.interiors.some(f=>f.type==='ferragens'&&f.freightRoute?.length)&&poses.moinho&&poses.moinhowheel&&poses.millrepair,'Missing repair shop or loading route');
  if(name==='oldtown')assert(w.verandas?.property.housing&&poses.cvdesk&&poses.cvdoor&&poses.cvwash,'Missing Mill Road rental');
  if(name==='oldtown')assert(w.mill?.length===5&&poses.millrow&&poses.milltools&&poses.millbeds,'Missing Mill Road gardens');
  if(name==='oldtown')assert(w.azulCourt&&poses.azulthrough&&poses.azuldesk&&poses.azulfresco,'Missing tile works');
  if(name==='oldtown')assert(w.doce&&poses.doce&&poses.fornada&&poses.pantrylane,'Missing Doce bakery');
  if(name==='under')assert(w.lockHouse&&poses.lockpilot&&poses.lockflat&&poses.lockview,'Missing Gate 07');
  if(name==='under')assert(w.kitchenware&&poses.marketwares&&poses.handles&&poses.cookware,'Missing Wan Xing');
  if(name==='wall')assert(w.crewCanteen&&poses.messdoor&&poses.teaurn&&poses.groundcart,'Missing canteen or ground support');
  if(name==='wall')assert(w.rescueStation&&poses.rscdoor&&poses.rscgoods&&poses.rscreceive,'Missing rescue station');
  if(name==='wall')assert(w.crewYard&&poses.yarddoor&&poses.yardintake&&poses.yardpack,'Missing catering depot');
  if(name==='square'){
    assert(w.centralPost&&poses.pstdoor&&poses.pstgoods&&poses.pstreceive,'Missing Central Post');
    assert(w.folioHome&&poses.loggiagate&&poses.proofdrop&&poses.keeperaisle,'Missing Library court home');
    assert(w.squareKiosk&&poses.pressdrop,'Missing Civic Press');
    assert(w.lindenCafe&&poses.linden&&poses.rinse&&poses.unpack,'Missing Linden Café');
  }
  if(name==='coast')assert(w.kipos&&poses.kppack&&poses.kpgoods&&poses.kpcold,'Missing pier provisions or cold store');
  if(name==='coast')assert(w.almyra&&poses.almygrill&&poses.almygoods&&poses.almyrail,'Missing Almyra or working quay');
  if(name==='coast')assert(w.tideMarket&&poses.thalassa&&poses.icehouse&&poses.berthlook,'Missing fish market or residential view');
  if(name==='monument')assert(w.pondStep&&poses.pondsteps&&poses.pondwork&&poses.maru,'Missing Songrim home');
  if(name==='monument')assert(w.naru&&poses.nrboard&&poses.nrtea&&poses.nrwalk,'Missing Naru');
  if(name==='monument')assert(w.sori&&poses.soriprint&&poses.soricopy&&poses.sorilibrary,'Missing Sori gallery, lab or library');
  if(name==='monument')assert(w.pondOptics&&poses.optics&&poses.glazing&&poses.lensdrop,'Missing Pond Optics');
  if(name==='town')assert(w.crownFlat?.property.housing&&poses.ccview&&poses.ccbed&&poses.ccdoor,'Missing the upper rental on Crown Hill');
  if(name==='town')assert(w.cycleWorks&&poses.cargoframe&&poses.wheeltrue&&poses.cycleparts&&poses.cyclestamp,'Missing Crown Hill workshop or alley');
  if(name==='town')assert(w.marketCounters===10&&w.laneFronts===4&&poses.guides&&poses.wrapping&&poses.earthen,'Missing Town bookshop, workshops or market');
  if(name==='suburb'){
    assert(poses.aldercourt&&poses.ringwalk&&poses.coppercup&&poses.stemtable&&poses.alderbridge&&w.atrialGlass,'Missing Alder Court');
    assert(w.cottageHome&&poses.orchard&&poses.windowdesk&&poses.orchardrise&&poses.valezebra,'Missing the cottage or crossing');
    assert(poses.grocer&&poses.marketfront&&poses.cartbay&&poses.valegreen&&poses.valeshelter,'Missing market approach or bus stop');
  }
  if(name==='suburb')assert(w.valeStops&&poses.freshstand&&poses.cratepass&&poses.seedbox,'Missing shop or seed exchange');
  if(name==='towers'){
    assert(w.level80&&poses.lvlift&&poses.lvgarden&&poses.lvdesk&&poses.lvparcels,'Missing level 80');
    assert(w.riverLaundry&&poses.tidewash&&poses.drums&&poses.pressline&&poses.linenbay,'Missing laundry at 342');
    assert(w.riverCourt&&poses.riverdesk&&poses.fernroom&&poses.gallery334&&poses.rainwalk,'Missing Riverside 334');
    assert(w.interiors.filter(f=>f.type==='home'&&f.property.housing).length>=2,'Missing either Cloud Towers home');
    assert(w.cloudCourt&&poses.cloudcourt&&poses.linkway&&poses.pickup,'Missing mail court');
    assert(w.skyGardens===5&&poses.skycargo&&w.districtTours.some(t=>t.airborne),'Missing sky approach');
  }
  if(name==='future')assert(w.teahaus&&poses.baydoor&&poses.baygoods,'Missing Teahaus');
  if(name==='future')assert(w.kopiHouse&&poses.kopidoor&&poses.kopigoods,'Missing Kopi House');
  if(name==='future')assert(w.meranti&&poses.merantigate&&poses.merantistores,'Missing Meranti Clinic');
  if(name==='future')assert(poses.loggia&&poses.rainbench&&poses.sleepgallery,'Missing Canopy residence');
  const results={rooms:verifyRooms(name,scene),machine:verifyApproaches(name,scene),profiles:verifyProfiles(name,scene)};
  for(const [suite,counts] of Object.entries(results))for(const [key,n] of Object.entries(counts))
    sums[suite][key]=(sums[suite][key]||0)+n;
  console.log('Verified',name,JSON.stringify(results));
  assert.equal(results.rooms.failures+results.machine.failed,0);
}
for(const name of requested.length?requested:Object.keys(minimum)){
  assert(Object.hasOwn(minimum,name),'Unknown biome '+name);
  try{check(name,await load(name));}catch(error){
    process.exitCode=1;
    console.error('Review',name,error.message,error.stack?.split('\n')[1]);
  }
}
console.log('Total',JSON.stringify(sums));
