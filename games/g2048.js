/* 2048 */
(function(){
const D=TC2.draw;
const COL={0:'#cdc1b4',2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e',4096:'#3c3a32'};
TC2.games.g2048={help:'{dir} でタイルを全部すべらせます。同じ数字がぶつかると合体。2048のタイルを作ったらクリア（そのまま続けてもOK）。タッチはスワイプ。{x} で1手もどす（1回だけ）。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const N=4;
  let sv=api.load();let b=sv&&sv.b?sv.b:new Array(16).fill(0),score=sv?sv.score:0,won=sv?sv.won:false,over=false,prev=null,anim=[],spawnT={};
  function add(){const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(!e.length)return;const i=e[Math.random()*e.length|0];b[i]=Math.random()<.9?2:4;spawnT[i]=performance.now()}
  if(!sv||!sv.b){add();add()}
  function line(idx){const vals=idx.map(i=>b[i]).filter(v=>v);const out=[],from=[];let gain=0;
    for(let k=0;k<vals.length;k++){if(vals[k]===vals[k+1]){out.push(vals[k]*2);gain+=vals[k]*2;k++}else out.push(vals[k])}
    while(out.length<N)out.push(0);return {out,gain}}
  function move(d){if(over)return;const before=b.join();const pb=b.slice(),ps=score;let gain=0,merged=[];
    for(let k=0;k<N;k++){let idx=[];for(let j=0;j<N;j++){if(d==='left')idx.push(k*N+j);if(d==='right')idx.push(k*N+N-1-j);if(d==='up')idx.push(j*N+k);if(d==='down')idx.push((N-1-j)*N+k)}
      const r=line(idx);idx.forEach((i,j)=>{if(r.out[j]&&r.out[j]!==b[i]&&r.out[j]>Math.max(...idx.map(q=>pb[q])) )merged.push(i);b[i]=r.out[j]});gain+=r.gain}
    if(b.join()===before){TC2.tone(200,.04,'sine',.06);return}
    prev={b:pb,score:ps};score+=gain;add();TC2.tone(gain?520+Math.log2(gain+1)*30:360,.05,'sine',.12);
    const mx=Math.max(...b);if(mx>=2048&&!won){won=true;api.trophy('2048','2048を作った');TC2.sfx('win');api.msg('2048達成！ そのまま続けられます',2500);TC2.addCoins(60,'2048')}
    if(mx>=512)api.trophy('512','512を作った');if(mx>=1024)api.trophy('1024','1024を作った');
    if(!canMove()){over=true;const nb=api.best(score,'high');api.clearSave();TC2.addCoins(Math.min(50,Math.floor(score/400)),'2048');api.after(600,()=>api.result({title:'ゲームオーバー',sub:'もう動かせません',win:null,lines:[['スコア',TC2.fmt(score)+(nb?'（ベスト）':'')],['最大タイル',mx]]}))}
    else api.save({b,score,won})}
  function canMove(){if(b.includes(0))return true;for(let i=0;i<16;i++){if(i%N<N-1&&b[i]===b[i+1])return true;if(i<12&&b[i]===b[i+N])return true}return false}
  let sx=null,sy=null;C.cv.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});C.cv.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))});
  api.loop(()=>{const w=C.w,h=C.h;ctx.clearRect(0,0,w,h);ctx.fillStyle='#faf8ef';ctx.fillRect(0,0,w,h);
    const s=Math.min(w*.9,h-11*TC2.rem()),x0=(w-s)/2,y0=(h-s)/2+TC2.rem()*1.2,g=s*.03,cs=(s-g*5)/4;
    ctx.fillStyle='#bbada0';D.rr(ctx,x0,y0,s,s,s*.03);ctx.fill();
    for(let i=0;i<16;i++){const v=b[i];const x=x0+g+(i%N)*(cs+g),y=y0+g+((i/N)|0)*(cs+g);let k=1;if(spawnT[i]){k=Math.min(1,(performance.now()-spawnT[i])/150)}
      ctx.fillStyle=COL[0];D.rr(ctx,x,y,cs,cs,cs*.06);ctx.fill();if(!v)continue;
      ctx.save();ctx.translate(x+cs/2,y+cs/2);ctx.scale(k,k);ctx.fillStyle=COL[v]||'#3c3a32';D.rr(ctx,-cs/2,-cs/2,cs,cs,cs*.06);ctx.fill();
      D.text(ctx,String(v),0,0,cs*(v<100?.42:v<1000?.34:.27),v<=4?'#776e65':'#f9f6f2');ctx.restore()}
    api.hud(`<span>スコア <b>${TC2.fmt(score)}</b></span><span>ベスト <b>${TC2.fmt((TC2.user.stats.g2048||{}).best||0)}</b></span>`);
  });
  api.hints([['dir','すべらせる'],['x','1手もどす'],['start','ポーズ']]);
  return {onBtn(k){if(['up','down','left','right'].includes(k))move(k);if(k==='x'&&prev&&!over){b=prev.b;score=prev.score;prev=null;TC2.sfx('back');api.save({b,score,won})}}};
}};
})();
