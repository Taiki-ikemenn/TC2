/* キャッチゲームファミリー：くだもの・ばくだん・風・ライフ・時間制 */
(function(){
const D=TC2.draw;
const FR=[['#e2493f','りんご'],['#f2a93b','みかん'],['#9b6fd6','ぶどう'],['#f5c23b','バナナ'],['#3fa56a','メロン']];
TC2.fam.catcher=function(g,p){
  const AW=480,AH=640,sp=p.sp||1,bomb=p.bomb||0,wind=!!p.wind,lives=p.lives||3,time=p.time||0,gold=!!p.gold,narrow=p.w||100;
  TC2.games[g.id]={help:`上から落ちてくるくだものをかごで受けとめよう。${bomb?'黒いばくだんは取らないで。':''}${wind?'ときどき風がふいて、落ちる向きが変わります。':''}${gold?'金の星は大きな点。':''}${time?`制限時間${time}秒。`:`落とせるのは${lives}こまで。`}<br>{left}{right} で動く。タッチは指でなぞる。`,
  create(api){
    let X=AW/2,items=[],score=0,miss=0,tm=0,sp0=0,wd=0,wt=0,combo=0;const R=Math.random;
    function fin(G,why){if(score>=50)api.trophy('50','50点');if(combo>=15)api.trophy('combo','15こ連続');G.end(score,{title:`${score} 点`,sub:why,lines:[['落とした',miss+' こ']]})}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#eaf5fb',init(){},
      step(G,dt){tm+=dt;sp0-=dt;if(sp0<=0){sp0=Math.max(.32,1-tm*.012)/sp;const r=R();items.push({x:30+R()*(AW-60),y:-20,vy:(120+tm*2.5)*sp*(0.85+R()*.3),t:r<bomb?'b':gold&&r>.95?'g':'f',k:R()*FR.length|0,a:R()*6})}
        if(wind){wt-=dt;if(wt<=0){wt=4+R()*4;wd=(R()-.5)*160*sp}}
        const a=api.axis();X+=a.x*380*dt;if(G.ptr&&G.px!=null)X+=(G.px-X)*Math.min(1,dt*16);X=Math.max(narrow/2,Math.min(AW-narrow/2,X));
        for(const it of items){it.y+=it.vy*dt;it.x+=wd*dt;it.a+=dt*2;if(it.x<15||it.x>AW-15)it.x=Math.max(15,Math.min(AW-15,it.x));
          if(it.y>AH-80&&it.y<AH-50&&Math.abs(it.x-X)<narrow/2+6&&!it.done){it.done=1;
            if(it.t==='b'){TC2.sfx('hit');if(navigator.vibrate)navigator.vibrate(80);fin(G,'ばくだんを取ってしまった');return}
            const pt=it.t==='g'?10:1;score+=pt;combo++;TC2.tone(500+Math.min(combo,20)*30,.05,'sine',.12)}
          else if(it.y>AH+20&&!it.done){it.done=1;if(it.t!=='b'){miss++;combo=0;TC2.sfx('ng');if(!time&&miss>=lives){fin(G,'落としすぎた');return}}}}
        items=items.filter(i=>!i.done&&i.y<AH+30);
        if(time&&tm>=time)fin(G,'時間切れ')},
      draw(G,c){c.fillStyle='#bfe3a0';c.fillRect(0,AH-40,AW,40);
        if(wind&&Math.abs(wd)>20){c.strokeStyle='rgba(120,160,190,.35)';c.lineWidth=3;for(let i=0;i<6;i++){const y=(i*97+G.t*40)%AH,x=((G.t*wd*2+i*130)%AW+AW)%AW;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sign(wd)*40,y);c.stroke()}}
        for(const it of items){c.save();c.translate(it.x,it.y);if(it.t==='b'){c.fillStyle='#2b2f3a';c.beginPath();c.arc(0,0,15,0,7);c.fill();c.strokeStyle='#e9821c';c.lineWidth=3;c.beginPath();c.moveTo(6,-12);c.quadraticCurveTo(12,-22,18,-18);c.stroke()}
          else if(it.t==='g'){c.rotate(it.a);c.fillStyle='#f5c23b';c.beginPath();for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,rr=i%2?7:17;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}c.fill()}
          else{c.fillStyle=FR[it.k][0];c.beginPath();c.arc(0,0,14,0,7);c.fill();c.fillStyle='#4a7a2a';c.fillRect(-2,-20,4,8);c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(-5,-5,4,0,7);c.fill()}c.restore()}
        c.fillStyle='#b5824a';D.rr(c,X-narrow/2,AH-80,narrow,34,10);c.fill();c.strokeStyle='#8a5a2a';c.lineWidth=2;for(let i=1;i<5;i++){c.beginPath();c.moveTo(X-narrow/2+i*narrow/5,AH-78);c.lineTo(X-narrow/2+i*narrow/5,AH-48);c.stroke()}
        D.text(c,`${score} 点`,24,36,28,'#2b2f3a','left');D.text(c,time?`のこり ${Math.max(0,Math.ceil(time-tm))} 秒`:'○'.repeat(Math.max(0,lives-miss))+'×'.repeat(Math.min(lives,miss)),AW-24,36,24,'#e2493f','right')},
      tpad:{dpad:true,btns:[]},hints:[['dir','うごく'],['start','ポーズ']]});
  }};
};
})();
