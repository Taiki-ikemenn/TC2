/* 新作ファミリー2：月面着陸・ミサイル防衛・ライトバイク・まるまる成長・ナイフなげ・カラーくぐり・ピアノタイル・ミニゴルフ・戦車バトル・つなげて4つ */
(function(){
const D=TC2.draw,R=Math.random,CL=['#e2493f','#2f9ec4','#3fa56a','#f2a93b','#9b6fd6','#e07bb0'];const N={};
const ax=(api,G)=>{const a=api.axis();return a};
/* ---- 月面着陸 ---- */
N.lander=(api,p)=>{const AW=720,AH=520,gv=p.gv||1,pw=p.pw||90,fuel0=p.fuel||100,wind=p.wind||0,LV=p.lv||5;let S,ter,pad,lv=1,score=0,wd=0;
  function lvl(){S={x:80,y:60,vx:40,vy:0,a:0,f:fuel0,dead:false};ter=[];let y=AH-60;const n=36;const pi=6+Math.floor(R()*(n-14));for(let i=0;i<=n;i++){if(i>pi&&i<=pi+Math.ceil(pw/20)){ter.push(ter[ter.length-1])}else{y=Math.max(AH-200,Math.min(AH-30,y+(R()-.5)*90*(1+lv*.15)));ter.push(y)}}pad=[pi*AW/n,(pi+Math.ceil(pw/20))*AW/n,ter[pi+1]];wd=(R()-.5)*wind*30}
  lvl();const tAt=x=>{const n=ter.length-1,i=Math.max(0,Math.min(n-1,Math.floor(x/AW*n))),f=x/AW*n-i;return ter[i]+(ter[i+1]-ter[i])*f};
  return TC2.arcade(api,{W:AW,H:AH,bg:'#0f1428',outer:'#e3e8ef',coinDiv:40,init(){},
    step(G,dt){const a=api.axis();let rot=a.x,th=api.held('a')||api.held('up')||a.y<-.4;if(G.ptr&&G.px!=null){th=true;rot=G.px<AW/3?-1:G.px>AW*2/3?1:0}
      S.a+=rot*2.4*dt;S.a=Math.max(-1.4,Math.min(1.4,S.a));if(th&&S.f>0){S.vx+=Math.sin(S.a)*120*dt;S.vy-=Math.cos(S.a)*120*dt;S.f-=dt*12}S.vy+=40*gv*dt;S.vx+=wd*dt;S.x+=S.vx*dt;S.y+=S.vy*dt;G.th=th&&S.f>0;
      if(S.x<0||S.x>AW){TC2.sfx('hit');G.end(score,{title:`${score} 点`,sub:'画面の外に出た',lines:[['ステージ',lv+' / '+LV]]});return}
      if(S.y+14>=tAt(S.x)){const ok=S.x>pad[0]+8&&S.x<pad[1]-8&&Math.abs(S.vy)<45&&Math.abs(S.vx)<30&&Math.abs(S.a)<.3;
        if(ok){score+=Math.round(100+S.f*2+(45-Math.abs(S.vy))*2);TC2.sfx('ok');if(lv>=LV){api.win();api.trophy('all','全ステージ着陸');G.end(score,{win:true,title:'着陸成功',coins:30});return}lv++;api.msg(`ステージ ${lv}`,1200);lvl()}
        else{TC2.sfx('hit');G.end(score,{title:'ついらく',sub:Math.abs(S.vy)>=45?'速すぎた':'着陸場所がちがう',lines:[['ステージ',lv+' / '+LV]]});return}}},
    draw(G,c){c.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<50;i++)c.fillRect((i*137)%AW,(i*71)%(AH-200),2,2);c.fillStyle='#6a6f80';c.beginPath();c.moveTo(0,AH);ter.forEach((y,i)=>c.lineTo(i*AW/(ter.length-1),y));c.lineTo(AW,AH);c.fill();
      c.fillStyle='#3fa56a';c.fillRect(pad[0],pad[2]-4,pad[1]-pad[0],6);c.save();c.translate(S.x,S.y);c.rotate(S.a);c.fillStyle='#e8eef6';D.rr(c,-12,-14,24,20,6);c.fill();c.strokeStyle='#e8eef6';c.lineWidth=3;c.beginPath();c.moveTo(-10,6);c.lineTo(-15,14);c.moveTo(10,6);c.lineTo(15,14);c.stroke();if(G.th){c.fillStyle='#f2a93b';c.beginPath();c.moveTo(-6,8);c.lineTo(0,22+R()*8);c.lineTo(6,8);c.fill()}c.restore();
      D.text(c,`ステージ ${lv}/${LV}　燃料 ${Math.max(0,Math.round(S.f))}　速さ ${Math.round(S.vy)}`,16,24,16,Math.abs(S.vy)<45?'#a8f0b8':'#ffb0a0','left');D.text(c,String(score),AW-16,24,18,'#fff','right')},
    tpad:{dpad:true,btns:['a']},hints:[['dir','左右でかたむく'],['a','ふかす'],['start','ポーズ']]})};
/* ---- ミサイル防衛 ---- */
N.missile=(api,p)=>{const AW=640,AH=560,sp=p.sp||1,per=p.per||8,cities=p.cities||5,rad=p.rad||45;let ms=[],ex=[],cx=AW/2,cy=AH/2,cty=[],wave=0,left=0,score=0,spawn=0,ammo=0;
  for(let i=0;i<cities;i++)cty.push({x:60+i*(AW-120)/Math.max(1,cities-1),ok:true});function nw(){wave++;left=per+wave*2;ammo=left*2+6;api.msg(`ウェーブ ${wave}`,1000)}nw();
  function boom(x,y){if(ammo<=0){TC2.sfx('ng');return}ammo--;ex.push({x,y,r:0,t:0});TC2.noise(.15,.1,0,800)}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#141a33',outer:'#e3e8ef',coinDiv:40,init(){},
    step(G,dt){const a=api.axis();cx=Math.max(0,Math.min(AW,cx+a.x*400*dt));cy=Math.max(0,Math.min(AH-60,cy+a.y*400*dt));spawn-=dt;
      if(left>0&&spawn<=0){spawn=Math.max(.3,1.4-wave*.1)/sp;left--;const t=cty.filter(c=>c.ok);const tg=t.length?t[Math.floor(R()*t.length)]:{x:AW/2};const x=R()*AW;const d=Math.hypot(tg.x-x,AH-40);ms.push({x,y:0,sx:x,vx:(tg.x-x)/d*(40+wave*6)*sp,vy:(AH-40)/d*(40+wave*6)*sp})}
      ex.forEach(e=>{e.t+=dt;e.r=rad*Math.sin(Math.min(1,e.t/1.2)*Math.PI)});ex=ex.filter(e=>e.t<1.2);
      for(const m of ms){m.x+=m.vx*dt;m.y+=m.vy*dt;if(ex.some(e=>Math.hypot(e.x-m.x,e.y-m.y)<e.r)){m.dead=1;score+=25;continue}if(m.y>=AH-40){m.dead=1;const c=cty.find(c=>c.ok&&Math.abs(c.x-m.x)<30);if(c){c.ok=false;TC2.sfx('hit')}}}
      ms=ms.filter(m=>!m.dead);if(!cty.some(c=>c.ok)){G.end(score,{title:`${score} 点`,lines:[['ウェーブ',String(wave)]]});return}
      if(left<=0&&!ms.length){score+=cty.filter(c=>c.ok).length*100+ammo*5;if(wave>=5)api.trophy('w5','ウェーブ5');nw()}},
    draw(G,c){c.fillStyle='#3a3020';c.fillRect(0,AH-40,AW,40);cty.forEach(t=>{if(t.ok){c.fillStyle='#4fb3e8';c.fillRect(t.x-20,AH-58,40,18);c.fillRect(t.x-8,AH-70,16,12)}else{c.fillStyle='#5a4a3a';c.fillRect(t.x-20,AH-46,40,6)}});
      c.strokeStyle='#ff8a7a';c.lineWidth=2;ms.forEach(m=>{c.beginPath();c.moveTo(m.sx,0);c.lineTo(m.x,m.y);c.stroke()});ex.forEach(e=>{c.fillStyle=`rgba(255,${180+Math.floor(e.t*60)},90,.75)`;c.beginPath();c.arc(e.x,e.y,Math.max(0,e.r),0,7);c.fill()});
      if(TC2.dev!=='touch'){c.strokeStyle='#fff';c.beginPath();c.arc(cx,cy,10,0,7);c.moveTo(cx-16,cy);c.lineTo(cx+16,cy);c.moveTo(cx,cy-16);c.lineTo(cx,cy+16);c.stroke()}
      D.text(c,`${score}　ウェーブ${wave}　のこり弾 ${ammo}`,16,24,16,'#fff','left')},
    tap(G,x,y){if(y<AH-40)boom(x,y)},btn(G,k){if(k==='a')boom(cx,cy)},tpad:{dpad:true,btns:['a']},hints:[['dir','ねらう'],['a','ばくはつ'],['start','ポーズ']]})};
