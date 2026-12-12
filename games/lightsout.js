/* ライツアウト */
(function(){
const D=TC2.draw;
TC2.games.lightsout={help:'マスを押すと、そのマスと上下左右のマスのライトが切り替わります。全部消せたらクリア。ステージが進むと盤が大きくなります。<br>{dir} でえらび {a} で押す。{y} でステージをやりなおす。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const sv=api.load()||{stage:1};let stage=sv.stage||1,N,b,start,cur=0,moves=0,flash={};
  function setup(){N=stage<5?4:stage<12?5:6;b=new Array(N*N).fill(0);const k=Math.min(N*N-2,3+stage);const used=new Set();while(used.size<k){used.add(Math.random()*N*N|0)}used.forEach(i=>tog(i,true));if(b.every(x=>!x))tog(0,true);start=b.slice();moves=0;cur=Math.floor(N*N/2)}
  function tog(i,silent){const r=(i/N)|0,c=i%N;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N){b[rr*N+cc]^=1;if(!silent)flash[rr*N+cc]=performance.now()}})}
  function press(i){tog(i);moves++;TC2.tone(b[i]?880:520,.05,'sine',.12);if(b.every(x=>!x)){TC2.sfx('win');api.win();if(stage===5)api.trophy('st5','ステージ5クリア');if(stage===15)api.trophy('st15','ステージ15クリア');
      api.best(stage,'high');TC2.addCoins(5+Math.floor(stage/3)*2,'ステージ'+stage);api.msg(`ステージ ${stage} クリア！`,1400);stage++;api.save({stage});api.after(900,setup)}}
  setup();
  let geo={};C.cv.addEventListener('pointerdown',e=>{const r=C.cv.getBoundingClientRect(),x=e.clientX-r.left-geo.x0,y=e.clientY-r.top-geo.y0;const c=Math.floor(x/geo.cs),rr=Math.floor(y/geo.cs);if(c>=0&&c<N&&rr>=0&&rr<N){cur=rr*N+c;press(cur)}});
  api.loop((dt,t)=>{const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#1a2036';ctx.fillRect(0,0,w,h);
    const s=Math.min(w*.9,h-11*R),x0=(w-s)/2,y0=(h-s)/2+R,cs=s/N;geo={x0,y0,cs};
    for(let i=0;i<N*N;i++){const x=x0+(i%N)*cs,y=y0+((i/N)|0)*cs,on=b[i];const f=flash[i]?Math.max(0,1-(performance.now()-flash[i])/250):0;
      if(on){ctx.save();ctx.shadowColor='rgba(255,211,77,.7)';ctx.shadowBlur=cs*.4;ctx.fillStyle='#ffd34d';D.rr(ctx,x+cs*.08,y+cs*.08,cs*.84,cs*.84,cs*.16);ctx.fill();ctx.restore();ctx.fillStyle='rgba(255,255,255,.35)';D.rr(ctx,x+cs*.18,y+cs*.14,cs*.64,cs*.14,cs*.07);ctx.fill()}
      else{ctx.fillStyle='#2c3550';D.rr(ctx,x+cs*.08,y+cs*.08,cs*.84,cs*.84,cs*.16);ctx.fill()}
      if(f){ctx.fillStyle=`rgba(255,255,255,${f*.4})`;D.rr(ctx,x+cs*.08,y+cs*.08,cs*.84,cs*.84,cs*.16);ctx.fill()}}
    if(TC2.dev!=='touch')D.focusRect(ctx,x0+(cur%N)*cs,y0+((cur/N)|0)*cs,cs,cs,cs*.18,t);
    api.hud(`<span>ステージ <b>${stage}</b></span><span>手数 <b>${moves}</b></span><span>のこり <b>${b.filter(x=>x).length}</b></span>`)});
  api.hints([['dir','えらぶ'],['a','押す'],['y','やりなおし']]);
  return {onBtn(k){const r=(cur/N)|0,c=cur%N;if(k==='left')cur=r*N+(c+N-1)%N;if(k==='right')cur=r*N+(c+1)%N;if(k==='up')cur=((r+N-1)%N)*N+c;if(k==='down')cur=((r+1)%N)*N+c;
    if(['left','right','up','down'].includes(k))TC2.sfx('move');if(k==='a')press(cur);if(k==='y'){b=start.slice();moves=0;TC2.sfx('back')}}};
}};
})();
