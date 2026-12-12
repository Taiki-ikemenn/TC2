/* ドット&ボックス (4x4 boxes) */
(function(){
const D=TC2.draw,B=4,NH=(B+1)*B,NE=NH*2; // horizontal edges: r 0..B, c 0..B-1 ; vertical: r 0..B-1, c 0..B
const hE=(r,c)=>r*B+c, vE=(r,c)=>NH+r*(B+1)+c;
const boxEdges=[];for(let r=0;r<B;r++)for(let c=0;c<B;c++)boxEdges.push([hE(r,c),hE(r+1,c),vE(r,c),vE(r,c+1)]);
const edgeBoxes=Array.from({length:NE},()=>[]);boxEdges.forEach((es,bi)=>es.forEach(e=>edgeBoxes[e].push(bi)));
const sides=(e,bi)=>boxEdges[bi].reduce((a,x)=>a+(e[x]!==-1),0);
function apply(s,m){const e=s.e.slice(),bx=s.bx.slice();e[m]=s.t;let got=0;for(const bi of edgeBoxes[m])if(bx[bi]===-1&&sides(e,bi)===4){bx[bi]=s.t;got++}
  return {e,bx,t:got?s.t:1-s.t,got}}
const legal=s=>{const m=[];for(let i=0;i<NE;i++)if(s.e[i]===-1)m.push(i);return m};
const givesThird=(s,m)=>edgeBoxes[m].some(bi=>s.bx[bi]===-1&&sides(s.e,bi)===2);
const completes=(s,m)=>edgeBoxes[m].some(bi=>s.bx[bi]===-1&&sides(s.e,bi)===3);
function chainGift(s,m){// boxes opponent can take greedily after m
  let t=apply(s,m);if(t.got)return -t.got;let n=0,guard=0;const opp=t.t;
  while(guard++<40){const c=legal(t).find(x=>completes(t,x));if(c==null)break;t=apply(t,c);n++}return n}
TC2.board('dots',{
  colors:['#e9821c','#2f5fc4'],names:['オレンジ（先手）','ブルー'],
  help:'点と点の間に線を1本ずつ引きます。四角の4辺目を引いた人がその四角をもらい、もう一度引けます。四角を多く取った方の勝ち。<br>{dir} で線の場所をえらび {a} で引く。',
  init(){return {e:new Array(NE).fill(-1),bx:new Array(B*B).fill(-1),t:0}},
  turn:s=>s.t,legal,apply,
  winner(s){if(s.e.includes(-1))return null;const a=s.bx.filter(x=>x===0).length,b=s.bx.filter(x=>x===1).length;return a===b?'draw':a>b?0:1},
  evaluate(s,p){return s.bx.filter(x=>x===p).length-s.bx.filter(x=>x===1-p).length},
  ai(s,lv){const ms=legal(s);const take=ms.filter(m=>completes(s,m));
    if(take.length&&(lv>1||Math.random()<.6))return take[0];
    const safe=ms.filter(m=>!givesThird(s,m));
    if(lv===1){const pool=(safe.length&&Math.random()<.5)?safe:ms;return pool[Math.random()*pool.length|0]}
    if(safe.length)return safe[Math.random()*safe.length|0];
    if(lv===2)return ms[Math.random()*ms.length|0];
    let best=ms[0],bv=1e9;for(const m of ms){const g=chainGift(s,m);if(g<bv){bv=g;best=m}}return best},
  score:(s,p)=>s.bx.filter(x=>x===p).length,
  sound(s){if(s.got){TC2.sfx('pop')}else TC2.tone(800,.04,'sine',.12)},
  geom(v){TC2.gridFit(v,B+.5,B+.5,.06);v.cs=v.bw/(B+.5);v.ox=v.bx+v.cs*.25;v.oy=v.by+v.cs*.25},
  cells(s,v){const out=[],cs=v.cs;for(let r=0;r<=B;r++)for(let c=0;c<B;c++)out.push({k:hE(r,c),x:v.ox+(c+.5)*cs,y:v.oy+r*cs,w:cs*.8,h:cs*.42});
    for(let r=0;r<B;r++)for(let c=0;c<=B;c++)out.push({k:vE(r,c),x:v.ox+c*cs,y:v.oy+(r+.5)*cs,w:cs*.42,h:cs*.8});return out},
  input(s,k){return s.e[k]===-1?k:null},
  ownCursor:true,
  draw(c,s,v){const cs=v.cs,ox=v.ox,oy=v.oy;
    c.fillStyle='rgba(255,252,244,.85)';D.rr(c,v.bx,v.by,v.bw,v.bh,cs*.2);c.fill();
    const col=['#e9821c','#2f5fc4'],lite=['rgba(233,130,28,.25)','rgba(47,95,196,.22)'];
    for(let bi=0;bi<B*B;bi++){const p=s.bx[bi];if(p===-1)continue;const r=bi/B|0,cc=bi%B;c.fillStyle=lite[p];c.fillRect(ox+cc*cs+3,oy+r*cs+3,cs-6,cs-6);D.text(c,p===0?'O':'B',ox+(cc+.5)*cs,oy+(r+.5)*cs,cs*.3,col[p])}
    const edge=(k)=>k<NH?[ox+(k%B)*cs,oy+(k/B|0)*cs,ox+(k%B+1)*cs,oy+(k/B|0)*cs]:[ox+((k-NH)%(B+1))*cs,oy+((k-NH)/(B+1)|0)*cs,ox+((k-NH)%(B+1))*cs,oy+(((k-NH)/(B+1)|0)+1)*cs];
    c.lineCap='round';
    for(let k=0;k<NE;k++){const [x1,y1,x2,y2]=edge(k);if(s.e[k]===-1){c.strokeStyle='rgba(43,47,58,.08)';c.lineWidth=cs*.06}else{c.strokeStyle=col[s.e[k]];c.lineWidth=cs*.09}
      c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
    if(v.cursor){const [x1,y1,x2,y2]=edge(v.cursor.k);const a=.5+.5*Math.sin(v.t*6);c.strokeStyle=`rgba(233,130,28,${.35+a*.5})`;c.lineWidth=cs*.11;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
    c.fillStyle='#2b2f3a';for(let r=0;r<=B;r++)for(let k=0;k<=B;k++){c.beginPath();c.arc(ox+k*cs,oy+r*cs,cs*.07,0,7);c.fill()}
  }
});
})();
