/* クロバー 5x6 */
(function(){
const D=TC2.draw,W=5,H=6;
function gen(b,p){const m=[];for(let i=0;i<W*H;i++){if(b[i]!==p)continue;const r=(i/W)|0,c=i%W;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(rr<0||rr>=H||cc<0||cc>=W)continue;if(b[rr*W+cc]===1-p)m.push([i,rr*W+cc])}}return m}
TC2.board('clobber',{
  colors:['#f5c23b','#2b2f3a'],names:['白（先手）','黒'],depth:[2,4,6],noise1:6,
  help:'自分のコマを、上下左右となりにいる相手のコマの上に動かして取ります（取らない移動はできません）。自分の番に動かせなくなった方の負け。<br>{dir} でえらび {a} でコマ→取る相手。',
  init(){const b=[];for(let i=0;i<W*H;i++)b.push(((i%W)+((i/W)|0))%2);return {b,t:0}},turn:s=>s.t,
  legal(s){return gen(s.b,s.t)},
  apply(s,m){const b=s.b.slice();b[m[1]]=b[m[0]];b[m[0]]=-1;return {b,t:1-s.t}},
  winner(s){return gen(s.b,s.t).length?null:1-s.t},
  evaluate(s,p){return gen(s.b,p).length-gen(s.b,1-p).length},
  sound(){TC2.sfx('hit')},
  geom(v){TC2.gridFit(v,W,H,.05)},cells(s,v){return TC2.gridCells(v,W,H)},
  input(s,k,ui){const ms=gen(s.b,s.t);if(s.b[k]===s.t){ui.sel=k;return null}if(ui.sel==null)return null;return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null},
  draw(c,s,v){const {bx,by,cs}=v;c.fillStyle='#4a5a3a';D.rr(c,bx-cs*.15,by-cs*.15,cs*W+cs*.3,cs*H+cs*.3,cs*.2);c.fill();
    for(let i=0;i<W*H;i++){const x=bx+(i%W)*cs,y=by+((i/W)|0)*cs;c.fillStyle=((i%W)+((i/W)|0))%2?'#5d7148':'#6b8253';c.fillRect(x,y,cs,cs)}
    const tg=v.sel!=null?v.legal.filter(m=>m[0]===v.sel).map(m=>m[1]):[];
    for(let i=0;i<W*H;i++){const p=s.b[i];if(p<0)continue;const x=bx+(i%W+.5)*cs,y=by+(((i/W)|0)+.5)*cs;D.stone(c,x,y,cs*.38,p===0?'#f2c94c':'#22252b',p===0?'#fff6cc':'#5a5f6a');
      if(tg.includes(i)){c.strokeStyle='#e2493f';c.lineWidth=4;c.beginPath();c.arc(x,y,cs*.42,0,7);c.stroke()}if(i===v.sel){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(x,y,cs*.44,0,7);c.stroke()}}}
});
})();
