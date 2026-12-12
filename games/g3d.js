/* 3Dゲームファミリー（three.js）：ラン・ドライブ・トンネル・迷路・ボール転がし・タワー積み・フライト・的当て */
(function(){
function kit(api,o){const THREE=window.THREE;const cv=document.createElement('canvas');cv.className='gc';cv.style.touchAction='none';api.stage.appendChild(cv);
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));
  const S=new THREE.Scene();S.background=new THREE.Color(o.bg||'#cfe8f7');if(o.fog)S.fog=new THREE.Fog(o.fog[0],o.fog[1],o.fog[2]);
  const cam=new THREE.PerspectiveCamera(o.fov||62,1,.1,600);
  const hemi=new THREE.HemisphereLight(0xffffff,0x8899aa,o.hemi==null?.95:o.hemi);S.add(hemi);const sun=new THREE.DirectionalLight(0xffffff,o.sun==null?.75:o.sun);sun.position.set(6,12,8);S.add(sun);
  const rs=()=>{const r=api.stage.getBoundingClientRect();R.setSize(r.width,r.height,false);cv.style.width=r.width+'px';cv.style.height=r.height+'px';cam.aspect=r.width/Math.max(1,r.height);cam.updateProjectionMatrix()};const ro=new ResizeObserver(rs);ro.observe(api.stage);rs();
  const mat=c=>new THREE.MeshLambertMaterial({color:c});
  const K={THREE,S,cam,R,cv,over:false,t:0,api,mat,
    box(w,h,d,c,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='object'?c:mat(c));if(p)m.position.set(p[0],p[1],p[2]);S.add(m);return m},
    sph(r,c,p){const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mat(c));if(p)m.position.set(p[0],p[1],p[2]);S.add(m);return m},
    cyl(r1,r2,h,c,p,seg=20){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),mat(c));if(p)m.position.set(p[0],p[1],p[2]);S.add(m);return m},
    rm(m){S.remove(m);m.geometry&&m.geometry.dispose()},
    end(score,e={}){if(K.over)return;K.over=true;const nb=score!=null&&e.noBest!==true?api.best(score,e.mode||'high'):false;if(e.win)api.win();
      const c=e.coins!=null?e.coins:Math.max(1,Math.min(60,Math.round((score||0)/(o.coinDiv||10))));if(c>0)TC2.addCoins(c,api.g.t);
      api.after(800,()=>api.result({title:e.title||(score+(e.unit||'')),win:e.win===undefined?null:e.win,sub:e.sub,lines:[...(score!=null?[[e.label||'スコア',score+(e.unit||'')+(nb?'（ベスト）':'')]]:[]),...(e.lines||[])]}))}};
  let sx=0,sy=0;const pos=e=>{const r=cv.getBoundingClientRect();K.px=(e.clientX-r.left)/r.width;K.py=(e.clientY-r.top)/r.height};
  cv.addEventListener('pointerdown',e=>{if(api.paused||K.over)return;K.ptr=true;sx=e.clientX;sy=e.clientY;pos(e);o.tap&&o.tap(K,K.px,K.py)});
  cv.addEventListener('pointermove',e=>{pos(e)});
  const up=e=>{if(!K.ptr)return;K.ptr=false;if(api.paused||K.over)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>30&&o.swipe)o.swipe(K,Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))};addEventListener('pointerup',up);
  o.init(K);
  api.loop((dt,t)=>{K.t=t;if(dt&&!K.over&&o.step)o.step(K,dt);R.render(S,cam)});
  api.tpad(o.tpad||{dpad:true,btns:['a']});api.hints(o.hints||[['dir','うごく'],['a','アクション'],['start','ポーズ']]);
  return {onBtn(k){if(!K.over&&o.btn)o.btn(K,k)},destroy(){removeEventListener('pointerup',up);ro.disconnect();try{R.dispose();R.forceContextLoss()}catch(e){}}};
}
const HC=n=>new (window.THREE.Color)().setHSL(((n%360)+360)%360/360,.6,.6);
const G={};

