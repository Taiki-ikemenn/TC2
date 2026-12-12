/* アマゾン 6x6 */
(function(){
const D=TC2.draw,N=6;const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function rays(b,i){const o=[];const r=(i/N)|0,c=i%N;for(const [dr,dc] of DIRS){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<N&&cc>=0&&cc<N&&b[rr*N+cc]===-1){o.push(rr*N+cc);rr+=dr;cc+=dc}}return o}
function gen(s){const m=[];for(let i=0;i<N*N;i++){if(s.b[i]!==s.t)continue;for(const t of rays(s.b,i)){const b=s.b.slice();b[i]=-1;b[t]=s.t;for(const a of rays(b,t))m.push([i,t,a])}}return m}
function app(s,m){const b=s.b.slice();b[m[0]]=-1;b[m[1]]=s.t;b[m[2]]=9;return {b,t:1-s.t,n:s.n+1}}
function terr(b,p){// king-move distance territory
  const dist=q=>{const d=new Array(N*N).fill(99),qu=[];b.forEach((x,i)=>{if(x===q){d[i]=0;qu.push(i)}});while(qu.length){const i=qu.shift();for(const t of rays(b,i))if(d[t]>d[i]+1){d[t]=d[i]+1;qu.push(t)}}return d};
  const a=dist(p),o=dist(1-p);let v=0;for(let i=0;i<N*N;i++){if(b[i]!==-1)continue;if(a[i]<o[i])v++;else if(o[i]<a[i])v--}return v}
TC2.board('amazons',{
  colors:['#e9821c','#2f5fc4'],names:['オレンジ（先手）','ブルー'],depth:[1,1,1],
  help:'自分の番には、アマゾン（女王）をクイーンのように まっすぐ・ななめに何マスでも動かし、そのあと着いたところから同じ動きで矢を放ちます。矢が刺さったマスは二度と通れません。動けなくなった方の負け。<br>{dir} でえらび {a}：アマゾン → 行き先 → 矢を打つマス。',
  init(){const b=new Array(N*N).fill(-1);b[1]=1;b[4]=1;b[30+1]=0;b[30+4]=0;return {b,t:0,n:0}},turn:s=>s.t,legal(s){return gen(s)},apply:app,
  winner(s){return gen(s).length?null:1-s.t},
  evaluate(s,p){return terr(s.b,p)},
  ai(s,lv){const ms=gen(s);if(lv===1&&Math.random()<.5)return ms[Math.random()*ms.length|0];const sc=ms.map(m=>{const n=app(s,m);return [terr(n.b,s.t)+(lv===3?(rays(n.b,m[1]).length*.3):0)+Math.random()*(lv===1?3:.4),m]});sc.sort((a,b)=>b[0]-a[0]);return sc[0][1]},
  geom(v){TC2.gridFit(v,N,N,.05)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k,ui){const ms=gen(s);const sel=ui.sel;
    if(sel&&typeof sel==='object'){const m=ms.find(m=>m[0]===sel.f&&m[1]===sel.t&&m[2]===k);if(m){ui.sel=null;return m}return null}
    if(s.b[k]===s.t){ui.sel=k;return null}if(sel==null)return null;if(ms.some(m=>m[0]===sel&&m[1]===k)){ui.sel={f:sel,t:k};return null}return null},
  draw(c,s,v){const {bx,by,cs}=v;c.fillStyle='#e9e2d0';D.rr(c,bx-cs*.12,by-cs*.12,cs*N+cs*.24,cs*N+cs*.24,cs*.2);c.fill();
    for(let i=0;i<N*N;i++){c.fillStyle=((i%N)+((i/N)|0))%2?'#d9cdb0':'#f2ead6';c.fillRect(bx+(i%N)*cs,by+((i/N)|0)*cs,cs,cs)}
    const sel=v.sel;let b=s.b;let tg=[];if(typeof sel==='number')tg=[...new Set(v.legal.filter(m=>m[0]===sel).map(m=>m[1]))];
    if(sel&&typeof sel==='object'){b=s.b.slice();b[sel.f]=-1;b[sel.t]=s.t;tg=v.legal.filter(m=>m[0]===sel.f&&m[1]===sel.t).map(m=>m[2])}
    tg.forEach(i=>{c.fillStyle=sel&&typeof sel==='object'?'rgba(226,73,63,.35)':'rgba(233,130,28,.35)';c.beginPath();c.arc(bx+(i%N+.5)*cs,by+(((i/N)|0)+.5)*cs,cs*.14,0,7);c.fill()});
    for(let i=0;i<N*N;i++){const x=bx+(i%N+.5)*cs,y=by+(((i/N)|0)+.5)*cs;const p=b[i];
      if(p===9){c.fillStyle='#3a3d44';D.rr(c,x-cs*.36,y-cs*.36,cs*.72,cs*.72,cs*.12);c.fill();c.strokeStyle='#8a909b';c.lineWidth=2;c.beginPath();c.moveTo(x-cs*.2,y-cs*.2);c.lineTo(x+cs*.2,y+cs*.2);c.moveTo(x+cs*.2,y-cs*.2);c.lineTo(x-cs*.2,y+cs*.2);c.stroke()}
      else if(p>=0){c.fillStyle=p===0?'#e9821c':'#2f5fc4';c.beginPath();c.moveTo(x-cs*.3,y+cs*.32);c.lineTo(x-cs*.34,y-cs*.12);c.lineTo(x-cs*.18,y+cs*.02);c.lineTo(x,y-cs*.3);c.lineTo(x+cs*.18,y+cs*.02);c.lineTo(x+cs*.34,y-cs*.12);c.lineTo(x+cs*.3,y+cs*.32);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x-cs*.28,y+cs*.18,cs*.56,cs*.08)}
      if(i===sel||(sel&&typeof sel==='object'&&i===sel.t)){c.strokeStyle='#17191e';c.lineWidth=3;c.strokeRect(bx+(i%N)*cs+3,by+((i/N)|0)*cs+3,cs-6,cs-6)}}
    if(sel&&typeof sel==='object')D.text(c,'矢を打つマスをえらぶ',bx+cs*N/2,by-cs*.42,cs*.26,'#c0392b')}
});
})();
