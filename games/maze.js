/* めいろ */
(function(){
const D=TC2.draw;
TC2.games.maze={help:'スタート（左上）からゴールの旗まで進みます。ステージが進むと迷路が大きくなります。星を全部とるとボーナス。<br>{dir} で移動（押しっぱなしで進み続ける）。タッチはスワイプかパッド。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const sv=api.load()||{lv:1};let lv=sv.lv,W,H,walls,p,stars,got,t0,moveT=0,trail=[],done=false;
  function gen(){W=6+lv*2;H=Math.round(W*.62);walls=new Array(W*H).fill(15);const seen=new Set([0]),st=[0];
    while(st.length){const i=st[st.length-1];const x=i%W,y=(i/W)|0;const nb=[[x,y-1,1,4],[x+1,y,2,8],[x,y+1,4,1],[x-1,y,8,2]].filter(([a,b])=>a>=0&&a<W&&b>=0&&b<H&&!seen.has(b*W+a));
      if(!nb.length){st.pop();continue}const [a,b,m1,m2]=nb[Math.random()*nb.length|0];const j=b*W+a;walls[i]&=~m1;walls[j]&=~m2;seen.add(j);st.push(j)}
    p=0;stars=new Set();while(stars.size<3){const k=1+Math.floor(Math.random()*(W*H-2));stars.add(k)}got=0;t0=performance.now();trail=[0];done=false}
  gen();
  function move(d){if(done)return;const x=p%W,y=(p/W)|0;const bit={up:1,right:2,down:4,left:8}[d];if(walls[p]&bit){return}p=p+({up:-W,right:1,down:W,left:-1}[d]);trail.push(p);if(trail.length>400)trail.shift();TC2.tone(700,.02,'sine',.05);
    if(stars.has(p)){stars.delete(p);got++;TC2.sfx('coin')}
    if(p===W*H-1){done=true;const sec=Math.round((performance.now()-t0)/1000);TC2.sfx('win');api.win();TC2.addCoins(5+lv*2+got*2,'めいろ');api.best(lv,'high');if(lv===10)api.trophy('l10','レベル10');if(got===3)api.trophy('star','星を3つとってゴール');lv++;api.save({lv});
      api.msg(`ゴール！ ${sec}秒　次はレベル ${lv}`,1500);api.after(1500,gen)}}
  api.tpad({dpad:true,btns:[]});
  let sx,sy;C.cv.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});C.cv.addEventListener('pointermove',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>geo.cs*.7){move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));sx=e.clientX;sy=e.clientY}});C.cv.addEventListener('pointerup',()=>sx=null);
  let geo={cs:20};
  api.loop((dt,t)=>{for(const d of ['up','down','left','right'])if(api.held(d)){moveT+=dt;if(moveT>.12){moveT=0;move(d)}}
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#eef3e6';ctx.fillRect(0,0,w,h);const cs=Math.min((w-4*R)/W,(h-(TC2.dev==='touch'?20:10)*R)/H);const x0=(w-cs*W)/2,y0=5*R;geo={cs};
    ctx.fillStyle='#fffdf8';ctx.fillRect(x0,y0,cs*W,cs*H);
    ctx.strokeStyle='rgba(233,130,28,.35)';ctx.lineWidth=cs*.25;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();trail.forEach((i,k)=>{const x=x0+(i%W+.5)*cs,y=y0+(((i/W)|0)+.5)*cs;k?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();
    ctx.strokeStyle='#2b4a1c';ctx.lineWidth=Math.max(2,cs*.12);ctx.beginPath();for(let i=0;i<W*H;i++){const x=x0+(i%W)*cs,y=y0+((i/W)|0)*cs,m=walls[i];if(m&1){ctx.moveTo(x,y);ctx.lineTo(x+cs,y)}if(m&8){ctx.moveTo(x,y);ctx.lineTo(x,y+cs)}if(i%W===W-1&&m&2){ctx.moveTo(x+cs,y);ctx.lineTo(x+cs,y+cs)}if(((i/W)|0)===H-1&&m&4){ctx.moveTo(x,y+cs);ctx.lineTo(x+cs,y+cs)}}ctx.stroke();
    stars.forEach(i=>{const x=x0+(i%W+.5)*cs,y=y0+(((i/W)|0)+.5)*cs;ctx.fillStyle='#f5c23b';ctx.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?cs*.14:cs*.32;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.fill()});
    const gx=x0+(W-.5)*cs,gy=y0+(H-.5)*cs;ctx.strokeStyle='#2b2f3a';ctx.lineWidth=cs*.06;ctx.beginPath();ctx.moveTo(gx-cs*.15,gy+cs*.3);ctx.lineTo(gx-cs*.15,gy-cs*.3);ctx.stroke();ctx.fillStyle='#e2493f';ctx.beginPath();ctx.moveTo(gx-cs*.15,gy-cs*.3);ctx.lineTo(gx+cs*.25,gy-cs*.17);ctx.lineTo(gx-cs*.15,gy-cs*.04);ctx.fill();
    D.stone(ctx,x0+(p%W+.5)*cs,y0+(((p/W)|0)+.5)*cs,cs*.3,'#2f5fc4','#8fb5ff');
    api.hud(`<span>レベル <b>${lv}</b></span><span>星 <b>${got}</b> / 3</span><span>タイム <b>${Math.round((performance.now()-t0)/1000)}</b></span>`)});
  api.hints([['dir','移動'],['start','ポーズ']]);
  return {onBtn(k){if(['up','down','left','right'].includes(k)){moveT=-.1;move(k)}}};
}};
})();