/* ---- ラン／ドライブ ---- */
G.run=(api,p)=>{const L=p.lanes||3,car=!!p.car,sp=p.sp||1,night=!!p.night,jump=!car;
  let lane=Math.floor(L/2),px=0,py=0,vy=0,dist=0,coins=0,obs=[],cns=[],spawn=1,stripes=[];const LX=i=>(i-(L-1)/2)*2.2;
  return kit(api,{bg:night?'#0f1530':p.sky||'#bfe3f7',fog:night?['#0f1530',10,70]:[p.sky||'#bfe3f7',30,110],hemi:night?.35:.95,sun:night?.2:.75,coinDiv:12,
    init(K){const T=K.THREE;const gr=K.box(L*2.2+2,.2,400,car?'#5a5d63':p.ground||'#8fcf7a',[0,-.1,-150]);K.box(2,.4,400,night?'#22304a':'#7fbf6a',[-(L*1.1+2),0,-150]);K.box(2,.4,400,night?'#22304a':'#7fbf6a',[L*1.1+2,0,-150]);
      for(let l=1;l<L;l++)for(let z=0;z<12;z++)stripes.push(K.box(.12,.02,3,'#ffffff',[LX(l)-1.1,.02,-z*10]));
      K.me=new T.Group();if(car){const b=new T.Mesh(new T.BoxGeometry(1.3,.6,2.2),K.mat('#2f5fc4'));b.position.y=.45;const tp=new T.Mesh(new T.BoxGeometry(1.1,.45,1.1),K.mat('#cfe0f5'));tp.position.set(0,.95,.1);K.me.add(b,tp);
        if(night){const sl=new T.SpotLight(0xfff2c0,2.2,40,.5,.5);sl.position.set(0,1,-1);sl.target.position.set(0,0,-20);K.me.add(sl,sl.target)}}
      else{const b=new T.Mesh(new T.CapsuleGeometry?new T.CapsuleGeometry(.4,.6,6,12):new T.BoxGeometry(.8,1.4,.8),K.mat(p.col||'#e9821c'));b.position.y=.75;const eye=new T.Mesh(new T.SphereGeometry(.12,10,8),K.mat('#ffffff'));eye.position.set(.15,1.05,-.35);K.me.add(b,eye)}
      K.S.add(K.me);K.cam.position.set(0,3.6,6.5);K.cam.lookAt(0,.8,-6)},
    step(K,dt){const v=(16+dist*.012)*sp;dist+=v*dt;px+=(LX(lane)-px)*Math.min(1,dt*12);if(jump){vy-=30*dt;py=Math.max(0,py+vy*dt);if(py===0)vy=0}
      K.me.position.set(px,py,0);K.me.rotation.z=(LX(lane)-px)*.15;K.cam.position.x=px*.5;
      stripes.forEach(s=>{s.position.z+=v*dt;if(s.position.z>8)s.position.z-=120});
      spawn-=dt;if(spawn<=0){spawn=Math.max(.32,1-dist/3000)/sp;const l=Math.floor(Math.random()*L);
        if(car){const c=['#e2493f','#f2a93b','#3fa56a','#9b6fd6','#eeeeee'][Math.floor(Math.random()*5)];const m=K.box(1.3,.9,2.2,c,[LX(l),.45,-110]);obs.push({m,l,own:v*.45})}
        else{const tall=Math.random()<.4;const m=K.box(1.6,tall?2.4:.8,.8,tall?'#e2493f':'#b07a4a',[LX(l),tall?1.2:.4,-110]);obs.push({m,l,tall,own:0})}
        if(Math.random()<.6){const cl=Math.floor(Math.random()*L);for(let k=0;k<4;k++){const c=new K.THREE.Mesh(new K.THREE.CylinderGeometry(.35,.35,.1,16),K.mat('#f5c23b'));c.rotation.x=Math.PI/2;c.position.set(LX(cl),.7,-120-k*3);K.S.add(c);cns.push(c)}}}
      for(const o of obs){o.m.position.z+=(v-o.own)*dt;if(Math.abs(o.m.position.z)<1.3&&Math.abs(o.m.position.x-px)<1.2&&(o.tall||car||py<.75)){TC2.sfx('hit');if(navigator.vibrate)navigator.vibrate(80);const sc=Math.floor(dist/5)+coins*10;if(sc>=500)api.trophy('500','500点');K.end(sc,{title:`${sc} 点`,lines:[['きょり',Math.floor(dist)+' m'],['コイン',coins+' まい']]});return}}
      obs=obs.filter(o=>{if(o.m.position.z>12){K.rm(o.m);return false}return true});
      for(const c of cns){c.position.z+=v*dt;c.rotation.z+=dt*4;if(!c.got&&Math.abs(c.position.z)<.8&&Math.abs(c.position.x-px)<.9&&Math.abs(c.position.y-(py+.7))<1){c.got=1;c.visible=false;coins++;TC2.tone(1100,.05,'square',.05)}}
      cns=cns.filter(c=>{if(c.position.z>10||c.got){K.rm(c);return false}return true});
      api.hud(`${Math.floor(dist)} m　コイン ${coins}`)},
    btn(K,k){if(k==='left'&&lane>0){lane--;TC2.sfx('move')}if(k==='right'&&lane<L-1){lane++;TC2.sfx('move')}if(jump&&(k==='a'||k==='up')&&py===0){vy=11;TC2.tone(600,.05,'sine',.1)}},
    tap(K,x){if(x<.33)this.btn(K,'left');else if(x>.67)this.btn(K,'right');else this.btn(K,'a')},swipe(K,d){if(d==='up')this.btn(K,'a');else if(d==='left'||d==='right')this.btn(K,d)},
    tpad:{dpad:true,btns:jump?['a']:[]},hints:jump?[['dir','レーン'],['a','ジャンプ'],['start','ポーズ']]:[['dir','レーン'],['start','ポーズ']]})};

