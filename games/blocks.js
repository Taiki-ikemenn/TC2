/* ブロックつみ（落ちものパズル） */
(function(){
const D=TC2.draw,W=10,H=20;
const SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
const CO={I:'#4fb3e8',O:'#f5c23b',T:'#9b6fd6',S:'#3fa56a',Z:'#e2493f',J:'#2f5fc4',L:'#e9821c'};
const rot=(cells,k,size)=>{let c=cells;for(let i=0;i<k;i++)c=c.map(([x,y])=>[size-1-y,x]);return c};
TC2.games.blocks={help:'落ちてくるブロックを動かして回し、横一列をうめると消えます。たくさん同時に消すほど高得点。積み上がって出られなくなったら終わり。<br>{dir} 左右で移動・下ではやく落とす・上で回転　{a} 右回転　{b} 左回転　{x} 一気に落とす　{y} ホールド',
create(api){
  const C=api.canvas(),ctx=C.ctx;let grid,bag=[],cur,next,hold=null,canHold=true,score=0,lines=0,level=1,dropT=0,over=false,lockT=0,clearing=null,das={l:0,r:0};
  function nb(){if(!bag.length)bag=TC2.shuffle(Object.keys(SH));return bag.pop()}
  function spawn(k){cur={k,r:0,x:3,y:k==='I'?-1:0};canHold=true;if(hit(cur)){over=true;end()}}
  function cells(p){const size=p.k==='I'?4:3;return (p.k==='O'?SH.O:rot(SH[p.k],p.r,size)).map(([x,y])=>[x+p.x,y+p.y])}
  function hit(p){return cells(p).some(([x,y])=>x<0||x>=W||y>=H||(y>=0&&grid[y*W+x]))}
  function tryMove(dx,dy,dr){const n={...cur,x:cur.x+dx,y:cur.y+dy,r:(cur.r+dr+4)%4};
    if(dr){for(const [kx,ky] of [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0]]){const t={...n,x:n.x+kx,y:n.y+ky};if(!hit(t)){cur=t;lockT=0;TC2.tone(700,.03,'sine',.08);return true}}return false}
    if(!hit(n)){cur=n;if(dx)lockT=0;return true}return false}
  function lock(){cells(cur).forEach(([x,y])=>{if(y>=0)grid[y*W+x]=cur.k});TC2.tone(260,.05,'triangle',.15);
    const full=[];for(let y=0;y<H;y++)if([...Array(W).keys()].every(x=>grid[y*W+x]))full.push(y);
    if(full.length){clearing={rows:full,t:performance.now()};TC2.tone(600+full.length*120,.15,'square',.08);const pts=[0,100,300,500,800][full.length]*level;score+=pts;lines+=full.length;
      if(full.length===4)api.trophy('tetra','4列まとめて消した');level=1+Math.floor(lines/10);if(lines>=40)api.trophy('l40','40ライン');
      api.after(220,()=>{for(const y of full){grid.splice(y*W,W);grid.unshift(...new Array(W).fill(null))}clearing=null;spawn(next);next=nb()});cur=null}
    else{spawn(next);next=nb()}}
  function hardDrop(){if(!cur)return;let d=0;while(tryMove(0,1,0))d++;score+=d*2;lock();TC2.noise(.06,.1,0,1500)}
  function doHold(){if(!cur||!canHold)return;const k=cur.k;if(hold){spawn(hold)}else{spawn(next);next=nb()}hold=k;canHold=false;TC2.sfx('pop')}
  function reset(){grid=new Array(W*H).fill(null);bag=[];score=0;lines=0;level=1;hold=null;over=false;next=nb();spawn(nb())}
  function end(){const nb2=api.best(score,'high');TC2.sfx('lose');TC2.addCoins(Math.min(60,Math.floor(score/500)),'ブロックつみ');api.after(700,()=>api.result({title:'ゲームオーバー',win:null,lines:[['スコア',TC2.fmt(score)+(nb2?'（ベスト）':'')],['ライン',lines],['レベル',level]]}))}
  reset();api.tpad({dpad:true,btns:['a','x','y'],labels:['回転','落とす','ホールド']});
  api.loop((dt,t)=>{if(over)return draw(t);if(cur&&dt){const sp=Math.max(.05,.8-(level-1)*.07);dropT+=dt*(api.held('down')?12:1);
      // auto-repeat horizontal
      for(const [k,dx] of [['left',-1],['right',1]]){if(api.held(k)){das[k[0]]+=dt;if(das[k[0]]>.17){das[k[0]]-=.05;tryMove(dx,0,0)}}else das[k[0]]=0}
      if(dropT>=sp){dropT=0;if(!tryMove(0,1,0)){lockT+=sp;if(lockT>=.45||api.held('down'))lock()}else if(api.held('down'))score++}}
    draw(t)});
  function draw(t){const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#1d2433';ctx.fillRect(0,0,w,h);
    const cs=Math.floor(Math.min((h-9*R)/H,(w-30*R)/W));const bw=cs*W,bh=cs*H,x0=(w-bw)/2,y0=(h-bh)/2+R;
    ctx.fillStyle='#263049';ctx.fillRect(x0,y0,bw,bh);ctx.strokeStyle='rgba(255,255,255,.04)';for(let x=1;x<W;x++){ctx.beginPath();ctx.moveTo(x0+x*cs,y0);ctx.lineTo(x0+x*cs,y0+bh);ctx.stroke()}
    const blk=(x,y,col,a=1)=>{ctx.globalAlpha=a;ctx.fillStyle=col;D.rr(ctx,x+1,y+1,cs-2,cs-2,cs*.15);ctx.fill();ctx.fillStyle='rgba(255,255,255,.3)';D.rr(ctx,x+cs*.15,y+cs*.12,cs*.7,cs*.18,cs*.09);ctx.fill();ctx.globalAlpha=1};
    for(let i=0;i<W*H;i++){const k=grid[i];if(!k)continue;const y=(i/W)|0;let a=1;if(clearing&&clearing.rows.includes(y))a=.3+.7*Math.abs(Math.sin((performance.now()-clearing.t)/30));blk(x0+(i%W)*cs,y0+y*cs,over?'#5a6070':CO[k],a)}
    if(cur){let g={...cur};while(!hit({...g,y:g.y+1}))g.y++;cells(g).forEach(([x,y])=>{if(y>=0){ctx.strokeStyle=CO[cur.k];ctx.globalAlpha=.5;ctx.lineWidth=2;D.rr(ctx,x0+x*cs+3,y0+y*cs+3,cs-6,cs-6,cs*.15);ctx.stroke();ctx.globalAlpha=1}});
      cells(cur).forEach(([x,y])=>{if(y>=0)blk(x0+x*cs,y0+y*cs,CO[cur.k])})}
    const mini=(k,x,y,label)=>{D.text(ctx,label,x+cs*2,y-cs*.5,cs*.6,'rgba(255,255,255,.6)',undefined,500);ctx.fillStyle='rgba(255,255,255,.06)';D.rr(ctx,x,y,cs*4,cs*3,cs*.3);ctx.fill();if(!k)return;const s=cs*.7;const cc=SH[k];const minx=Math.min(...cc.map(c=>c[0])),maxx=Math.max(...cc.map(c=>c[0])),miny=Math.min(...cc.map(c=>c[1])),maxy=Math.max(...cc.map(c=>c[1]));
      cc.forEach(([a,b])=>{ctx.fillStyle=CO[k];D.rr(ctx,x+cs*2+(a-minx-(maxx-minx+1)/2)*s+1,y+cs*1.5+(b-miny-(maxy-miny+1)/2)*s+1,s-2,s-2,s*.15);ctx.fill()})};
    mini(next,x0+bw+cs,y0+cs,'NEXT');mini(hold,x0-cs*5,y0+cs,'HOLD');
    const st=[['スコア',TC2.fmt(score)],['ライン',lines],['レベル',level]];st.forEach(([a,b],i)=>{D.text(ctx,a,x0+bw+cs*3,y0+cs*(6+i*2.2),cs*.5,'rgba(255,255,255,.55)',undefined,500);D.text(ctx,String(b),x0+bw+cs*3,y0+cs*(7+i*2.2),cs*.8,'#fff')});
    if(over){ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(x0,y0,bw,bh)}}
  api.hints([['dir','移動'],['a','回転'],['x','一気に落とす'],['y','ホールド'],['start','ポーズ']]);
  return {onBtn(k){if(over||!cur)return;if(k==='left')tryMove(-1,0,0);if(k==='right')tryMove(1,0,0);if(k==='a'||k==='up')tryMove(0,0,1);if(k==='b')tryMove(0,0,-1);if(k==='x')hardDrop();if(k==='y')doHold()}};
}};
})();
