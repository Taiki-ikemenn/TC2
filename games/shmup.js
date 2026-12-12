/* シューティングファミリー：敵の動き・武器・自動連射・ボス */
(function(){
const D=TC2.draw;
TC2.fam.shmup=function(g,p){
  const AW=480,AH=680,pat=p.pat||'wave',wep=p.wep||'single',sp=p.sp||1,boss=!!p.boss,lives0=p.lives||3,auto=p.auto!==false;
  const PJ={wave:'横にならんで進む編隊',zig:'ジグザグに飛ぶ敵',dive:'急降下してくる敵',rock:'くだけるいん石',swarm:'わらわら集まる小さな敵',turret:'弾をうってくる砲台'}[pat];
  TC2.games[g.id]={help:`自分の機体を動かして${PJ}をうちおとそう。${boss?'一定の点数でボスが登場。ボスをたおせばクリア。':''}敵や弾に当たるとライフが減ります（${lives0}つ）。武器は${{single:'まっすぐ1発',spread:'3方向',laser:'太いレーザー',twin:'2れんそう'}[wep]}。<br>{dir} で動く。${auto?'弾は自動で出ます。':'{a} でうつ。'}タッチは指でなぞる。`,
  create(api){
    let P={x:AW/2,y:AH-80},sh=[],en=[],eb=[],fx=[],score=0,lives=lives0,inv=0,cool=0,spawn=1,tm=0,bossObj=null,bossDone=false;const R=Math.random;
    function fire(){if(cool>0)return;cool=wep==='laser'?.05:wep==='twin'?.12:.18;
      if(wep==='single')sh.push({x:P.x,y:P.y-20,vx:0,vy:-620,d:1});else if(wep==='twin'){sh.push({x:P.x-10,y:P.y-18,vx:0,vy:-640,d:1});sh.push({x:P.x+10,y:P.y-18,vx:0,vy:-640,d:1})}
      else if(wep==='spread')[-.25,0,.25].forEach(a=>sh.push({x:P.x,y:P.y-20,vx:Math.sin(a)*600,vy:-Math.cos(a)*600,d:1}));else sh.push({x:P.x,y:P.y-20,vx:0,vy:-900,d:.35,w:1});
      if(R()<.3)TC2.tone(900,.02,'square',.03)}
    function mk(){const s=sp*(1+tm/90);
      if(pat==='wave'){const y=-20,dir=R()<.5?1:-1;for(let i=0;i<5;i++)en.push({x:60+i*80,y:y-i*6,vx:dir*60*s,vy:50*s,hp:1,r:16,t:0,k:'w'})}
      else if(pat==='zig')en.push({x:40+R()*(AW-80),y:-20,vx:0,vy:90*s,hp:2,r:16,t:R()*6,k:'z'});
      else if(pat==='dive')en.push({x:40+R()*(AW-80),y:-20,vx:0,vy:60*s,hp:1,r:15,t:0,k:'d'});
      else if(pat==='rock')en.push({x:40+R()*(AW-80),y:-30,vx:(R()-.5)*60,vy:(70+R()*60)*s,hp:3,r:26,t:0,k:'r'});
      else if(pat==='swarm'){for(let i=0;i<4;i++)en.push({x:R()*AW,y:-20-i*20,vx:0,vy:0,hp:1,r:10,t:0,k:'s'})}
      else en.push({x:40+R()*(AW-80),y:-20,vx:0,vy:40*s,hp:3,r:18,t:0,k:'t',cd:1+R()})}
    function boom(x,y,col){for(let i=0;i<8;i++){const a=R()*7;fx.push({x,y,vx:Math.cos(a)*120,vy:Math.sin(a)*120,t:.4,col})}}
    function hit(G){if(inv>0)return;lives--;inv=1.6;TC2.sfx('hit');if(navigator.vibrate)navigator.vibrate(60);boom(P.x,P.y,'#4fb3e8');if(lives<=0){G.end(score,{title:`${score} 点`,coinDiv:20})}}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#141a33',outer:'#dfe5ee',init(){},
      step(G,dt){tm+=dt;cool-=dt;inv-=dt;const a=api.axis();P.x+=a.x*330*dt;P.y+=a.y*330*dt;if(G.ptr&&G.px!=null){P.x+=(G.px-P.x)*Math.min(1,dt*14);P.y+=(G.py-60-P.y)*Math.min(1,dt*14)}
        P.x=Math.max(16,Math.min(AW-16,P.x));P.y=Math.max(AH*.35,Math.min(AH-30,P.y));if(auto||api.held('a')||G.ptr)fire();
        if(boss&&!bossObj&&!bossDone&&score>=600){bossObj={x:AW/2,y:-80,hp:80*sp,mh:80*sp,t:0,cd:1};api.msg('ボス出現',1500)}
        spawn-=dt;if(spawn<=0&&!bossObj){spawn=Math.max(.35,(pat==='wave'?2.2:pat==='swarm'?1.6:1)-tm*.008)/sp;mk()}
        for(const s of sh){s.x+=s.vx*dt;s.y+=s.vy*dt}sh=sh.filter(s=>s.y>-20&&s.x>-20&&s.x<AW+20&&!s.dead);
        for(const e of en){e.t+=dt;if(e.k==='z')e.vx=Math.sin(e.t*3)*150*sp;if(e.k==='d'&&e.y>AH*.25&&!e.dv){e.dv=1;const an=Math.atan2(P.y-e.y,P.x-e.x);e.vx=Math.cos(an)*300*sp;e.vy=Math.sin(an)*300*sp}
          if(e.k==='s'){const an=Math.atan2(P.y-e.y,P.x-e.x);e.vx+=Math.cos(an)*200*dt;e.vy+=Math.sin(an)*200*dt+20*dt;const v=Math.hypot(e.vx,e.vy),mx=140*sp;if(v>mx){e.vx*=mx/v;e.vy*=mx/v}}
          if(e.k==='w'&&(e.x<20||e.x>AW-20))e.vx*=-1;if(e.k==='t'){if(e.y>120)e.vy=8;e.cd-=dt;if(e.cd<=0){e.cd=1.6/sp;const an=Math.atan2(P.y-e.y,P.x-e.x);eb.push({x:e.x,y:e.y,vx:Math.cos(an)*200*sp,vy:Math.sin(an)*200*sp})}}
          e.x+=e.vx*dt;e.y+=e.vy*dt;
          for(const s of sh){if(!s.dead&&Math.hypot(s.x-e.x,s.y-e.y)<e.r+6){if(!s.w)s.dead=1;e.hp-=s.d;if(e.hp<=0){e.dead=1;score+=e.k==='r'?30:e.k==='t'?40:e.k==='s'?10:20;boom(e.x,e.y,'#f5c23b');TC2.tone(200+R()*100,.06,'sawtooth',.05);
                if(e.k==='r'&&e.r>16)for(let k=0;k<2;k++)en.push({x:e.x,y:e.y,vx:(k?1:-1)*80,vy:e.vy,hp:1,r:13,t:0,k:'r'})}break}}
          if(!e.dead&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+10){e.dead=1;hit(G);if(G.over)return}}
        en=en.filter(e=>!e.dead&&e.y<AH+40&&e.y>-200);
        if(bossObj){const b=bossObj;b.t+=dt;b.y+=(110-b.y)*dt;b.x=AW/2+Math.sin(b.t*.8)*150;b.cd-=dt;if(b.cd<=0){b.cd=.9/sp;for(let k=-2;k<=2;k++){const an=Math.PI/2+k*.25+Math.sin(b.t)*.3;eb.push({x:b.x,y:b.y+30,vx:Math.cos(an)*180*sp,vy:Math.sin(an)*180*sp})}}
          for(const s of sh){if(!s.dead&&Math.abs(s.x-b.x)<70&&Math.abs(s.y-b.y)<36){if(!s.w)s.dead=1;b.hp-=s.d;if(R()<.3)boom(s.x,s.y,'#f2a93b')}}
          if(b.hp<=0){bossObj=null;bossDone=true;score+=500;for(let k=0;k<5;k++)boom(b.x+(R()-.5)*80,b.y+(R()-.5)*40,'#f5c23b');TC2.sfx('win');api.win();api.trophy('boss','ボスをたおした');G.end(score+lives*100,{win:true,title:'クリア',coins:Math.round(score/20)+10});return}}
        for(const b of eb){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-P.x,b.y-P.y)<12){b.dead=1;hit(G);if(G.over)return}}eb=eb.filter(b=>!b.dead&&b.y<AH+10&&b.y>-10&&b.x>-10&&b.x<AW+10);
        fx.forEach(f=>{f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt});fx=fx.filter(f=>f.t>0);if(score>=1000)api.trophy('1000','1000点')},
      draw(G,c){c.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<40;i++){const y=(i*53+G.t*(30+i%3*40))%AH;c.fillRect((i*97)%AW,y,i%3?1.5:2.5,i%3?1.5:2.5)}
        for(const s of sh){c.fillStyle=s.w?'#7fe0ff':'#ffe28a';if(s.w)c.fillRect(s.x-4,s.y-14,8,28);else{D.rr(c,s.x-3,s.y-9,6,18,3);c.fill()}}
        for(const e of en){c.save();c.translate(e.x,e.y);
          if(e.k==='r'){c.fillStyle='#8a7a6a';c.beginPath();for(let i=0;i<8;i++){const an=i*Math.PI/4,rr=e.r*(.8+((i*37)%5)/20);c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}c.fill()}
          else if(e.k==='t'){c.fillStyle='#e9821c';D.rr(c,-e.r,-e.r*.7,e.r*2,e.r*1.4,6);c.fill();c.fillStyle='#5a3010';c.fillRect(-3,0,6,e.r)}
          else{c.fillStyle={w:'#e2493f',z:'#9b6fd6',d:'#f2a93b',s:'#3fa56a'}[e.k];c.beginPath();c.moveTo(0,e.r);c.lineTo(e.r,-e.r*.6);c.lineTo(0,-e.r*.2);c.lineTo(-e.r,-e.r*.6);c.closePath();c.fill()}c.restore()}
        if(bossObj){const b=bossObj;c.fillStyle='#c2413a';D.rr(c,b.x-70,b.y-30,140,60,20);c.fill();c.fillStyle='#ffd3a0';c.beginPath();c.arc(b.x,b.y,16,0,7);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.fillRect(40,60,AW-80,8);c.fillStyle='#e2493f';c.fillRect(40,60,(AW-80)*Math.max(0,b.hp/b.mh),8)}
        c.fillStyle='#ff9a8a';for(const b of eb){c.beginPath();c.arc(b.x,b.y,5,0,7);c.fill()}
        for(const f of fx){c.globalAlpha=f.t/.4;c.fillStyle=f.col;c.fillRect(f.x-2,f.y-2,4,4)}c.globalAlpha=1;
        if(inv<=0||Math.floor(G.t*12)%2){c.save();c.translate(P.x,P.y);c.fillStyle='#e8eef6';c.beginPath();c.moveTo(0,-20);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();c.fill();c.fillStyle='#4fb3e8';c.beginPath();c.arc(0,-2,5,0,7);c.fill();c.fillStyle='#f2a93b';c.fillRect(-4,12,8,6+Math.random()*5);c.restore()}
        D.text(c,String(score),20,30,24,'#fff','left');D.text(c,'▲'.repeat(Math.max(0,lives)),AW-20,30,18,'#4fb3e8','right')},
      btn(G,k){if(k==='a')fire()},
      tpad:{dpad:true,btns:auto?[]:['a']},hints:auto?[['dir','うごく'],['start','ポーズ']]:[['dir','うごく'],['a','うつ'],['start','ポーズ']]});
  }};
};
})();