/* ---- トンネル ---- */
G.tunnel=(api,p)=>{const sp=p.sp||1,R0=4;let ang=0,va=0,dist=0,blocks=[],rings=[],spawn=1,world;
  return kit(api,{bg:p.bg||'#1a1d38',fog:[p.bg||'#1a1d38',8,90],hemi:.8,coinDiv:12,
    init(K){const T=K.THREE;world=new T.Group();K.S.add(world);const tube=new T.Mesh(new T.CylinderGeometry(R0,R0,300,24,1,true),new T.MeshLambertMaterial({color:p.wall||'#3a4a8a',side:T.BackSide}));tube.rotation.x=Math.PI/2;tube.position.z=-140;world.add(tube);
      for(let i=0;i<14;i++){const r=new T.Mesh(new T.TorusGeometry(R0-.05,.06,6,40),new T.MeshBasicMaterial({color:p.ring||'#7fd0ff'}));r.position.z=-i*8;world.add(r);rings.push(r)}
      K.me=new T.Mesh(new T.ConeGeometry(.35,1.1,12),K.mat('#f5c23b'));K.me.rotation.x=-Math.PI/2;K.me.position.set(0,-R0+.6,0);K.S.add(K.me);K.cam.position.set(0,-R0+2.2,4.5);K.cam.lookAt(0,-R0+1,-8)},
    step(K,dt){const v=(20+dist*.015)*sp;dist+=v*dt;const a=K.api.axis();let ax=a.x;if(K.ptr)ax=K.px<.5?-1:1;va+=(ax*3.2-va)*Math.min(1,dt*8);ang+=va*dt;world.rotation.z=ang;
      rings.forEach(r=>{r.position.z+=v*dt;if(r.position.z>6)r.position.z-=112});
      spawn-=dt;if(spawn<=0){spawn=Math.max(.35,.95-dist/4000)/sp;const n=1+Math.floor(Math.random()*Math.min(4,1+dist/700));const base=Math.random()*Math.PI*2;
        for(let k=0;k<n;k++){const th=base+k*(Math.PI*2/ (n+1.3));const w=.9+Math.random()*.6;const m=new K.THREE.Mesh(new K.THREE.BoxGeometry(w*2.2,1.4,1.2),K.mat(HC(dist/3+k*40)));m.position.set(Math.cos(th)*(R0-.7),Math.sin(th)*(R0-.7),-110);m.rotation.z=th+Math.PI/2;world.add(m);blocks.push({m,th,w})}}
      for(const b of blocks){b.m.position.z+=v*dt;if(Math.abs(b.m.position.z)<.9){let d=((b.th+ang)-(-Math.PI/2))%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;if(Math.abs(d)<(b.w*1.1)/(R0-.7)/1+.08){TC2.sfx('hit');const sc=Math.floor(dist/5);if(sc>=400)api.trophy('400','400点');K.end(sc,{title:`${sc} 点`,lines:[['きょり',Math.floor(dist)+' m']]});return}}}
      blocks=blocks.filter(b=>{if(b.m.position.z>8){world.remove(b.m);b.m.geometry.dispose();return false}return true});api.hud(`${Math.floor(dist)} m`)},
    tpad:{dpad:true,btns:[]},hints:[['dir','回る'],['start','ポーズ']]})};

