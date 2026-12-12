/* ティーコ 5x5 */
(function(){
const D=TC2.draw,N=5;
function win(b,p){for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(b[r*N+c]!==p)continue;
  for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let k=1;while(k<4){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=N||cc<0||cc>=N||b[rr*N+cc]!==p)break;k++}if(k===4)return true}
  if(r<N-1&&c<N-1&&b[r*N+c+1]===p&&b[(r+1)*N+c]===p&&b[(r+1)*N+c+1]===p)return true}return false}
function gen(s){const p=s.t,m=[];if(s.h[p]>0){for(let i=0;i<N*N;i++)if(s.b[i]===-1)m.push([-1,i]);return m}
  for(let i=0;i<N*N;i++){if(s.b[i]!==p)continue;const r=(i/N)|0,c=i%N;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;if(s.b[rr*N+cc]===-1)m.push([i,rr*N+cc])}}return m}
TC2.board('teeko',{
  colors:['#2b2f3a','#c0392b'],names:['黒（先手）','赤'],depth:[2,3,5],noise1:40,
  help:'おたがい4つのコマを交互に置き、置き終わったら、となり（ななめも）の空いたマスへ1つずつ動かします。たて・よこ・ななめに4つ並べるか、2×2の正方形を作ったら勝ち。<br>{dir} でえらび {a}。動かすときはコマ→行き先。',
  init(){return {b:new Array(N*N).fill(-1),h:[4,4],t:0,n:0,w:null}},turn:s=>s.t,legal:gen,
  apply(s,m){const b=s.b.slice(),h=s.h.slice(),p=s.t;if(m[0]<0)h[p]--;else b[m[0]]=-1;b[m[1]]=p;return {b,h,t:1-p,n:s.n+1,w:win(b,p)?p:null}},
  winner(s){if(s.w!=null)return s.w;return s.n>=160?'draw':null},
  evaluate(s,p){let v=0;const pts=q=>{const o=[];s.b.forEach((x,i)=>{if(x===q)o.push([(i/N)|0,i%N])});return o};const spread=q=>{const a=pts(q);let d=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)d+=Math.max(Math.abs(a[i][0]-a[j][0]),Math.abs(a[i][1]-a[j][1]));return d};
    v=spread(1-p)-spread(p);s.b.forEach((x,i)=>{const r=(i/N)|0,c=i%N;const ctr=2-Math.max(Math.abs(r-2),Math.abs(c-2));if(x===p)v+=ctr;if(x===1-p)v-=ctr});return v},
  geom(v){TC2.gridFit(v,N,N,.06)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k,ui){const ms=gen(s);if(s.h[s.t]>0)return ms.find(m=>m[1]===k)||null;if(s.b[k]===s.t){ui.sel=k;return null}if(ui.sel==null)return null;return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null},
  score:(s,p)=>s.h[p]?'手 '+s.h[p]:'',
  draw(c,s,v){const {bx,by,cs}=v;c.fillStyle='rgba(255,252,244,.85)';D.rr(c,bx-cs*.2,by-cs*.2,cs*(N+.4),cs*(N+.4),cs*.25);c.fill();
    c.strokeStyle='rgba(43,47,58,.3)';c.lineWidth=2;for(let i=0;i<N;i++){c.beginPath();c.moveTo(bx+cs/2,by+(i+.5)*cs);c.lineTo(bx+(N-.5)*cs,by+(i+.5)*cs);c.moveTo(bx+(i+.5)*cs,by+cs/2);c.lineTo(bx+(i+.5)*cs,by+(N-.5)*cs);c.stroke()}
    for(let i=0;i<N*N;i++){const x=bx+(i%N+.5)*cs,y=by+(((i/N)|0)+.5)*cs;c.fillStyle='rgba(43,47,58,.25)';c.beginPath();c.arc(x,y,cs*.08,0,7);c.fill();const p=s.b[i];if(p>=0)D.stone(c,x,y,cs*.36,p===0?'#22252b':'#c0392b',p===0?'#5a5f6a':'#ff7a6b');
      if(i===v.sel){c.strokeStyle='#e9821c';c.lineWidth=4;c.beginPath();c.arc(x,y,cs*.42,0,7);c.stroke()}}
    if(typeof v.sel==='number')v.legal.filter(m=>m[0]===v.sel).forEach(m=>{c.fillStyle='rgba(233,130,28,.45)';c.beginPath();c.arc(bx+(m[1]%N+.5)*cs,by+(((m[1]/N)|0)+.5)*cs,cs*.12,0,7);c.fill()})}
});
})();
