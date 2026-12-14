/* 新作ファミリー：おちものブロック・ぱたぱた鳥・ジャンプアップ・どうろわたり・どうくつ飛行・まるまる合体・いん石うち・ドットめいろ・バブルうち・3つならべ落とし */
(function(){
const D=TC2.draw,R=Math.random,CL=['#e2493f','#2f9ec4','#3fa56a','#f2a93b','#9b6fd6','#e07bb0','#2aa198'];
const N={};
/* ---- おちものブロック ---- */
N.tetro=(api,p)=>{const W=p.w||10,H=p.h||20,sp=p.sp||1,mode=p.mode||'marathon';
  const SETS={std:[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[1,0],[2,0],[0,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]]],
    small:[[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1]],[[0,0],[1,0]],[[0,0],[1,0],[1,1]]],
    big:[[[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[1,0],[2,0],[1,1],[1,2]],[[0,0],[1,0],[2,0],[0,1],[2,1]],[[0,0],[0,1],[1,1],[2,1],[2,2]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[1,0],[2,0],[3,0],[1,1]],[[0,0],[1,0],[1,1],[1,2],[2,2]]]};
  const PS=(p.set==='mix'?[...SETS.std,...SETS.big.slice(0,3)]:SETS[p.set||'std']);let g=Array.from({length:H},()=>new Array(W).fill(-1)),pc,nx,score=0,lines=0,t=0,drop=0,tm=0,sx=null;
  const mk=()=>{const k=Math.floor(R()*PS.length);return {c:PS[k].map(a=>a.slice()),k,x:Math.floor(W/2)-1,y:0}};
  const fits=(c,x,y)=>c.every(([a,b])=>{const X=a+x,Y=b+y;return X>=0&&X<W&&Y<H&&(Y<0||g[Y][X]<0)});
  function rot(){const c=pc.c.map(([a,b])=>[-b,a]);const mx=Math.min(...c.map(q=>q[0])),my=Math.min(...c.map(q=>q[1]));const n=c.map(([a,b])=>[a-mx,b-my]);for(const dx of [0,-1,1,-2,2])if(fits(n,pc.x+dx,pc.y)){pc.c=n;pc.x+=dx;TC2.tone(520,.03,'triangle',.06);return}}
  function lock(G){pc.c.forEach(([a,b])=>{if(pc.y+b>=0)g[pc.y+b][pc.x+a]=pc.k%CL.length});let n=0;g=g.filter(r=>{if(r.every(v=>v>=0)){n++;return false}return true});while(g.length<H)g.unshift(new Array(W).fill(-1));
    if(n){lines+=n;score+=[0,100,300,500,800,1200][n]*(1+Math.floor(lines/10));TC2.tone(600+n*120,.1,'square',.08);if(n>=4)api.trophy('four','4列いっぺんに')}else TC2.tone(200,.03,'triangle',.06);
    if(mode==='40'&&lines>=40){G.end(Math.round(tm),{mode:'low',win:true,title:'40ライン達成',label:'タイム',unit:' 秒',coins:30});return}
    pc=nx;nx=mk();if(!fits(pc.c,pc.x,pc.y))G.end(score,{title:`${score} 点`,lines:[['ライン',String(lines)]],coins:Math.max(2,Math.round(score/200))})}
  function hard(G){while(fits(pc.c,pc.x,pc.y+1))pc.y++;lock(G)}
  pc=mk();nx=mk();const cs=Math.min(30,620/H),ox=30,oy=60,AW=W*cs+200,AH=H*cs+90;
  return TC2.arcade(api,{W:AW,H:AH,bg:'#1d2033',outer:'#e3e8ef',coinDiv:200,init(){},
    step(G,dt){tm+=dt;if(mode==='ultra'&&tm>=120){G.end(score,{title:`${score} 点`,lines:[['ライン',String(lines)]],coins:Math.max(2,Math.round(score/200))});return}
      const iv=Math.max(.06,(.8-Math.min(lines,60)*.012)/sp)/(api.held('down')?8:1);drop+=dt;if(drop>=iv){drop=0;if(fits(pc.c,pc.x,pc.y+1))pc.y++;else lock(G)}},
    draw(G,c){c.fillStyle='#262a40';c.fillRect(ox,oy,W*cs,H*cs);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=g[y][x];if(v>=0){c.fillStyle=CL[v];D.rr(c,ox+x*cs+1,oy+y*cs+1,cs-2,cs-2,4);c.fill()}}
      let gy=pc.y;while(fits(pc.c,pc.x,gy+1))gy++;c.fillStyle='rgba(255,255,255,.12)';pc.c.forEach(([a,b])=>{c.fillRect(ox+(pc.x+a)*cs+2,oy+(gy+b)*cs+2,cs-4,cs-4)});
      c.fillStyle=CL[pc.k%CL.length];pc.c.forEach(([a,b])=>{if(pc.y+b>=0){D.rr(c,ox+(pc.x+a)*cs+1,oy+(pc.y+b)*cs+1,cs-2,cs-2,4);c.fill()}});
      const rx=ox+W*cs+24;D.text(c,'つぎ',rx,80,18,'#a8b6c8','left');c.fillStyle=CL[nx.k%CL.length];nx.c.forEach(([a,b])=>{D.rr(c,rx+a*22,100+b*22,20,20,4);c.fill()});
      D.text(c,String(score),rx,230,26,'#fff','left');D.text(c,`ライン ${lines}${mode==='40'?' / 40':''}`,rx,265,18,'#a8b6c8','left');if(mode!=='marathon')D.text(c,`${Math.floor(mode==='ultra'?120-tm:tm)} 秒`,rx,295,18,'#f5c23b','left')},
    btn(G,k){if(k==='left'&&fits(pc.c,pc.x-1,pc.y))pc.x--;if(k==='right'&&fits(pc.c,pc.x+1,pc.y))pc.x++;if(k==='up'||k==='a'||k==='x')rot();if(k==='b'||k==='y')hard(G)},
    tap(G,x,y){sx=[x,y]},up(G,x,y){if(!sx)return;const dx=x-sx[0],dy=y-sx[1];sx=null;if(dy>60&&Math.abs(dy)>Math.abs(dx)){hard(G);return}if(Math.abs(dx)>25){const n=Math.round(dx/cs);for(let i=0;i<Math.abs(n);i++)if(fits(pc.c,pc.x+Math.sign(n),pc.y))pc.x+=Math.sign(n);return}rot()},
    tpad:{dpad:true,btns:['a','b']},hints:[['dir','いどう'],['a','回す'],['b','すとん'],['start','ポーズ']]})};