/* ---- 迷路 ---- */
G.maze=(api,p)=>{const n=p.n||9,dark=!!p.dark,stars=p.stars||0,TL=p.time||0;let grid,yaw=0,x=1.5,z=1.5,t0=null,got=0,stm=[],goal;
  function gen(){const W=n*2+1;grid=Array.from({length:W},()=>new Array(W).fill(1));const st=[[1,1]];grid[1][1]=0;while(st.length){const [cx,cz]=st[st.length-1];const nb=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dz])=>[cx+dx,cz+dz,dx,dz]).filter(([a,b])=>a>0&&b>0&&a<W-1&&b<W-1&&grid[b][a]);if(!nb.length){st.pop();continue}const [a,b,dx,dz]=nb[Math.floor(Math.random()*nb.length)];grid[cz+dz/2][cx+dx/2]=0;grid[b][a]=0;st.push([a,b])}return W}
  const free=(px,pz)=>{const r=.22;for(const [ox,oz] of [[r,r],[-r,r],[r,-r],[-r,-r]]){const cx=Math.floor(px+ox),cz=Math.floor(pz+oz);if(!grid[cz]||grid[cz][cx]!==0)return false}return true};
  return kit(api,{bg:dark?'#0b0e1a':'#cfe8f7',fog:dark?['#0b0e1a',1,6]:['#cfe8f7',4,22],hemi:dark?.4:.9,fov:70,coinDiv:3,
    init(K){const T=K.THREE;const W=gen();const wm=K.mat(p.wallc||'#c9b48a');const geo=new T.BoxGeometry(1,1.2,1);for(let a=0;a<W;a++)for(let b=0;b<W;b++)if(grid[b][a]){const m=new T.Mesh(geo,wm);m.position.set(a+.5,.6,b+.5);K.S.add(m)}
      K.box(W,.1,W,p.floor||'#7fa86a',[W/2,-.05,W/2]);goal=K.cyl(.3,.3,1.4,'#f5c23b',[W-1.5,.7,W-1.5]);goal.material=new T.MeshBasicMaterial({color:'#f5c23b'});
      if(dark){const pl=new T.PointLight(0xfff0d0,1.4,6);K.lamp=pl;K.S.add(pl)}
      for(let k=0;k<stars;k++){let a,b;do{a=1+2*Math.floor(Math.random()*n);b=1+2*Math.floor(Math.random()*n)}while((a===1&&b===1)||(a===W-2&&b===W-2));const s=new T.Mesh(new T.OctahedronGeometry(.22),new T.MeshBasicMaterial({color:'#e9821c'}));s.position.set(a+.5,.6,b+.5);K.S.add(s);stm.push(s)}
      K.cam.position.set(x,.6,z)},
    step(K,dt){if(t0==null)t0=K.t;const a=K.api.axis();let fw=-a.y,tr=a.x;if(K.ptr){fw=K.py<.6?1:-1;tr=(K.px-.5)*2}yaw-=tr*2.4*dt;const v=fw*2.4*dt;const nx=x-Math.sin(yaw)*v,nz=z-Math.cos(yaw)*v;if(free(nx,z))x=nx;if(free(x,nz))z=nz;
      K.cam.position.set(x,.6+Math.sin(K.t*8)*Math.abs(fw)*.02,z);K.cam.rotation.set(0,yaw,0);if(K.lamp)K.lamp.position.set(x,.8,z);goal.rotation.y+=dt*2;stm.forEach(s=>{s.rotation.y+=dt*3;if(s.visible&&Math.hypot(s.position.x-x,s.position.z-z)<.45){s.visible=false;got++;TC2.tone(1000,.06,'sine',.1)}});
      const el=K.t-t0;if(TL&&el>TL){K.end(null,{win:false,title:'時間切れ',noBest:true,coins:2});return}
      if(Math.hypot(goal.position.x-x,goal.position.z-z)<.5){if(stars&&got<stars){if(!K._w||K.t-K._w>2){K._w=K.t;api.msg(`星をあと ${stars-got} こ集めてね`,1500)}}else{const sec=Math.round(el);api.trophy('goal','ゴール');if(n>=12)api.trophy('big','大きな迷路をクリア');K.end(sec,{mode:'low',win:true,title:'ゴール',label:'タイム',unit:' 秒',coins:n*2+stars*2})}}
      api.hud(`${Math.floor(el)} 秒${TL?' / '+TL:''}${stars?`　星 ${got}/${stars}`:''}`)},
    tpad:{dpad:true,btns:[]},hints:[['dir','前後・向き'],['start','ポーズ']]})};

