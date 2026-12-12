/* どうぶつしょうぎ  3x4 */
(function(){
const D=TC2.draw,W=3,H=4;
// piece {p:owner,k:'L'|'G'|'E'|'C'|'H'} ; p0 bottom (forward = -1 row)
const MV={L:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],G:[[-1,0],[1,0],[0,-1],[0,1]],E:[[-1,-1],[-1,1],[1,-1],[1,1]],C:[[-1,0]],H:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,0]]};
const VAL={L:0,G:52,E:48,C:18,H:42};
const NAME={L:'ライオン',G:'キリン',E:'ゾウ',C:'ヒヨコ',H:'ニワトリ'};
function steps(b,i,p){const x=b[i],r=(i/W)|0,c=i%W,out=[];for(const [dr0,dc] of MV[x.k]){const dr=p===0?dr0:-dr0;const rr=r+dr,cc=c+dc;if(rr<0||rr>=H||cc<0||cc>=W)continue;const t=b[rr*W+cc];if(t&&t.p===p)continue;out.push(rr*W+cc)}return out}
function attacked(b,i,by){for(let j=0;j<W*H;j++){const x=b[j];if(x&&x.p===by&&steps(b,j,by).includes(i))return true}return false}
function gen(s){const ms=[],p=s.t;for(let i=0;i<W*H;i++){const x=s.b[i];if(x&&x.p===p)for(const t of steps(s.b,i,p))ms.push({f:i,t})}
  const seen=new Set();for(const k of s.h[p]){if(seen.has(k))continue;seen.add(k);for(let i=0;i<W*H;i++)if(!s.b[i])ms.push({d:k,t:i})}return ms}