/* ---- ぱたぱた鳥 ---- */
N.flap=(api,p)=>{const AW=480,AH=680,gr=p.gr||1,gap=p.gap||170,sp=p.sp||1,col=p.col||'#f5c23b';let y=AH/2,vy=0,pipes=[],score=0,t=0,started=false,next=0;
  const flap=()=>{started=true;vy=-430*Math.sqrt(gr);TC2.tone(700,.04,'sine',.08)};
  return TC2.arcade(api,{W:AW,H:AH,bg:p.sky||'#bfe6f7',coinDiv:2,init(){},
    step(G,dt){if(!started)return;t+=dt;vy+=1300*gr*dt;y+=vy*dt;next-=dt;if(next<=0){next=1.6/sp;const gy=120+R()*(AH-260-gap);pipes.push({x:AW+40,gy,s:0})}
      for(const q of pipes){q.x-=170*sp*dt;if(!q.s&&q.x<120){q.s=1;score++;TC2.tone(900,.04,'square',.05);if(score>=20)api.trophy('20','20こ通過')}if(Math.abs(q.x-140)<40&&(y-14<q.gy||y+14>q.gy+gap)){end(G);return}}
      pipes=pipes.filter(q=>q.x>-80);if(y>AH-40||y<0)end(G)},
    draw(G,c){c.fillStyle='#8fcf7a';c.fillRect(0,AH-40,AW,40);for(const q of pipes){c.fillStyle=p.pipe||'#3fa56a';c.fillRect(q.x-30,0,60,q.gy);c.fillRect(q.x-30,q.gy+gap,60,AH-q.gy-gap-40);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(q.x-24,0,8,q.gy)}
      c.save();c.translate(140,y);c.rotate(Math.max(-.5,Math.min(1,vy/600)));c.fillStyle=col;c.beginPath();c.ellipse(0,0,18,14,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(7,-4,5,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(8,-4,2.4,0,7);c.fill();c.fillStyle='#e9821c';c.beginPath();c.moveTo(14,0);c.lineTo(24,3);c.lineTo(14,6);c.fill();c.restore();
      D.text(c,String(score),AW/2,60,48,'#fff');if(!started)D.text(c,TC2.dev==='touch'?'タップでスタート':'Aでスタート',AW/2,AH/2+80,26,'#2b2f3a')},
    tap(G){flap()},btn(G,k){if(k==='a'||k==='up'||k==='b')flap()},tpad:{dpad:false,btns:['a']},hints:[['a','はばたく'],['start','ポーズ']]});
  function end(G){TC2.sfx('hit');G.end(score,{title:`${score} こ`,label:'通過',unit:' こ'})}};
/* ---- ジャンプアップ ---- */
N.skyjump=(api,p)=>{const AW=480,AH=700,dens=p.dens||1,mov=p.mov||0,spr=p.spr||0,sp=p.sp||1;let X=AW/2,Y=AH-100,vy=-700,vx=0,cam=0,plats=[],best=0;
  for(let i=0;i<14;i++)plats.push(mk(AH-60-i*60/dens));function mk(y){return {x:20+R()*(AW-100),y,w:70,m:R()<mov?(R()<.5?-1:1)*60*sp:0,s:R()<spr,br:p.brk&&R()<.15}}
  return TC2.arcade(api,{W:AW,H:AH,bg:p.sky||'#eaf4fb',coinDiv:50,init(){},
    step(G,dt){const a=api.axis();let ax=a.x;if(G.ptr&&G.px!=null)ax=G.px<AW/2?-1:1;vx+=(ax*380-vx)*Math.min(1,dt*8);X=(X+vx*dt+AW)%AW;vy+=1500*sp*dt;const oy=Y;Y+=vy*dt;
      if(vy>0)for(const q of plats){if(q.dead)continue;if(oy<=q.y&&Y>=q.y&&X>q.x-10&&X<q.x+q.w+10){if(q.br){q.dead=1;continue}vy=q.s?-1150:-720;Y=q.y;TC2.tone(q.s?900:500,.04,'sine',.08)}}
      plats.forEach(q=>{if(q.m){q.x+=q.m*dt;if(q.x<0||q.x>AW-q.w)q.m*=-1}});if(Y<cam+AH*.4)cam=Y-AH*.4;best=Math.max(best,Math.floor(-(Y-AH)/10));
      plats=plats.filter(q=>q.y<cam+AH+40);while(plats.length<14){const top=Math.min(...plats.map(q=>q.y));plats.push(mk(top-(50+R()*30)/dens*(1+best/3000)))}
      if(Y>cam+AH+40){TC2.sfx('hit');if(best>=1000)api.trophy('1000','1000m');G.end(best,{title:`${best} m`,label:'高さ',unit:' m'})}},
    draw(G,c){c.save();c.translate(0,-cam);for(const q of plats){if(q.dead)continue;c.fillStyle=q.br?'#c9a87a':q.m?'#4fb3e8':'#5fbf6a';D.rr(c,q.x,q.y,q.w,12,6);c.fill();if(q.s){c.fillStyle='#e2493f';c.fillRect(q.x+q.w/2-8,q.y-8,16,8)}}
      c.fillStyle=p.col||'#e9821c';D.rr(c,X-16,Y-34,32,34,12);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X+6,Y-22,5,0,7);c.fill();c.restore();D.text(c,`${best} m`,20,36,24,'#2b2f3a','left')},
    tpad:{dpad:true,btns:[]},hints:[['dir','左右'],['start','ポーズ']]})};
/* ---- どうろわたり ---- */
N.cross=(api,p)=>{const AW=520,AH=680,C=9,cs=AW/C,sp=p.sp||1,river=p.river||.3;let px=4,py=0,rows=new Map(),best=0,camY=0,dead=false,ride=0,lastMove=0;
  function row(i){if(rows.has(i))return rows.get(i);let r;if(i<2||i%7===0)r={k:'grass'};else if(R()<river)r={k:'water',v:(R()<.5?-1:1)*(50+R()*60)*sp,logs:Array.from({length:3},(_,j)=>({x:j*AW/3+R()*60,w:cs*(2+Math.floor(R()*2))}))};else r={k:'road',v:(R()<.5?-1:1)*(70+R()*90)*sp*(1+i/80),cars:Array.from({length:(2+Math.floor(R()*2))*(p.cars||1)},(_,j)=>({x:j*AW/2.4+R()*80,w:cs*(R()<.3?2:1.2),c:CL[Math.floor(R()*CL.length)]}))};rows.set(i,r);return r}
  function mv(k,G){if(dead)return;if(k==='up')py++;if(k==='down'&&py>0)py--;if(k==='left'&&px>0)px--;if(k==='right'&&px<C-1)px++;best=Math.max(best,py);TC2.tone(500,.02,'triangle',.05);lastMove=G.t}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#9ed58a',coinDiv:2,init(){},
    step(G,dt){for(let i=Math.max(0,py-3);i<py+12;i++){const r=row(i);if(r.k==='road')r.cars.forEach(c=>{c.x=(c.x+r.v*dt+AW+200)%(AW+200)-100});if(r.k==='water')r.logs.forEach(l=>{l.x=(l.x+r.v*dt+AW+200)%(AW+200)-100})}
      const r=row(py),cx=px*cs+cs/2;let die=null;if(r.k==='road'&&r.cars.some(c=>cx>c.x-cs*.35&&cx<c.x+c.w+cs*.35-cs*.4))die='車にぶつかった';
      if(r.k==='water'){const l=r.logs.find(l=>cx>l.x&&cx<l.x+l.w);if(!l)die='川に落ちた';else{ride+=r.v*dt;while(Math.abs(ride)>=cs){px+=Math.sign(ride);ride-=Math.sign(ride)*cs}if(px<0||px>=C)die='流された'}}else ride=0;
      camY+=((py-3)*cs-camY)*Math.min(1,dt*6);if(G.t-lastMove>8&&py<best)die='おそすぎた';
      if(die){dead=true;TC2.sfx('hit');if(best>=50)api.trophy('50','50マス');G.end(best,{title:`${best} マス`,sub:die,label:'すすんだ',unit:' マス'})}},
    draw(G,c){for(let i=Math.max(0,Math.floor(camY/cs)-1);i<camY/cs+AH/cs+2;i++){const r=row(i),y=AH-(i+1)*cs+camY;c.fillStyle=r.k==='grass'?(i%2?'#9ed58a':'#a8dc92'):r.k==='road'?'#5a5d63':'#5fb7e8';c.fillRect(0,y,AW,cs);
        if(r.k==='road')r.cars.forEach(k=>{c.fillStyle=k.c;D.rr(c,k.x,y+cs*.15,k.w,cs*.7,8);c.fill()});if(r.k==='water')r.logs.forEach(l=>{c.fillStyle='#a0703a';D.rr(c,l.x,y+cs*.18,l.w,cs*.64,10);c.fill()})}
      const y=AH-(py+1)*cs+camY;c.fillStyle='#fff';D.rr(c,px*cs+cs*.18,y+cs*.15,cs*.64,cs*.7,10);c.fill();c.fillStyle='#e9821c';c.fillRect(px*cs+cs*.42,y+cs*.05,cs*.16,cs*.15);D.text(c,`${best}`,24,36,30,'#fff','left')},
    btn(G,k){mv(k,G)},tap(G,x,y){G.sx=[x,y]},up(G,x,y){if(!G.sx)return;const dx=x-G.sx[0],dy=y-G.sx[1];G.sx=null;if(Math.hypot(dx,dy)<20){mv('up',G);return}mv(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'),G)},
    tpad:{dpad:true,btns:[]},hints:[['dir','すすむ'],['start','ポーズ']]})};
/* ---- どうくつ飛行 ---- */
N.cave=(api,p)=>{const AW=760,AH=440,sp=p.sp||1,g0=p.gap||260;let y=AH/2,vy=0,seg=[],dist=0,t=0;for(let i=0;i<40;i++)seg.push({c:AH/2,g:g0});
  return TC2.arcade(api,{W:AW,H:AH,bg:p.bg||'#2a2f45',outer:'#e3e8ef',coinDiv:30,init(){},
    step(G,dt){t+=dt;const up=G.ptr||api.held('a')||api.held('up');vy+=(up?-900:900)*dt;vy=Math.max(-380,Math.min(380,vy));y+=vy*dt;dist+=220*sp*dt;
      const w=AW/38;while(seg.length*w<AW+w*3||dist>w){if(dist>w){dist-=w;seg.shift()}const l=seg[seg.length-1];const g=Math.max(110,g0-t*2*sp);seg.push({c:Math.max(g/2+10,Math.min(AH-g/2-10,l.c+(R()-.5)*50)),g})}
      const i=Math.floor((140+dist)/w),s=seg[i]||seg[0];if(y<s.c-s.g/2+8||y>s.c+s.g/2-8){TC2.sfx('hit');const sc=Math.floor(t*10);if(sc>=500)api.trophy('500','500点');G.end(sc,{title:`${sc} 点`})}},
    draw(G,c){const w=AW/38;c.fillStyle=p.rock||'#7a6a5a';seg.forEach((s,i)=>{const x=i*w-dist;c.fillRect(x,0,w+1,s.c-s.g/2);c.fillRect(x,s.c+s.g/2,w+1,AH)});
      c.save();c.translate(140,y);c.rotate(vy/1200);c.fillStyle=p.col||'#f5c23b';D.rr(c,-22,-10,44,20,8);c.fill();c.fillStyle='#4fb3e8';c.fillRect(2,-7,12,8);c.fillStyle='#fff';c.fillRect(-30,-14,26,3);c.restore();D.text(c,String(Math.floor(t*10)),20,30,24,'#fff','left')},
    tpad:{dpad:false,btns:['a']},hints:[['a','おしっぱなしで上へ'],['start','ポーズ']]})};
/* ---- まるまる合体 ---- */
N.fruit=(api,p)=>{const AW=460,AH=680,L=p.lv||9,gv=p.gv||1;const RAD=Array.from({length:11},(_,i)=>14+i*i*1.9+i*5);let balls=[],cur=0,nxt=0,X=AW/2,score=0,cool=0,top=140,warn=0;const rnd=()=>Math.floor(R()*Math.min(p.rs||4,L));cur=rnd();nxt=rnd();
  function drop(){if(cool>0)return;balls.push({x:Math.max(30+RAD[cur],Math.min(AW-30-RAD[cur],X)),y:top-40,vx:0,vy:0,k:cur});cur=nxt;nxt=rnd();cool=.5;TC2.tone(400,.03,'triangle',.06)}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#fff6e6',coinDiv:40,init(){},
    step(G,dt){cool-=dt;const a=api.axis();X+=a.x*360*dt;if(G.ptr&&G.px!=null)X=G.px;X=Math.max(30,Math.min(AW-30,X));const st=4,h=dt/st;
      for(let s=0;s<st;s++){for(const b of balls){b.vy+=900*gv*h;b.x+=b.vx*h;b.y+=b.vy*h;const r=RAD[b.k];if(b.x<20+r){b.x=20+r;b.vx*=-.3}if(b.x>AW-20-r){b.x=AW-20-r;b.vx*=-.3}if(b.y>AH-20-r){b.y=AH-20-r;b.vy*=-.2;b.vx*=.98}}
        for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const A=balls[i],B=balls[j];if(A.dead||B.dead)continue;const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||.01,ov=RAD[A.k]+RAD[B.k]-d;if(ov>0){
          if(A.k===B.k&&A.k<L-1){A.dead=B.dead=1;balls.push({x:(A.x+B.x)/2,y:(A.y+B.y)/2,vx:0,vy:-60,k:A.k+1});score+=(A.k+1)*(A.k+2);TC2.tone(300+A.k*80,.08,'sine',.12);if(A.k+1>=L-1)api.trophy('max','いちばん大きいまるを作った');continue}
          const nx=dx/d,ny=dy/d;A.x-=nx*ov/2;A.y-=ny*ov/2;B.x+=nx*ov/2;B.y+=ny*ov/2;const rv=(B.vx-A.vx)*nx+(B.vy-A.vy)*ny;if(rv<0){A.vx+=rv*nx*.5;A.vy+=rv*ny*.5;B.vx-=rv*nx*.5;B.vy-=rv*ny*.5}}}
        balls=balls.filter(b=>!b.dead)}
      const over=balls.some(b=>b.y-RAD[b.k]<top&&Math.abs(b.vy)<30&&b.y>top-10);warn=over?warn+dt:0;if(warn>2){TC2.sfx('hit');G.end(score,{title:`${score} 点`})}},
    draw(G,c){c.strokeStyle=warn>0?'#e2493f':'rgba(0,0,0,.15)';c.setLineDash([10,8]);c.beginPath();c.moveTo(20,top);c.lineTo(AW-20,top);c.stroke();c.setLineDash([]);c.fillStyle='#e8d6b8';c.fillRect(0,AH-20,AW,20);c.fillRect(0,top,20,AH);c.fillRect(AW-20,top,20,AH);
      const ball=(x,y,k,al=1)=>{c.globalAlpha=al;c.fillStyle=CL[k%CL.length];c.beginPath();c.arc(x,y,RAD[k],0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(x-RAD[k]*.3,y-RAD[k]*.3,RAD[k]*.3,0,7);c.fill();c.globalAlpha=1};
      balls.forEach(b=>ball(b.x,b.y,b.k));ball(X,top-40,cur,cool>0?.4:1);c.strokeStyle='rgba(0,0,0,.08)';c.beginPath();c.moveTo(X,top-40);c.lineTo(X,AH);c.stroke();
      D.text(c,String(score),24,40,28,'#5a4a3a','left');D.text(c,'つぎ',AW-90,40,16,'#8a7a62');ball(AW-40,40,nxt)},
    tap(G,x){X=x},up(G){drop()},btn(G,k){if(k==='a'||k==='down')drop()},tpad:{dpad:true,btns:['a']},hints:[['dir','いどう'],['a','おとす'],['start','ポーズ']]})};
