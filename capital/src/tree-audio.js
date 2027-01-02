// One independent effects bus per listener context. Never modify motors,
// vehicle gains, footstep buffers or the budget for drone effects.
export function treeAudio(A) {
  const bus=A.createGain(), last=new Map();
  bus.gain.value=.65;
  bus.connect(A.destination);
  const noise=A.createBuffer(1,Math.ceil(A.sampleRate*1.25),A.sampleRate);
  const samples=noise.getChannelData(0);
  let seed=1234567, voices=0, muted=false;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  for(let i=0;i<samples.length;i++) samples[i]=2*random()-1;
  function mute(value){
    if(muted===value) return;
    muted=value;
    bus.gain.setTargetAtTime(value?0:.65,A.currentTime,.012);
  }
  function layer(f,gain,sec,attack,delay,Q) {
    if(voices>=12 || !(gain>0)) return;
    const t=A.currentTime+delay, n=A.createBufferSource(), l=A.createBiquadFilter(), g=A.createGain();
    n.buffer=noise; l.type='bandpass'; l.frequency.value=f; l.Q.value=Q;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(gain,t+Math.min(attack,sec*.4));
    g.gain.exponentialRampToValueAtTime(.00001,t+sec);
    g.gain.linearRampToValueAtTime(0,t+sec+.01);
    n.connect(l).connect(g).connect(bus);
    voices++; n.onended=()=>voices--;
    n.start(t,random()*.25); n.stop(t+sec+.015);
  }
  function play(e){
    if(muted || A.currentTime-last.get(e.k)<.11) return;
    last.set(e.k,A.currentTime);
    const force=Math.min(1,Math.sqrt(e.e/900)), pitch=(.94+random()*.12);
    const leaves=(volume,delay)=> {
      layer(870*pitch,volume,.72,.09,delay,.72);
      layer(2600*pitch,volume*.37,.84,.14,delay+.056,.9);
    };
    if(e.k==='rustle') return leaves(.012+.06*force,0);
    if(e.k==='landTree'){
      layer(85*pitch,.37*force,.75,.036,0,.72);
      return leaves(.13*force,.035);
    }
    const note=Math.min(350,Math.max(95,125/Math.sqrt(e.diameter||.3)))*pitch;
    layer(note,.36*force,.37,.012,0,2.7);
    layer(note*1.88,.085*force,.23,.018,.006,1.1);
    if(e.k==='snap'){
      layer(680*pitch,.21,.42,.014,.03,.8);
      layer(380*pitch,.15,.5,.025,.108,1.2);
    }
    if(force>.23) leaves(.052*force,.09);
  }
  return {play,mute};
}
