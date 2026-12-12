/* TC2 audio: buses (master > BGM[menu,game] / SE[ui,game,notify,logo]), synth helpers, BGM sequencer, sound logo */
(function(){
let ctx=null;const G={};
function mkDelay(out){const d=ctx.createDelay(1);d.delayTime.value=.32;const fb=ctx.createGain();fb.gain.value=.28;const wet=ctx.createGain();wet.gain.value=.22;d.connect(fb).connect(d);d.connect(wet);wet.connect(out);return d}
const S=()=>(TC2.user&&TC2.user.settings&&TC2.user.settings.audio)||TC2.devAudio||TC2.defAudio();
TC2.devAudio=null;
TC2.audioInit=function(){
  if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
    const mk=(to)=>{const g=ctx.createGain();g.connect(to);return g};
    G.comp=ctx.createDynamicsCompressor();G.comp.threshold.value=-14;G.comp.ratio.value=4;G.comp.connect(ctx.destination);
    G.master=mk(G.comp);G.bgm=mk(G.master);G.se=mk(G.master);
    G.bgmMenu=mk(G.bgm);G.bgmGame=mk(G.bgm);G.seUi=mk(G.se);G.seGame=mk(G.se);G.seNotify=mk(G.se);G.seLogo=mk(G.se);
    // simple echo for pads/bells
    G.dly=mkDelay(G.seLogo);
    TC2.audioApply()}
  const kick=()=>{if(TC2.bgm&&TC2.bgm.want&&!TC2.bgm.on){const [n,i]=TC2.bgm.want.split(':');TC2.bgm.play(n,i||undefined)}};
  if(ctx.state==='suspended')ctx.resume().then(kick).catch(()=>{});else kick();
  return ctx};
TC2.audioCtx=()=>ctx;
TC2.audioApply=function(){if(!ctx)return;const a=S();const t=ctx.currentTime;const set=(g,v)=>g.gain.setTargetAtTime(v,t,.05);
  set(G.master,a.mute?0:a.master);set(G.bgm,a.bgm);set(G.se,a.se);set(G.bgmMenu,a.bgmMenu);set(G.bgmGame,a.bgmGame);set(G.seUi,a.seUi);set(G.seGame,a.seGame);set(G.seNotify,a.seNotify);set(G.seLogo,a.logoOn?a.seLogo:0)};
const bus=c=>G[c]||G.seGame;
TC2.tone=(f,d=.08,type='sine',v=.25,when=0,slide,cat='seGame')=>{const a=TC2.audioInit();if(!a)return;
  const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus(cat));o.start(t);o.stop(t+d+.03)};