/* ---- ライトバイク ---- */
N.tron=(api,p)=>{const n=p.n||40,nb=p.npc||1,sp=p.sp||1,wrap=!!p.wrap;let grid=new Uint8Array(n*n),B=[],acc=0;const cs=600/n;
  const add=(x,y,d,c,ai)=>B.push({x,y,d,c,ai,alive:true,id:B.length+1});add(5,n>>1,[1,0],'#4fb3e8',false);const starts=[[n-6,n>>1,[-1,0]],[n>>1,5,[0,1]],[n>>1,n-6,[0,-1]]];for(let i=0;i<nb;i++)add(...starts[i],CL[i%CL.length],true);
  B.forEach(b=>grid[b.y*n+b.x]=b.id);const me=B[0];let nd=me.d;
  const nxt=(x,y,d)=>{let X=x+d[0],Y=y+d[1];if(wrap){X=(X+n)%n;Y=(Y+n)%n}return [X,Y]};const bad=(X,Y)=>X<0||Y<0||X>=n||Y>=n||grid[Y*n+X];
  function think(b){const lv=api.opts.level||2;const opts=[b.d,[b.d[1],-b.d[0]],[-b.d[1],b.d[0]]];let best=b.d,bv=-1;for(const d of opts){const [X,Y]=nxt(b.x,b.y,d);if(bad(X,Y))continue;let free=0;const seen=new Set([Y*n+X]),q=[[X,Y]];while(q.length&&free<(lv===3?200:lv===2?60:12)){const [a,c]=q.shift();free++;for(const dd of [[1,0],[-1,0],[0,1],[0,-1]]){const [e,f]=nxt(a,c,dd);if(!bad(e,f)&&!seen.has(f*n+e)){seen.add(f*n+e);q.push([e,f])}}}const v=free+(d===b.d?2:0)+R()*(lv===1?20:1);if(v>bv){bv=v;best=d}}b.d=best}
  return TC2.arcade(api,{W:620,H:640,bg:'#0f1428',outer:'#e3e8ef',coinDiv:5,init(){},
    step(G,dt){acc+=dt;if(acc<.07/sp)return;acc=0;if(!(nd[0]===-me.d[0]&&nd[1]===-me.d[1]))me.d=nd;B.forEach(b=>{if(b.alive&&b.ai)think(b)});
      const mv=B.filter(b=>b.alive).map(b=>[b,...nxt(b.x,b.y,b.d)]);mv.forEach(([b,X,Y])=>{if(bad(X,Y)||mv.some(([o,x2,y2])=>o!==b&&x2===X&&y2===Y))b.alive=false});mv.forEach(([b,X,Y])=>{if(b.alive){b.x=X;b.y=Y;grid[Y*n+X]=b.id}});
      const al=B.filter(b=>b.alive);if(!me.alive||al.length<=1){const win=me.alive;if(win){api.win();api.trophy('win','ライトバイクで勝った')}TC2.sfx(win?'win':'hit');G.end(null,{win,title:win?'勝ち':'負け',noBest:true,coins:win?15+nb*5:2})}},
    draw(G,c){c.strokeStyle='rgba(79,179,232,.08)';for(let i=0;i<=n;i+=4){c.beginPath();c.moveTo(10+i*cs,30);c.lineTo(10+i*cs,30+n*cs);c.moveTo(10,30+i*cs);c.lineTo(10+n*cs,30+i*cs);c.stroke()}
      for(let i=0;i<n*n;i++){const v=grid[i];if(v){c.fillStyle=B[v-1].c;c.globalAlpha=.75;c.fillRect(10+(i%n)*cs,30+(i/n|0)*cs,cs,cs)}}c.globalAlpha=1;B.forEach(b=>{if(b.alive){c.fillStyle='#fff';c.fillRect(10+b.x*cs-1,30+b.y*cs-1,cs+2,cs+2)}});
      if(!wrap){c.strokeStyle='#4fb3e8';c.lineWidth=2;c.strokeRect(10,30,n*cs,n*cs)}D.text(c,`のこり ${B.filter(b=>b.alive).length} 台`,14,16,16,'#fff','left')},
    btn(G,k){const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];if(d)nd=d},tap(G,x,y){G.sx=[x,y]},up(G,x,y){if(!G.sx)return;const dx=x-G.sx[0],dy=y-G.sx[1];G.sx=null;if(Math.hypot(dx,dy)<15)return;nd=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]},
    tpad:{dpad:true,btns:[]},hints:[['dir','曲がる'],['start','ポーズ']]})};
