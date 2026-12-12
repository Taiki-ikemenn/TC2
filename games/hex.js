/* ヘックス 7x7 */
(function(){
const D=TC2.draw,N=7;const NB=[[-1,0],[1,0],[0,-1],[0,1],[1,-1],[-1,1]];
function dist(b,p){// 0-1 BFS: own=0, empty=1, opp=blocked ; p0 top->bottom (rows), p1 left->right (cols)
  const d=new Array(N*N).fill(99),dq=[];for(let i=0;i<N;i++){const k=p===0?i:i*N;if(b[k]===1-p)continue;d[k]=b[k]===p?0:1;dq.push(k)}
  dq.sort((a,c)=>d[a]-d[c]);
  while(dq.length){let bi=0;for(let j=1;j<dq.length;j++)if(d[dq[j]]<d[dq[bi]])bi=j;const k=dq.splice(bi,1)[0];const r=(k/N)|0,c=k%N;
    for(const [dr,dc] of NB){const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;const j=rr*N+cc;if(b[j]===1-p)continue;const nd=d[k]+(b[j]===p?0:1);if(nd<d[j]){d[j]=nd;dq.push(j)}}}
  let m=99;for(let i=0;i<N;i++){const k=p===0?(N-1)*N+i:i*N+N-1;m=Math.min(m,d[k])}return m}
function won(b,p){const seen=new Set(),st=[];for(let i=0;i<N;i++){const k=p===0?i:i*N;if(b[k]===p){st.push(k);seen.add(k)}}
  while(st.length){const k=st.pop();const r=(k/N)|0,c=k%N;if(p===0?r===N-1:c===N-1)return true;for(const [dr,dc] of NB){const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;const j=rr*N+cc;if(b[j]===p&&!seen.has(j)){seen.add(j);st.push(j)}}}return false}
TC2.board('hex',{
  colors:['#e2493f','#2f5fc4'],names:['赤（上と下をつなぐ）','青（左と右をつなぐ）'],depth:[1,2,2],noise1:3,noise2:.4,
  help:'交互に六角形のマスに石を置きます。赤は上の辺と下の辺、青は左の辺と右の辺を自分の石でつないだら勝ち。かならずどちらかが勝ちます。<br>{dir} でマスをえらび {a} で置く。',
  init(){return {b:new Array(N*N).fill(-1),t:0,w:null}},turn:s=>s.t,
  legal(s){const m=[];for(let i=0;i<N*N;i++)if(s.b[i]===-1)m.push(i);return m},
  apply(s,m){const b=s.b.slice();b[m]=s.t;return {b,t:1-s.t,w:won(b,s.t)?s.t:null}},
  winner:s=>s.w,
  evaluate(s,p){return (dist(s.b,1-p)-dist(s.b,p))*10+(Math.random()-.5)},
  order(s,ms){const c=(N-1)/2;return ms.slice().sort((a,b)=>{const f=i=>{const r=(i/N)|0,cc=i%N;let near=0;for(const [dr,dc] of NB){const rr=r+dr,c2=cc+dc;if(rr>=0&&rr<N&&c2>=0&&c2<N&&s.b[rr*N+c2]!==-1)near++}return -near*3+Math.abs(r-c)+Math.abs(cc-c)};return f(a)-f(b)}).slice(0,22)},
  geom(v){const cw=Math.min(v.aw/(1.5*N+.5),v.ah/(.866*(N-1)+1.4));v.cw=cw;v.bw=cw*(1.5*N-.5);v.bh=cw*(.866*(N-1)+1);v.bx=v.ax+(v.aw-v.bw)/2+cw/2;v.by=v.ay+(v.ah-v.bh)/2+cw/2},
  pos(v,i){const r=(i/N)|0,c=i%N;return [v.bx+(c+r*.5)*v.cw,v.by+r*v.cw*.866]},
  cells(s,v){const o=[];for(let i=0;i<N*N;i++){const [x,y]=this.pos(v,i);o.push({k:i,x,y,w:v.cw*.9,h:v.cw*.9})}return o},
  input(s,k){return s.b[k]===-1?k:null},ownCursor:true,
  draw(c,s,v){const cw=v.cw,r=cw*.56;
    // edges
    const [tl]=[this.pos(v,0)],tr=this.pos(v,N-1),bl=this.pos(v,(N-1)*N),br=this.pos(v,N*N-1);c.lineWidth=cw*.22;c.lineCap='round';
    c.strokeStyle='#e2493f';c.beginPath();c.moveTo(tl[0]-cw*.3,tl[1]-cw*.62);c.lineTo(tr[0]+cw*.3,tr[1]-cw*.62);c.moveTo(bl[0]-cw*.3,bl[1]+cw*.62);c.lineTo(br[0]+cw*.3,br[1]+cw*.62);c.stroke();
    c.strokeStyle='#2f5fc4';c.beginPath();c.moveTo(tl[0]-cw*.66,tl[1]-cw*.2);c.lineTo(bl[0]-cw*.66,bl[1]+cw*.2);c.moveTo(tr[0]+cw*.66,tr[1]-cw*.2);c.lineTo(br[0]+cw*.66,br[1]+cw*.2);c.stroke();
    for(let i=0;i<N*N;i++){const [x,y]=this.pos(v,i);c.beginPath();for(let k=0;k<6;k++){const a=Math.PI/6+k*Math.PI/3;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();
      c.fillStyle=s.b[i]===0?'#e2493f':s.b[i]===1?'#2f5fc4':'#f4efe6';c.fill();c.strokeStyle='rgba(43,47,58,.35)';c.lineWidth=2;c.stroke();
      if(i===v.last){c.fillStyle='#fff';c.beginPath();c.arc(x,y,cw*.1,0,7);c.fill()}
      if(v.cursor&&v.cursor.k===i){c.strokeStyle='#e9821c';c.lineWidth=4;c.stroke()}}}
});
})();
