/* さめがめ */
(function(){
const D=TC2.draw;const CO=['#e2493f','#3fa56a','#2f5fc4','#f5c23b','#9b6fd6'];
TC2.games.samegame={help:'同じ色が2つ以上つながっているところを選ぶと消えます。上の玉は下に落ち、空いた列は左につめます。一度にたくさん消すほど高得点（(n−2)²点）。全部消すとボーナス1000点。<br>{dir} でえらび {a} で消す。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const W=16,H=10,NC=4;let b,score=0,cur=0,over=false,fall={},pop=[];
  function reset(){b=[];for(let i=0;i<W*H;i++)b.push(Math.random()*NC|0);score=0;over=false}
  reset();
  const idx=(x,y)=>y*W+x;
  function group(i){const c=b[i];if(c<0||c==null)return [];const st=[i],seen=new Set([i]);while(st.length){const j=st.pop();const x=j%W,y=(j/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||nx>=W||ny<0||ny>=H)continue;const k=idx(nx,ny);if(!seen.has(k)&&b[k]===c){seen.add(k);st.push(k)}}}return [...seen]}
  function remove(i){if(over)return;const g=group(i);if(g.length<2){TC2.tone(200,.05,'triangle',.08);return}
    const now=performance.now();g.forEach(k=>{pop.push({x:k%W,y:(k/W)|0,c:b[k],t:now});b[k]=-1});score+=(g.length-2)**2;TC2.tone(440+Math.min(g.length,20)*30,.08,'sine',.14);if(g.length>=15)api.trophy('big','15個まとめて消した');
    // gravity
    for(let x=0;x<W;x++){let wy=H-1;for(let y=H-1;y>=0;y--){const v=b[idx(x,y)];if(v>=0){if(wy!==y){b[idx(x,wy)]=v;b[idx(x,y)]=-1;fall[idx(x,wy)]={dy:wy-y,t:now}}wy--}}}
    // shift columns left
    let wx=0;for(let x=0;x<W;x++){const empty=b[idx(x,H-1)]<0;if(!empty){if(wx!==x)for(let y=0;y<H;y++){b[idx(wx,y)]=b[idx(x,y)];b[idx(x,y)]=-1}wx++}}
    if(!anyMove()){over=true;const left=b.filter(v=>v>=0).length;if(!left){score+=1000;api.trophy('clear','全部消した！')}const nb=api.best(score,'high');TC2.addCoins(Math.min(60,Math.floor(score/40)),'さめがめ');if(score>=1000)api.win();
      api.after(700,()=>api.result({title:left?'もう消せません':'全消し！',win:left?null:true,lines:[['スコア',TC2.fmt(score)+(nb?'（ベスト）':'')],['のこり',left+'個']]}))}}
  function anyMove(){for(let i=0;i<W*H;i++){if(b[i]<0)continue;const x=i%W;if(x<W-1&&b[i+1]===b[i])return true;if(i+W<W*H&&b[i+W]===b[i])return true}return false}
  let geo={};C.cv.addEventListener('pointermove',e=>{const r=C.cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left-geo.x0)/geo.cs),y=Math.floor((e.clientY-r.top-geo.y0)/geo.cs);if(x>=0&&x<W&&y>=0&&y<H)cur=idx(x,y)});
  C.cv.addEventListener('pointerdown',e=>{const r=C.cv.getBoundingClientRect();const x=Math.floor((e.clientX-r.left-geo.x0)/geo.cs),y=Math.floor((e.clientY-r.top-geo.y0)/geo.cs);if(x>=0&&x<W&&y>=0&&y<H){cur=idx(x,y);remove(cur)}});
  api.loop((dt,t)=>{const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#f2efe8';ctx.fillRect(0,0,w,h);
    const cs=Math.min((w-4*R)/W,(h-10*R)/H);const x0=(w-cs*W)/2,y0=5*R+(h-10*R-cs*H)/2;geo={x0,y0,cs};const now=performance.now();
    const hl=new Set(TC2.dev!=='touch'||true?group(cur):[]);if(hl.size<2)hl.clear();
    for(let i=0;i<W*H;i++){const v=b[i];if(v<0)continue;const x=i%W,y=(i/W)|0;let oy=0;const f=fall[i];if(f){const k=Math.min(1,(now-f.t)/180);oy=-f.dy*cs*(1-k)*(1-k);if(k>=1)delete fall[i]}
      const px=x0+(x+.5)*cs,py=y0+(y+.5)*cs+oy;const r=cs*.43*(hl.has(i)?1.06:1);D.stone(ctx,px,py,r,CO[v],'#ffffff',false);if(hl.has(i)){ctx.strokeStyle='rgba(23,25,30,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,r,0,7);ctx.stroke()}}
    pop=pop.filter(p=>now-p.t<300);pop.forEach(p=>{const k=(now-p.t)/300;ctx.globalAlpha=1-k;D.stone(ctx,x0+(p.x+.5)*cs,y0+(p.y+.5)*cs,cs*.43*(1+k*.6),CO[p.c],'#fff',false);ctx.globalAlpha=1});
    if(TC2.dev!=='touch'){D.focusRect(ctx,x0+(cur%W)*cs,y0+((cur/W)|0)*cs,cs,cs,cs*.5,t)}
    api.hud(`<span>スコア <b>${TC2.fmt(score)}</b></span><span>えらんだ数 <b>${hl.size}</b></span><span>のこり <b>${b.filter(v=>v>=0).length}</b></span>`)});
  api.hints([['dir','えらぶ'],['a','消す'],['start','ポーズ']]);
  return {onBtn(k){const x=cur%W,y=(cur/W)|0;if(k==='left')cur=idx((x+W-1)%W,y);if(k==='right')cur=idx((x+1)%W,y);if(k==='up')cur=idx(x,(y+H-1)%H);if(k==='down')cur=idx(x,(y+1)%H);if(['left','right','up','down'].includes(k))TC2.sfx('move');if(k==='a')remove(cur)}};
}};
})();
