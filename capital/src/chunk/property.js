// Physical addresses and client needs, not offers or simulated income.
// Units are metres. An anchor is a point on a fixture, not a spawn position.
export const needs={
  ferry:['River passenger terminal','Bring timed supplies to the service door, reload the ticket printers and clear the upstairs tea tables between sailings.'],
  mount:['Museum exhibit workshop','Bring padded crates to the conservation aisle, inspect the mounts and collect a wing drawing at the study desk.'],
  post:['Civic postal branch','Return letter bags to the sorting cases and collect the teal museum parcel at the rear belt.'],
  rescue:['Civilian recovery station','Return wet suits to the drying island and take the removed courier motor to the inspection bench.'],
  teahaus:['Tea blender','Collect the wrapped wholesale order through the blue curtain. Clear the fragile tasting service separately.'],
  kopitiam:['Neighbourhood coffee house','Return cups to the wash bench and reset breakfast tables. Restock through the street shutter.'],
  clinic:['Community clinic','Leave sealed supplies at the receiving bench. Service the public waiting area separately from the private rooms.'],
  lock:['Canal watch','Deliver parts at the west bench and return the logbook to the watch desk.'],
  printshop:['Books and printing','Sort used editions and bring fresh paper to the proof press through the alley.'],
  pastry:['Pastry shop','Receive cake moulds, collect a wrapped order and return cooled trays to the wash station.'],
  herbalist:['Herb shop','Collect a sealed order from the wrapping table and return empty tins through the covered walk.'],
  ferragens:['Tool repair','Receive a chipped scoring wheel, clean the guides and return the checked tile cutter to the painter.'],
  azulejo:['Tile painter','Sort glaze tests, pack a fragile commission and return the sample boards.'],
  greengrocer:['Pier provisions','Weigh produce, restock the dairy case and separate incoming crates from packed orders.'],
  taverna:['Harbour taverna','Receive chilled fish through the market door, clear the terrace and return dishes to the kitchen.'],
  fishmonger:['Fish market','Receive the catch at the quay, replenish ice and rinse crates after service.'],
  kitchenware:['Kitchenware','Collect dented pots for repair and deliver clean sets to the night market.'],
  provisions:['Catering depot','Check chilled deliveries, seal meal carriers and collect trolleys from the return rack.'],
  canteen:['Crew canteen','Refill the tea urns, collect trays and sort returned crockery between shifts.'],
  photography:['Photography gallery','Bring bound journals to the archive desk and return loan cases through the receiving door.'],
  optics:['Optical workshop','Deliver frames, clean the fitting desk and return the finished lenses.'],
  grain:['Rice merchant','Weigh the grain, seal the order and sweep the sales floor.'],
  tea:['Tea merchant','Return the tasting ware and weigh the sorted tea before dispatch.'],
  inn:['Inn','Clear breakfast settings and return fresh linen to the guest rooms.'],
  laundry:['Laundry','Receive linen at the rear and return pressed clothing at the counter.'],
  tailor:['Alterations','Collect pressed garments and deliver fabric to the workroom.'],
  market:['Retail','Collect crates and return stock before trading.'],
  bakery:['Bakery','Move trays between the oven and service hatch.'],
  lounge:['Hospitality','Clear glasses after closing.'],
  archive:['Public archive','Handle sensitive files at the catalogue desk.'],
  wine:['Cellar','Inspect barrels and deliver cases.'],
  garden:['Horticulture','Inspect irrigation around the planters.'],
  ops:['Garrison','Check flight equipment in a controlled area.'],
  bank:['Finance','Deliver sealed documents to the teller.'],
  marine:['Sailmaker','Collect canvas at the cutting bench.'],
  noodles:['Restaurant','Clear the counter and degrease the cook line.'],
  book:['Bookseller','Restock shelves and collect returns.'],
  repair:['Workshop','Collect components from the repair bench.'],
  radio:['Broadcast','Service equipment outside recording time.'],
  cafe:['Café','Return cups and wipe down tables.'],
  home:['Operator home','Workstation, delivery hatch and equipment storage.'],
  pottery:['Ceramics','Transport fragile glazed ware.'],
  supply:['Chandlery','Deliver marine fittings to the quay.'],
  records:['Public office','Collect records and clear the public desks.'],
  parcel:['Freight','Sort deliveries at the roller line.'],
  reading:['Reading hall','Shelve returned books before opening.'],
  office:['Office cleaning','Clear the meeting room first. Avoid private desks.'],
  quick:['Fast food','Separate glassware, load the washer and clean the prep line.'],
  grocery:['Supermarket','Move chilled stock from the receiving bay.'],
  police:['Police station','Deliver sealed items at the public counter.'],
  building:['Construction','Stage beams and inspect scaffold joints.'],
  mall:['Shopping arcade','Service the common aisle and deliver tenant stock.'],
  party:['Residential cleanup','Sort bottles, recover the keepsake and mop the spill.']
};
const neighbourhood={
  city:'Market wards',town:'Hillside streets',suburb:'Outer housing',towers:'Financial centre',
  square:'Civic square',oldtown:'Artisans’ quarter',future:'White Gardens',wall:'Garrison',
  monument:'Exchange district',coast:'Harbour',under:'Underground city'
};
export const infill={
  city:['office','quick','party','police','grocery','building','mall'],
  suburb:['party','grocery','quick','police','building','mall'],
  town:['police','quick','party','grocery'],
  towers:['office','home','quick','mall','building','party'],
  future:['office','party']
};
// Keep the first five landmarks at their existing bookmarks. Place the largest
// employers first. Re-evaluate commercial frontage, depth and proximity on
// every seed rather than replacing a particular residential lot by index.
export function assign(lots,biome,base){
  const addresses=lots.slice(0,base.length);
  addresses.forEach((f,i)=>f.type=base[i]);
  const remaining=lots.slice(base.length);
  const home=addresses.find(f=>f.type==='home')||addresses[0];
  const chosen=new Map();
  for(const type of ['mall','grocery','building','office','party','home','police','quick']){
    if(!infill[biome]?.includes(type))continue;
    const options=remaining.filter(f=>{
      const {L,B,h}=f.host;
      if(type==='mall')return L>=15&&B>=10&&f.extra;
      if(type==='building')return L>=11.8;
      if(type==='grocery')return L>=11.5||f.extra&&biome!=='suburb';
      if(type==='office')return h>=7.5;
      if(biome==='suburb'&&type==='party')return h>=5.3&&L<13;
      if(biome==='suburb'&&type==='quick')return L>=12;
      return true;
    });
    const score=f=>{
      const {L,B,h}=f.host;
      const distance=Math.hypot(f.x-home.x,f.z-home.z);
      if(type==='mall')return L+B;
      if(type==='building')return L+.38*B-.012*distance;
      if(type==='grocery')return L+.02*B-.009*distance;
      if(type==='office')return h*.45+(f.extra||0)-distance*.025;
      if(type==='party'||type==='home')return -distance-.5*L;
      return (type==='quick'?L:0)-distance*.019;
    };
    // Existing tenancies take precedence when their host still qualifies.
    // A missing lease can use an unassigned lot without evicting the next one.
    const priority=f=>f.lease===type?2:f.lease?0:1;
    options.sort((a,b)=>priority(b)-priority(a)||score(b)-score(a));
    if(!options.length)continue;
    chosen.set(type,options[0]);
    remaining.splice(remaining.indexOf(options[0]),1);
  }
  for(const type of infill[biome]||[]){
    if(chosen.has(type))addresses.push(Object.assign(chosen.get(type),{type}));
  }
  return addresses;
}
export function register(f,name,title,style){
  const {type}=f;
  const [use,work]=needs[type], [x,z]=f.at(style.offset,style.approach??3.96);
  const id=name+'-'+type+'-'+Math.round(x*10)+'-'+Math.round(z*10);
  const site={id,title,use,work,district:neighbourhood[name],x,y:f.y,z,type,fixtures:[]};
  if(type==='home'){
    site.housing={
      city:['Market studio','Rent'],town:['Hillside walk-up','Rent'],suburb:['Garden house','Buy'],
      future:['Canopy residence','Buy'],towers:['Financial district flat','Rent']
    }[name];
  }
  f.property=site;
  f.mark=(role,u,v,y=0)=>{
    const [x,z]=f.at(u,v);
    site.fixtures.push({role,x,y:f.y+y,z});
  };
  f.mark('threshold',style.offset,style.sill??3.45);
  if(f.extra)f.mark('annex',0,-3.75);
}
export function districtRegister(world,name){
  const sites=world.interiors.map(f=>f.property);
  for(const p of sites){
    p.services=(world.infrastructure||[]).filter(d=>d.site===sites.indexOf(p)).map(d=>d.id);
  }
  const operators=sites.filter(p=>p.housing);
  // Straight-line distances support location comparison only. No assumed
  // propagation model, battery range, rent, contract or access entitlement.
  for(const p of operators){
    p.neighbours=sites.filter(s=>s!==p).map(s=>({id:s.id,title:s.title,
      metres:Math.round(Math.hypot(s.x-p.x,s.z-p.z))})).sort((a,b)=>a.metres-b.metres);
  }
  world.properties=sites.concat((world.retail||[]).filter(t=>!t.interior||t.interior!==t.id));
}
