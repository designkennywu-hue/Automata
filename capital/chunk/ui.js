// Dresses the shared page as the biome library. The page's own buttons keep doing the work; these give them clearer faces.
(() => {
  const $ = s => document.querySelector(s), el = (t, o = {}, ...kids) => { const e = Object.assign(document.createElement(t), o); e.append(...kids); return e; }, keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { } };
  const shots = $('#shots'), here = window.__BIOME__, h2 = t => el('h2', { textContent: t });
  // Several district walks finish at the same bench. A shared link with
  // a starting bookmark must select that walk in both the menu and timer.
  function requestedRoute(routes){
    const target=new URLSearchParams(location.search).get('route');
    if(!target)return -1;
    const from=location.hash.slice(1);
    const exact=routes.findIndex(r=>r.origin===from&&r.target===target);
    return exact<0?routes.findIndex(r=>r.target===target):exact;
  }
  const biomes = el('nav', { id: 'biomes' }); biomes.setAttribute('aria-label', 'Biomes');
  for (const [id, href, name, note] of window.__BIOMES__) { const a = el('a', { href }, el('span', { textContent: name }), el('small', { textContent: note })); if (id === here) a.setAttribute('aria-current', 'page'); biomes.append(a); }
  const fold = el('button', { id: 'fold', type: 'button', innerHTML: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>' }), shut = v => { shots.classList.toggle('shut', v); fold.setAttribute('aria-expanded', !v); fold.title = v ? 'Open panel' : 'Close panel'; fold.setAttribute('aria-label', fold.title); keep('panel', v ? 'shut' : 'open'); }; fold.onclick = () => { shut(!shots.classList.contains('shut')); fold.blur(); }; shut(keep('panel') === 'shut');
  // drones: one press puts you in it, on open ground by whatever you were looking at. The same drone comes along to the next biome.
  const drones = el('div', { id: 'drones' }), fly = k => { const c = window.__cap; if (!c) return; if (c.me.on && c.pilot.kind === k) return c.walk(false); if (!c.me.on) c.walk(true); document.querySelector(`#fleet button[value="${k}"]`)?.click(); };
  drones.setAttribute('role', 'group'); drones.setAttribute('aria-label', 'Drones');
  biomes.addEventListener('click', e => { const a = e.target.closest('a'), c = window.__cap; if (a && c?.me.on) { const u = new URL(a.href); u.searchParams.set('drone', c.pilot.kind); a.href = u; } });
  const seg = el('div', { id: 'seg' }), opts = el('div', { id: 'opts' }), foot = el('footer'), sky = el('div', { id: 'weather', className: 'opts' }); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Time of day');
  shots.prepend(el('header', {}, el('h1', { textContent: 'Biome library' }), fold), h2('Biomes'), biomes, h2('Fly a drone'), drones, h2('Views')); shots.append(h2('Time of day'), seg, sky, h2('Display'), opts, foot);
  const help = el('button', { id: 'help', type: 'button', textContent: 'Controls', title: 'Show or hide the controls (?)' }), keys = v => { document.body.classList.toggle('nokeys', !v); help.setAttribute('aria-expanded', v); keep('controls', v ? 'on' : 'off'); }; help.onclick = () => { keys(document.body.classList.contains('nokeys')); help.blur(); }; document.body.append(help); keys(keep('controls') !== 'off');
  addEventListener('keydown', e => { if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) help.click(); });
  // Each entry links a door to the rooms behind it, without a scene change.
  // Use the same named views as the URL hash and the scene inspector.
  function interiors(c) {
    const rooms = c.world.interiors;
    if(!rooms?.length)return;
    // Exterior views are also offered in the general view list. Prefer
    // the authored room label when the engine only capitalised a key.
    const viewTitles=new Map();
    for(const r of rooms){
      if(r.keys?.[0])viewTitles.set(r.keys[0],r.title+' entrance');
      for(const look of r.looks||[])if(look.label)viewTitles.set(look.key,look.label);
    }
    for(const b of document.querySelectorAll('#views button[data-s]')){
      const k=b.dataset.s;
      if(k&&viewTitles.has(k)&&b.textContent===k[0].toUpperCase()+k.slice(1))b.textContent=viewTitles.get(k);
    }
    const box=el('section',{id:'visits'});
    const choose=el('select', {title:'Choose a building'});
    choose.setAttribute('aria-label','Building to explore');
    for(const [i,r] of rooms.entries())choose.append(el('option',{textContent:r.title,value:String(i)}));
    const locations=el('div',{className:'locations'});
    const owns=(r,key)=>r.keys.includes(key)||r.looks.some(l=>l.key===key)||r.apartmentTours?.some(t=>t.key===key);
    const hash=location.hash.slice(1), initial=rooms.findIndex(r=>owns(r,hash));
    const unit=el('select',{id:'visit-unit',title:'Choose an upstairs room'});
    unit.setAttribute('aria-label','Upstairs room');
    unit.onkeydown=e=>e.stopPropagation();
    unit.onchange=()=>{c.go(unit.value,true);unit.blur();};
    let listed=null;
    choose.selectedIndex=Math.max(initial,0);
    const buttons=['Doorway','Inside','Back room'].map((label,i)=>{
      const b=el('button',{type:'button',textContent:label});
      b.onclick=()=>{ c.go(b.dataset.s,true); b.blur(); };
      locations.append(b);
      return b;
    });
    const extras=el('div',{className:'sightlines'}), info=el('div',{className:'property'});
    const preview=el('button',{id:'preview-route',textContent:'Preview route',type:'button'});
    const apartment=el('button',{id:'preview-upper',textContent:'Tour apartment',type:'button'});
    const freight=el('button',{id:'preview-freight',textContent:'Freight route',type:'button'});
    const district=el('button',{id:'preview-district',type:'button',textContent:'Preview connection'});
    const previews=[preview,apartment,freight];
    const upperLabel=()=>listed?.type==='mall'?'Tour gallery':['tea','grain','inn'].includes(listed?.type)?'Tour upstairs':'Tour apartment';
    let touring;
    c.world.tourState=(active,upper,delivery,connected,arrived)=>{
      if(!active&&touring===district)c.E?.finishTrial?.(arrived);
      touring=active?(connected?district:upper?apartment:delivery?freight:preview):null;
      for(const btn of previews){
        btn.textContent=touring===btn?'Stop preview':btn===apartment?upperLabel():btn===freight?'Freight route':btn===district?'Preview connection':'Preview route';
        btn.setAttribute('aria-pressed',String(touring===btn));
      }
    };
    for(const btn of previews)btn.onclick=()=>{
      if(touring===btn)c.world.cancelVisit();
      else{
        const room=rooms[choose.selectedIndex],upper=btn===apartment;
        if(upper&&!room.upperRoute||btn===freight&&!room.freightRoute)return;
        const start=btn===freight?room.freightEntry:upper?room.looks.find(l=>l.id==='entryhall').key:null;
        c.go(start??room.keys[0],true);
        c.world.preview(room,btn===freight?'freight':upper,unit.value);
      }
      btn.blur();
    };
    for(const event of ['wheel','keydown','pointerdown'])addEventListener(event,e=>{
      if(!previews.includes(e.target))c.world.cancelVisit();
    },true);
    function link(name,id,key,group){
      const button=el('button',{type:'button',textContent:name});
      button.classList.toggle('on',id===key);
      button.onclick=()=>{c.go(id,true);button.blur();};group.append(button);
    }
    const set=(idx,key)=>{
      const r=rooms[idx], p=r.property;
      if(listed!==r){
        listed=r;
        if(touring!==apartment)apartment.textContent=upperLabel();
        unit.textContent='';unit.hidden=!r.apartmentTours;
        for(const t of r.apartmentTours||[])unit.append(el('option',{value:t.key,textContent:t.title}));
        unit.value=r.apartmentTours?.[0]?.key||'';
      }
      if(r.apartmentTours?.some(t=>t.key===key))unit.value=key;
      apartment.hidden=!r.upperRoute;freight.hidden=!r.freightRoute;
      const label={editions:'New editions',guides:'Window display',wrapping:'Order bench',bookline:'Shop lane',
        bookreverse:'Gable end',bookcourt:'Reading court',marketrow:'Market stalls',folded:'Market books',
        bookbend:'Workshop lane',lowerbay:'Opposite door',earthen:'Earthenware',
        pickup:'Dispatch shelf',skycargo:'Delivery tray',vines:'Fern balcony',orchard:'Sky orchard',
        dusk:'Roof nursery',prism:'Upper landing',linkway:'Covered walk',cloudcourt:'Mail court',freshstand:'Produce stand',
        cratepass:'Crate returns',seedbox:'Seed exchange',fishquay:'Quay approach',landfish:'Market from the water',marketsteps:'Skiff steps',
        weighfish:'Weighing counter',fillet:'Filleting bench',landingslip:'Skiff landing',berthlook:'From the berth',quayarch:'Across the pier',netcart:'Net cart',
        songrim:'Pond path',courteaves:'Tiled roof',pondsleep:'Bedroom',ondolbath:'Washroom',pondcook:'Kitchen',pondslot:'Delivery shelf',
        dociaria:'Bakery frontage',nata:'Tart display',ovens:'Deck ovens',pastrybench:'Filling bench',pantrylane:'Service lane',
        cookware:'Stock aisle',totes:'Pot return',underrow:'Shop approach',houseline:'Return counter',
        rainbench:'Propagation bench',sleepgallery:'Sleeping nook',ticker:'Exchange clock',slip:'Statement window',
        fitdesk:'Frame fitting',lensdrop:'Courier window',pondside:'Park approach',annex:'Annex',desk:'Workstation',gallery:'Gallery',bridge:'Bridge',mezzanine:'Mezzanine',
        loft:'Skyline',windowdesk:'Window desk',landing:'Air delivery',kitchen:'Kitchen',overlook:'Window',salon:'Living room',galley:'Galley',washroom:'Washroom',bedroom:'Bedroom',ensuite:'Bath',entryhall:'Entry hall',cooktop:'Kitchen detail',boutique:'Bakery shop',
        dishroom:'Wash line',pass:'Hot pass',banquette:'Dining room',boardroom:'Meeting suite',studio:'Studio',vaultdesk:'Records',reception:'Reception',receiving:'Receiving',
        tasting:'Tasting counter',barrels:'Barrel racks',wheel:'Potter’s wheel',glaze:'Glazing bench',broth:'Stock pots',washup:'Dishwashing',
        dispatch:'Flight desk',airframe:'Repair bench',service:'Battery bay',teller:'Deposit window',clearing:'Clearing desk',strongroom:'Vault',
        cradle:'Book scanner',transfer:'Document transfer',orrery:'Globe',sewing:'Sewing machine',rigging:'Rigging bench',promenade:'Colonnade',apron:'Flight line',lanterns:'Noodle lane',cooperage:'Barrel yard',atelier:'Pottery stall',stitching:'Sewing',pressing:'Pressing',lane:'Shop lane',balcony:'Balcony',family:'Upstairs flat',walkups:'Walk-ups',sleep:'Bedroom',bath:'Washroom',waiting:'Waiting room',intake:'Service counter',lanehouse:'Linen Court',serviceyard:'Rear lane',gallerydoor:'Balcony entry',skyflat:'Fifth floor',rearbed:'Rear bedroom',steam:'Steam press',claim:'Collection',twins:'Twin beds',shelves:'Library flat',cookline:'Kitchen',sill:'Second floor view',highsill:'Fifth floor view',
        'arcade-entry':'Street door',capsules:'Arcade',cranes:'Claw machines',gantry:'Repair bench',spares:'Service approach',
        quayside:'Quayside',netloft:'Net loft',berth:'Boat landing',quaygalley:'Kitchen',cabin:'Bedroom',loggia:'Balcony',
        passage:'Design gallery',concourse:'Main court',canopy:'Roof structure',directory:'Floor guide',
        folioflat:'Kitchen and lounge',ondol:'Sleeping room',paperlane:'Arcade approach',pondfront:'Pond side',parkroof:'Overhead',
        watchtower:'Signal box',watchrail:'Observation balcony',watchbath:'Washroom',watchgalley:'Kitchen',
        ricelane:'Rice shop',dialscale:'Weighing',sackcart:'Delivery court',riceloft:'Stock loft',
        fullcorner:'Street corner',merchantrow:'Merchant row',yongchang:'Breakfast shop',danbing:'Street griddle',deliveryscooter:'Scooter',yongfloor:'Above the shop',
        teasamples:'Samples',teaware:'Tea service',teareturn:'Rear elevation',backchest:'Delivery yard',
        yuan:'Tea merchant',tealane:'At street level',teawell:'Open court from above',teacourt:'Light well',winnow:'Winnower',packingtea:'Packing station',
        gardenroom:'Garden window',bootbench:'Boot bench',marketwindow:'Market window',sleepout:'Sleeping area',wok:'Kitchen',lightwell:'Light well',nightshift:r.type==='watch'||here==='wall'?'Berth':'Alley entrance',
        frontroom:'Front room',backstair:'Rear stair',switchflat:'Upper landing',
        clayroom:'Potter’s room',pressroom:'Vintner’s room',guestwalk:'Inn entrance',upperhill:'From the lane',
        dawnview:'Terrace view',hipped:'Roofline',innsteps:'Guest stair',innservice:'Service lane',
        fernery:'Fern house',mistline:'Misting line',repot:'Potting bench',cistern:'Reservoir',
        guestbath:'Guest bath',pottable:'Breakfast service',kitchenette:'Kitchenette',keeper:'Caretaker’s flat',
        landingcourt:'Terraces stop',tiledwalk:'Stop overview',crossing:'Tram crossing',kilnside:'Kiln window',glazewindow:'Display case',
        cooper:'Across the tracks',cooperage:'Barrel yard',atelier:'Studio door',
        partswash:'Parts wash',h5west:'Hangar 5 west',rollerdoor:'Cargo shutter'};
      extras.textContent='';
      for(const look of r.looks)link(look.label||label[look.id]||look.id,look.key,key,extras);
      info.textContent='';
      const heading=p.housing?p.housing[1]+' · '+p.district:p.note||p.use+' · '+p.district;
      info.append(el('strong',{textContent:heading}),el('span',{textContent:p.work}));
      if(p.housing&&p.note)info.append(el('span',{textContent:p.note}));
      if(p.neighbours?.length){
        const nearby=p.neighbours[0];
        info.append(el('span',{textContent:nearby.title+' · '+nearby.metres+' m direct'}));
      }
      const services=c.world.infrastructure?.filter(a=>a.site===idx).map(a=>a.label)||[];
      if(services.length)info.append(el('span',{textContent:services.join(' · ')}));
      choose.selectedIndex=idx;
      buttons.forEach((b,i)=>{
        b.dataset.s=rooms[idx].keys[i];
        b.classList.toggle('on',b.dataset.s===key);
      });
    };
    set(choose.selectedIndex,hash);
    choose.onchange=()=>{
      const idx=choose.selectedIndex;
      set(idx); choose.blur(); c.go(rooms[idx].keys[0],true);
    };
    choose.onkeydown=e=>e.stopPropagation();
    // Small shopfronts have two views and no back-room tour. Let the player
    // compare different branches without having to know their search names.
    const branches=(c.world.places||[]).filter(p=>String(p[3]).startsWith('shop-')&&c.world.shotsExtra?.[p[3]+'-in']);
    const shop=el('select',{title:'Choose a street shop'});
    shop.setAttribute('aria-label','Street shop');
    const retail=el('div',{className:'sightlines'});
    const fromStreet=el('button',{type:'button',textContent:'Street'});
    const atCounter=el('button',{type:'button',textContent:'Counter'});
    function branchView(key){
      const id=branches.find(p=>key===p[3]||key===p[3]+'-in')?.[3];
      if(id)shop.value=id;
      fromStreet.classList.toggle('on',!!id&&key===id);
      atCounter.classList.toggle('on',!!id&&key!==id);
    }
    // Keep the selection in sync when using the place finder.
    c.world.onInteriorView=key=>{
      const i=rooms.findIndex(r=>owns(r,key));
      if(i>=0)set(i,key);
      if(branches.length){
        branchView(key);
        if(i<0)for(const b of [...buttons,...extras.children])b.classList.remove('on');
      }
    };
    const pace=el('button',{type:'button',id:'street-pace',title:'Keep camera movement at walking speed beyond the doorway'});
    const speed=on=>{
      c.world.streetPace=on;
      pace.setAttribute('aria-pressed',on);
      pace.textContent=on?'Walking speed':'Automatic speed';
    };
    speed(false);
    pace.onclick=()=>{speed(!c.world.streetPace);pace.blur();};
    box.append(h2('Interiors'),rooms.length>1?choose:el('strong',{textContent:rooms[0].title}),locations,extras,info,unit,el('div',{className:'tour'},preview,apartment,freight,pace));
    if(branches.length){
      for(const [title,,,value] of branches)shop.append(el('option',{textContent:title,value}));
      shop.onkeydown=e=>e.stopPropagation();
      shop.onchange=fromStreet.onclick=()=>{c.go(shop.value,true);shop.blur();fromStreet.blur();};
      atCounter.onclick=()=>{c.go(shop.value+'-in',true);atCounter.blur();};
      retail.append(fromStreet,atCounter);
      branchView(hash);
      box.append(h2('Street shops'),shop,retail);
    }
    const links=c.world.districtTours||[];
    if(links.length){
      const pick=el('select',{id:'district-tour'});
      pick.setAttribute('aria-label','Camera route between buildings');
      for(const [i,route] of links.entries())
        pick.append(el('option',{value:String(i),textContent:route.name+' · '+Math.round(route.metres)+' m'}));
      pick.selectedIndex=Math.max(0,requestedRoute(links));
      pick.onkeydown=e=>e.stopPropagation();
      pick.onchange=()=>{c.world.cancelVisit();pick.blur();};
      previews.push(district);
      district.onclick=()=>{
        if(touring===district)c.world.cancelVisit();
        else{
          const i=pick.selectedIndex,origin=links[i].origin;
          c.go(origin,true);
          c.world.previewDistrict(i,c.cam,c.goal);
          if(touring===district)c.E?.startTrial?.(links[i]);
        }
        district.blur();
      };
      box.append(h2('District routes'),pick,el('div',{className:'tour'},district));
    }
    if(c.world.parkStops?.length){
      const group=el('div',{className:'sightlines'});
      const select=el('select',{title:'City parks and squares'});
      select.setAttribute('aria-label','City parks and squares');
      for(const [key,label] of c.world.parkStops){
        select.append(el('option',{value:key,textContent:label,selected:key===hash}));
        shots.querySelector('button[data-s="'+key+'"]')?.remove();
      }
      const visit=el('button',{type:'button',textContent:'Visit'});
      const onView=c.world.onInteriorView;
      c.world.onInteriorView=key=>{
        if(c.world.parkStops.some(([id])=>id===key))select.value=key;
        onView?.(key);
      };
      const go=()=>{ c.go(select.value,true);select.blur();visit.blur(); };
      select.onkeydown=e=>e.stopPropagation();
      select.onchange=visit.onclick=go;
      group.append(visit);
      box.prepend(h2('Parks and squares'),select,group);
    }
    if(c.world.mill?.length){
      const views={milllane:'Up the hill',millrow:'Rooflines',millloggia:'Veranda',millloft:'Cherry tree',
        millhip:'Lime house',millpair:'Blue balconies',millbeds:'Garden steps',millstore:'Tool shop',milltools:'Display window'};
      const group=el('div',{className:'sightlines',id:'mill-gardens'});
      for(const [key,label] of Object.entries(views))if(c.world.shotsExtra[key])link(label,key,hash,group);
      box.append(h2('Mill Road gardens'),group);
    }
    const landmarks={bankline:'River terraces',bankstep:'Garden roofs',banklane:'Gallery street',bankseat:'Rain garden',ribgarden:'Sky grove',
      bronzeview:'Bronze galleries',ravine:'Woodland railway',viaduct:'Mountain road',wingwall:'Service walk',trackside:'Trackside',
      millfont:'Mill fountain',millbasin:'Tile and bronze',millwalk:'Fountain steps',museum:'Museum',exhibition:'Great hall',collection:'Ceramics',orbit:'Upper bridge',
      conservation:'Restoration',relay:'Relay',marketsteps:'Stair street',terrace:'Terrace',arcade:'Shops',churchporch:'Church porch',nave:'Nave',choir:'Choir',belfry:'Belfry'};
    const stops=Object.entries(landmarks).filter(([key])=>c.world.shotsExtra?.[key]);
    if(stops.length){
      const group=el('div',{className:'sightlines'});
      for(const [key,title] of stops)link(title,key,hash,group);
      box.append(h2('Public spaces'),group);
    }
    biomes.after(box);
  }
  // Optional, local measurement. No capture or timing UI on ordinary visits.
  function timingOverlay(c){
    const engine=c.E,options=new URLSearchParams(location.search);
    engine.profileFixed=options.get('fixed')==='1';
    // Use the same physical pixels and camera aspect on different screens.
    // Only the optional timing panel can pin a run to a reference size.
    if(engine.profileFixed && options.get('resolution')==='1080'){
      const resize=engine.size.bind(engine);
      engine.size=()=>resize(1920,1080,1);
      $('#c').style.objectFit='contain';
    }
    // Optional matched comparison for the Square. Alternate baseline
    // and screened groups in ABBA order. Ignore twelve frames after
    // each boundary so queued GPU work has time to settle.
    const compare=options.get('paired')==='wall'&&typeof c.world.crowdOccluded==='function';
    const hide=c.world.crowdOccluded;
    const block=48,discard=12,mode=i=>[0,1,1,0][Math.floor(i/block)%4];
    const count=compare?16*block:180,warmup=45;
    const heading=el('strong'),status=el('span'),metrics=el('output'),again=el('button',{type:'button',textContent:'Measure again'});
    const panel=el('section',{id:'frame-sample'},el('div',{},heading,status),metrics,again);
    panel.setAttribute('aria-label','Frame timings');
    document.body.append(panel);
    let pending=false;
    const percentile=(data,p)=>{
      const sorted=data.slice().sort((a,b)=>a-b);
      return sorted[Math.ceil(sorted.length*p)-1];
    };
    const times=(label,list)=>list.length?
      label+'    '+percentile(list,.5).toFixed(2)+' / '+percentile(list,.95).toFixed(2)+' ms   ('+list.length+')':
      label+'    No valid timestamps';
    // Room detail buttons need not have a matching general view button.
    // Remember the actual camera cut, including arrival on a district tour.
    let currentKey=location.hash.slice(1)||here;
    const onView=c.world.onInteriorView;
    c.world.onInteriorView=key=>{
      currentKey=key;
      if(pending&&!moving)begin();
      onView?.(key);
    };
    let runNext=requestedRoute(c.world.districtTours||[]);
    let moving=false;
    function begin(route=null){
      const intervals=[],gpu=[],tris=[],draws=[],sizes=new Map(),refresh=[[],[],[],[]];
      const lanes=compare?['Unfiltered','Screened'].map(name=>({name,dt:[],tri:[],draw:[]})):null;
      if(compare)c.world.crowdOccluded=null;
      let frames=0,last,worst=0,spot;
      const startKey=route?.name||currentKey;
      heading.textContent=route?'Route timings':'Frame timings';
      status.textContent='Warm-up';
      metrics.textContent='Preparing '+startKey;
      pending=true;moving=!!route;again.disabled=moving;
      function finish(arrived){
        if(engine.frameSample!==sample)return;
        if(compare)c.world.crowdOccluded=hide;
        engine.frameSample=null;pending=false;moving=false;again.disabled=false;
        if(!arrived||!intervals.length){
          status.textContent='Interrupted';
          metrics.textContent='Restart the preview to measure the whole route.';
          return;
        }
        const [size,n]=Array.from(sizes.entries()).sort((a,b)=>b[1]-a[1])[0];
        status.textContent='Median / p95';
        const lines=[
          startKey+'   ·   '+size+(sizes.size>1?' ('+n+' frames, variable)':''),
          times('Frame',intervals),
          engine.hasTimestamps?times('GPU',gpu):'GPU    Timestamps unavailable',
          Math.round(percentile(tris,.5)).toLocaleString('en-US')+' triangles   ·   '+percentile(draws,.5)+' draws'
        ];
        if(route){
          lines.push(intervals.filter(dt=>dt>1000/60).length+' over 16.67 ms',
            'Peak '+worst.toFixed(2)+' ms at '+spot);
          for(let i=0;i<4;i++)if(refresh[i].length)
            lines.push(times(['Regular','Wide shadow','Bounce','Both'][i],refresh[i]));
        }
        if(compare)lines.splice(1,lines.length,...lanes.flatMap(q=>q.dt.length?[
          times(q.name,q.dt),
          percentile(q.tri,.5)+' triangles, '+percentile(q.draw,.5)+' draws',
          q.dt.filter(dt=>dt>1000/60).length+' above 16.67 ms'
        ]:[q.name+' no samples']));
        metrics.textContent=lines.join('\n');
        if(!route&&runNext>=0){
          const pick=$('#district-tour');
          pick.selectedIndex=runNext;runNext=-1;
          $('#preview-district').click();
        }
      }
      // Only samples from this preview may contribute. A camera cut or
      // a hidden page must not turn a partial trip into a success.
      const sample=engine.frameSample={
        submit(t,triangles,calls,w,h,shadow,bounce){
          if(document.hidden||engine.frameSample!==sample)return false;
          const dt=t-last;
          last=t;
          if(++frames<=(route?1:warmup)||!(dt>0))return false;
          if(compare){
            const i=intervals.length,q=lanes[mode(i)];
            if(i%block>=discard){q.dt.push(dt);q.tri.push(triangles);q.draw.push(calls);}
            c.world.crowdOccluded=mode(i+1)?hide:null;
          }
          intervals.push(dt);tris.push(triangles);draws.push(calls);
          if(route){
            refresh[Number(!!shadow)+2*Number(!!bounce)].push(dt);
            if(dt>worst){
              worst=dt;
              spot=[c.cam.x,c.cam.y,c.cam.z].map(v=>v.toFixed(1)).join(', ');
            }
          }
          const label=w+' × '+h;
          sizes.set(label,(sizes.get(label)||0)+1);
          if(intervals.length%30===0){
            status.textContent=intervals.length+(route?' frames':' / '+count);
            metrics.textContent='Measuring '+startKey;
          }
          if(!route&&intervals.length===count){finish(true);return false;}
          return true;
        },
        gpu(ms){
          if(engine.frameSample===sample&&Number.isFinite(ms)&&ms>0)gpu.push(ms);
        }
      };
      engine.finishTrial=route?finish:null;
    }
    engine.startTrial=route=>{runNext=-1;begin(route);};
    again.onclick=()=>{begin();again.blur();};
    document.addEventListener('visibilitychange',()=>{
      if(!pending)return;
      if(document.hidden){
        if(moving){engine.finishTrial(false);return;}
        if(compare)c.world.crowdOccluded=hide;
        engine.frameSample=null;status.textContent='Paused';
      }else begin();
    });
    begin();
  }
  // the page adds its own buttons once the engine is running
  const wait = setInterval(() => { const T = $('#hour'); if (!T || !$('#light') || !window.__cap) return; clearInterval(wait); interiors(window.__cap);
    if(new URLSearchParams(location.search).get('timings')==='1')timingOverlay(window.__cap);
    const times = ['Dawn', 'Day', 'Night'].map(n => { const b = el('button', { type: 'button', textContent: n }); b.onclick = () => { for (let i = 0; i < 3 && T.textContent !== n; i++) T.click(); b.blur(); }; seg.append(b); return b; }), rows = [];
    for (const [id, name, on] of [['rain', 'Rain', 'On'], ['quality', 'High quality', 'High'], ['look', 'Vivid colour', 'Vivid'], ['tex', 'Textures', 'On'], ['light', 'Bounced light', 'New'], ['blur', 'Motion blur', 'On']]) { const src = $('#' + id); if (!src || id === 'rain' && here === 'under') continue; const b = el('button', { type: 'button', title: src.title }, el('span', { textContent: name }), el('i')); b.setAttribute('role', 'switch'); b.onclick = () => { src.click(); b.blur(); }; (id === 'rain' ? sky : opts).append(b); rows.push([b, src, on]); }
    const flag = $('#flag-issue'); if (flag) { const b = el('button', { type: 'button', textContent: 'Report an issue (B)' }); b.onclick = () => { flag.click(); b.blur(); }; foot.append(b); } else foot.remove();
    const picks = [...document.querySelectorAll('#fleet button')].map(s => { const b = el('button', { type: 'button', value: s.value, title: s.title }, el('span', { textContent: s.textContent }), el('kbd', { textContent: s.title.match(/\((.)\)/)?.[1] || '' })); b.onclick = () => { fly(s.value); b.blur(); }; drones.append(b); return b; }), leave = el('button', { type: 'button', id: 'leave', textContent: 'Back to the camera (Esc)', hidden: true }); leave.onclick = () => { window.__cap.walk(false); leave.blur(); }; drones.append(leave);
    const flown = () => { const c = window.__cap, on = !!c?.me.on; leave.hidden = !on; document.body.classList.toggle('flying', on); picks.forEach(b => b.setAttribute('aria-pressed', on && c.pilot.kind === b.value)); }; flown(); new MutationObserver(flown).observe($('#fleet'), { attributes: true, subtree: true });
    // number keys enter a drone from the camera too
    addEventListener('keydown', e => { const c = window.__cap, b = picks.find(p => p.querySelector('kbd').textContent === e.key); if (b && c && !c.me.on && !e.metaKey && !e.ctrlKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.stopImmediatePropagation(); fly(b.value); } }, true);
    { const k = new URLSearchParams(location.search).get('drone'); if (k && picks.some(b => b.value === k)) { const go = setInterval(() => { if (!window.__cap) return; clearInterval(go); fly(k); }, 60); } }
    const show = () => { times.forEach(b => b.setAttribute('aria-pressed', b.textContent === T.textContent)); rows.forEach(([b, s, on]) => b.setAttribute('aria-checked', s.textContent.endsWith(on))); }; show(); new MutationObserver(show).observe($('#bar'), { childList: true, subtree: true, characterData: true });
  }, 60);
})();