/* ---- まるまる成長 ---- */
N.grow=(api,p)=>{const AW=640,AH=640,W=p.size||1600,nn=p.npc||12,sp=p.sp||1,goal=p.goal||150;let P={x:W/2,y:W/2,r:16},food=[],npc=[],t=0;
  for(let i=0;i<W*W/9000;i++)food.push({x:R()*W,y:R()*W,c:CL[i%6]});const far=()=>{let x,y;do{x=R()*W;y=R()*W}while(Math.hypot(x-P.x,y-P.y)<380);return [x,y]};for(let i=0;i<nn;i++){const [x,y]=far();npc.push({x,y,r:8+R()*40,c:CL[i%6],a:R()*7})}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#f4f6f0',coinDiv:5,init(){},
    step(G,dt){t+=dt;const a=api.axis();let vx=a.x,vy=a.y;if(G.ptr&&G.px!=null){vx=(G.px-AW/2)/120;vy=(G.py-AH/2)/120}const l=Math.hypot(vx,vy);if(l>1){vx/=l;vy/=l}const v=(220/Math.sqrt(P.r/16))*sp;P.x=Math.max(P.r,Math.min(W-P.r,P.x+vx*v*dt));P.y=Math.max(P.r,Math.min(W-P.r,P.y+vy*v*dt));
      food=food.filter(f=>{if(Math.hypot(f.x-P.x,f.y-P.y)<P.r){P.r=Math.sqrt(P.r*P.r+12);return false}return true});while(food.length<W*W/9000)food.push({x:R()*W,y:R()*W,c:CL[Math.floor(R()*6)]});
      for(const e of npc){const d=Math.hypot(P.x-e.x,P.y-e.y);const chase=e.r>P.r*1.1&&d<300,flee=e.r<P.r*.9&&d<250;if(chase||flee){const an=Math.atan2(P.y-e.y,P.x-e.x)+(flee?Math.PI:0);e.a=an}else if(R()<dt*.5)e.a+=R()-.5;const ev=(160/Math.sqrt(e.r/16))*sp*.8;e.x=Math.max(e.r,Math.min(W-e.r,e.x+Math.cos(e.a)*ev*dt));e.y=Math.max(e.r,Math.min(W-e.r,e.y+Math.sin(e.a)*ev*dt));
        food=food.filter(f=>{if(Math.hypot(f.x-e.x,f.y-e.y)<e.r){e.r=Math.sqrt(e.r*e.r+8);return false}return true});
        if(d<Math.max(P.r,e.r)-Math.min(P.r,e.r)*.3){if(P.r>e.r*1.1){P.r=Math.sqrt(P.r*P.r+e.r*e.r);e.dead=1;TC2.tone(600,.08,'sine',.1)}else if(e.r>P.r*1.1){TC2.sfx('hit');G.end(Math.round(P.r),{title:'食べられた',label:'大きさ'});return}}}
      npc=npc.filter(e=>!e.dead);while(npc.length<nn){const [fx,fy]=far();npc.push({x:fx,y:fy,r:8+R()*Math.min(60,P.r*1.4),c:CL[Math.floor(R()*6)],a:R()*7})}
      if(P.r>=goal){api.win();api.trophy('goal','目標の大きさ');G.end(Math.round(t),{mode:'low',win:true,title:'目標たっせい',label:'タイム',unit:' 秒',coins:25})}},
    draw(G,c){const z=Math.max(.35,Math.min(1,24/P.r)),ox=AW/2-P.x*z,oy=AH/2-P.y*z;c.save();c.translate(ox,oy);c.scale(z,z);c.strokeStyle='rgba(0,0,0,.06)';for(let i=0;i<=W;i+=80){c.beginPath();c.moveTo(i,0);c.lineTo(i,W);c.moveTo(0,i);c.lineTo(W,i);c.stroke()}
      food.forEach(f=>{c.fillStyle=f.c;c.beginPath();c.arc(f.x,f.y,5,0,7);c.fill()});[...npc,{...P,c:'#2f5fc4',me:1}].sort((a,b)=>a.r-b.r).forEach(e=>{c.fillStyle=e.c;c.beginPath();c.arc(e.x,e.y,e.r,0,7);c.fill();c.strokeStyle=e.me?'#fff':'rgba(0,0,0,.15)';c.lineWidth=e.me?4:2;c.stroke()});c.restore();
      D.text(c,`大きさ ${Math.round(P.r)} / ${goal}`,16,26,18,'#2b2f3a','left')},
    tpad:{dpad:true,btns:[]},hints:[['dir','うごく'],['start','ポーズ']]})};
