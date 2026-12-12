/* カラーフラッド */
(function(){
const D=TC2.draw;const CO=['#e2493f','#f5c23b','#3fa56a','#2f9ec4','#9b6fd6','#e9821c'];
TC2.games.floodit={help:'左上のマスから同じ色でつながっている部分が、えらんだ色にぬりかわります。決められた回数以内に、盤全体を1色にしたらクリア。<br>{dir} 左右で色をえらび {a} でぬる。タッチは色ボタンか盤のマスをタップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let N=12,b,moves,max,done=false,lv=1,pulse={};
  const bar=api.bar([]);
  async function setup(){const v=await api.choose('カラーフラッド','大きさを選んでください',[{label:'12×12',icon:'grid',sub:'22回まで',value:1},{label:'16×16',icon:'grid',sub:'28回まで',value:2},{label:'20×20',icon:'grid',sub:'34回まで',value:3}],{cols:3,noClose:true});lv=v||1;N=[0,12,16,20][lv];max=[0,22,28,34][lv];
    b=[];for(let i=0;i<N*N;i++)b.push(Math.random()*6|0);moves=0;done=false;setBar()}
  function setBar(){bar.set(CO.map((c,i)=>({label:`<span style="display:inline-block;width:1.6rem;height:1.6rem;border-radius:50%;background:${c};vertical-align:middle"></span>`,fn:()=>fill(i),first:i===0})))}
  function region(){const c=b[0],seen=new Set([0]),st=[0];while(st.length){const i=st.pop();const r=(i/N)|0,cc=i%N;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const rr=r+dr,c2=cc+dc;if(rr<0||rr>=N||c2<0||c2>=N)return;const j=rr*N+c2;if(!seen.has(j)&&b[j]===c){seen.add(j);st.push(j)}})}return seen}
  function fill(col){if(done||!b||col===b[0])return;const rg=region();const now=performance.now();rg.forEach(i=>{b[i]=col;pulse[i]=now});moves++;TC2.tone(400+col*80,.06,'sine',.12);
    if(region().size===N*N){done=true;api.win();TC2.sfx('win');api.best(moves,'low');api.trophy('c'+lv,['','12×12をクリア','16×16をクリア','20×20をクリア'][lv]);api.after(500,()=>api.result({title:'クリア！',win:true,coins:10+lv*10,coinWhy:'カラーフラッド',lines:[['回数',`${moves} / ${max}`]]}))}
    else if(moves>=max){done=true;TC2.sfx('lose');api.after(500,()=>api.result({title:'回数オーバー',win:false,sub:`のこり ${N*N-region().size} マス`}))}}
  let geo={};C.cv.addEventListener('pointerdown',e=>{if(!b)return;const r=C.cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-geo.x0)/geo.cs),y=Math.floor((e.clientY-r.top-geo.y0)/geo.cs);if(x>=0&&x<N&&y>=0&&y<N)fill(b[y*N+x])});
  api.loop(()=>{const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#eef1f5';ctx.fillRect(0,0,w,h);if(!b)return;
    const s=Math.min(w-4*R,h-15*R),cs=s/N,x0=(w-s)/2,y0=5*R+(h-15*R-s)/2;geo={x0,y0,cs};const now=performance.now();const rg=region();
    for(let i=0;i<N*N;i++){const x=x0+(i%N)*cs,y=y0+((i/N)|0)*cs;const p=pulse[i]?Math.max(0,1-(now-pulse[i])/300):0;ctx.fillStyle=CO[b[i]];ctx.fillRect(x-.5,y-.5,cs+1,cs+1);if(p){ctx.fillStyle=`rgba(255,255,255,${p*.45})`;ctx.fillRect(x,y,cs,cs)}}
    ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.strokeRect(x0-2,y0-2,s+4,s+4);
    api.hud(`<span>回数 <b>${moves}</b> / ${max}</span><span>ぬれた範囲 <b>${Math.round(rg.size/(N*N)*100)}</b>%</span>`)});
  api.hints([['dir','色をえらぶ'],['a','ぬる']]);setup();
  return {onBtn(k){bar.onBtn(k)}};
}};
})();
