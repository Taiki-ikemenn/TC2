/* ミニチェス（5x5 ガードナー） */
(function(){
const D=TC2.draw,N=5;const V={k:0,q:900,r:500,b:320,n:300,p:100};
// piece: {p:0|1,k:'k'|'q'|'r'|'b'|'n'|'p'} p0 = white bottom
function gen(s){const b=s.b,p=s.t,m=[];const add=(f,t)=>{const x=b[t];if(x&&x.p===p)return false;m.push([f,t]);return !x};
  for(let i=0;i<25;i++){const x=b[i];if(!x||x.p!==p)continue;const r=(i/N)|0,c=i%N;const on=(rr,cc)=>rr>=0&&rr<N&&cc>=0&&cc<N;
    const slide=ds=>ds.forEach(([dr,dc])=>{let rr=r+dr,cc=c+dc;while(on(rr,cc)){if(!add(i,rr*N+cc))break;rr+=dr;cc+=dc}});
    const step=ds=>ds.forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(on(rr,cc))add(i,rr*N+cc)});
    const O=[[1,0],[-1,0],[0,1],[0,-1]],X=[[1,1],[1,-1],[-1,1],[-1,-1]];
    if(x.k==='r')slide(O);if(x.k==='b')slide(X);if(x.k==='q')slide([...O,...X]);if(x.k==='k')step([...O,...X]);if(x.k==='n')step([[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]);
    if(x.k==='p'){const d=p===0?-1:1,rr=r+d;if(on(rr,c)&&!b[rr*N+c])m.push([i,rr*N+c]);for(const dc of [-1,1])if(on(rr,c+dc)){const t=b[rr*N+c+dc];if(t&&t.p!==p)m.push([i,rr*N+c+dc])}}}
  return m}
TC2.board('minichess',{
  colors:['#f4f1ea','#2b2f3a'],names:['白（先手）','黒'],depth:[2,3,4],noise1:120,noise2:8,
  help:'5×5の小さなチェス。キング・クイーン・ルーク・ビショップ・ナイト・ポーンの動きはふつうのチェスと同じ（ポーンは1マスずつ、最初の2マス進みはなし。奥まで行くとクイーンに）。相手のキングを取ったら勝ち。<br>{dir} でえらび {a} でコマ→行き先。',
  init(){const b=new Array(25).fill(null);const back='rnbqk';for(let c=0;c<5;c++){b[c]={p:1,k:back[c]};b[5+c]={p:1,k:'p'};b[15+c]={p:0,k:'p'};b[20+c]={p:0,k:back[c]}}return {b,t:0,n:0,w:null}},turn:s=>s.t,legal:gen,
  apply(s,m){const b=s.b.slice();const x=Object.assign({},b[m[0]]);const cap=b[m[1]];b[m[0]]=null;const r=(m[1]/N)|0;if(x.k==='p'&&(r===0||r===4))x.k='q';b[m[1]]=x;return {b,t:1-s.t,n:s.n+1,w:cap&&cap.k==='k'?s.t:null,cap:!!cap}},
  winner(s){if(s.w!=null)return s.w;if(!gen(s).length||s.n>=160)return 'draw';return null},
  evaluate(s,p){let v=0;s.b.forEach((x,i)=>{if(!x)return;let w=V[x.k];const r=(i/N)|0,c=i%N;if(x.k==='p')w+=(x.p===0?4-r:r)*12;if(x.k==='n'||x.k==='b')w+=(2-Math.abs(c-2))*6;v+=x.p===p?w:-w});return v},
  order(s,ms){return ms.slice().sort((a,b)=>(s.b[b[1]]?V[s.b[b[1]].k]+(s.b[b[1]].k==='k'?1e5:0):0)-(s.b[a[1]]?V[s.b[a[1]].k]+(s.b[a[1]].k==='k'?1e5:0):0))},
  sound(s){TC2.sfx(s.cap?'hit':'place')},
  geom(v){TC2.gridFit(v,N,N,.05)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k,ui){const ms=gen(s);const x=s.b[k];if(x&&x.p===s.t){ui.sel=k;return null}if(ui.sel==null)return null;return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null},
  draw(c,s,v){const {bx,by,cs}=v;D.wood(c,bx-cs*.15,by-cs*.15,cs*N+cs*.3,cs*N+cs*.3,'#5b3a22','#3e2715',cs*.2);
    for(let i=0;i<25;i++){c.fillStyle=((i%N)+((i/N)|0))%2?'#b58863':'#f0d9b5';c.fillRect(bx+(i%N)*cs,by+((i/N)|0)*cs,cs,cs)}
    if(v.sel!=null)v.legal.filter(m=>m[0]===v.sel).forEach(m=>{c.fillStyle=s.b[m[1]]?'rgba(226,73,63,.45)':'rgba(233,130,28,.45)';c.beginPath();c.arc(bx+(m[1]%N+.5)*cs,by+(((m[1]/N)|0)+.5)*cs,cs*(s.b[m[1]]?.45:.15),0,7);c.fill()});
    if(v.last){[v.last[0],v.last[1]].forEach(i=>{c.fillStyle='rgba(245,194,59,.35)';c.fillRect(bx+(i%N)*cs,by+((i/N)|0)*cs,cs,cs)})}
    s.b.forEach((x,i)=>{if(!x)return;drawPiece(c,bx+(i%N+.5)*cs,by+(((i/N)|0)+.5)*cs,cs*.8,x);if(i===v.sel){c.strokeStyle='#e9821c';c.lineWidth=4;c.strokeRect(bx+(i%N)*cs+3,by+((i/N)|0)*cs+3,cs-6,cs-6)}})}
});
function drawPiece(c,x,y,s,pc){const f=pc.p===0?'#fbf8f0':'#2a2d33',st=pc.p===0?'#3a3d44':'#0e0f12',u=s/10;c.save();c.translate(x,y);c.fillStyle=f;c.strokeStyle=st;c.lineWidth=u*.5;c.lineJoin='round';
  const base=()=>{c.beginPath();c.moveTo(-3.2*u,4.2*u);c.lineTo(3.2*u,4.2*u);c.lineTo(2.6*u,3*u);c.lineTo(-2.6*u,3*u);c.closePath();c.fill();c.stroke()};
  const body=(w1,w2,top)=>{c.beginPath();c.moveTo(-w2*u,3*u);c.lineTo(-w1*u,top*u);c.lineTo(w1*u,top*u);c.lineTo(w2*u,3*u);c.closePath();c.fill();c.stroke()};
  if(pc.k==='p'){body(.9,2,0);c.beginPath();c.arc(0,-1.2*u,1.6*u,0,7);c.fill();c.stroke()}
  if(pc.k==='r'){body(1.8,2.3,-2.6);c.beginPath();c.moveTo(-2.4*u,-2.6*u);c.lineTo(-2.4*u,-4.2*u);c.lineTo(-1.3*u,-4.2*u);c.lineTo(-1.3*u,-3.4*u);c.lineTo(-.4*u,-3.4*u);c.lineTo(-.4*u,-4.2*u);c.lineTo(.4*u,-4.2*u);c.lineTo(.4*u,-3.4*u);c.lineTo(1.3*u,-3.4*u);c.lineTo(1.3*u,-4.2*u);c.lineTo(2.4*u,-4.2*u);c.lineTo(2.4*u,-2.6*u);c.closePath();c.fill();c.stroke()}
  if(pc.k==='b'){body(.8,2,-.5);c.beginPath();c.ellipse(0,-2*u,1.6*u,2.3*u,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(.2*u,-3.2*u);c.lineTo(-.8*u,-1.6*u);c.stroke();c.beginPath();c.arc(0,-4.6*u,.5*u,0,7);c.fill();c.stroke()}
  if(pc.k==='n'){c.beginPath();c.moveTo(-2.2*u,3*u);c.lineTo(-1.6*u,-.5*u);c.lineTo(-2.6*u,-1.5*u);c.lineTo(-.6*u,-4.2*u);c.lineTo(1*u,-4.2*u);c.lineTo(2.6*u,-1*u);c.lineTo(2.2*u,3*u);c.closePath();c.fill();c.stroke();c.fillStyle=st;c.beginPath();c.arc(.1*u,-2.6*u,.35*u,0,7);c.fill()}
  if(pc.k==='q'){body(1.2,2.3,-1.5);c.beginPath();c.moveTo(-2.6*u,-1.5*u);[-2.6,-1.3,0,1.3,2.6].forEach((xx,i)=>{c.lineTo(xx*u,(i%2?-2.6:-4.2)*u)});c.lineTo(2.6*u,-1.5*u);c.closePath();c.fill();c.stroke()}
  if(pc.k==='k'){body(1.3,2.3,-1.6);c.beginPath();c.ellipse(0,-2.2*u,2*u,1*u,0,0,7);c.fill();c.stroke();c.lineWidth=u*.7;c.beginPath();c.moveTo(0,-3*u);c.lineTo(0,-5*u);c.moveTo(-.9*u,-4.1*u);c.lineTo(.9*u,-4.1*u);c.stroke()}
  base();c.restore()}
})();