/* ---- ナイフなげ ---- */
N.knife=(api,p)=>{const AW=480,AH=700,sp=p.sp||1,rev=p.rev||0,kn=p.kn||7,ST=p.st||5;let st=1,ang=0,av=1.6*sp,stuck=[],left=kn,fly=null,score=0,t=0,flip=0;const CX=AW/2,CY=230,LR=90;
  function stage(){stuck=[];const pre=Math.min(5,st-1);for(let i=0;i<pre;i++)stuck.push(R()*Math.PI*2);left=kn+Math.floor(st/2);av=(1.4+st*.15)*sp*(R()<.5?1:-1)}stage();
  function throwK(){if(fly)return;fly={y:AH-120};TC2.tone(600,.03,'triangle',.06)}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#f4ede2',coinDiv:5,init(){},
    step(G,dt){t+=dt;flip-=dt;if(rev&&flip<=0){flip=1+R()*2.5/rev;if(R()<.5)av=-av}ang+=av*dt;
      if(fly){fly.y-=1600*dt;if(fly.y<=CY+LR){const hitA=Math.PI/2-ang;if(stuck.some(a=>{const d=Math.atan2(Math.sin(a-hitA),Math.cos(a-hitA));return Math.abs(d)<.17})){TC2.sfx('hit');G.end(score,{title:`${score} 本`,lines:[['ステージ',st+' / '+ST]]});return}
        stuck.push(hitA);fly=null;left--;score++;TC2.tone(300,.05,'square',.08);if(left<=0){if(st>=ST){api.win();api.trophy('all','全ステージ');G.end(score,{win:true,title:'クリア',coins:25});return}st++;api.msg(`ステージ ${st}`,900);stage()}}}},
    draw(G,c){c.save();c.translate(CX,CY);c.rotate(ang);c.fillStyle='#b5824a';c.beginPath();c.arc(0,0,LR,0,7);c.fill();c.strokeStyle='#8a5a2a';c.lineWidth=3;[.3,.6,.85].forEach(k=>{c.beginPath();c.arc(0,0,LR*k,0,7);c.stroke()});
      stuck.forEach(a=>{c.save();c.rotate(a);c.fillStyle='#c8d0dc';c.fillRect(LR-4,-4,50,8);c.fillStyle='#4a3a2a';c.fillRect(LR+40,-6,34,12);c.restore()});c.restore();
      if(fly){c.fillStyle='#c8d0dc';c.fillRect(CX-4,fly.y,8,50);c.fillStyle='#4a3a2a';c.fillRect(CX-6,fly.y+46,12,34)}else{c.fillStyle='#c8d0dc';c.fillRect(CX-4,AH-120,8,50);c.fillStyle='#4a3a2a';c.fillRect(CX-6,AH-74,12,34)}
      for(let i=0;i<left;i++){c.fillStyle='#8a7a62';c.fillRect(20,AH-40-i*18,26,8)}D.text(c,`ステージ ${st}/${ST}　${score}`,AW/2,40,22,'#5a4a3a')},
    tap(G){throwK()},btn(G,k){if(k==='a'||k==='up')throwK()},tpad:{dpad:false,btns:['a']},hints:[['a','なげる'],['start','ポーズ']]})};