/* ---- いん石うち ---- */
N.astro=(api,p)=>{const AW=640,AH=640,n0=p.n||4,sp=p.sp||1;let S={x:AW/2,y:AH/2,a:-Math.PI/2,vx:0,vy:0},rocks=[],shots=[],score=0,lv=0,inv=2,cool=0,lives=p.lives||3;
  function wave(){lv++;for(let i=0;i<n0+lv-1;i++){const a=R()*7;rocks.push({x:R()<.5?0:AW,y:R()*AH,vx:Math.cos(a)*60*sp,vy:Math.sin(a)*60*sp,r:44,s:R()*7})}}wave();
  const wr=o=>{o.x=(o.x+AW)%AW;o.y=(o.y+AH)%AH};
  return TC2.arcade(api,{W:AW,H:AH,bg:'#141a33',outer:'#dfe5ee',coinDiv:30,init(){},
    step(G,dt){inv-=dt;cool-=dt;const a=api.axis();S.a+=a.x*4*dt;if(a.y<-.3||api.held('up')){S.vx+=Math.cos(S.a)*300*dt;S.vy+=Math.sin(S.a)*300*dt}S.vx*=1-dt*.4;S.vy*=1-dt*.4;S.x+=S.vx*dt;S.y+=S.vy*dt;wr(S);
      if(G.ptr&&G.px!=null){const ta=Math.atan2(G.py-S.y,G.px-S.x);let d=ta-S.a;d=Math.atan2(Math.sin(d),Math.cos(d));S.a+=Math.sign(d)*Math.min(Math.abs(d),5*dt);if(Math.abs(d)<.3)fire()}if(api.held('a'))fire();
      shots.forEach(s=>{s.x+=s.vx*dt;s.y+=s.vy*dt;s.t-=dt;wr(s)});shots=shots.filter(s=>s.t>0);
      rocks.forEach(r=>{r.x+=r.vx*dt;r.y+=r.vy*dt;wr(r)});
      for(const r of rocks){for(const s of shots)if(s.t>0&&Math.hypot(s.x-r.x,s.y-r.y)<r.r){s.t=0;r.dead=1;score+=r.r>30?20:r.r>18?50:100;TC2.tone(200,.06,'sawtooth',.05);if(r.r>18)for(let k=0;k<2;k++){const a=R()*7;rocks.push({x:r.x,y:r.y,vx:Math.cos(a)*90*sp,vy:Math.sin(a)*90*sp,r:r.r*.55,s:R()*7})}break}
        if(!r.dead&&inv<=0&&Math.hypot(S.x-r.x,S.y-r.y)<r.r+10){lives--;inv=2;TC2.sfx('hit');S.x=AW/2;S.y=AH/2;S.vx=S.vy=0;if(lives<=0){G.end(score,{title:`${score} 点`,lines:[['ウェーブ',String(lv)]]});return}}}
      rocks=rocks.filter(r=>!r.dead);if(!rocks.length){api.msg(`ウェーブ ${lv+1}`,1000);wave();if(lv>=5)api.trophy('w5','ウェーブ5')}},
    draw(G,c){c.strokeStyle='#c8d0e0';c.lineWidth=2;for(const r of rocks){c.beginPath();for(let i=0;i<9;i++){const a=i/9*7,rr=r.r*(.8+((i*7+r.s*10)%5)/16);c.lineTo(r.x+Math.cos(a)*rr,r.y+Math.sin(a)*rr)}c.closePath();c.stroke()}
      c.fillStyle='#ffe28a';shots.forEach(s=>{c.fillRect(s.x-2,s.y-2,4,4)});if(inv<=0||Math.floor(G.t*10)%2){c.save();c.translate(S.x,S.y);c.rotate(S.a);c.strokeStyle='#7fd0ff';c.beginPath();c.moveTo(16,0);c.lineTo(-12,-10);c.lineTo(-7,0);c.lineTo(-12,10);c.closePath();c.stroke();c.restore()}
      D.text(c,String(score),20,30,22,'#fff','left');D.text(c,'▲'.repeat(Math.max(0,lives)),AW-20,30,16,'#7fd0ff','right')},
    tpad:{dpad:true,btns:['a']},hints:[['dir','左右で回る・上で進む'],['a','うつ'],['start','ポーズ']]});
  function fire(){if(cool>0)return;cool=.22;shots.push({x:S.x+Math.cos(S.a)*16,y:S.y+Math.sin(S.a)*16,vx:Math.cos(S.a)*480+S.vx,vy:Math.sin(S.a)*480+S.vy,t:1.1});TC2.tone(900,.02,'square',.03)}};
