/* もぐらたたき */
(function(){
const D=TC2.draw;
TC2.games.mole={help:'30秒の間に、穴から出てきたもぐらをたたきます。金色のもぐらは3点。ヘルメットのもぐらは2回たたく。爆弾をたたくと減点。<br>{dir} で穴をえらび {a} でたたく。タッチは直接タップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const N=9;let holes=Array.from({length:N},()=>({s:0,t:0,k:'n',hp:1,up:0,hit:0})),score=0,time=30,cur=4,started=false,done=false,combo=0,spawn=0,hammer={i:-1,t:0};
  function pop(){const free=holes.map((h,i)=>h.s===0?i:-1).filter(i=>i>=0);if(!free.length)return;const i=free[Math.random()*free.length|0];const r=Math.random();const h=holes[i];
    h.k=r<.1?'g':r<.22?'h':r<.32?'b':'n';h.hp=h.k==='h'?2:1;h.s=1;h.t=0;h.up=Math.max(.55,1.25-(30-time)*.02)}
  function whack(i){if(done)return;if(!started){started=true;api.msg(null)}hammer={i,t:performance.now()};const h=holes[i];
    if(h.s===1&&h.t>.08){if(h.k==='b'){score=Math.max(0,score-5);combo=0;TC2.sfx('boom');h.s=0;return}h.hp--;if(h.hp>0){TC2.tone(300,.05,'square',.1);return}
      const pts=h.k==='g'?3:1;combo++;score+=pts+(combo>=5?1:0);h.s=2;h.hit=performance.now();TC2.tone(h.k==='g'?1200:700+Math.min(combo,10)*30,.06,'square',.1);TC2.noise(.05,.12,0,2000)}
    else{combo=0;TC2.tone(180,.04,'triangle',.06)}}
  let geo=[];C.cv.addEventListener('pointerdown',e=>{const r=C.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;geo.forEach((g,i)=>{if(Math.hypot(x-g.x,(y-g.y)*1.4)<g.r*1.3){cur=i;whack(i)}})});
  api.msg('どれかの穴をたたくとスタート');
  api.loop((dt,t)=>{if(started&&!done&&dt){time-=dt;spawn-=dt;if(spawn<=0){pop();if(time<15&&Math.random()<.5)pop();spawn=Math.max(.35,.9-(30-time)*.02)}
      holes.forEach(h=>{if(h.s===1){h.t+=dt;if(h.t>h.up){h.s=0;if(h.k!=='b')combo=0}}else if(h.s===2&&performance.now()-h.hit>260)h.s=0});
      if(time<=0){time=0;done=true;const nb=api.best(score,'high');if(score>=30)api.trophy('s30','30点');if(score>=50)api.trophy('s50','50点');if(score>=20)api.win();TC2.addCoins(Math.min(40,Math.floor(score/2)),'もぐらたたき');
        api.after(500,()=>api.result({title:`${score} 点`,win:score>=20?true:null,lines:[['スコア',score+(nb?'（ベスト）':'')]]}))}}
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bfe3f5');g.addColorStop(.25,'#9ccf7a');g.addColorStop(1,'#7cb85a');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const s=Math.min(w/3.4,(h-8*R)/3.2);const ox=w/2-s,oy=6*R+(h-8*R-s*3)/2+s*.5;geo=[];
    for(let i=0;i<N;i++){const x=ox+(i%3)*s,y=oy+((i/3)|0)*s,r=s*.32;geo.push({x,y,r});const hh=holes[i];
      ctx.fillStyle='#4a2f1c';ctx.beginPath();ctx.ellipse(x,y,r,r*.42,0,0,7);ctx.fill();
      ctx.save();ctx.beginPath();ctx.rect(x-r*1.2,y-r*2.2,r*2.4,r*2.2);ctx.clip();
      if(hh.s){const k=hh.s===2?Math.max(0,1-(performance.now()-hh.hit)/260):Math.min(1,hh.t/.1)*(hh.t>hh.up-.1?Math.max(0,(hh.up-hh.t)/.1):1);const my=y-r*1.1*k+r*.2;
        if(hh.k==='b'){ctx.fillStyle='#2b2f3a';ctx.beginPath();ctx.arc(x,my-r*.2,r*.55,0,7);ctx.fill();ctx.strokeStyle='#c98a2c';ctx.lineWidth=r*.08;ctx.beginPath();ctx.moveTo(x+r*.3,my-r*.65);ctx.quadraticCurveTo(x+r*.5,my-r*.95,x+r*.7,my-r*.85);ctx.stroke();ctx.fillStyle='#ffb347';ctx.beginPath();ctx.arc(x+r*.72,my-r*.86,r*.1,0,7);ctx.fill()}
        else{ctx.fillStyle=hh.k==='g'?'#e8b44a':'#8a5a3a';ctx.beginPath();ctx.moveTo(x-r*.7,y+r);ctx.lineTo(x-r*.7,my);ctx.arc(x,my,r*.7,Math.PI,0);ctx.lineTo(x+r*.7,y+r);ctx.fill();
          if(hh.k==='h'&&hh.hp>1){ctx.fillStyle='#e2493f';ctx.beginPath();ctx.arc(x,my-r*.05,r*.72,Math.PI,0);ctx.fill();ctx.fillRect(x-r*.85,my-r*.08,r*1.7,r*.12)}
          const sq=hh.s===2;ctx.fillStyle='#111';if(sq){ctx.strokeStyle='#111';ctx.lineWidth=r*.06;[[-1],[1]].forEach(([a])=>{ctx.beginPath();ctx.moveTo(x+a*r*.3-r*.08,my+r*.05);ctx.lineTo(x+a*r*.3+r*.08,my+r*.2);ctx.moveTo(x+a*r*.3+r*.08,my+r*.05);ctx.lineTo(x+a*r*.3-r*.08,my+r*.2);ctx.stroke()})}
          else{ctx.beginPath();ctx.arc(x-r*.28,my+r*.12,r*.07,0,7);ctx.arc(x+r*.28,my+r*.12,r*.07,0,7);ctx.fill()}ctx.fillStyle='#f2a6a6';ctx.beginPath();ctx.ellipse(x,my+r*.32,r*.16,r*.11,0,0,7);ctx.fill()}}
      ctx.restore();ctx.fillStyle='#5d3a22';ctx.beginPath();ctx.ellipse(x,y+r*.05,r,r*.28,0,0,Math.PI);ctx.fill();
      if(TC2.dev!=='touch'&&i===cur){ctx.strokeStyle='#e9821c';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y,r*1.15,r*.55,0,0,7);ctx.stroke()}
      if(hammer.i===i&&performance.now()-hammer.t<150){ctx.save();ctx.translate(x+r*.5,y-r*1.2);ctx.rotate(-.5+(performance.now()-hammer.t)/150*.8);ctx.fillStyle='#c98a4a';ctx.fillRect(-r*.06,0,r*.12,r*.9);ctx.fillStyle='#e2493f';D.rr(ctx,-r*.4,-r*.25,r*.8,r*.4,r*.1);ctx.fill();ctx.restore()}}
    api.hud(`<span>のこり <b>${Math.ceil(time)}</b> 秒</span><span>スコア <b>${score}</b></span>${combo>=5?`<span>コンボ <b>${combo}</b></span>`:''}`)});
  api.hints([['dir','えらぶ'],['a','たたく']]);
  return {onBtn(k){const x=cur%3,y=(cur/3)|0;if(k==='left')cur=y*3+(x+2)%3;if(k==='right')cur=y*3+(x+1)%3;if(k==='up')cur=((y+2)%3)*3+x;if(k==='down')cur=((y+1)%3)*3+x;if(k==='a')whack(cur)}};
}};
})();