/* ---- ボール転がし ---- */
G.roll=(api,p)=>{const sz=p.size||7,holes=p.holes||0,TL=p.time||60;let ball,vx=0,vz=0,bx=0,bz=0,by=.5,vyy=0,gems=[],score=0,tiles=new Set(),lvl=1,t0=null,falling=false,plat;
  function build(K){if(plat)K.S.remove(plat);plat=new K.THREE.Group();K.S.add(plat);tiles.clear();const T=K.THREE;const h=Math.floor(sz/2);
    for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j++){if(holes&&Math.abs(i)+Math.abs(j)>1&&Math.random()<holes*.12*Math.min(2,lvl*.6+.4))continue;tiles.add(i+','+j);const m=new T.Mesh(new T.BoxGeometry(.98,.4,.98),K.mat((i+j)%2?'#9fd6a0':'#bfe6b8'));m.position.set(i,-.2,j);plat.add(m)}
    gems.forEach(g=>K.S.remove(g));gems=[];const arr=[...tiles].filter(k=>k!=='0,0');TC2.shuffle(arr);arr.slice(0,Math.min(arr.length,3+lvl)).forEach(k=>{const [i,j]=k.split(',').map(Number);const g=new T.Mesh(new T.OctahedronGeometry(.25),K.mat(HC(Math.random()*360)));g.position.set(i,.5,j);K.S.add(g);gems.push(g)});bx=0;bz=0;vx=vz=0;by=.5;vyy=0;falling=false}
  return kit(api,{bg:'#cfe8f7',fog:['#cfe8f7',14,40],coinDiv:3,
    init(K){ball=K.sph(.32,'#2f5fc4',[0,.5,0]);build(K);K.cam.position.set(0,sz*.95+3,sz*.9+2);K.cam.lookAt(0,0,0)},
    step(K,dt){if(t0==null)t0=K.t;const left=TL-(K.t-t0);if(left<=0){if(score>=10)api.trophy('10','宝石10こ');K.end(score,{title:`${score} こ`,label:'宝石',unit:' こ',lines:[['ステージ',String(lvl)]]});return}
      const a=K.api.axis();let ax=a.x,az=a.y;if(K.ptr){ax=(K.px-.5)*2.4;az=(K.py-.5)*2.4}
      if(!falling){vx+=ax*9*dt;vz+=az*9*dt;vx*=1-dt*1.2;vz*=1-dt*1.2;bx+=vx*dt;bz+=vz*dt;if(!tiles.has(Math.round(bx)+','+Math.round(bz))||Math.abs(bx)>sz/2||Math.abs(bz)>sz/2){falling=true;TC2.sfx('ng')}}
      else{vyy-=20*dt;by+=vyy*dt;bx+=vx*dt;bz+=vz*dt;if(by<-6){score=Math.max(0,score-1);build(K);api.msg('落ちた！ 宝石が1つへった',1200)}}
      ball.position.set(bx,by,bz);ball.rotation.x+=vz*dt*3;ball.rotation.z-=vx*dt*3;
      gems.forEach(g=>{g.rotation.y+=dt*2;if(g.visible&&Math.hypot(g.position.x-bx,g.position.z-bz)<.5&&!falling){g.visible=false;score++;TC2.tone(900+score*20,.06,'sine',.1)}});
      if(gems.every(g=>!g.visible)){lvl++;TC2.sfx('ok');api.msg(`ステージ ${lvl}`,1000);build(K)}
      api.hud(`宝石 ${score}　のこり ${Math.ceil(left)} 秒　ステージ ${lvl}`)},
    tpad:{dpad:true,btns:[]},hints:[['dir','ころがす'],['start','ポーズ']]})};