/* ---- ドットめいろ ---- */
N.dots=(api,p)=>{const n=p.n||13,ghosts=p.gh||3,sp=p.sp||1;let grid,dots=0,P={x:1,y:1,d:[0,0],nd:[0,0],f:0},G2=[],score=0,power=0,lives=3;
  (function gen(){grid=Array.from({length:n},()=>new Array(n).fill(1));const st=[[1,1]];grid[1][1]=0;while(st.length){const [x,y]=st[st.length-1];const nb=[[2,0],[-2,0],[0,2],[0,-2]].filter(([dx,dy])=>x+dx>0&&y+dy>0&&x+dx<n-1&&y+dy<n-1&&grid[y+dy][x+dx]);if(!nb.length){st.pop();continue}const [dx,dy]=nb[Math.floor(R()*nb.length)];grid[y+dy/2][x+dx/2]=0;grid[y+dy][x+dx]=0;st.push([x+dx,y+dy])}
    for(let k=0;k<n*n/6;k++){const x=1+Math.floor(R()*(n-2)),y=1+Math.floor(R()*(n-2));if(grid[y][x]&&((grid[y][x-1]===0&&grid[y][x+1]===0)||(grid[y-1][x]===0&&grid[y+1][x]===0)))grid[y][x]=0}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!grid[y][x]){grid[y][x]=((x===1||x===n-2)&&(y===1||y===n-2))?3:2;dots++}grid[1][1]=0;dots--})();
  for(let i=0;i<ghosts;i++)G2.push({x:n-2,y:n-2,d:[0,0],f:0,c:CL[i%CL.length]});
  const open=(x,y)=>grid[y]&&grid[y][x]!==undefined&&grid[y][x]!==1;
  return TC2.arcade(api,{W:620,H:680,bg:'#141a33',outer:'#e3e8ef',coinDiv:30,init(){},
    step(G,dt){power-=dt;P.f+=dt*6*sp;if(P.f>=1){P.f=0;if(open(P.x+P.nd[0],P.y+P.nd[1]))P.d=P.nd;if(open(P.x+P.d[0],P.y+P.d[1])){P.x+=P.d[0];P.y+=P.d[1]}const v=grid[P.y][P.x];if(v>=2){grid[P.y][P.x]=0;dots--;score+=v===3?50:10;if(v===3){power=6;TC2.tone(300,.15,'square',.06)}else if(score%30===0)TC2.tone(800,.02,'square',.03);if(dots<=0){api.win();api.trophy('clear','全部食べた');G.end(score+lives*200,{win:true,title:'クリア'});return}}}
      for(const g of G2){g.f+=dt*(power>0?2.5:4.6)*sp;if(g.f>=1){g.f=0;const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>open(g.x+d[0],g.y+d[1])&&!(d[0]===-g.d[0]&&d[1]===-g.d[1]));const all=opts.length?opts:[[-g.d[0],-g.d[1]]];
          all.sort((a,b)=>{const da=Math.hypot(g.x+a[0]-P.x,g.y+a[1]-P.y),db=Math.hypot(g.x+b[0]-P.x,g.y+b[1]-P.y);return power>0?db-da:da-db});g.d=R()<.75?all[0]:all[Math.floor(R()*all.length)];g.x+=g.d[0];g.y+=g.d[1]}
        if(g.x===P.x&&g.y===P.y){if(power>0){score+=200;g.x=n-2;g.y=n-2;TC2.tone(1000,.1,'sine',.1)}else{lives--;TC2.sfx('hit');P.x=1;P.y=1;P.d=[0,0];G2.forEach(q=>{q.x=n-2;q.y=n-2});if(lives<=0){G.end(score,{title:`${score} 点`});return}}}}},
    draw(G,c){const cs=600/n,o=10;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=grid[y][x];if(v===1){c.fillStyle='#2f4fa0';D.rr(c,o+x*cs+1,o+y*cs+1,cs-2,cs-2,cs*.25);c.fill()}else if(v>=2){c.fillStyle='#ffe2b0';c.beginPath();c.arc(o+(x+.5)*cs,o+(y+.5)*cs,v===3?cs*.22:cs*.09,0,7);c.fill()}}
      c.fillStyle='#f5c23b';const m=Math.abs(Math.sin(G.t*10))*.6;c.beginPath();c.moveTo(o+(P.x+.5)*cs,o+(P.y+.5)*cs);c.arc(o+(P.x+.5)*cs,o+(P.y+.5)*cs,cs*.42,Math.atan2(P.d[1],P.d[0])+m*.5,Math.atan2(P.d[1],P.d[0])+Math.PI*2-m*.5);c.fill();
      for(const g of G2){c.fillStyle=power>0?'#5a6aff':g.c;const gx=o+(g.x+.5)*cs,gy=o+(g.y+.5)*cs;c.beginPath();c.arc(gx,gy-cs*.05,cs*.38,Math.PI,0);c.lineTo(gx+cs*.38,gy+cs*.38);c.lineTo(gx-cs*.38,gy+cs*.38);c.fill();c.fillStyle='#fff';c.fillRect(gx-cs*.2,gy-cs*.12,cs*.12,cs*.14);c.fillRect(gx+cs*.08,gy-cs*.12,cs*.12,cs*.14)}
      D.text(c,`${score}　${'●'.repeat(Math.max(0,lives))}`,20,660,20,'#fff','left')},
    btn(G,k){const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];if(d)P.nd=d},tap(G,x,y){G.sx=[x,y]},up(G,x,y){if(!G.sx)return;const dx=x-G.sx[0],dy=y-G.sx[1];G.sx=null;if(Math.hypot(dx,dy)<15)return;P.nd=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]},
    tpad:{dpad:true,btns:[]},hints:[['dir','向き'],['start','ポーズ']]})};
