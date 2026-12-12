/* よけるゲームファミリー：雨・横・四方・はねる玉・レーザー・追いかけ */
(function(){
const D=TC2.draw;
TC2.fam.dodge=function(g,p){
  const pat=p.pat,sp=p.sp||1,two=p.mv!=='x',coin=!!p.coin,AW=480,AH=640;
  const PH={rain:'上から落ちてくる石',side:'左右から飛んでくる玉',ring:'まわりから飛んでくる玉',bounce:'かべではねる玉',laser:'光ってから出るビーム',seek:'追いかけてくる玉',mix:'いろいろなもの'}[pat];
  TC2.games[g.id]={help:`${PH}をよけ続けよう。生きのびた時間がスコア${coin?'。金色のコインを取るとボーナス':''}。<br>{dir} で動く${two?'':'（左右だけ）'}。タッチは指でなぞる。`,
  create(api){
    let P={x:AW/2,y:AH-80,r:13},H=[],L=[],cn=null,tm=0,bonus=0,spawn=1.2,hits=0;
    const R=Math.random;
    function add(kind){const s=(140+tm*4)*sp;
      if(kind==='rain')H.push({x:20+R()*(AW-40),y:-20,vx:(R()-.5)*30,vy:s*(0.8+R()*.5),r:10+R()*10});
      else if(kind==='side'){const l=R()<.5;H.push({x:l?-20:AW+20,y:60+R()*(AH-120),vx:(l?1:-1)*s,vy:0,r:10+R()*6})}
      else if(kind==='ring'){const a=R()*Math.PI*2,x=AW/2+Math.cos(a)*420,y=AH/2+Math.sin(a)*420,ang=Math.atan2(P.y-y,P.x-x)+(R()-.5)*.5;H.push({x,y,vx:Math.cos(ang)*s,vy:Math.sin(ang)*s,r:9+R()*6})}
      else if(kind==='bounce'){if(H.length<3+tm/6)H.push({x:R()*AW,y:-10,vx:(R()<.5?-1:1)*(90+R()*80)*sp,vy:(110+R()*60)*sp,r:14,b:1,life:12})}
      else if(kind==='seek')H.push({x:R()*AW,y:-20,vx:0,vy:60*sp,r:11,seek:1,life:7});
      else if(kind==='laser'){const h=R()<.5;L.push({h,pos:h?60+R()*(AH-120):40+R()*(AW-80),t:0,w:18+R()*14})}}
    function hurt(G){hits++;TC2.sfx('hit');G.shake=.3;if(navigator.vibrate)navigator.vibrate(60);
      const sc=Math.floor(tm)+bonus;if(sc>=30)api.trophy('30','30以上');if(sc>=60)api.trophy('60','60以上');G.end(sc,{title:`${sc} ポイント`,lines:[['生きのびた時間',Math.floor(tm)+' 秒'],...(coin?[['コイン',bonus/5+' 枚']]:[])],coinDiv:3})}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f2f6fa',init(){},
      step(G,dt){tm+=dt;spawn-=dt;const rate=Math.max(.12,(pat==='bounce'?1.2:pat==='laser'?1.1:pat==='seek'?1.4:.5)-tm*.01)/sp;
        if(spawn<=0){spawn=rate;add(pat==='mix'?['rain','side','ring','laser','seek'][Math.floor(R()*Math.min(5,1+tm/8))]:pat)}
        const a=api.axis();const spd=300;P.x+=a.x*spd*dt;if(two)P.y+=a.y*spd*dt;if(G.ptr&&G.px!=null){P.x+=(G.px-P.x)*Math.min(1,dt*14);if(two)P.y+=(G.py-40-P.y)*Math.min(1,dt*14)}
        P.x=Math.max(P.r,Math.min(AW-P.r,P.x));P.y=Math.max(P.r+40,Math.min(AH-P.r,P.y));if(!two)P.y=AH-60;
        for(const h of H){if(h.seek){const an=Math.atan2(P.y-h.y,P.x-h.x);h.vx+=Math.cos(an)*160*dt*sp;h.vy+=Math.sin(an)*160*dt*sp;const v=Math.hypot(h.vx,h.vy),mx=150*sp;if(v>mx){h.vx*=mx/v;h.vy*=mx/v}h.life-=dt}
          h.x+=h.vx*dt;h.y+=h.vy*dt;if(h.b){if(h.x<h.r||h.x>AW-h.r)h.vx*=-1;if(h.y<h.r&&h.vy<0)h.vy*=-1;if(h.y>AH-h.r)h.vy*=-1;h.life-=dt}
          if(Math.hypot(h.x-P.x,h.y-P.y)<h.r+P.r-3){hurt(G);return}}
        H=H.filter(h=>h.x>-60&&h.x<AW+60&&h.y>-60&&h.y<AH+60&&(h.life==null||h.life>0)||(h.b&&h.life>0));
        for(const l of L){l.t+=dt;if(l.t>.9&&l.t<1.3){const d=l.h?Math.abs(P.y-l.pos):Math.abs(P.x-l.pos);if(d<l.w/2+P.r-4){hurt(G);return}}}L=L.filter(l=>l.t<1.4);
        if(coin){if(!cn&&R()<dt*.6)cn={x:30+R()*(AW-60),y:two?80+R()*(AH-160):AH-60,t:0};if(cn){cn.t+=dt;if(Math.hypot(cn.x-P.x,cn.y-P.y)<P.r+12){bonus+=5;TC2.tone(1100,.06,'square',.08);cn=null}else if(cn.t>5)cn=null}}},
      draw(G,c){if(G.shake>0){G.shake-=.016;c.translate((Math.random()-.5)*8,(Math.random()-.5)*8)}
        c.strokeStyle='rgba(47,95,196,.06)';c.lineWidth=1;for(let x=0;x<AW;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,AH);c.stroke()}for(let y=0;y<AH;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(AW,y);c.stroke()}
        for(const l of L){const on=l.t>.9;c.fillStyle=on?'rgba(226,73,63,.85)':`rgba(226,73,63,${.1+.15*Math.sin(l.t*30)})`;const w=on?l.w:l.w*.4;if(l.h)c.fillRect(0,l.pos-w/2,AW,w);else c.fillRect(l.pos-w/2,0,w,AH)}
        for(const h of H){c.fillStyle=h.seek?'#9b6fd6':h.b?'#e9821c':pat==='rain'?'#6b7a8f':'#e2493f';c.beginPath();c.arc(h.x,h.y,h.r,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(h.x-h.r*.3,h.y-h.r*.3,h.r*.35,0,7);c.fill()}
        if(cn){c.fillStyle='#f5c23b';c.beginPath();c.arc(cn.x,cn.y,11,0,7);c.fill();c.strokeStyle='#c9952a';c.lineWidth=2;c.stroke()}
        D.stone(c,P.x,P.y,P.r,'#2f5fc4','#fff');
        D.text(c,String(Math.floor(tm)+bonus),AW/2,40,34,'#2b2f3a')},
      tpad:{dpad:true,btns:[]},hints:[['dir','うごく'],['start','ポーズ']]});
  }};
};
})();
