/* ドミノ置き（ドミネーリング） 6x6 */
(function(){
const D=TC2.draw,N=6;
function gen(b,p){const m=[];for(let i=0;i<N*N;i++){if(b[i]!==-1)continue;const r=(i/N)|0,c=i%N;if(p===0){if(r<N-1&&b[i+N]===-1)m.push(i)}else{if(c<N-1&&b[i+1]===-1)m.push(i)}}return m}
TC2.board('domineering',{
  colors:['#e9821c','#2f5fc4'],names:['たて（先手）','よこ'],depth:[1,3,5],noise1:4,
  help:'先手はたて向き、後手はよこ向きにドミノ（2マス）を置いていきます。自分の番に置ける場所がなくなった方の負け。<br>{dir} でマスをえらび {a} で置く（えらんだマスとその下、または右に置きます）。',
  init(){return {b:new Array(N*N).fill(-1),t:0,n:0}},turn:s=>s.t,
  legal(s){return gen(s.b,s.t)},
  apply(s,m){const b=s.b.slice();b[m]=s.t*100+s.n;b[m+(s.t===0?N:1)]=s.t*100+s.n;return {b,t:1-s.t,n:s.n+1}},
  winner(s){return gen(s.b,s.t).length?null:1-s.t},
  evaluate(s,p){return gen(s.b,p).length-gen(s.b,1-p).length*1.1},
  geom(v){TC2.gridFit(v,N,N,.05)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k){const ms=gen(s.b,s.t);if(ms.includes(k))return k;const alt=k-(s.t===0?N:1);if(alt>=0&&ms.includes(alt)&&(s.t===0||alt%N===k%N-1))return alt;return null},ownCursor:true,
  draw(c,s,v){const {bx,by,cs}=v;c.fillStyle='rgba(255,252,244,.9)';D.rr(c,bx-cs*.12,by-cs*.12,cs*N+cs*.24,cs*N+cs*.24,cs*.2);c.fill();
    for(let i=0;i<N*N;i++){const x=bx+(i%N)*cs,y=by+((i/N)|0)*cs;c.fillStyle='rgba(43,47,58,.06)';D.rr(c,x+3,y+3,cs-6,cs-6,cs*.12);c.fill()}
    const drawn=new Set();for(let i=0;i<N*N;i++){const id=s.b[i];if(id<0||drawn.has(id))continue;drawn.add(id);const p=id>=100?1:0;const x=bx+(i%N)*cs,y=by+((i/N)|0)*cs;const w=p?cs*2:cs,h=p?cs:cs*2;
      c.fillStyle=p?'#2f5fc4':'#e9821c';D.rr(c,x+4,y+4,w-8,h-8,cs*.16);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(x+cs/2,y+cs/2,cs*.08,0,7);c.arc(x+(p?cs*1.5:cs/2),y+(p?cs/2:cs*1.5),cs*.08,0,7);c.fill()}
    if(v.cursor){const k=v.cursor.k;const ms=v.legal;let a=ms.includes(k)?k:(ms.includes(k-(s.t===0?N:1))?k-(s.t===0?N:1):k);const x=bx+(a%N)*cs,y=by+((a/N)|0)*cs;const ok=ms.includes(a);
      c.strokeStyle=ok?'#e9821c':'rgba(210,72,60,.7)';c.lineWidth=4;c.setLineDash(ok?[]:[6,6]);D.rr(c,x+4,y+4,(s.t?cs*2:cs)-8,(s.t?cs:cs*2)-8,cs*.16);c.stroke();c.setLineDash([])}}
});
})();