/* ---- タワー積み ---- */
G.stack=(api,p)=>{const sp=p.sp||1,W0=p.w||3;let top={x:0,z:0,w:W0,d:W0},cur,axis=0,dir=1,h=0,score=0,combo=0,fall=[],camY=4;
  return kit(api,{bg:p.bg||'#f3e6d8',fog:[p.bg||'#f3e6d8',12,40],coinDiv:2,
    init(K){K.box(W0,4,W0,HC(0),[0,-2,0]);spawn(K);K.cam.position.set(6,camY+4,6);K.cam.lookAt(0,camY-2,0)},
    step(K,dt){const v=(2.6+h*.06)*sp;if(axis===0){cur.position.x+=dir*v*dt;if(Math.abs(cur.position.x)>4.2)dir*=-1}else{cur.position.z+=dir*v*dt;if(Math.abs(cur.position.z)>4.2)dir*=-1}
      fall.forEach(f=>{f.vy-=18*dt;f.m.position.y+=f.vy*dt;f.m.rotation.x+=dt});fall=fall.filter(f=>{if(f.m.position.y<-20){K.rm(f.m);return false}return true});
      camY+=((h*.25+4)-camY)*Math.min(1,dt*3);K.cam.position.set(6,camY+4,6);K.cam.lookAt(0,camY-2,0);api.hud(`${score} だん`)},
    btn(K,k){if(k==='a'||k==='up'||k==='b')drop(K)},tap(K){drop(K)},
    tpad:{dpad:false,btns:['a']},hints:[['a','おとす'],['start','ポーズ']]});
  let spT=0;function spawn(K){spT=K.t;h++;const y=h*.25-.125;cur=K.box(top.w,.25,top.d,HC(h*9),[axis===0?-4.2:top.x,y,axis===1?-4.2:top.z]);dir=1}
  function drop(K){if(K.over||K.t-spT<.35)return;const T=K.THREE;const c=cur.position;const ax=axis===0?'x':'z',dim=axis===0?'w':'d';const d=c[ax]-top[ax];let ov=top[dim]-Math.abs(d);if(ov<=0)return miss(K);
    const nw={x:top.x,z:top.z,w:top.w,d:top.d};if(Math.abs(d)<.08){combo++;}else{combo=0;nw[ax]=top[ax]+d/2;nw[dim]=ov;const cut=Math.abs(d);const cc=nw[ax]+Math.sign(d)*(ov/2+cut/2);
      const f=K.box(axis===0?cut:top.w,.25,axis===0?top.d:cut,cur.material,[axis===0?cc:top.x,c.y,axis===0?top.z:cc]);fall.push({m:f,vy:0})}
    if(combo>=3&&combo%3===0){nw.w=Math.min(W0,nw.w+.2);nw.d=Math.min(W0,nw.d+.2)}
    cur.geometry.dispose();cur.geometry=new T.BoxGeometry(nw.w,.25,nw.d);cur.position.set(nw.x,c.y,nw.z);top=nw;score++;TC2.tone(400+Math.min(combo,12)*60,.07,'triangle',.12);if(score>=30)api.trophy('30','30だん');axis^=1;spawn(K)}
  function miss(K){cur.material.transparent=true;fall.push({m:cur,vy:0});TC2.sfx('hit');K.end(score,{title:`${score} だん`,label:'高さ',unit:' だん'})}};