TC2.noise=(d=.15,v=.2,when=0,hp=800,cat='seGame')=>{const a=TC2.audioInit();if(!a)return;const t=a.currentTime+when;
  const b=a.createBuffer(1,Math.max(1,a.sampleRate*d|0),a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;
  const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=b;f.type='highpass';f.frequency.value=hp;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(f).connect(g).connect(bus(cat));src.start(t)};
const UI=(f,d,ty,v,w,sl)=>TC2.tone(f,d,ty,v,w,sl,'seUi'),NT=(f,d,ty,v,w,sl)=>TC2.tone(f,d,ty,v,w,sl,'seNotify');
TC2.sfx=n=>{switch(n){
  case'move':UI(1250,.035,'sine',.07);break;
  case'ok':UI(880,.06,'sine',.16);UI(1320,.09,'sine',.14,.05);break;
  case'back':UI(700,.06,'sine',.13);UI(520,.08,'sine',.11,.04);break;
  case'err':UI(220,.14,'triangle',.2);break;
  case'coin':NT(1320,.06,'square',.08);NT(1760,.14,'square',.08,.06);break;
  case'trophy':[784,988,1175,1568].forEach((f,i)=>NT(f,.18,'triangle',.16,i*.08));break;
  case'win':[523,659,784,1047].forEach((f,i)=>TC2.tone(f,.22,'triangle',.18,i*.1));break;
  case'lose':[392,330,262].forEach((f,i)=>TC2.tone(f,.25,'triangle',.16,i*.13));break;
  case'place':TC2.tone(420,.05,'triangle',.22);TC2.noise(.04,.08,0,2000);break;
  case'pop':TC2.tone(660,.05,'sine',.18,0,990);break;
  case'hit':TC2.noise(.06,.18,0,1200);TC2.tone(180,.06,'square',.08);break;
  case'boom':TC2.noise(.35,.3,0,200);break;
  case'start':UI(392,.1,'sine',.15);UI(587,.1,'sine',.15,.09);UI(784,.18,'sine',.15,.18);break;
  case'notify':NT(988,.1,'sine',.14);NT(1319,.16,'sine',.12,.08);break;
}};

/* ---------------- BGM sequencer ---------------- */
const NOTE=n=>440*Math.pow(2,(n-69)/12);
const Q={maj7:[0,4,7,11],m7:[0,3,7,10],dom7:[0,4,7,10],maj:[0,4,7,12],min:[0,3,7,12],six:[0,4,7,9],m9:[0,3,7,14],sus:[0,5,7,12]};
const SONGS={
  menu:{bpm:72,ch:[[60,'maj7'],[57,'m7'],[53,'maj7'],[55,'six']],arp:[0,2,1,3,2,1,3,2],pad:.05,arpV:.035,arpT:'sine',bass:.07,kick:0,bars:2},
  board:{bpm:88,ch:[[62,'m7'],[55,'dom7'],[60,'maj7'],[57,'m7']],arp:[0,1,2,3,2,1,0,2],pad:.035,arpV:.045,arpT:'triangle',bass:.07,kick:0,bars:1},
  card:{bpm:96,ch:[[62,'m9'],[55,'dom7'],[60,'maj7'],[57,'dom7']],arp:[0,2,1,3,0,3,1,2],pad:.04,arpV:.035,arpT:'sine',bass:.08,kick:0,bars:1,swing:.12},
  puzzle:{bpm:104,ch:[[53,'maj7'],[52,'m7'],[50,'m7'],[48,'maj7']],arp:[0,1,2,3,3,2,1,0],pad:.03,arpV:.045,arpT:'triangle',bass:.06,kick:0,bars:1},
  action:{bpm:128,ch:[[57,'min'],[53,'maj'],[48,'maj'],[55,'maj']],arp:[0,2,1,2,3,2,1,2],pad:.025,arpV:.04,arpT:'square',bass:.09,kick:.5,bars:1},
};
const PROG=[[[0,'maj7'],[-3,'m7'],[-7,'maj7'],[-5,'six']],[[2,'m7'],[-5,'dom7'],[0,'maj7'],[-3,'m7']],[[0,'maj'],[-5,'maj'],[-3,'min'],[-7,'maj']],[[-3,'min'],[-7,'maj'],[0,'maj'],[-5,'maj']],[[0,'sus'],[0,'maj'],[-7,'maj7'],[-5,'dom7']],[[2,'m9'],[-5,'dom7'],[0,'maj7'],[-3,'dom7']],[[-7,'maj7'],[-8,'m7'],[-10,'m7'],[-12,'maj7']]];
const ARPS=[[0,2,1,3,2,1,3,2],[0,1,2,3,2,1,0,2],[0,2,1,2,3,2,1,2],[0,1,2,3,3,2,1,0],[0,3,1,2,0,2,1,3],[0,0,2,1,3,1,2,1],[3,2,1,0,1,2,3,4]];
function variant(name,id){const base=SONGS[name]||SONGS.board;if(!id)return base;let h=7;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;const r=()=>(h=(h*1103515245+12345)>>>0)/4294967296;
  const root=60+Math.floor(r()*7)-3;const pr=PROG[Math.floor(r()*PROG.length)];const types=name==='action'?['square','triangle','sawtooth']:['triangle','sine','triangle'];
  return Object.assign({},base,{bpm:Math.round(base.bpm*(.88+r()*.26)),ch:pr.map(([o,q])=>[root+o,q]),arp:ARPS[Math.floor(r()*ARPS.length)],arpT:types[Math.floor(r()*types.length)],swing:r()<.25?.12:base.swing||0,bars:r()<.4?2:1})}
const bgm=TC2.bgm={on:null,want:null,timer:null,next:0,step:0,
  play(name,id){const key=name+':'+(id||'');bgm.want=key;if(bgm.on===key)return;bgm.stop(true);const a=ctx;if(!a||a.state!=='running'){return}
    bgm.on=key;bgm.song=variant(name,id);bgm.step=0;bgm.next=a.currentTime+.1;bgm.out=name==='menu'?G.bgmMenu:G.bgmGame;bgm.name=name;bgm.id=id;
    bgm.fade=ctx.createGain();bgm.fade.gain.setValueAtTime(0,a.currentTime);bgm.fade.gain.linearRampToValueAtTime(1,a.currentTime+1.5);bgm.fade.connect(bgm.out);bgm.dly=mkDelay(bgm.fade);
    bgm.timer=setInterval(sched,90);sched()},
  stop(keepWant){if(!keepWant)bgm.want=null;clearInterval(bgm.timer);bgm.timer=null;if(bgm.fade&&ctx){const f=bgm.fade;f.gain.setTargetAtTime(0,ctx.currentTime,.25);setTimeout(()=>f.disconnect(),1500)}bgm.on=null}};
function voice(f,t,d,type,v,att,out,toDelay){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setTargetAtTime(0,t+Math.max(att,d-.05),d*.35);
  o.connect(g);g.connect(out);if(toDelay&&bgm.dly)g.connect(bgm.dly);o.start(t);o.stop(t+d*2.2+.1)}
function sched(){if(!ctx||!bgm.on)return;const s=bgm.song,spb=60/s.bpm,e=spb/2;
  while(bgm.next<ctx.currentTime+.35){const st=bgm.step,t=bgm.next+((st%2)&&s.swing?s.swing*e:0);const perChord=8*s.bars;const ci=Math.floor(st/perChord)%s.ch.length;const [root,q]=s.ch[ci];const iv=Q[q];
    if(st%perChord===0){iv.forEach(x=>voice(NOTE(root+x),t,e*perChord,'triangle',s.pad,.6,bgm.fade,false));voice(NOTE(root-24),t,e*perChord*.9,'sine',s.bass,.05,bgm.fade,false)}
    else if(st%4===0&&s.bass)voice(NOTE(root-12),t,e*1.6,'sine',s.bass*.7,.02,bgm.fade,false);
    const k=s.arp[st%s.arp.length];voice(NOTE(root+12+iv[k%iv.length]+(k>=iv.length?12:0)),t,e*.9,s.arpT,s.arpV,.01,bgm.fade,true);
    if(s.kick&&st%2===0){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);g.gain.setValueAtTime(s.kick*.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g).connect(bgm.fade);o.start(t);o.stop(t+.2)}
    bgm.next+=e;bgm.step++}}
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else ctx.resume()});