TC2.board('dobutsu',{
  colors:['#d9473f','#2f5fc4'],names:['先手（下）','後手（上）'],depth:[2,4,6],noise1:60,
  help:'3×4マスの小さな将棋。コマに描かれた点の方向に1マス動けます。取ったコマは自分の持ちゴマになり、あいているマスに打てます。ヒヨコは相手の陣地（いちばん奥）に入るとニワトリに。相手のライオンを取るか、自分のライオンが相手の陣地に入って取られなければ勝ち。<br>{dir} でえらび {a} でコマ→行き先。持ちゴマも同じように選べます。{b} で選びなおし。',
  init(){const b=new Array(W*H).fill(null);
    b[0]={p:1,k:'G'};b[1]={p:1,k:'L'};b[2]={p:1,k:'E'};b[4]={p:1,k:'C'};
    b[7]={p:0,k:'C'};b[9]={p:0,k:'E'};b[10]={p:0,k:'L'};b[11]={p:0,k:'G'};return {b,h:[[],[]],t:0,w:null,n:0}},
  turn:s=>s.t,
  legal:gen,
  apply(s,m){const b=s.b.slice(),h=[s.h[0].slice(),s.h[1].slice()],p=s.t;let w=null,cap=null;
    if(m.d){h[p].splice(h[p].indexOf(m.d),1);b[m.t]={p,k:m.d}}
    else{const x=b[m.f];const tg=b[m.t];if(tg){cap=tg.k;if(tg.k==='L')w=p;else h[p].push(tg.k==='H'?'C':tg.k)}
      let k=x.k;const r=(m.t/W)|0;if(k==='C'&&((p===0&&r===0)||(p===1&&r===H-1)))k='H';b[m.f]=null;b[m.t]={p,k}}
    const ns={b,h,t:1-p,w,n:s.n+1,cap};
    if(w==null){// lion in last rank surviving -> win (try rule)
      for(let i=0;i<W*H;i++){const x=b[i];if(x&&x.k==='L'&&x.p===p){const r=(i/W)|0;if(((p===0&&r===0)||(p===1&&r===H-1))&&!attacked(b,i,1-p))ns.w=p}}}
    if(ns.w==null){// opponent lion that stayed in my back rank last turn and still alive -> already handled
    }
    return ns},
  winner(s){if(s.w!=null)return s.w;if(s.n>=200)return 'draw';return null},
  evaluate(s,p){let v=0;for(let i=0;i<W*H;i++){const x=s.b[i];if(!x)continue;let w=VAL[x.k];if(x.k==='L'){const r=(i/W)|0;w+=(x.p===0?(H-1-r):r)*6;if(attacked(s.b,i,1-x.p))w-=40}v+=x.p===p?w:-w}
    for(const k of s.h[p])v+=VAL[k]+6;for(const k of s.h[1-p])v-=VAL[k]+6;return v},
  order(s,ms){return ms.slice().sort((a,b)=>(s.b[b.t]?VAL[s.b[b.t].k]+(s.b[b.t].k==='L'?999:0):0)-(s.b[a.t]?VAL[s.b[a.t].k]+(s.b[a.t].k==='L'?999:0):0))},
  sound(s){if(s.cap)TC2.sfx('hit');else TC2.sfx('place')},
  geom(v){const R=v.R;const cs=Math.min(v.aw/(W+2.6),v.ah/(H+.4));v.cs=cs;v.bw=cs*W;v.bh=cs*H;v.bx=v.ax+(v.aw-v.bw)/2;v.by=v.ay+(v.ah-v.bh)/2;
    v.hx=[v.bx+v.bw+cs*.25,v.bx-cs*1.15];},
  cells(s,v){const out=TC2.gridCells(v,W,H);const cs=v.cs;
    for(const p of [0,1]){const uniq=[...new Set(s.h[p])];uniq.forEach((k,j)=>{const y=p===0?v.by+v.bh-cs*(j+.5)*.95:v.by+cs*(j+.5)*.95;out.push({k:'h'+p+k,x:v.hx[p]+cs*.45,y,w:cs*.9,h:cs*.9,hand:p,kind:k})})}
    return out},
  input(s,k,ui){const p=s.t;const ms=gen(s);
    if(typeof k==='string'){if(+k[1]!==p)return null;const kind=k.slice(2);ui.sel={d:kind};return null}
    const x=s.b[k];
    if(x&&x.p===p){if(ms.some(m=>m.f===k)){ui.sel={f:k};return null}return null}
    if(!ui.sel)return null;
    const m=ms.find(m=>m.t===k&&(ui.sel.d?m.d===ui.sel.d:m.f===ui.sel.f));if(m){ui.sel=null;return m}return null},
  draw(c,s,v){const {bx,by,cs}=v;
    c.fillStyle='rgba(0,0,0,.15)';D.rr(c,bx-cs*.12+4,by-cs*.12+10,v.bw+cs*.24,v.bh+cs*.24,cs*.2);c.fill();
    D.rr(c,bx-cs*.12,by-cs*.12,v.bw+cs*.24,v.bh+cs*.24,cs*.2);c.fillStyle='#7fae5e';c.fill();
    for(let r=0;r<H;r++)for(let k=0;k<W;k++){c.fillStyle=r===0?'#c9e2b0':r===H-1?'#f1d7cf':'#b8d99c';c.fillRect(bx+k*cs+2,by+r*cs+2,cs-4,cs-4)}
    c.fillStyle='#9cc27d';D.rr(c,v.hx[0],by+v.bh-cs*3*.95-cs*.1,cs*.9,cs*3*.95+cs*.1,cs*.15);c.fill();D.rr(c,v.hx[1],by-cs*.05,cs*.9,cs*3*.95+cs*.1,cs*.15);c.fill();
    const sel=v.sel;let targets=[];if(sel&&v.legal.length)targets=v.legal.filter(m=>sel.d?m.d===sel.d:m.f===sel.f).map(m=>m.t);
    targets.forEach(i=>{c.fillStyle='rgba(233,130,28,.35)';c.fillRect(bx+(i%W)*cs+2,by+((i/W)|0)*cs+2,cs-4,cs-4)});
    if(v.last&&v.anim<1&&v.last.t!=null){}
    for(let i=0;i<W*H;i++){const x=s.b[i];if(!x)continue;piece(c,bx+(i%W+.5)*cs,by+(((i/W)|0)+.5)*cs,cs*.84,x,sel&&sel.f===i,v.last&&v.last.t===i?Math.min(1,v.anim):1)}
    for(const p of [0,1]){const cnt={};s.h[p].forEach(k=>cnt[k]=(cnt[k]||0)+1);Object.keys(cnt).forEach((k,j)=>{const y=p===0?by+v.bh-cs*(j+.5)*.95:by+cs*(j+.5)*.95;
      piece(c,v.hx[p]+cs*.45,y,cs*.72,{p,k},sel&&sel.d===k&&s.t===p,1);if(cnt[k]>1)D.text(c,'×'+cnt[k],v.hx[p]+cs*.82,y+cs*.3,cs*.2,'#2b2f3a')})}
    if(v.cursor){const cc=v.cursor;D.focusRect(c,cc.x-cc.w/2,cc.y-cc.h/2,cc.w,cc.h,cs*.12,v.t)}
  },
  ownCursor:true
});
function piece(c,x,y,sz,pc,hl,a){c.save();c.translate(x,y);if(pc.p===1)c.rotate(Math.PI);const s=sz/2*(0.85+.15*a);
  c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=s*.25;c.shadowOffsetY=s*.08;
  D.rr(c,-s,-s,s*2,s*2,s*.22);c.fillStyle=pc.p===0?'#fff3e4':'#eaf1ff';c.fill();c.shadowColor='transparent';
  c.lineWidth=s*.08;c.strokeStyle=hl?'#e9821c':(pc.p===0?'#d9473f':'#2f5fc4');c.stroke();
  // move dots
  c.fillStyle=pc.p===0?'#d9473f':'#2f5fc4';for(const [dr,dc] of MV[pc.k]){c.beginPath();c.arc(dc*s*.72,dr*s*.72,s*.09,0,7);c.fill()}
  // animal
  const k=pc.k;
  if(k==='L'){c.fillStyle='#e0962e';c.beginPath();c.arc(0,0,s*.42,0,7);c.fill();c.fillStyle='#f6d59a';c.beginPath();c.arc(0,s*.02,s*.27,0,7);c.fill();c.fillStyle='#3a2a1a';c.beginPath();c.arc(-s*.1,-s*.04,s*.04,0,7);c.arc(s*.1,-s*.04,s*.04,0,7);c.fill();c.beginPath();c.arc(0,s*.1,s*.05,0,7);c.fill()}
  if(k==='G'){c.fillStyle='#e8b44a';c.fillRect(-s*.1,-s*.05,s*.2,s*.45);c.beginPath();c.ellipse(0,-s*.15,s*.22,s*.17,0,0,7);c.fill();c.strokeStyle='#a8742a';c.lineWidth=s*.05;c.beginPath();c.moveTo(-s*.1,-s*.3);c.lineTo(-s*.14,-s*.42);c.moveTo(s*.1,-s*.3);c.lineTo(s*.14,-s*.42);c.stroke();c.fillStyle='#a8742a';c.beginPath();c.arc(-s*.04,s*.12,s*.04,0,7);c.arc(s*.05,s*.28,s*.035,0,7);c.fill();c.fillStyle='#333';c.beginPath();c.arc(-s*.08,-s*.17,s*.03,0,7);c.arc(s*.08,-s*.17,s*.03,0,7);c.fill()}
  if(k==='E'){c.fillStyle='#9aa3ad';c.beginPath();c.ellipse(-s*.28,-s*.02,s*.16,s*.22,0,0,7);c.ellipse(s*.28,-s*.02,s*.16,s*.22,0,0,7);c.fill();c.beginPath();c.arc(0,-s*.05,s*.25,0,7);c.fill();c.strokeStyle='#9aa3ad';c.lineWidth=s*.11;c.lineCap='round';c.beginPath();c.moveTo(0,s*.1);c.quadraticCurveTo(-s*.05,s*.35,s*.1,s*.38);c.stroke();c.fillStyle='#333';c.beginPath();c.arc(-s*.09,-s*.1,s*.03,0,7);c.arc(s*.09,-s*.1,s*.03,0,7);c.fill()}
  if(k==='C'||k==='H'){c.fillStyle=k==='C'?'#f5c83b':'#f4f1ea';c.beginPath();c.arc(0,0,s*.3,0,7);c.fill();if(k==='H'){c.fillStyle='#e2493f';c.beginPath();c.arc(-s*.06,-s*.3,s*.08,0,7);c.arc(s*.06,-s*.32,s*.08,0,7);c.fill()}
    c.fillStyle='#e9821c';c.beginPath();c.moveTo(-s*.07,s*.02);c.lineTo(s*.07,s*.02);c.lineTo(0,s*.14);c.fill();c.fillStyle='#333';c.beginPath();c.arc(-s*.1,-s*.07,s*.035,0,7);c.arc(s*.1,-s*.07,s*.035,0,7);c.fill()}
  c.restore()}
})();
