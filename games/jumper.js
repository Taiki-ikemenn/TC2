/* ジャンプゲームファミリー：とびこえ・2段ジャンプ・重力反転・足場・しゃがみ */
(function(){
const D=TC2.draw;
TC2.fam.jumper=function(g,p){
  const mode=p.mode,sp=p.sp||1,AW=760,AH=420,GY=340,col=p.col||'#3fa56a';
  const HELP={run:'走りながら、むかってくる障害物をジャンプでとびこえる。',dbl:'空中でもう1回ジャンプできる。高い障害物は2段ジャンプで。',flip:'ボタンで重力が反転して、床と天井を行き来する。障害物のない側へ。',hop:'足場から足場へジャンプでわたる。落ちたらおしまい。',duck:'低い障害物はジャンプ、飛んでくる鳥は{down}でしゃがんでよける。'}[mode];
  TC2.games[g.id]={help:HELP+'走ったきょりがスコア。<br>{a} か {up} でジャンプ'+(mode==='flip'?'（重力反転）':'')+'。タッチは画面をタップ。',
  create(api){
    let pl={y:GY,vy:0,jumps:0,flip:false,duck:false},obs=[],plats=[],dist=0,spd=260*sp,next=1,R=Math.random,t=0;
    if(mode==='hop'){plats.push({x:0,w:420,y:GY});let x=500;while(x<AW*2){const w=120+R()*120;plats.push({x,w,y:GY-(R()*60|0)});x+=w+60+R()*60}}
    const top=60;
    function jump(){if(mode==='flip'){if(pl.jumps===0){pl.flip=!pl.flip;pl.jumps=1;TC2.tone(600,.06,'sine',.1)}return}
      const max=mode==='dbl'?2:1;if(pl.jumps<max){pl.vy=mode==='dbl'&&pl.jumps===1?-520:-600;pl.jumps++;TC2.tone(520+pl.jumps*120,.05,'sine',.1)}}
    function die(G){TC2.sfx('hit');const sc=Math.floor(dist/10);if(sc>=100)api.trophy('100','100m');if(sc>=300)api.trophy('300','300m');G.end(sc,{title:`${sc} m`,unit:' m',label:'きょり',coinDiv:8})}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#e8f3fb',init(){},
      step(G,dt){t+=dt;spd=(260+dist*.035)*sp;const dx=spd*dt;dist+=dx;pl.duck=mode==='duck'&&api.held('down');
        const PX=140;
        if(mode==='flip'){const target=pl.flip?top+20:GY;pl.y+=(target-pl.y)*Math.min(1,dt*14);if(Math.abs(target-pl.y)<2){pl.y=target;pl.jumps=0}}
        else{pl.vy+=1700*dt;pl.y+=pl.vy*dt;let floor=GY;
          if(mode==='hop'){floor=null;for(const q of plats){if(PX+12>q.x&&PX-12<q.x+q.w){floor=q.y}}}
          if(floor!=null&&pl.y>=floor&&pl.y-pl.vy*dt<=floor+4){pl.y=floor;pl.vy=0;pl.jumps=0}
          if(pl.y>AH+40){die(G);return}}
        next-=dt;if(mode!=='hop'&&next<=0){next=(0.9+R()*1.1)/Math.sqrt(sp)*Math.max(.55,1-dist/9000);
          if(mode==='flip'){const up=R()<.5;obs.push({x:AW+30,w:30,h:90,up})}
          else if(mode==='duck'&&R()<.4)obs.push({x:AW+30,w:44,h:26,bird:1,yy:GY-58})
          else{const tall=mode==='dbl'&&R()<.4;obs.push({x:AW+30,w:24+R()*20,h:tall?110:40+R()*25})}}
        if(mode==='hop'){plats.forEach(q=>q.x-=dx);plats=plats.filter(q=>q.x+q.w>-20);let last=plats[plats.length-1];while(last.x+last.w<AW*2){const w=Math.max(70,140-dist/200)+R()*80,gap=60+R()*(60+Math.min(60,dist/150));plats.push({x:last.x+last.w+gap,w,y:Math.max(GY-90,Math.min(GY,last.y+(R()-.5)*80))});last=plats[plats.length-1]}}
        obs.forEach(o=>o.x-=dx*(o.bird?1.25:1));obs=obs.filter(o=>o.x>-60);
        const ph=pl.duck?22:44,py0=mode==='flip'&&pl.flip?pl.y:pl.y-ph;
        for(const o of obs){if(PX+12<o.x||PX-12>o.x+o.w)continue;let oy0,oy1;if(mode==='flip'){oy0=o.up?top:GY-o.h;oy1=o.up?top+o.h:GY}else if(o.bird){oy0=o.yy-o.h/2;oy1=o.yy+o.h/2}else{oy0=GY-o.h;oy1=GY}
          if(py0+4<oy1&&py0+ph-4>oy0){die(G);return}}},
      draw(G,c){const off=dist%80;c.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<5;i++){const x=((i*190-dist*.2)%(AW+190)+AW+190)%(AW+190)-90;c.beginPath();c.ellipse(x,70+(i%3)*30,48,14,0,0,7);c.fill()}
        if(mode==='hop'){for(const q of plats){c.fillStyle=col;D.rr(c,q.x,q.y,q.w,16,6);c.fill();c.fillStyle='#b98a5a';c.fillRect(q.x+4,q.y+16,q.w-8,AH-q.y)}}
        else{c.fillStyle=col;c.fillRect(0,GY,AW,8);c.fillStyle='#d9c08a';c.fillRect(0,GY+8,AW,AH-GY);c.fillStyle='rgba(0,0,0,.06)';for(let x=-off;x<AW;x+=80)c.fillRect(x,GY+20,40,6);if(mode==='flip'){c.fillStyle=col;c.fillRect(0,top-8,AW,8);c.fillStyle='#d9c08a';c.fillRect(0,0,AW,top-8)}}
        for(const o of obs){if(o.bird){c.fillStyle='#5a6a7a';c.beginPath();c.ellipse(o.x+o.w/2,o.yy,o.w/2,o.h/3,0,0,7);c.fill();const fl=Math.sin(G.t*18)*10;c.beginPath();c.moveTo(o.x+12,o.yy);c.lineTo(o.x+22,o.yy-12-fl);c.lineTo(o.x+30,o.yy);c.fill()}
          else{const y0=mode==='flip'&&o.up?top:GY-o.h;c.fillStyle='#e2493f';D.rr(c,o.x,y0,o.w,o.h,6);c.fill();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(o.x+4,y0+4,6,o.h-8)}}
        const PX=140,ph=pl.duck?22:44,fy=mode==='flip'&&pl.flip;const y0=fy?pl.y:pl.y-ph;c.fillStyle='#2f5fc4';D.rr(c,PX-14,y0,28,ph,10);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(PX+5,fy?y0+ph-14:y0+12,5,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.arc(PX+6,fy?y0+ph-14:y0+12,2.4,0,7);c.fill();
        D.text(c,`${Math.floor(dist/10)} m`,AW-24,30,26,'#2b2f3a','right')},
      tap(G){jump()},btn(G,k){if(k==='a'||k==='up'||k==='b')jump()},
      tpad:mode==='duck'?{dpad:true,btns:['a']}:{dpad:false,btns:['a']},hints:mode==='duck'?[['a','ジャンプ'],['dir','しゃがむ(下)'],['start','ポーズ']]:[['a','ジャンプ'],['start','ポーズ']]});
  }};
};
})();