/* ---- カラーくぐり ---- */
N.colorgate=(api,p)=>{const AW=480,AH=720,K=p.k||4,sp=p.sp||1,gap=p.gap||300,types=p.types||['ring'];const cols=CL.slice(0,K);let y=AH-150,vy=0,cam=0,obs=[],ci=0,score=0,started=false;
  function mk(yy){const tp=types[Math.floor(R()*types.length)];obs.push({y:yy,t:tp,a:R()*7,v:(1+R())*(R()<.5?1:-1)*sp,sw:{y:yy-gap/2,on:true},star:true})}for(let i=1;i<6;i++)mk(AH-150-i*gap);
  const colAt=(o,ang)=>{const k=Math.floor((((ang-o.a)%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2/K));return k};
  return TC2.arcade(api,{W:AW,H:AH,bg:'#1d2033',outer:'#e3e8ef',coinDiv:2,init(){},
    step(G,dt){if(!started)return;vy+=1200*dt;y+=vy*dt;if(y<cam+AH*.45)cam=y-AH*.45;if(y>cam+AH+20){TC2.sfx('hit');G.end(score,{title:`${score} 点`});return}
      for(const o of obs){o.a+=o.v*dt;if(o.sw.on&&Math.abs(y-o.sw.y)<14){o.sw.on=false;ci=(ci+1+Math.floor(R()*(K-1)))%K;TC2.tone(800,.05,'sine',.08)}
        if(o.star&&Math.abs(y-o.y)<12){o.star=false;score++;if(score>=20)api.trophy('20','20こ')}
        const R0=o.t==='ring'?110:0;let hit=false;if(o.t==='ring'){const d=Math.abs(y-o.y);if(Math.abs(d-R0)<10){const ang=y<o.y?-Math.PI/2:Math.PI/2;hit=colAt(o,ang)!==ci}}
        else if(o.t==='bar'){if(Math.abs(y-o.y)<10){const x=((AW/2-(o.a*60)%(AW))%AW+AW)%AW;const k=Math.floor(x/(AW/K))%K;hit=k!==ci}}
        if(hit){TC2.sfx('hit');G.end(score,{title:`${score} 点`});return}}
      const top=Math.min(...obs.map(o=>o.y));if(top>cam-gap*2)mk(top-gap);obs=obs.filter(o=>o.y<cam+AH+200)},
    draw(G,c){c.save();c.translate(0,-cam);for(const o of obs){if(o.t==='ring'){for(let k=0;k<K;k++){c.strokeStyle=cols[k];c.lineWidth=16;c.beginPath();c.arc(AW/2,o.y,110,o.a+k*Math.PI*2/K,o.a+(k+1)*Math.PI*2/K);c.stroke()}}
        else{for(let k=0;k<K*2;k++){const x=((k*AW/K+(o.a*60))%(AW*2)+AW*2)%(AW*2)-AW/2;c.fillStyle=cols[k%K];c.fillRect(x,o.y-8,AW/K,16)}}
        if(o.star){c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?6:14;c.lineTo(AW/2+Math.cos(a)*r,o.y+Math.sin(a)*r)}c.fill()}
        if(o.sw.on){for(let k=0;k<K;k++){c.fillStyle=cols[k];c.beginPath();c.arc(AW/2,o.sw.y,12,k*Math.PI*2/K,(k+1)*Math.PI*2/K);c.lineTo(AW/2,o.sw.y);c.fill()}}}
      c.fillStyle=cols[ci];c.beginPath();c.arc(AW/2,y,12,0,7);c.fill();c.restore();D.text(c,String(score),AW/2,50,40,'#fff');if(!started)D.text(c,'タップかAでスタート',AW/2,AH-60,22,'#fff')},
    tap(G){started=true;vy=-480},btn(G,k){if(k==='a'||k==='up'){started=true;vy=-480}},tpad:{dpad:false,btns:['a']},hints:[['a','ジャンプ'],['start','ポーズ']]})};
/* ---- ピアノタイル ---- */
N.tiles=(api,p)=>{const L=p.lanes||4,sp=p.sp||1,acc=p.acc||1,goal=p.goal||0,KEY=L===3?['left','down','right']:L===4?['left','down','up','right']:['left','down','up','right','a'];const AW=480,AH=720,lw=AW/L,th=AH/4.5;let rows=[],off=0,v=0,score=0,started=false,t=0;
  for(let i=0;i<8;i++)rows.push({l:Math.floor(R()*L),hit:false});
  function hit(G,l){started=true;const r=rows.find(r=>!r.hit);if(!r)return;if(r.l===l){r.hit=true;score++;TC2.tone([523,587,659,698,784][l%5]*(1+(score%8)/16),.12,'triangle',.12);if(goal&&score>=goal){api.win();G.end(+t.toFixed(2),{mode:'low',win:true,title:`${goal}枚クリア`,label:'タイム',unit:' 秒',coins:20})}}else{TC2.sfx('hit');G.end(score,{title:`${score} 枚`,label:'タイル',unit:' 枚'})}}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#fff',coinDiv:4,init(){},
    step(G,dt){if(!started)return;t+=dt;v=(2.2+t*.05*acc)*sp;off+=v*dt;while(off>=1){off-=1;const r=rows.shift();if(!r.hit){TC2.sfx('hit');G.end(score,{title:`${score} 枚`,sub:'のがした',label:'タイル',unit:' 枚'});return}rows.push({l:Math.floor(R()*L),hit:false})}},
    draw(G,c){rows.forEach((r,i)=>{const y=AH-(i+1-off)*th;for(let l=0;l<L;l++){c.strokeStyle='#ddd';c.strokeRect(l*lw,y,lw,th)}c.fillStyle=r.hit?'#d8dde6':'#1d2033';c.fillRect(r.l*lw+1,y+1,lw-2,th-2)});
      if(TC2.dev!=='touch')for(let l=0;l<L;l++)D.text(c,{left:'←',down:'↓',up:'↑',right:'→',a:'A'}[KEY[l]],(l+.5)*lw,AH-20,18,'#e9821c');D.text(c,String(score),AW/2,50,40,'#e2493f');if(!started)D.text(c,'いちばん下の黒をタップ',AW/2,AH/2,22,'#e9821c')},
    tap(G,x){hit(G,Math.floor(x/lw))},btn(G,k){const i=KEY.indexOf(k);if(i>=0)hit(G,i)},tpad:false,hints:KEY.map((k,i)=>[k,'レーン'+(i+1)])})};
