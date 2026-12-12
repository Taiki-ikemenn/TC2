/* もぐらたたきファミリー：穴の数・時間・たたいちゃだめなキャラ・スピード */
(function(){
const D=TC2.draw;
TC2.fam.whack=function(g,p){
  const C=p.c||3,R=p.r||3,T=p.time||30,bad=p.bad||0,sp=p.sp||1,gold=!!p.gold;
  TC2.games[g.id]={help:`穴から顔を出したもぐらをたたこう。${bad?'<b>ヘルメットのうさぎはたたいちゃダメ</b>（減点）。':''}${gold?'金のもぐらは5点。':''}制限時間${T}秒。<br>{dir} で穴をえらび {a} でたたく。タッチは穴をタップ。`,
  create(api){
    const AW=600,cs=Math.min(540/C,160),AH=cs*R+150,ox=(AW-cs*C)/2,oy=110;const gu=TC2.gridUI(C,R,ox,oy,cs);
    const holes=Array.from({length:C*R},()=>({up:0,t:0,k:'m',hit:0}));let score=0,tm=0,sp0=0,miss=0,combo=0;
    function whack(G,i){const h=holes[i];if(h.up>.5&&!h.hit){h.hit=.4;if(h.k==='b'){score=Math.max(0,score-3);combo=0;TC2.sfx('ng')}else{const pt=h.k==='g'?5:1;combo++;score+=pt;TC2.tone(700+Math.min(combo,10)*40,.05,'square',.08);if(combo>=10)api.trophy('combo','10れんぞく')}}else{TC2.tone(200,.03,'triangle',.05)}}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#bfe3a0',init(){},
      step(G,dt){tm+=dt;sp0-=dt;if(sp0<=0){sp0=Math.max(.25,.9-tm/T*.5)/sp;const free=holes.map((h,i)=>h.up<=0&&!h.t?i:-1).filter(i=>i>=0);if(free.length){const i=free[Math.random()*free.length|0],r=Math.random();holes[i]={up:.01,t:Math.max(.5,1.2-tm/T*.6)/sp,k:r<bad?'b':gold&&r>.92?'g':'m',hit:0}}}
        holes.forEach(h=>{if(h.hit>0){h.hit-=dt;h.up=Math.max(0,h.up-dt*5);if(h.hit<=0){h.t=0;h.up=0;h.hit=0}return}if(h.t>0){h.up=Math.min(1,h.up+dt*7);h.t-=dt;if(h.t<=0){if(h.k!=='b'){combo=0;miss++}}}else if(h.up>0)h.up=Math.max(0,h.up-dt*6)});
        if(tm>=T){if(score>=30)api.trophy('30','30点');G.end(score,{title:`${score} 点`,lines:[['にがした',miss+' ひき']],coinDiv:2})}},
      draw(G,c){D.text(c,`${score} 点`,30,50,30,'#2b4a1c','left');D.text(c,`のこり ${Math.max(0,Math.ceil(T-tm))} 秒`,AW-30,50,26,'#2b4a1c','right');
        holes.forEach((h,i)=>{const x=ox+(i%C+.5)*cs,y=oy+((i/C|0)+.62)*cs,r=cs*.34;c.fillStyle='#6b4a2a';c.beginPath();c.ellipse(x,y,r,r*.36,0,0,7);c.fill();
          if(h.up>0){c.save();c.beginPath();c.rect(x-r*1.2,y-cs,r*2.4,cs);c.clip();const yy=y+r*.6-h.up*r*1.3;
            const body=h.k==='b'?'#f2f2f2':h.k==='g'?'#f5c23b':'#9a6b4a';c.fillStyle=body;D.rr(c,x-r*.62,yy-r*.5,r*1.24,r*1.6,r*.6);c.fill();
            if(h.k==='b'){c.fillStyle='#e2493f';c.beginPath();c.arc(x,yy-r*.25,r*.62,Math.PI,0);c.fill();c.fillStyle='#f2f2f2';c.fillRect(x-r*.38,yy-r*1.15,r*.2,r*.5);c.fillRect(x+r*.18,yy-r*1.15,r*.2,r*.5)}
            c.fillStyle='#222';const sh=h.hit>0;if(sh){c.lineWidth=3;c.strokeStyle='#222';[[-.25],[.25]].forEach(([ex])=>{c.beginPath();c.moveTo(x+ex*r-5,yy-5);c.lineTo(x+ex*r+5,yy+5);c.moveTo(x+ex*r+5,yy-5);c.lineTo(x+ex*r-5,yy+5);c.stroke()})}else{c.beginPath();c.arc(x-r*.25,yy,r*.08,0,7);c.arc(x+r*.25,yy,r*.08,0,7);c.fill()}
            c.fillStyle='#f2a0a0';c.beginPath();c.arc(x,yy+r*.22,r*.1,0,7);c.fill();c.restore()}
          c.fillStyle='#6b4a2a';c.beginPath();c.ellipse(x,y+r*.1,r*1.02,r*.22,0,0,Math.PI);c.fill()});
        if(TC2.dev!=='touch'){const x=ox+(gu.cx+.5)*cs,y=oy+(gu.cy+.62)*cs;D.ring(c,x,y-cs*.12,cs*.42,'#e9821c',4)}},
      tap(G,x,y){const q=Math.floor((x-ox)/cs),r=Math.floor((y-oy)/cs);if(q>=0&&r>=0&&q<C&&r<R){gu.cx=q;gu.cy=r;whack(G,r*C+q)}},
      btn(G,k){if(gu.move(k))return;if(k==='a')whack(G,gu.cy*C+gu.cx)},
      tpad:false,hints:[['dir','穴をえらぶ'],['a','たたく'],['start','ポーズ']]});
  }};
};
})();
