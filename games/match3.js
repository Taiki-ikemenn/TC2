/* ジュエルそろえ（3つそろえ） */
(function(){
const D=TC2.draw;const CO=['#e2493f','#f5c23b','#3fa56a','#2f9ec4','#9b6fd6','#e9821c'];
TC2.games.match3={help:'となりどうしの宝石を入れかえて、同じ色を3つ以上たて・よこに並べると消えます。連鎖するとボーナス。60秒でどれだけ点を取れるか。<br>{dir} でえらび {a} で選択 → 入れかえたい方向を押す。タッチはスワイプ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const N=8;let b=[],cur=27,sel=-1,score=0,time=60,busy=false,done=false,pops=[],fall={},combo=0,started=false;
  const rnd=()=>Math.random()*6|0;
  function fill(){b=[];for(let i=0;i<N*N;i++){let c;do{c=rnd()}while((i%N>=2&&b[i-1]===c&&b[i-2]===c)||(i>=2*N&&b[i-N]===c&&b[i-2*N]===c));b.push(c)}}
  fill();
  function matches(){const m=new Set();for(let r=0;r<N;r++)for(let c=0;c<N-2;c++){const i=r*N+c;if(b[i]>=0&&b[i]===b[i+1]&&b[i]===b[i+2]){m.add(i);m.add(i+1);m.add(i+2)}}
    for(let c=0;c<N;c++)for(let r=0;r<N-2;r++){const i=r*N+c;if(b[i]>=0&&b[i]===b[i+N]&&b[i]===b[i+2*N]){m.add(i);m.add(i+N);m.add(i+2*N)}}return m}
  function swap(a,c){[b[a],b[c]]=[b[c],b[a]]}
  function tryswap(a,d){if(busy||done)return;const r=(a/N)|0,c=a%N;const t=d==='left'&&c>0?a-1:d==='right'&&c<N-1?a+1:d==='up'&&r>0?a-N:d==='down'&&r<N-1?a+N:-1;if(t<0)return;if(!started)started=true;
    swap(a,t);if(!matches().size){swap(a,t);TC2.tone(200,.06,'triangle',.1);return}combo=0;resolve();sel=-1;cur=t}
  function resolve(){const m=matches();if(!m.size){busy=false;if(!hasMove()){api.msg('動かせる宝石がないのでシャッフル',1200);fill()}return}busy=true;combo++;
    const now=performance.now();m.forEach(i=>{pops.push({i,c:b[i],t:now});b[i]=-1});score+=m.size*10*combo;TC2.tone(500+combo*90,.08,'sine',.14);if(combo>=4)api.trophy('chain4','4連鎖');
    api.after(180,()=>{for(let c=0;c<N;c++){let w=N-1;for(let r=N-1;r>=0;r--){const i=r*N+c;if(b[i]>=0){if(w!==r){b[w*N+c]=b[i];b[i]=-1;fall[w*N+c]={d:w-r,t:performance.now()}}w--}}for(let r=w;r>=0;r--){b[r*N+c]=rnd();fall[r*N+c]={d:w+1,t:performance.now()}}}api.after(200,resolve)})}
  function hasMove(){for(let i=0;i<N*N;i++)for(const t of [i+1,i+N]){if(t>=N*N||(t===i+1&&i%N===N-1))continue;swap(i,t);const ok=matches().size>0;swap(i,t);if(ok)return true}return false}
  let geo={},ps=null;const cellAt=e=>{const r=C.cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-geo.x0)/geo.cs),y=Math.floor((e.clientY-r.top-geo.y0)/geo.cs);return x>=0&&x<N&&y>=0&&y<N?y*N+x:-1};
  C.cv.addEventListener('pointerdown',e=>{const i=cellAt(e);if(i<0)return;ps={i,x:e.clientX,y:e.clientY};cur=i});
  C.cv.addEventListener('pointerup',e=>{if(!ps)return;const dx=e.clientX-ps.x,dy=e.clientY-ps.y;if(Math.max(Math.abs(dx),Math.abs(dy))>18)tryswap(ps.i,Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));else{if(sel>=0&&sel!==ps.i){const d=ps.i-sel;const dir=d===1?'right':d===-1?'left':d===N?'down':d===-N?'up':null;if(dir){tryswap(sel,dir);ps=null;return}}sel=ps.i}ps=null});
  api.loop((dt,t)=>{if(started&&!done&&dt){time-=dt;if(time<=0){time=0;done=true;const nb=api.best(score,'high');if(score>=1500)api.win();TC2.addCoins(Math.min(60,Math.floor(score/100)),'ジュエル');api.after(400,()=>api.result({title:`${TC2.fmt(score)} 点`,win:score>=1500?true:null,lines:[['スコア',TC2.fmt(score)+(nb?'（ベスト）':'')]]}))}}
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a2342');g.addColorStop(1,'#1a1630');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const s=Math.min(w-4*R,h-10*R),cs=s/N,x0=(w-s)/2,y0=5*R+(h-10*R-s)/2;geo={x0,y0,cs};const now=performance.now();
    ctx.fillStyle='rgba(255,255,255,.05)';D.rr(ctx,x0-6,y0-6,s+12,s+12,14);ctx.fill();
    for(let i=0;i<N*N;i++){const v=b[i];if(v<0)continue;let oy=0;const f=fall[i];if(f){const k=Math.min(1,(now-f.t)/200);oy=-f.d*cs*(1-k);if(k>=1)delete fall[i]}const x=x0+(i%N+.5)*cs,y=y0+(((i/N)|0)+.5)*cs+oy;gem(x,y,cs*.4,v,i===sel)}
    pops=pops.filter(p=>now-p.t<250);pops.forEach(p=>{const k=(now-p.t)/250;ctx.globalAlpha=1-k;gem(x0+(p.i%N+.5)*cs,y0+(((p.i/N)|0)+.5)*cs,cs*.4*(1+k*.5),p.c,false);ctx.globalAlpha=1});
    if(TC2.dev!=='touch')D.focusRect(ctx,x0+(cur%N)*cs,y0+((cur/N)|0)*cs,cs,cs,cs*.2,t);
    if(!started)D.text(ctx,'入れかえるとスタート',w/2,y0-R*1.2,R*1.2,'#d8d2ee');
    api.hud(`<span>スコア <b>${TC2.fmt(score)}</b></span><span>のこり <b>${Math.ceil(time)}</b> 秒</span>`)});
  function gem(x,y,r,v,hl){ctx.save();ctx.translate(x,y);ctx.fillStyle=CO[v];ctx.beginPath();const sides=[3,4,5,6,8,4][v];for(let k=0;k<sides;k++){const a=-Math.PI/2+k*Math.PI*2/sides+(v===5?Math.PI/4:0);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.arc(-r*.25,-r*.3,r*.22,0,7);ctx.fill();if(hl){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke()}ctx.restore()}
  api.hints([['dir','えらぶ／入れかえる'],['a','選択'],['b','選択をやめる']]);
  return {onBtn(k){if(['left','right','up','down'].includes(k)){if(sel>=0){tryswap(sel,k);sel=-1}else{const r=(cur/N)|0,c=cur%N;if(k==='left')cur=r*N+(c+N-1)%N;if(k==='right')cur=r*N+(c+1)%N;if(k==='up')cur=((r+N-1)%N)*N+c;if(k==='down')cur=((r+1)%N)*N+c;TC2.sfx('move')}}if(k==='a'){sel=sel===cur?-1:cur;TC2.sfx('pop')}if(k==='b')sel=-1}};
}};
})();
