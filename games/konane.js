/* コナネ 6x6 */
(function(){
const D=TC2.draw,N=6;
function gen(s){const b=s.b,p=s.t,m=[];
  if(s.n===0){[0,7,14,21,28,35].forEach(i=>{if(b[i]===p)m.push(['r',i])});[5,10,15,20,25,30].forEach(i=>{if(b[i]===p)m.push(['r',i])});return m}
  if(s.n===1){const e=b.indexOf(-1);const r=(e/N)|0,c=e%N;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&b[rr*N+cc]===p)m.push(['r',rr*N+cc])});return m}
  for(let i=0;i<N*N;i++){if(b[i]!==p)continue;const r=(i/N)|0,c=i%N;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){let rr=r,cc=c;while(true){const r1=rr+dr,c1=cc+dc,r2=rr+2*dr,c2=cc+2*dc;if(r2<0||r2>=N||c2<0||c2>=N)break;if(b[r1*N+c1]!==1-p||b[r2*N+c2]!==-1)break;m.push([i,r2*N+c2]);rr=r2;cc=c2}}}return m}
TC2.board('konane',{
  colors:['#22252b','#efece4'],names:['黒（先手）','白'],depth:[2,3,5],noise1:5,
  help:'ハワイのゲーム。盤はうめつくされた状態から始まり、最初に黒が真ん中か角の自分のコマを1つ取り、白がそのとなりのコマを取ります。そのあとは、たて・よこにとなりの相手コマを飛びこえて取ります。同じ方向なら続けて何回でも飛べます。動けなくなった方の負け。<br>{dir} でえらび {a} でコマ→着地マス。',
  init(){const b=[];for(let i=0;i<N*N;i++)b.push(((i%N)+((i/N)|0))%2);return {b,t:0,n:0}},turn:s=>s.t,legal:gen,
  apply(s,m){const b=s.b.slice();if(m[0]==='r'){b[m[1]]=-1;return {b,t:1-s.t,n:s.n+1}}const f=m[0],t=m[1];const fr=(f/N)|0,fc=f%N,tr=(t/N)|0,tc=t%N;const dr=Math.sign(tr-fr),dc=Math.sign(tc-fc);let r=fr,c=fc;while(r!==tr||c!==tc){r+=dr;c+=dc;if(r*N+c!==t)b[r*N+c]=-1;}b[t]=b[f];b[f]=-1;return {b,t:1-s.t,n:s.n+1}},
  winner(s){return gen(s).length?null:1-s.t},
  evaluate(s,p){return gen({b:s.b,t:p,n:9}).length-gen({b:s.b,t:1-p,n:9}).length*1.2},
  sound(){TC2.sfx('hit')},
  geom(v){TC2.gridFit(v,N,N,.05)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k,ui){const ms=gen(s);if(s.n<2){return ms.find(m=>m[1]===k)||null}if(s.b[k]===s.t){ui.sel=k;return null}if(ui.sel==null)return null;return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null},
  draw(c,s,v){const {bx,by,cs}=v;D.wood(c,bx-cs*.15,by-cs*.15,cs*N+cs*.3,cs*N+cs*.3,'#8a6a46','#6e5234',cs*.2);
    const rm=s.n<2?new Set(v.legal.map(m=>m[1])):new Set();const tg=v.sel!=null&&s.n>=2?new Set(v.legal.filter(m=>m[0]===v.sel).map(m=>m[1])):new Set();
    for(let i=0;i<N*N;i++){const x=bx+(i%N+.5)*cs,y=by+(((i/N)|0)+.5)*cs;c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.arc(x,y,cs*.36,0,7);c.fill();const p=s.b[i];
      if(p>=0)D.stone(c,x,y,cs*.36,p===0?'#22252b':'#efece4',p===0?'#5a5f6a':'#fff');if(rm.has(i)){c.strokeStyle='#e2493f';c.lineWidth=3;c.setLineDash([5,4]);c.beginPath();c.arc(x,y,cs*.42,0,7);c.stroke();c.setLineDash([])}
      if(tg.has(i)){c.fillStyle='rgba(233,130,28,.6)';c.beginPath();c.arc(x,y,cs*.14,0,7);c.fill()}if(i===v.sel){c.strokeStyle='#e9821c';c.lineWidth=4;c.beginPath();c.arc(x,y,cs*.44,0,7);c.stroke()}}
    if(s.n<2)D.text(c,s.n===0?'取り除くコマをえらぶ（真ん中か角）':'あいたマスのとなりのコマを取り除く',bx+cs*N/2,by-cs*.45,cs*.26,'#5a3412')}
});
})();
