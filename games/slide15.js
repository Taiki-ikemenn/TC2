/* 15パズル */
(function(){
const D=TC2.draw;
TC2.games.slide15={help:'あいているマスのとなりのタイルをすべらせて、1から15の順に並べます。<br>{dir} でタイルを動かす（あいているマスに向かって押す）。タッチは動かしたいタイルをタップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let N=4,b,moves=0,t0=0,done=false,anim={};
  async function setup(){const v=await api.choose('15パズル','大きさを選んでください',[{label:'3×3',icon:'grid',sub:'かんたん',value:3},{label:'4×4',icon:'grid',sub:'ふつう',value:4},{label:'5×5',icon:'grid',sub:'むずかしい',value:5}],{cols:3,first:1,noClose:true});N=v||4;
    b=[...Array(N*N).keys()].map(i=>(i+1)%(N*N));let e=N*N-1,last=-1;for(let k=0;k<N*N*40;k++){const nb=nbrs(e).filter(x=>x!==last);const p=nb[Math.random()*nb.length|0];b[e]=b[p];b[p]=0;last=e;e=p}
    moves=0;t0=performance.now();done=false}
  const nbrs=e=>{const r=(e/N)|0,c=e%N,o=[];if(r>0)o.push(e-N);if(r<N-1)o.push(e+N);if(c>0)o.push(e-1);if(c<N-1)o.push(e+1);return o};
  function slide(i){if(done||!b)return;const e=b.indexOf(0);
    // allow sliding a whole row/col
    const re=(e/N)|0,ce=e%N,ri=(i/N)|0,ci=i%N;if(i===e||(re!==ri&&ce!==ci)){TC2.sfx('err');return}
    const step=re===ri?(ci>ce?1:-1):(ri>re?N:-N);let cur=e;while(cur!==i){const nx=cur+step;b[cur]=b[nx];anim[cur]={from:nx,t:performance.now()};b[nx]=0;cur=nx;moves++}
    TC2.tone(500,.03,'triangle',.12);check()}
  function check(){if(b.every((v,i)=>v===(i+1)%(N*N))){done=true;const sec=Math.round((performance.now()-t0)/1000);api.win();const nb=api.best(moves,'low');api.trophy('c'+N,`${N}×${N}をクリア`);
    api.after(500,()=>api.result({title:'そろった！',win:true,coins:N*10,coinWhy:'クリア',lines:[['手数',moves+(nb?'（ベスト）':'')],['タイム',`${sec/60|0}:${String(sec%60).padStart(2,'0')}`]]}))}}
  let geo={};C.cv.addEventListener('pointerdown',e=>{if(!b)return;const r=C.cv.getBoundingClientRect(),x=e.clientX-r.left-geo.x0,y=e.clientY-r.top-geo.y0;const c=Math.floor(x/geo.cs),rr=Math.floor(y/geo.cs);if(c>=0&&c<N&&rr>=0&&rr<N)slide(rr*N+c)});
  api.loop(()=>{const w=C.w,h=C.h;ctx.clearRect(0,0,w,h);const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e6d6bd');g.addColorStop(1,'#d4bf9e');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);if(!b)return;
    const s=Math.min(w*.9,h-11*TC2.rem());const x0=(w-s)/2,y0=(h-s)/2+TC2.rem();const cs=s/N;geo={x0,y0,cs};
    ctx.fillStyle='rgba(0,0,0,.15)';D.rr(ctx,x0-cs*.08+4,y0-cs*.08+10,s+cs*.16,s+cs*.16,cs*.15);ctx.fill();D.wood(ctx,x0-cs*.08,y0-cs*.08,s+cs*.16,s+cs*.16,'#7a4c24','#5c3618',cs*.15);
    for(let i=0;i<N*N;i++){const v=b[i];if(!v)continue;let x=x0+(i%N)*cs,y=y0+((i/N)|0)*cs;const a=anim[i];if(a){const k=Math.min(1,(performance.now()-a.t)/110);x+=((a.from%N)-(i%N))*cs*(1-k);y+=(((a.from/N)|0)-((i/N)|0))*cs*(1-k)}
      const ok=v===i+1;ctx.fillStyle='rgba(0,0,0,.25)';D.rr(ctx,x+cs*.05,y+cs*.08,cs*.9,cs*.9,cs*.12);ctx.fill();D.wood(ctx,x+cs*.05,y+cs*.04,cs*.9,cs*.9,ok?'#f2cf8f':'#e6b877','#d29f5a',cs*.12);
      D.text(ctx,String(v),x+cs/2,y+cs/2,cs*.42,ok?'#3e2410':'#5a3412',undefined,700)}
    api.hud(`<span>手数 <b>${moves}</b></span><span>タイム <b>${Math.round((performance.now()-t0)/1000)}</b> 秒</span>`)});
  api.hints([['dir','タイルを動かす'],['start','ポーズ']]);setup();
  return {onBtn(k){if(!b)return;const e=b.indexOf(0),r=(e/N)|0,c=e%N;// press direction = tile moves that way
    if(k==='left'&&c<N-1)slide(e+1);if(k==='right'&&c>0)slide(e-1);if(k==='up'&&r<N-1)slide(e+N);if(k==='down'&&r>0)slide(e-N)}};
}};
})();