/* ---- バブルうち ---- */
N.bubble=(api,p)=>{const AW=520,AH=720,K=p.k||5,rows0=p.rows||6,r=20,C=12,drop=p.drop||6;let grid=[],ang=-Math.PI/2,shot=null,cur,nxt,score=0,shots=0;const R2=r*2;
  const pos=(i,j)=>[r+j*R2+(i%2?r:0)+(AW-C*R2-r)/2,r+i*R2*.87+10];
  for(let i=0;i<rows0;i++){grid.push(new Array(C).fill(-1).map(()=>Math.floor(R()*K)))}
  const pick=()=>{const s=new Set();grid.forEach(rw=>rw.forEach(v=>{if(v>=0)s.add(v)}));const a=[...s];return a.length?a[Math.floor(R()*a.length)]:Math.floor(R()*K)};cur=pick();nxt=pick();
  function nb(i,j){const o=i%2?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];return o.map(([a,b])=>[i+a,j+b]).filter(([a,b])=>a>=0&&b>=0&&b<C&&grid[a]&&grid[a][b]!=null)}
  function settle(G,x,y){let bi=0,bj=0,bd=1e9;const L0=grid.length;for(let i=0;i<=L0;i++){if(!grid[i])grid[i]=new Array(C).fill(-1);for(let j=0;j<C;j++){if(grid[i][j]>=0)continue;const [px,py]=pos(i,j),d=Math.hypot(px-x,py-y);if(d<bd){bd=d;bi=i;bj=j}}}
    grid[bi][bj]=shot.k;const same=[[bi,bj]],seen=new Set([bi+','+bj]);for(let q=0;q<same.length;q++)for(const [a,b] of nb(...same[q]))if(grid[a][b]===shot.k&&!seen.has(a+','+b)){seen.add(a+','+b);same.push([a,b])}
    if(same.length>=3){same.forEach(([a,b])=>grid[a][b]=-1);score+=same.length*10;TC2.tone(700,.06,'sine',.1);const keep=new Set();const st=[];for(let j=0;j<C;j++)if(grid[0][j]>=0){st.push([0,j]);keep.add('0,'+j)}while(st.length){const [a,b]=st.pop();for(const [c2,d] of nb(a,b))if(grid[c2][d]>=0&&!keep.has(c2+','+d)){keep.add(c2+','+d);st.push([c2,d])}}
      let fall=0;grid.forEach((rw,a)=>rw.forEach((v,b)=>{if(v>=0&&!keep.has(a+','+b)){grid[a][b]=-1;fall++}}));score+=fall*20}else TC2.tone(300,.03,'triangle',.06);
    while(grid.length&&grid[grid.length-1].every(v=>v<0))grid.pop();shots++;if(shots%drop===0){grid.unshift(new Array(C).fill(-1).map(()=>Math.floor(R()*K)))}
    shot=null;if(!grid.some(rw=>rw.some(v=>v>=0))){api.win();api.trophy('clear','全部消した');G.end(score+500,{win:true,title:'クリア'});return}
    if(grid.length*R2*.87+10>AH-120){G.end(score,{title:`${score} 点`});return}cur=nxt;nxt=pick()}
  function fire(){if(shot)return;shot={x:AW/2,y:AH-60,vx:Math.cos(ang)*700,vy:Math.sin(ang)*700,k:cur};TC2.tone(500,.03,'triangle',.06)}
  return TC2.arcade(api,{W:AW,H:AH,bg:'#eef3fa',coinDiv:30,init(){},
    step(G,dt){const a=api.axis();ang=Math.max(-Math.PI+.15,Math.min(-.15,ang+a.x*1.8*dt));if(G.ptr&&G.px!=null&&G.py<AH-60)ang=Math.max(-Math.PI+.15,Math.min(-.15,Math.atan2(G.py-(AH-60),G.px-AW/2)));
      if(shot){for(let s=0;s<4;s++){shot.x+=shot.vx*dt/4;shot.y+=shot.vy*dt/4;if(shot.x<r||shot.x>AW-r)shot.vx*=-1;if(shot.y<r+10){settle(G,shot.x,shot.y);return}for(let i=0;i<grid.length;i++)for(let j=0;j<C;j++)if(grid[i][j]>=0){const [px,py]=pos(i,j);if(Math.hypot(px-shot.x,py-shot.y)<R2-4){settle(G,shot.x,shot.y);return}}}}},
    draw(G,c){const ball=(x,y,k)=>{c.fillStyle=CL[k];c.beginPath();c.arc(x,y,r-1,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(x-6,y-6,5,0,7);c.fill()};
      grid.forEach((rw,i)=>rw.forEach((v,j)=>{if(v>=0){const [x,y]=pos(i,j);ball(x,y,v)}}));c.strokeStyle='rgba(0,0,0,.15)';c.setLineDash([6,8]);c.beginPath();c.moveTo(AW/2,AH-60);c.lineTo(AW/2+Math.cos(ang)*220,AH-60+Math.sin(ang)*220);c.stroke();c.setLineDash([]);
      c.strokeStyle='rgba(226,73,63,.3)';c.beginPath();c.moveTo(0,AH-120);c.lineTo(AW,AH-120);c.stroke();if(shot)ball(shot.x,shot.y,shot.k);else ball(AW/2,AH-60,cur);ball(AW/2+60,AH-40,nxt);D.text(c,String(score),20,AH-30,22,'#2b2f3a','left')},
    up(G){fire()},btn(G,k){if(k==='a'||k==='up')fire()},tpad:{dpad:true,btns:['a']},hints:[['dir','ねらう'],['a','うつ'],['start','ポーズ']]})};