/* ---- ミニゴルフ ---- */
N.golf=(api,p)=>{const AW=640,AH=640,HO=p.holes||9,ob=p.obs||4,fr=p.fr||1;let hole=0,B,cup,walls,ang=-Math.PI/2,pw=0,pd=1,charging=false,strokes=0,total=0,moving=false;
  function setup(){hole++;strokes=0;walls=[];for(let i=0;i<ob+Math.floor(hole/3);i++){const w=40+R()*140,h=20+R()*30,vert=R()<.5;walls.push({x:60+R()*(AW-200),y:140+R()*(AH-320),w:vert?h:w,h:vert?w:h})}B={x:AW/2+(R()-.5)*200,y:AH-60,vx:0,vy:0};cup={x:80+R()*(AW-160),y:70+R()*60};moving=false;api.msg(`ホール ${hole}/${HO}`,1000)}setup();
  const shoot=()=>{if(moving)return;if(!charging){charging=true;pw=0;pd=1;return}charging=false;const s=120+pw*820;B.vx=Math.cos(ang)*s;B.vy=Math.sin(ang)*s;moving=true;strokes++;TC2.tone(400,.05,'triangle',.1)};
  return TC2.arcade(api,{W:AW,H:AH,bg:'#7fbf6a',coinDiv:5,init(){},
    step(G,dt){const a=api.axis();if(!moving){ang+=a.x*2*dt;if(charging){pw+=pd*dt*.9;if(pw>1){pw=1;pd=-1}if(pw<0){pw=0;pd=1}}}
      if(moving){const st=4;for(let s=0;s<st;s++){const h=dt/st;B.x+=B.vx*h;B.y+=B.vy*h;if(B.x<20||B.x>AW-20){B.vx*=-.8;B.x=Math.max(20,Math.min(AW-20,B.x))}if(B.y<20||B.y>AH-20){B.vy*=-.8;B.y=Math.max(20,Math.min(AH-20,B.y))}
        for(const w of walls){if(B.x>w.x-8&&B.x<w.x+w.w+8&&B.y>w.y-8&&B.y<w.y+w.h+8){const ox=Math.min(B.x-(w.x-8),w.x+w.w+8-B.x),oy=Math.min(B.y-(w.y-8),w.y+w.h+8-B.y);if(ox<oy){B.vx*=-.8;B.x+=B.x<w.x+w.w/2?-ox:ox}else{B.vy*=-.8;B.y+=B.y<w.y+w.h/2?-oy:oy}}}}
        const f=Math.pow(.35*fr,dt);B.vx*=f;B.vy*=f;const sp=Math.hypot(B.vx,B.vy);if(Math.hypot(B.x-cup.x,B.y-cup.y)<14&&sp<420){total+=strokes;TC2.sfx('ok');if(strokes===1)api.trophy('ace','ホールインワン');if(hole>=HO){api.win();G.end(total,{mode:'low',win:true,title:`${total} 打`,label:'合計',unit:' 打',coins:Math.max(5,HO*4-total)});return}setup();return}if(sp<8){B.vx=B.vy=0;moving=false;if(strokes>=10){total+=11;TC2.sfx('ng');if(hole>=HO){G.end(total,{mode:'low',title:`${total} 打`,label:'合計',unit:' 打'});return}setup()}}}},
    draw(G,c){c.fillStyle='#8fd07a';c.fillRect(20,20,AW-40,AH-40);walls.forEach(w=>{c.fillStyle='#a0703a';D.rr(c,w.x,w.y,w.w,w.h,6);c.fill()});c.fillStyle='#1d2033';c.beginPath();c.arc(cup.x,cup.y,12,0,7);c.fill();c.fillStyle='#e2493f';c.fillRect(cup.x,cup.y-40,3,40);c.beginPath();c.moveTo(cup.x+3,cup.y-40);c.lineTo(cup.x+22,cup.y-33);c.lineTo(cup.x+3,cup.y-26);c.fill();
      c.fillStyle='#fff';c.beginPath();c.arc(B.x,B.y,8,0,7);c.fill();if(!moving){c.strokeStyle='rgba(255,255,255,.8)';c.setLineDash([6,6]);c.beginPath();c.moveTo(B.x,B.y);c.lineTo(B.x+Math.cos(ang)*(60+pw*120),B.y+Math.sin(ang)*(60+pw*120));c.stroke();c.setLineDash([]);
        c.fillStyle='rgba(0,0,0,.2)';c.fillRect(AW-50,AH-200,20,160);c.fillStyle=pw>.75?'#e2493f':'#f5c23b';c.fillRect(AW-50,AH-40-160*pw,20,160*pw)}
      D.text(c,`ホール ${hole}/${HO}　${strokes} 打（合計 ${total}）`,30,44,18,'#1f3a1a','left')},
    btn(G,k){if(k==='a')shoot()},tap(G,x,y){if(!moving&&!charging)ang=Math.atan2(y-B.y,x-B.x);shoot()},tpad:{dpad:true,btns:['a']},hints:[['dir','向き'],['a','パワー→うつ'],['start','ポーズ']]})};