/* ---- フライト ---- */
G.fly=(api,p)=>{const sp=p.sp||1,rr=p.ring||1.6,pil=!!p.pillars;let X=0,Y=2,vx=0,vy=0,dist=0,score=0,miss=0,rings=[],pills=[],spawn=.5;
  return kit(api,{bg:p.sky||'#a8d8f5',fog:[p.sky||'#a8d8f5',20,120],coinDiv:3,
    init(K){const T=K.THREE;K.box(200,.2,400,'#8fcf7a',[0,-.1,-150]);K.me=new T.Group();const b=new T.Mesh(new T.ConeGeometry(.3,1.4,10),K.mat('#e2493f'));b.rotation.x=-Math.PI/2;const w=new T.Mesh(new T.BoxGeometry(2,.08,.5),K.mat('#f5f5f5'));const tl=new T.Mesh(new T.BoxGeometry(.7,.06,.3),K.mat('#f5f5f5'));tl.position.z=.55;K.me.add(b,w,tl);K.S.add(K.me)},
    step(K,dt){const v=(18+dist*.01)*sp;dist+=v*dt;const a=K.api.axis();let ax=a.x,ay=-a.y;if(K.ptr){ax=(K.px-.5)*2.2;ay=-(K.py-.5)*2.2}vx+=(ax*7-vx)*Math.min(1,dt*5);vy+=(ay*6-vy)*Math.min(1,dt*5);X=Math.max(-8,Math.min(8,X+vx*dt));Y=Math.max(.6,Math.min(7,Y+vy*dt));
      K.me.position.set(X,Y,0);K.me.rotation.z=-vx*.08;K.me.rotation.x=vy*.05;K.cam.position.set(X*.7,Y*.7+1.6,6);K.cam.lookAt(X*.8,Y*.8,-10);
      spawn-=dt;if(spawn<=0){spawn=Math.max(.6,1.5-dist/2500)/sp;const r=new K.THREE.Mesh(new K.THREE.TorusGeometry(rr,.12,8,30),K.mat('#f5c23b'));r.position.set((Math.random()-.5)*12,1.2+Math.random()*5,-110);K.S.add(r);rings.push(r);
        if(pil&&Math.random()<.6){const m=K.cyl(.6,.6,14,'#8a7a6a',[(Math.random()-.5)*16,7,-125]);pills.push(m)}}
      for(const r of rings){r.position.z+=v*dt;if(!r.done&&r.position.z>0){r.done=1;if(Math.hypot(r.position.x-X,r.position.y-Y)<rr){score++;r.material.color.set('#3fa56a');TC2.tone(800+score*10,.06,'sine',.1)}else{miss++;TC2.sfx('ng');if(miss>=3){K.end(score,{title:`${score} こ`,label:'くぐった輪',unit:' こ'});return}}}}
      for(const m of pills){m.position.z+=v*dt;if(Math.abs(m.position.z)<.7&&Math.abs(m.position.x-X)<.9){TC2.sfx('hit');K.end(score,{title:`${score} こ`,sub:'柱にぶつかった',label:'くぐった輪',unit:' こ'});return}}
      rings=rings.filter(r=>{if(r.position.z>10){K.rm(r);return false}return true});pills=pills.filter(m=>{if(m.position.z>10){K.rm(m);return false}return true});if(score>=20)api.trophy('20','輪を20こ');
      api.hud(`輪 ${score}　ミス ${miss}/3`)},
    tpad:{dpad:true,btns:[]},hints:[['dir','上下左右'],['start','ポーズ']]})};