/* ---- 3つならべ落とし ---- */
N.colm=(api,p)=>{const W=p.w||6,H=p.h||13,K=p.k||5,sp=p.sp||1;let g=Array.from({length:H},()=>new Array(W).fill(-1)),pc,score=0,drop=0,chain=0;const nw=()=>({x:Math.floor(W/2),y:-2,c:[0,1,2].map(()=>Math.floor(R()*K))});pc=nw();
  const free=(x,y)=>x>=0&&x<W&&y<H&&(y<0||g[y][x]<0);
  function lock(G){for(let i=0;i<3;i++){const y=pc.y+i;if(y<0){G.end(score,{title:`${score} 点`});return}g[y][pc.x]=pc.c[i]}chain=0;resolve();pc=nw();if(!free(pc.x,0))G.end(score,{title:`${score} 点`})}
  function resolve(){for(;;){const m=new Set();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=g[y][x];if(v<0)continue;for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let n=1;while(g[y+dy*n]&&g[y+dy*n][x+dx*n]===v)n++;if(n>=3)for(let k=0;k<n;k++)m.add((y+dy*k)+','+(x+dx*k))}}
      if(!m.size)return;chain++;score+=m.size*10*chain;TC2.tone(500+chain*120,.08,'sine',.1);if(chain>=3)api.trophy('chain','3れんさ');m.forEach(s=>{const [y,x]=s.split(',').map(Number);g[y][x]=-1});
      for(let x=0;x<W;x++){const col=[];for(let y=H-1;y>=0;y--)if(g[y][x]>=0)col.push(g[y][x]);for(let y=H-1,k=0;y>=0;y--,k++)g[y][x]=k<col.length?col[k]:-1}}}
  const cs=Math.min(40,620/H),AW=W*cs+180,AH=H*cs+40,ox=20,oy=20;
  return TC2.arcade(api,{W:AW,H:AH,bg:'#22263a',outer:'#e3e8ef',coinDiv:60,init(){},
    step(G,dt){drop+=dt;const iv=Math.max(.08,(.7-score/6000)/sp)/(api.held('down')?8:1);if(drop>=iv){drop=0;if(free(pc.x,pc.y+3))pc.y++;else lock(G)}},
    draw(G,c){c.fillStyle='#2c3150';c.fillRect(ox,oy,W*cs,H*cs);const gem=(x,y,v)=>{c.fillStyle=CL[v];c.beginPath();c.moveTo(x+cs/2,y+3);c.lineTo(x+cs-3,y+cs/2);c.lineTo(x+cs/2,y+cs-3);c.lineTo(x+3,y+cs/2);c.fill()};
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]>=0)gem(ox+x*cs,oy+y*cs,g[y][x]);for(let i=0;i<3;i++)if(pc.y+i>=0)gem(ox+pc.x*cs,oy+(pc.y+i)*cs,pc.c[i]);D.text(c,String(score),ox+W*cs+20,60,26,'#fff','left')},
    btn(G,k){if(k==='left'&&free(pc.x-1,pc.y+2))pc.x--;if(k==='right'&&free(pc.x+1,pc.y+2))pc.x++;if(k==='a'||k==='up')pc.c.unshift(pc.c.pop());if(k==='b'){while(free(pc.x,pc.y+3))pc.y++;lock(G)}},
    tap(G,x,y){G.sx=[x,y]},up(G,x,y){if(!G.sx)return;const dx=x-G.sx[0],dy=y-G.sx[1];G.sx=null;if(dy>60){this.btn(G,'b');return}if(Math.abs(dx)>20){this.btn(G,dx>0?'right':'left');return}this.btn(G,'a')},
    tpad:{dpad:true,btns:['a','b']},hints:[['dir','いどう'],['a','色を回す'],['b','すとん'],['start','ポーズ']]})};