/* ---- 戦車バトル ---- */
N.tank=(api,p)=>{const AW=640,AH=640,ne=p.npc||3,wd=p.walls||.12,sp=p.sp||1,bn=p.bounce||1;const C=16,cs=AW/C;let wall=new Set(),P,E=[],bul=[],score=0,cool=0,lvl=1;
  function map(){wall.clear();for(let i=0;i<C;i++){wall.add(i);wall.add((C-1)*C+i);wall.add(i*C);wall.add(i*C+C-1)}for(let k=0;k<C*C*wd;k++){const x=2+Math.floor(R()*(C-4)),y=2+Math.floor(R()*(C-4));if(!(x<5&&y>C-6))wall.add(y*C+x)}
    P={x:2.5*cs,y:(C-2.5)*cs,a:-Math.PI/2,hp:3};E=[];for(let i=0;i<ne+lvl-1;i++){let x,y;do{x=2+Math.floor(R()*(C-4));y=1+Math.floor(R()*5)}while(wall.has(y*C+x));E.push({x:(x+.5)*cs,y:(y+.5)*cs,a:Math.PI/2,cd:1+R(),t:R()*3})}}map();
  const solid=(x,y)=>wall.has(Math.floor(y/cs)*C+Math.floor(x/cs));const can=(x,y,r=14)=>!solid(x-r,y-r)&&!solid(x+r,y-r)&&!solid(x-r,y+r)&&!solid(x+r,y+r);
  const fire=(o,own)=>{bul.push({x:o.x+Math.cos(o.a)*22,y:o.y+Math.sin(o.a)*22,vx:Math.cos(o.a)*360,vy:Math.sin(o.a)*360,b:bn,own,t:4});TC2.tone(own?500:300,.03,'square',.04)};
  return TC2.arcade(api,{W:AW,H:AH,bg:'#d9cdb0',coinDiv:5,init(){},
    step(G,dt){cool-=dt;const a=api.axis();if(Math.hypot(a.x,a.y)>.3){const ta=Math.atan2(a.y,a.x);P.a=ta;const nx=P.x+Math.cos(ta)*130*dt,ny=P.y+Math.sin(ta)*130*dt;if(can(nx,P.y))P.x=nx;if(can(P.x,ny))P.y=ny}
      if(G.ptr&&G.px!=null){const ta=Math.atan2(G.py-P.y,G.px-P.x);P.a=ta;if(Math.hypot(G.py-P.y,G.px-P.x)>40){const nx=P.x+Math.cos(ta)*130*dt,ny=P.y+Math.sin(ta)*130*dt;if(can(nx,P.y))P.x=nx;if(can(P.x,ny))P.y=ny}}if(api.held('a')&&cool<=0){cool=.4;fire(P,true)}
      for(const e of E){e.t-=dt;const see=Math.atan2(P.y-e.y,P.x-e.x);if(e.t<=0){e.t=1+R()*2;e.a=R()<.6?see:R()*7}const nx=e.x+Math.cos(e.a)*80*sp*dt,ny=e.y+Math.sin(e.a)*80*sp*dt;if(can(nx,ny)){e.x=nx;e.y=ny}else e.t=0;e.cd-=dt*sp;if(e.cd<=0){e.cd=1.5+R()*1.5;const sa=e.a;e.a=see+(R()-.5)*.3;fire(e,false);e.a=sa}}
      for(const b of bul){const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;if(solid(nx,ny)){if(b.b>0){b.b--;if(solid(nx,b.y))b.vx*=-1;else b.vy*=-1}else b.t=0}else{b.x=nx;b.y=ny}b.t-=dt;
        if(b.own){for(const e of E)if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<16){e.dead=1;b.t=0;score+=100;TC2.sfx('ok')}}if(!b.own&&Math.hypot(P.x-b.x,P.y-b.y)<16){b.t=0;P.hp--;TC2.sfx('hit');if(P.hp<=0){G.end(score,{title:`${score} 点`,lines:[['ステージ',String(lvl)]]});return}}}
      bul=bul.filter(b=>b.t>0);E=E.filter(e=>!e.dead);if(!E.length){lvl++;score+=200;if(lvl>=4)api.trophy('s3','ステージ3クリア');api.msg(`ステージ ${lvl}`,1000);map()}},
    draw(G,c){wall.forEach(i=>{c.fillStyle='#8a7a5a';c.fillRect((i%C)*cs,(i/C|0)*cs,cs,cs);c.fillStyle='rgba(255,255,255,.12)';c.fillRect((i%C)*cs+3,(i/C|0)*cs+3,cs-6,5)});
      const tk=(o,col)=>{c.save();c.translate(o.x,o.y);c.rotate(o.a);c.fillStyle=col;D.rr(c,-15,-13,30,26,6);c.fill();c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,-3,22,6);c.beginPath();c.arc(0,0,7,0,7);c.fill();c.restore()};E.forEach(e=>tk(e,'#e2493f'));tk(P,'#2f5fc4');
      c.fillStyle='#2b2f3a';bul.forEach(b=>{c.beginPath();c.arc(b.x,b.y,4,0,7);c.fill()});D.text(c,`${score}　ステージ${lvl}　${'■'.repeat(Math.max(0,P.hp))}`,cs+6,cs*.55,16,'#fff','left')},
    tap(G,x,y){if(cool<=0){cool=.4;P.a=Math.atan2(y-P.y,x-P.x);fire(P,true)}},btn(G,k){if(k==='a'&&cool<=0){cool=.4;fire(P,true)}},tpad:{dpad:true,btns:['a']},hints:[['dir','うごく'],['a','うつ'],['start','ポーズ']]})};