/* ---- 的当て ---- */
G.shoot=(api,p)=>{const TL=p.time||45,sp=p.sp||1,bomb=p.bomb||0;let cx=.5,cy=.5,tg=[],score=0,t0=null,spawn=0,ray,cross;
  return kit(api,{bg:'#e8dcc8',fog:['#e8dcc8',20,60],coinDiv:2,
    init(K){const T=K.THREE;ray=new T.Raycaster();K.box(40,.2,60,'#c9a87a',[0,-.1,-20]);K.box(40,12,.5,'#b5d3e8',[0,6,-35]);for(let i=0;i<4;i++)K.box(40,.6,.6,'#8a6a4a',[0,.3+i*0,-6-i*7]);K.cam.position.set(0,2.2,6);K.cam.lookAt(0,2,-10);
      cross=document.createElement('div');cross.style.cssText='position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border:3px solid #e2493f;border-radius:50%;pointer-events:none;z-index:6;box-shadow:0 0 0 2px #fff';api.stage.appendChild(cross)},
    step(K,dt){if(t0==null)t0=K.t;const left=TL-(K.t-t0);if(left<=0){if(score>=30)api.trophy('30','30点');K.end(score,{title:`${score} 点`});return}
      const a=K.api.axis();cx=Math.max(0,Math.min(1,cx+a.x*dt*.7));cy=Math.max(0,Math.min(1,cy+a.y*dt*.7));cross.style.left=(cx*100)+'%';cross.style.top=(cy*100)+'%';cross.style.display=TC2.dev==='touch'?'none':'block';
      spawn-=dt;if(spawn<=0){spawn=Math.max(.4,1.1-(K.t-t0)/TL*.5)/sp;const bad=Math.random()<bomb;const T=K.THREE;const g=new T.Group();const d=new T.Mesh(new T.CylinderGeometry(.6,.6,.12,28),K.mat(bad?'#2b2f3a':'#ffffff'));d.rotation.x=Math.PI/2;g.add(d);if(!bad){const r1=new T.Mesh(new T.CylinderGeometry(.42,.42,.13,28),K.mat('#e2493f'));r1.rotation.x=Math.PI/2;const r2=new T.Mesh(new T.CylinderGeometry(.18,.18,.14,20),K.mat('#ffffff'));r2.rotation.x=Math.PI/2;g.add(r1,r2)}
        const row=Math.floor(Math.random()*4);g.position.set(-14,1.2+row*.9,-6-row*7);K.S.add(g);tg.push({g,v:(2.5+Math.random()*2.5)*sp*(Math.random()<.5?1:-1),bad,pts:1+row,up:0});if(tg[tg.length-1].v<0)g.position.x=14}
      tg.forEach(t=>{t.g.position.x+=t.v*dt;t.up=Math.min(1,t.up+dt*4);t.g.scale.setScalar(t.up)});tg=tg.filter(t=>{if(Math.abs(t.g.position.x)>15||t.hit){K.S.remove(t.g);return false}return true});
      api.hud(`${score} 点　のこり ${Math.ceil(left)} 秒`)},
    btn(K,k){if(k==='a')fire(K,cx,cy)},tap(K,x,y){fire(K,x,y)},
    tpad:{dpad:true,btns:['a']},hints:[['dir','ねらう'],['a','うつ'],['start','ポーズ']]});
  function fire(K,x,y){const T=K.THREE;ray.setFromCamera(new T.Vector2(x*2-1,-(y*2-1)),K.cam);TC2.noise(.04,.08,0,2000);const hits=ray.intersectObjects(tg.map(t=>t.g),true);if(!hits.length)return;let o=hits[0].object;while(o.parent&&!tg.find(t=>t.g===o))o=o.parent;const t=tg.find(q=>q.g===o);if(!t)return;t.hit=1;
    if(t.bad){score=Math.max(0,score-5);TC2.sfx('ng')}else{score+=t.pts;TC2.tone(900+t.pts*100,.06,'square',.06)}}};

TC2.fam.g3d=function(g,p){const H={run:'3Dの道を走りぬける。左右でレーンを変え、{a} でジャンプして障害物をこえ、コインを集めよう。赤い高いかべはジャンプではこえられません。',drive:'3Dのハイウェイを車で走る。左右でレーンを変えて前の車をよけよう。',tunnel:'回るトンネルの中を飛ぶ。左右でトンネルの内側を回って、カラフルなブロックをよけよう。',
    maze:'3Dの迷路の中を歩いて、金色のゴールをめざす。{up}{down} で前後、{left}{right} で向きを変える。',roll:'ボールを転がして宝石を集めよう。台から落ちると宝石が1つへる。全部集めると次のステージ。',stack:'動いているブロックを {a} で落として積み上げる。はみ出した部分は切れて落ちる。ぴったり重ねると連続ボーナス。',
    fly:'飛行機をあやつって、空にうかぶ金色の輪をくぐろう。3回くぐりそこねると終わり。',shoot:'動く的をねらってうつ。奥の的ほど高得点。黒い的はうつと減点。'};
  const type=p.t==='drive'?'run':p.t;const pp=p.t==='drive'?Object.assign({car:1},p):p;
  TC2.games[g.id]={help:H[p.t]+'<br>タッチ：'+({run:'画面の左右をタップでレーン、まん中でジャンプ',drive:'画面の左右をタップ',tunnel:'画面の左右を押しっぱなし',maze:'画面の上半分で前へ、下で後ろへ、左右で向き',roll:'押した方向にかたむく',stack:'タップで落とす',fly:'押した方向へ動く',shoot:'的を直接タップ'}[p.t]),create(api){return G[type](api,pp)}};
};
})();
