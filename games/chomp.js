/* チョコかじり（チョンプ） 7x5 */
(function(){
const D=TC2.draw,W=7,H=5;const memo=new Map();
// state: heights per column (cols x: number of remaining rows from top) — non-increasing
function key(h){return h.join(',')}
function win(h){// true if player to move wins
  const k=key(h);if(memo.has(k))return memo.get(k);let res=false;
  for(let x=0;x<W&&!res;x++)for(let y=0;y<h[x];y++){if(x===0&&y===0)continue;const n=h.map((v,i)=>i>=x?Math.min(v,y):v);if(!win(n)){res=true;break}}
  memo.set(k,res);return res}
TC2.board('chomp',{
  colors:['#e9821c','#2f5fc4'],names:['先手','後手'],depth:[1,2,3],
  help:'板チョコのマスを1つえらんでかじると、そのマスと右下にあるマスがぜんぶなくなります。左上の緑のマスには毒が入っていて、これを食べた方の負け。<br>{dir} でえらび {a} でかじる。',
  init(){return {h:new Array(W).fill(H),t:0,lost:null}},turn:s=>s.t,
  legal(s){const m=[];for(let x=0;x<W;x++)for(let y=0;y<s.h[x];y++)m.push(y*W+x);return m},
  apply(s,m){const x=m%W,y=(m/W)|0;const h=s.h.map((v,i)=>i>=x?Math.min(v,y):v);return {h,t:1-s.t,lost:m===0?s.t:null,lm:m}},
  winner(s){return s.lost!=null?1-s.lost:null},
  evaluate(){return 0},
  ai(s,lv){const ms=this.legal(s).filter(m=>m!==0);if(!ms.length)return 0;
    if(lv>=2&&(lv===3||Math.random()<.6)){for(const m of ms){const x=m%W,y=(m/W)|0;const n=s.h.map((v,i)=>i>=x?Math.min(v,y):v);if(!win(n))return m}}
    return ms[Math.random()*ms.length|0]},
  geom(v){TC2.gridFit(v,W,H,.06)},cells(s,v){return TC2.gridCells(v,W,H,(c,r)=>r<s.h[c]?r*W+c:null)},
  input(s,k){return k},ownCursor:true,
  draw(c,s,v){const {bx,by,cs}=v;const cur=v.cursor?v.cursor.k:-1;const cx=cur%W,cy=(cur/W)|0;
    c.fillStyle='rgba(107,62,34,.12)';D.rr(c,bx-cs*.1,by-cs*.1,cs*W+cs*.2,cs*H+cs*.2,cs*.15);c.fill();
    for(let x=0;x<W;x++)for(let y=0;y<s.h[x];y++){const px=bx+x*cs,py=by+y*cs;const hl=cur>=0&&x>=cx&&y>=cy;
      c.fillStyle=x===0&&y===0?'#3fa56a':hl?'#a0663d':'#6b3e22';D.rr(c,px+3,py+3,cs-6,cs-6,cs*.1);c.fill();c.fillStyle='rgba(255,255,255,.14)';D.rr(c,px+cs*.14,py+cs*.12,cs*.72,cs*.14,cs*.07);c.fill();
      if(x===0&&y===0){c.strokeStyle='#fff';c.lineWidth=cs*.05;c.beginPath();c.moveTo(px+cs*.3,py+cs*.3);c.lineTo(px+cs*.7,py+cs*.7);c.moveTo(px+cs*.7,py+cs*.3);c.lineTo(px+cs*.3,py+cs*.7);c.stroke()}}
    if(cur>=0){c.strokeStyle='#e9821c';c.lineWidth=4;c.strokeRect(bx+cx*cs+2,by+cy*cs+2,cs-4,cs-4)}}
});
})();
