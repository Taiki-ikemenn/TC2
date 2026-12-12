/* パイプつなぎ */
(function(){
const D=TC2.draw;// connections bitmask: 1 up,2 right,4 down,8 left
const rotm=(m,k)=>{for(let i=0;i<k;i++)m=((m<<1)|(m>>3))&15;return m};
TC2.games.pipes={help:'タイルを回して、まんなかの水源からすべてのパイプに水を流します。全部つながって水が行き渡ったらクリア。<br>{dir} でえらび {a} で右に回す　{b} で左に回す。タッチはタップで回転。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const sv=api.load()||{lv:1};let lv=sv.lv,N,base,rot,src,done=false,anim={},cur=0,moves=0;
  function gen(){N=Math.min(10,4+Math.floor((lv-1)/2));base=new Array(N*N).fill(0);src=Math.floor(N/2)*N+Math.floor(N/2);const seen=new Set([src]),fr=[src];
    // randomized prim spanning tree
    while(fr.length){const i=fr[Math.random()*fr.length|0];const r=(i/N)|0,c=i%N;const nb=[[r-1,c,1,4],[r,c+1,2,8],[r+1,c,4,1],[r,c-1,8,2]].filter(([rr,cc])=>rr>=0&&rr<N&&cc>=0&&cc<N&&!seen.has(rr*N+cc));
      if(!nb.length){fr.splice(fr.indexOf(i),1);continue}const [rr,cc,a,b2]=nb[Math.random()*nb.length|0];const j=rr*N+cc;base[i]|=a;base[j]|=b2;seen.add(j);fr.push(j)}
    rot=base.map(()=>Math.random()*4|0);moves=0;done=false;cur=src}
  gen();
  const conn=i=>rotm(base[i],rot[i]);
  function wet(){const w=new Set([src]),st=[src];while(st.length){const i=st.pop();const r=(i/N)|0,c=i%N,m=conn(i);[[1,r-1,c,4],[2,r,c+1,8],[4,r+1,c,1],[8,r,c-1,2]].forEach(([bit,rr,cc,back])=>{if(!(m&bit)||rr<0||rr>=N||cc<0||cc>=N)return;const j=rr*N+cc;if(!w.has(j)&&(conn(j)&back)){w.add(j);st.push(j)}})}return w}
  function turn(i,d){if(done)return;rot[i]=(rot[i]+(d>0?1:3))%4;anim[i]={t:performance.now(),d};moves++;TC2.tone(520,.03,'triangle',.1);
    if(wet().size===N*N){done=true;TC2.sfx('win');api.win();api.best(lv,'high');TC2.addCoins(5+lv*2,'パイプ');if(lv===10)api.trophy('l10','レベル10クリア');lv++;api.save({lv});api.msg(`レベル ${lv-1} クリア！`,1400);api.after(1300,()=>{gen();api.msg(`レベル ${lv}`,1000)})}}
  let geo={};C.cv.addEventListener('pointerdown',e=>{const r=C.cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-geo.x0)/geo.cs),y=Math.floor((e.clientY-r.top-geo.y0)/geo.cs);if(x>=0&&x<N&&y>=0&&y<N){cur=y*N+x;turn(cur,1)}});
  api.loop((dt,t)=>{const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#1f2a3a';ctx.fillRect(0,0,w,h);const s=Math.min(w-4*R,h-10*R),cs=s/N,x0=(w-s)/2,y0=5*R+(h-10*R-s)/2;geo={x0,y0,cs};const W=wet();
    for(let i=0;i<N*N;i++){const x=x0+(i%N)*cs,y=y0+((i/N)|0)*cs;ctx.fillStyle='#27354a';D.rr(ctx,x+2,y+2,cs-4,cs-4,cs*.12);ctx.fill();
      let ang=rot[i]*Math.PI/2;const a=anim[i];if(a){const k=Math.min(1,(performance.now()-a.t)/120);ang-=(1-k)*a.d*Math.PI/2}
      ctx.save();ctx.translate(x+cs/2,y+cs/2);ctx.rotate(ang);const m=base[i];ctx.lineCap='round';
      for(const [col,wd] of [['#0e1622',cs*.32],[W.has(i)?'#4fb3e8':'#8a95a5',cs*.2]]){ctx.strokeStyle=col;ctx.lineWidth=wd;[[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]].forEach(([bit,dx,dy])=>{if(m&bit){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(dx*cs/2,dy*cs/2);ctx.stroke()}})}
      ctx.restore();if(i===src){D.stone(ctx,x+cs/2,y+cs/2,cs*.2,'#2f9ec4','#a8e0ff')}else if([1,2,4,8].includes(base[i])){ctx.fillStyle=W.has(i)?'#a8e0ff':'#5a6577';ctx.beginPath();ctx.arc(x+cs/2,y+cs/2,cs*.14,0,7);ctx.fill()}}
    if(TC2.dev!=='touch')D.focusRect(ctx,x0+(cur%N)*cs,y0+((cur/N)|0)*cs,cs,cs,cs*.15,t);
    api.hud(`<span>レベル <b>${lv}</b></span><span>水が届いた <b>${W.size}</b> / ${N*N}</span><span>回転 <b>${moves}</b></span>`)});
  api.hints([['dir','えらぶ'],['a','右に回す'],['b','左に回す']]);
  return {onBtn(k){const r=(cur/N)|0,c=cur%N;if(k==='left')cur=r*N+(c+N-1)%N;if(k==='right')cur=r*N+(c+1)%N;if(k==='up')cur=((r+N-1)%N)*N+c;if(k==='down')cur=((r+1)%N)*N+c;if(['left','right','up','down'].includes(k))TC2.sfx('move');if(k==='a')turn(cur,1);if(k==='b')turn(cur,-1)}};
}};
})();