/* ---- つなげて4つ ---- */
N.puyo=(api,p)=>{const W=p.w||6,H=p.h||12,K=p.k||4,sp=p.sp||1,junk=p.junk||0;let g=Array.from({length:H},()=>new Array(W).fill(-1)),pc,score=0,drop=0,chain=0,drops=0;
  const nw=()=>({x:2,y:0,r:0,c:[Math.floor(R()*K),Math.floor(R()*K)]});const off=[[0,-1],[1,0],[0,1],[-1,0]];const cells=q=>[[q.x,q.y],[q.x+off[q.r][0],q.y+off[q.r][1]]];
  const free=(x,y)=>x>=0&&x<W&&y<H&&(y<0||g[y][x]<0);const ok=q=>cells(q).every(([x,y])=>free(x,y));pc=nw();
  function gravity(){for(let x=0;x<W;x++){const col=[];for(let y=H-1;y>=0;y--)if(g[y][x]!==-1)col.push(g[y][x]);for(let y=H-1,k=0;y>=0;y--,k++)g[y][x]=k<col.length?col[k]:-1}}
  function clear(){let any=false;const seen=new Set();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=g[y][x];if(v<0||v===9||seen.has(y*W+x))continue;const grp=[[x,y]];seen.add(y*W+x);for(let i=0;i<grp.length;i++){const [a,b]=grp[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=a+dx,Y=b+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&g[Y][X]===v&&!seen.has(Y*W+X)){seen.add(Y*W+X);grp.push([X,Y])}}}
      if(grp.length>=4){any=true;grp.forEach(([a,b])=>{g[b][a]=-1;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=a+dx,Y=b+dy;if(g[Y]&&g[Y][X]===9)g[Y][X]=-1}});score+=grp.length*10*(chain+1)}}return any}
  function lock(G){cells(pc).forEach(([x,y])=>{if(y>=0)g[y][x]=pc.c[cells(pc).findIndex(q=>q[0]===x&&q[1]===y)]});gravity();chain=0;while(clear()){chain++;TC2.tone(400+chain*120,.1,'sine',.12);gravity()}if(chain>=3)api.trophy('chain','3れんさ');
    drops++;if(junk&&drops%junk===0){for(let k=0;k<W/2;k++){const x=Math.floor(R()*W);if(g[0][x]<0)g[0][x]=9}gravity()}pc=nw();if(!ok(pc))G.end(score,{title:`${score} 点`})}
  const cs=Math.min(44,600/H),AW=W*cs+170,AH=H*cs+40,ox=20,oy=20;
  return TC2.arcade(api,{W:AW,H:AH,bg:'#f2eef8',coinDiv:60,init(){},
    step(G,dt){drop+=dt;const iv=Math.max(.06,(.75-score/8000)/sp)/(api.held('down')?10:1);if(drop>=iv){drop=0;const n={...pc,y:pc.y+1};if(ok(n))pc=n;else lock(G)}},
    draw(G,c){c.fillStyle='#e3dcef';c.fillRect(ox,oy,W*cs,H*cs);const blob=(x,y,v)=>{if(v===9){c.fillStyle='#b0b4be';c.beginPath();c.arc(x+cs/2,y+cs/2,cs*.42,0,7);c.fill();return}c.fillStyle=CL[v];c.beginPath();c.arc(x+cs/2,y+cs/2,cs*.44,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+cs*.38,y+cs*.42,cs*.1,0,7);c.arc(x+cs*.62,y+cs*.42,cs*.1,0,7);c.fill()};
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]!==-1)blob(ox+x*cs,oy+y*cs,g[y][x]);cells(pc).forEach(([x,y],i)=>{if(y>=0)blob(ox+x*cs,oy+y*cs,pc.c[i])});D.text(c,String(score),ox+W*cs+20,60,26,'#3a2a5a','left')},
    btn(G,k){const t=k==='left'?{...pc,x:pc.x-1}:k==='right'?{...pc,x:pc.x+1}:(k==='a'||k==='up')?{...pc,r:(pc.r+1)%4}:k==='x'?{...pc,r:(pc.r+3)%4}:null;if(t&&ok(t))pc=t;else if(t&&t.r!==pc.r){const t2={...t,x:t.x+(t.r===1?-1:1)};if(ok(t2))pc=t2}if(k==='b'){let n={...pc,y:pc.y+1};while(ok(n)){pc=n;n={...pc,y:pc.y+1}}lock(G)}},
    tap(G,x,y){G.sx=[x,y]},up(G,x,y){if(!G.sx)return;const dx=x-G.sx[0],dy=y-G.sx[1];G.sx=null;if(dy>60){this.btn(G,'b');return}if(Math.abs(dx)>20){this.btn(G,dx>0?'right':'left');return}this.btn(G,'a')},
    tpad:{dpad:true,btns:['a','b']},hints:[['dir','いどう'],['a','回す'],['b','すとん'],['start','ポーズ']]})};
const H={lander:'ロケットをふかしてゆっくり緑の着陸場所におりよう。速すぎたり、かたむいていると失敗。',missile:'空から落ちてくるミサイルを、ばくはつで止めて町を守ろう。',tron:'光の線を引きながら走るバイク。線にぶつかったら負け。最後まで残ろう。',grow:'自分より小さいまるやエサを食べて大きくなろう。大きいまるには食べられる。',knife:'回る丸太にナイフをなげて刺そう。刺さっているナイフに当たったら失敗。',
  colorgate:'ボールをジャンプさせて、同じ色のところだけを通りぬけよう。とちゅうで色が変わる。',tiles:'下から順番に、黒いタイルだけをタップしよう。白をおしたり、のがしたら終わり。',golf:'向きを決めてパワーをためて打ち、少ない打数でカップに入れよう。',tank:'戦車を動かして弾をうち、敵の戦車を全部たおそう。弾はかべではね返る。',puyo:'2つずつ落ちてくるまるを、同じ色4つ以上つなげて消そう。れんさで高得点。'};
TC2.fam.neo2=function(g,p){TC2.games[g.id]={help:H[p.t]+'<br>操作は画面下のガイドを見てね。タッチでも遊べます。',create(api){return N[p.t](api,p)}}};
})();