const H={tetro:'落ちてくるブロックを回してならべ、横一列をそろえて消そう。',flap:'ボタンではばたいて、すきまを通りぬけよう。',skyjump:'足場をふんで、どこまでも上へジャンプ。左右で動き、画面のはしは反対側につながっています。',cross:'車をよけ、川は丸太に乗って、どこまでも前へすすもう。止まりすぎると負け。',cave:'ボタンを押しているあいだ上へ、はなすと下へ。どうくつのかべにぶつからないように飛ぼう。',
  fruit:'まるを落として、同じ色・大きさのまるどうしをくっつけると大きなまるに合体。線をこえて積み上がったら終わり。',astro:'宇宙船を回して進み、いん石をうちくだこう。大きいいん石はわれて小さくなる。',dots:'めいろのドットを全部食べよう。追いかけてくる相手に注意。大きなドットを食べると、しばらく相手を食べられる。',bubble:'ねらって玉をうち、同じ色を3つ以上つなげて消そう。くっついていない玉は落ちる。',colm:'3つならんだ宝石が落ちてくる。たて・よこ・ななめに同じ色を3つそろえて消そう。'};
TC2.fam.neo=function(g,p){TC2.games[g.id]={help:H[p.t]+'<br>ボタン：画面下の操作ガイドを見てね。タッチでも遊べます。',create(api){return N[p.t](api,p)}}};
})();
