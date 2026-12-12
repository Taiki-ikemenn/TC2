/* ピクロス（お絵かきロジック） */
(function(){
const D=TC2.draw;
const clue=a=>{const o=[];let n=0;a.forEach(v=>{if(v)n++;else if(n){o.push(n);n=0}});if(n)o.push(n);return o.length?o:[0]};
TC2.games.nonogram={help:'上と左の数字は、その列・行にぬりつぶすマスが何個続くかを表しています（数字が2つなら、間に1マス以上あく）。全部の数字に合うようにぬったらクリア。<br>{dir} でマス　{a} ぬる　{x} バツ印（ぬらない印）　{y} 消す。タッチは「バツ」モードを切り替えられます。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let N=5,sol,g,cur=0,done=false,t0=performance.now(),mode=0,drag=null;const sv=api.load()||{lv:1};
  const bar=api.bar([]);function setBar(){bar.set([{label:mode?'バツ モード':'ぬる モード',icon:mode?'x':'edit',fn:()=>{mode=1-mode;setBar()},first:true}])}
  async function setup(){const v=await api.choose('ピクロス','大きさを選んでください',[{label:'5×5',icon:'grid',sub:'かんたん',value:5},{label:'10×10',icon:'grid',sub:'ふつう',value:10},{label:'15×15',icon:'grid',sub:'むずかしい',value:15}],{cols:3,noClose:true});N=v||5;
    const r=Math.random;sol=[];// blobby picture: random walk fill
    for(let i=0;i<N*N;i++)sol.push(0);let x=N>>1,y=N>>1;const target=Math.floor(N*N*(.45+r()*.15));let k=0,guard=0;while(k<target&&guard++<N*N*30){if(!sol[y*N+x]){sol[y*N+x]=1;k++}const d=Math.floor(r()*4);x=Math.max(0,Math.min(N-1,x+[1,-1,0,0][d]));y=Math.max(0,Math.min(N-1,y+[0,0,1,-1][d]))}
    for(let i=0;i<N*N;i++)if(r()<.06)sol[i]^=1;g=new Array(N*N).fill(0);done=false;t0=performance.now();cur=0;if(TC2.dev==='touch')setBar()}
  const rows=()=>[...Array(N).keys()].map(r=>clue(sol.slice(r*N,r*N+N))),cols=()=>[...Array(N).keys()].map(c=>clue([...Array(N).keys()].map(r=>sol[r*N+c])));
  function check(){const R=rows(),Cc=cols();for(let r=0;r<N;r++)if(clue(g.slice(r*N,r*N+N).map(v=>v===1?1:0)).join()!==R[r].join())return;for(let c=0;c<N;c++)if(clue([...Array(N).keys()].map(r=>g[r*N+c]===1?1:0)).join()!==Cc[c].join())return;
    done=true;const sec=Math.round((performance.now()-t0)/1000);api.win();api.trophy('n'+N,`${N}×${N}をクリア`);TC2.sfx('win');api.after(500,()=>api.result({title:'できあがり！',win:true,coins:N*3,coinWhy:'ピクロス',lines:[['タイム',`${sec/60|0}分${sec%60}秒`]]}))}
  function set(i,v){if(done)return;g[i]=g[i]===v?0:v;TC2.tone(v===1?600:400,.03,'sine',.08);check()}
  let geo={};const hit=e=>{const r=C.cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-geo.x0)/geo.cs),y=Math.floor((e.clientY-r.top-geo.y0)/geo.cs);return x>=0&&x<N&&y>=0&&y<N?y*N+x:-1};
  C.cv.addEventListener('pointerdown',e=>{if(!g)return;const i=hit(e);if(i<0)return;cur=i;const v=mode||e.button===2?2:1;drag={v:g[i]===v?0:v};g[i]=drag.v;TC2.tone(500,.03,'sine',.08);check()});
  C.cv.addEventListener('pointermove',e=>{if(!drag||!g)return;const i=hit(e);if(i>=0&&g[i]!==drag.v){g[i]=drag.v;cur=i;check()}});addEventListener('pointerup',()=>drag=null);C.cv.addEventListener('contextmenu',e=>e.preventDefault());
  api.loop((dt,t)=>{const w=C.w,h=C.h,Rm=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#f3efe7';ctx.fillRect(0,0,w,h);if(!g)return;
    const R=rows(),Cc=cols();const mr=Math.max(...R.map(x=>x.length)),mc=Math.max(...Cc.map(x=>x.length));
    const cs=Math.min((w-4*Rm)/(N+mr*.62),(h-10*Rm)/(N+mc*.62));const x0=(w-cs*(N+mr*.62))/2+mr*.62*cs,y0=5*Rm+(h-10*Rm-cs*(N+mc*.62))/2+mc*.62*cs;geo={x0,y0,cs};
    const cr=(cur/N)|0,cc=cur%N;
    ctx.fillStyle='rgba(233,130,28,.1)';ctx.fillRect(x0-mr*.62*cs,y0+cr*cs,mr*.62*cs+N*cs,cs);ctx.fillRect(x0+cc*cs,y0-mc*.62*cs,cs,mc*.62*cs+N*cs);
    R.forEach((a,r)=>a.forEach((n,k)=>D.text(ctx,String(n),x0-(a.length-k-.5)*cs*.62,y0+(r+.5)*cs,cs*.42,'#2b2f3a',undefined,500)));
    Cc.forEach((a,c)=>a.forEach((n,k)=>D.text(ctx,String(n),x0+(c+.5)*cs,y0-(a.length-k-.5)*cs*.62,cs*.42,'#2b2f3a',undefined,500)));
    ctx.fillStyle='#fffdf8';ctx.fillRect(x0,y0,N*cs,N*cs);
    for(let i=0;i<N*N;i++){const x=x0+(i%N)*cs,y=y0+((i/N)|0)*cs;if(g[i]===1){ctx.fillStyle=done?'#2f5fc4':'#2b2f3a';ctx.fillRect(x+1,y+1,cs-2,cs-2)}if(g[i]===2){ctx.strokeStyle='#d2483c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+cs*.3,y+cs*.3);ctx.lineTo(x+cs*.7,y+cs*.7);ctx.moveTo(x+cs*.7,y+cs*.3);ctx.lineTo(x+cs*.3,y+cs*.7);ctx.stroke()}}
    for(let k=0;k<=N;k++){ctx.strokeStyle='#2b2f3a';ctx.lineWidth=k%5===0?2.2:.7;ctx.beginPath();ctx.moveTo(x0+k*cs,y0);ctx.lineTo(x0+k*cs,y0+N*cs);ctx.moveTo(x0,y0+k*cs);ctx.lineTo(x0+N*cs,y0+k*cs);ctx.stroke()}
    if(TC2.dev!=='touch'&&!done){ctx.strokeStyle='#e9821c';ctx.lineWidth=3;ctx.strokeRect(x0+cc*cs+1,y0+cr*cs+1,cs-2,cs-2)}
    api.hud(`<span>${N}×${N}</span><span>タイム <b>${Math.round((performance.now()-t0)/1000)}</b> 秒</span>`)});
  api.hints([['dir','マス'],['a','ぬる'],['x','バツ'],['y','消す']]);setup();
  return {onBtn(k){if(!g)return;const r=(cur/N)|0,c=cur%N;if(k==='left')cur=r*N+(c+N-1)%N;if(k==='right')cur=r*N+(c+1)%N;if(k==='up')cur=((r+N-1)%N)*N+c;if(k==='down')cur=((r+1)%N)*N+c;
    if(['left','right','up','down'].includes(k)){TC2.sfx('move');if(api.held('a'))g[cur]=1}if(k==='a')set(cur,1);if(k==='x')set(cur,2);if(k==='y'){g[cur]=0}}};
}};
})();
