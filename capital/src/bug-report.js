import {layerAt} from './layers.js';

const folderName='Environmental Bug Fix';
export function reportData(lens, settings, date=new Date()){
  const [x,y,z]=lens.eye, [dx,dy,dz]=lens.fwd;
  const deg=180/Math.PI;
  return {
    id:'ENV-'+date.toISOString().replace(/[:.]/g,'-')+'-'+crypto.randomUUID().slice(0,8),
    capturedAt:date.toISOString(), category:'Environmental', status:'Needs review', labels:[],
    layer:layerAt(x,y,z).id,
    camera:{x,y,z,dist:0,yaw:Math.atan2(-dx,-dz)*deg,pitch:Math.asin(Math.max(-1,Math.min(1,-dy)))*deg,fov:lens.fov*deg},
    lens:JSON.parse(JSON.stringify(lens,(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v)),
    ...settings
  };
}

// Store only the directory handle in browser storage. Reports live on disk.
async function remember(dir){
  const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('capital-reports',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('settings');
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('settings',dir?'readwrite':'readonly');
      const store=tx.objectStore('settings');
      const op=dir?store.put(dir,'directory'):store.get('directory');
      tx.oncomplete=()=>resolve(op.result);
      tx.onabort=()=>reject(tx.error);
    });
  }finally{db.close()}
}

export async function saveReport(dir,record,image){
  const write=async(name,content)=>{
    const handle=await dir.getFileHandle(name,{create:true});
    const stream=await handle.createWritable();
    try{await stream.write(content);await stream.close()}
    catch(err){await stream.abort().catch(()=>{});throw err}
  };
  const screenshot=record.id+'.png';
  await write(screenshot,image);
  await write(record.id+'.json',JSON.stringify({...record,screenshot},null,2)+'\n');
}

export function installReports({canvas,freeze,resume}){
  const dialog=document.createElement('dialog');
  dialog.id='bug-report';
  dialog.innerHTML=`<form>
    <header><strong>Flag environment issue</strong><small>Needs review</small></header>
    <img alt="Captured game view"><output></output>
    <input aria-label="Issue description" required maxlength="400" placeholder="What looks wrong?" autocomplete="off" autofocus>
    <p role="status"></p>
    <footer><button type="button" data-action="download">Download</button>
    <button type="button" data-action="cancel">Cancel</button><button type="submit">Save ↵</button></footer>
    </form>`;
  const toast=document.createElement('div');
  toast.id='bug-saved';toast.role='status';toast.hidden=true;
  document.body.append(dialog,toast);
  const el=s=>dialog.querySelector(s), input=el('input'), preview=el('img'), status=el('p');
  const submit=el('[type=submit]'), download=el('[data-action=download]');
  let dir, report, image, busy=false, timer;
  remember().then(value=>{dir??=value}).catch(()=>{});
  const supported=!!window.showDirectoryPicker;
  function buttons(){
    submit.disabled=busy||!image||!input.value.trim();
    download.disabled=submit.disabled;
    input.readOnly=busy;
    el('[data-action=cancel]').disabled=busy;
  }
  function close(message){
    if(busy)return;
    dialog.close();
    URL.revokeObjectURL(preview.src);
    preview.removeAttribute('src');
    image=report=null;
    resume();
    if(message){
      toast.textContent=message;toast.hidden=false;
      clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3200);
    }
  }
  function open(){
    if(dialog.open)return;
    const frame=freeze();
    if(!frame)return;
    toast.hidden=true;
    input.value='';image=null;
    report=reportData(frame.lens,{...frame.settings,width:canvas.width,height:canvas.height});
    const {x,y,z}=report.camera;
    el('output').textContent=[report.layer,report.mode,'x '+x.toFixed(1),'z '+z.toFixed(1),'y '+y.toFixed(1)].join('  ·  ');
    status.textContent=!supported?'Enter downloads one report with the image embedded.':
      dir?'Saving to '+folderName+'  ·  Enter to save, Esc to cancel':'On first save, choose the Environmental Bug Fix folder inside Game.';
    download.hidden=!supported;
    submit.textContent=supported?'Save ↵':'Download ↵';
    const current=report;
    const ready=blob=>{
      if(current!==report)return;
      if(!blob){status.textContent='Capture failed. Close and press B to try again.';return}
      image=blob;preview.src=URL.createObjectURL(blob);buttons();
      if(pending && input.value.trim())status.textContent='Image ready. Press Enter to save.';
    };
    let pending=false;
    input.onkeydown=e=>{if(e.key==='Enter'&&!image){pending=true;e.preventDefault()}};
    try{canvas.toBlob(ready,'image/png')}catch{ready(null)}
    buttons();dialog.showModal();input.focus();
  }
  async function save(portable){
    if(submit.disabled||busy)return;
    busy=true;buttons();
    const record={...report,description:input.value.trim()};
    let message;
    try{
      if(portable){
        const screenshot=await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);
          reader.readAsDataURL(image);
        });
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([JSON.stringify({...record,screenshot})],{type:'application/json'}));
        a.download=record.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
        message='Download requested · Move the JSON to Environmental Bug Fix';
      }else{
        if(dir && await dir.requestPermission({mode:'readwrite'})!=='granted'){
          dir=null;throw Error('Folder permission denied');
        }
        if(!dir){
          const selected=await window.showDirectoryPicker({id:'capital-bugs',mode:'readwrite'});
          dir=selected.name===folderName?selected:await selected.getDirectoryHandle(folderName,{create:true});
          remember(dir).catch(()=>{});
        }
        status.textContent='Saving screenshot and description…';
        await saveReport(dir,record,image);
        message='Saved to '+folderName+' · '+report.id.slice(-8);
      }
    }catch(err){
      dir=null;
      status.textContent=err.name==='AbortError'?'Folder selection canceled. Press Enter to retry.':'Could not save. Choose a writable folder with Enter or use Download.';
    }finally{busy=false;buttons()}
    if(message)close(message);else input.focus();
  }
  input.oninput=buttons;
  el('form').onsubmit=e=>{e.preventDefault();save(!supported)};
  download.onclick=()=>save(true);
  el('[data-action=cancel]').onclick=()=>close();
  dialog.oncancel=e=>{e.preventDefault();close()};
  dialog.onkeydown=e=>e.stopPropagation();
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.code!=='KeyB'||e.ctrlKey||e.metaKey||e.altKey||e.target.isContentEditable||e.target.matches?.('input,textarea,select'))return;
    e.stopImmediatePropagation();e.preventDefault();
    if(!e.repeat)open();
  },true);
  const flag=document.createElement('button');
  flag.id='flag-issue';flag.textContent='⚑ B';flag.title='Flag environment issue (B)';
  flag.setAttribute('aria-label',flag.title);flag.onclick=()=>{flag.blur();open()};
  document.querySelector('#bar').append(flag);
}