/* ---------------- sound logo ---------------- */
// shared note list (also used to render the logo video)
TC2.LOGO_NOTES=[
  // [time, midi, dur, type, vol]
  [0.42,67,1.2,'bell',.20],[0.58,72,1.2,'bell',.20],[0.74,76,1.3,'bell',.20],
  [1.05,72,2.4,'bell',.22],[1.05,76,2.4,'bell',.20],[1.05,79,2.4,'bell',.18],[1.05,83,2.4,'bell',.14],
  [1.05,48,2.2,'pad',.22],[1.05,55,2.2,'pad',.16],
  [1.20,96,.8,'spark',.06],[1.32,91,.8,'spark',.06],[1.44,100,.8,'spark',.05],
];
TC2.playLogo=function(){const a=TC2.audioInit();if(!a)return;const t0=a.currentTime+.05;const out=G.seLogo;
  // rising whoosh
  const len=.9,b=a.createBuffer(1,a.sampleRate*len,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;
  const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=b;f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(300,t0);f.frequency.exponentialRampToValueAtTime(5000,t0+.9);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.12,t0+.6);g.gain.linearRampToValueAtTime(0,t0+.95);src.connect(f).connect(g).connect(out);src.start(t0);
  for(const [t,m,d,ty,v] of TC2.LOGO_NOTES){const tt=t0+t,fr=NOTE(m);
    if(ty==='bell'){[[1,1],[2.76,.25],[5.4,.08]].forEach(([h,hv])=>{const o=a.createOscillator(),gg=a.createGain();o.frequency.value=fr*h;gg.gain.setValueAtTime(0,tt);gg.gain.linearRampToValueAtTime(v*hv,tt+.006);gg.gain.exponentialRampToValueAtTime(.0001,tt+d/h);o.connect(gg);gg.connect(out);gg.connect(G.dly);o.start(tt);o.stop(tt+d+.1)})}
    else if(ty==='pad'){const o=a.createOscillator(),gg=a.createGain();o.type='triangle';o.frequency.value=fr;gg.gain.setValueAtTime(0,tt);gg.gain.linearRampToValueAtTime(v,tt+.25);gg.gain.exponentialRampToValueAtTime(.0001,tt+d);o.connect(gg).connect(out);o.start(tt);o.stop(tt+d+.1)}
    else{const o=a.createOscillator(),gg=a.createGain();o.frequency.value=fr;gg.gain.setValueAtTime(v,tt);gg.gain.exponentialRampToValueAtTime(.0001,tt+d);o.connect(gg);gg.connect(out);gg.connect(G.dly);o.start(tt);o.stop(tt+d+.1)}}};
})();
