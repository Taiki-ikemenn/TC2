/* チェッカー (American rules, 8x8) */
(function(){
const D=TC2.draw,N=8;
// piece: 0 empty, 1 p0 man, 2 p0 king, 3 p1 man, 4 p1 king.  p0 at bottom moves up (row-1)
const own=(x,p)=>p===0?(x===1||x===2):(x===3||x===4);
const king=x=>x===2||x===4;
const dirs=(x)=>king(x)?[[-1,-1],[-1,1],[1,-1],[1,1]]:(x===1?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]);
function jumps(b,i,x,path,out){let found=false;const r=i>>3,c=i&7;
  for(const [dr,dc] of dirs(x)){const r1=r+dr,c1=c+dc,r2=r+2*dr,c2=c+2*dc;if(r2<0||r2>7||c2<0||c2>7)continue;
    const mid=r1*8+c1,to=r2*8+c2;const p=(x<=2)?0:1;if(b[mid]&&!own(b[mid],p)&&b[mid]!==0&&b[to]===0){
      found=true;const nb=b.slice();nb[i]=0;nb[mid]=0;let nx=x;const prom=(!king(x)&&((p===0&&r2===0)||(p===1&&r2===7)));if(prom)nx=x+1;nb[to]=nx;
      if(prom)out.push([...path,to]);else if(!jumps(nb,to,nx,[...path,to],out))out.push([...path,to])}}
  return found}
function gen(s){const b=s.b,p=s.t,caps=[],steps=[];
  for(let i=0;i<64;i++){const x=b[i];if(!x||!own(x,p))continue;jumps(b,i,x,[i],caps);
    if(!caps.length){const r=i>>3,c=i&7;for(const [dr,dc] of dirs(x)){const r1=r+dr,c1=c+dc;if(r1<0||r1>7||c1<0||c1>7)continue;if(b[r1*8+c1]===0)steps.push([i,r1*8+c1])}}}
  return caps.length?caps:steps}
TC2.board('checkers',{
  colors:['#d9473f','#1d1d1d'],names:['赤（先手）','黒'],depth:[2,4,7],noise1:200,
  help:'コマはななめ前に1マス進みます。相手のコマをななめに飛び越えると取れます（取れるときは必ず取る）。続けて飛べるときは連続ジャンプ。いちばん奥まで行くとキング（王冠）になり、後ろにも進めます。相手が動けなくなったら勝ち。<br>{dir} でえらび {a} でコマを選んでから行き先を {a}。{b} で選びなおし。',
  init(){const b=new Array(64).fill(0);for(let i=0;i<64;i++){const r=i>>3,c=i&7;if((r+c)%2===1){if(r<3)b[i]=3;if(r>4)b[i]=1}}return {b,t:0,q:0}},
  turn:s=>s.t,
  legal:gen,
  apply(s,m){const b=s.b.slice();let x=b[m[0]];b[m[0]]=0;let cap=false;
    for(let k=1;k<m.length;k++){const a=m[k-1],t=m[k];if(Math.abs((t>>3)-(a>>3))===2){b[((a>>3)+(t>>3))/2*8+((a&7)+(t&7))/2]=0;cap=true}}
    const to=m[m.length-1],r=to>>3;if(x===1&&r===0)x=2;if(x===3&&r===7)x=4;b[to]=x;return {b,t:1-s.t,q:cap?0:s.q+1,cap}},
  winner(s){if(s.q>=80)return 'draw';return gen(s).length?null:1-s.t},
  evaluate(s,p){let v=0;for(let i=0;i<64;i++){const x=s.b[i];if(!x)continue;const r=i>>3;let w=king(x)?175:100;if(!king(x))w+=(x===1?(7-r):r)*4;const c=i&7;if(c===0||c===7)w+=4;v+=own(x,p)?w:-w}return v},
  order(s,ms){return ms.slice().sort((a,b)=>b.length-a.length)},
  sound(s){if(s.cap)TC2.sfx('hit');else TC2.sfx('place')},
  geom(v){TC2.gridFit(v,N,N,.04)},
  cells(s,v){return TC2.gridCells(v,N,N,(c,r)=>(r+c)%2===1?r*8+c:null)},
  prefCell(s,cs){const m=gen(s)[0];return m?cs.find(c=>c.k===m[0]):null},
  input(s,k,ui){const ms=gen(s);
    if(ui.sel==null||own(s.b[k],s.t)&&!(ui.sel&&ui.sel.length>1)){if(ms.some(m=>m[0]===k)){ui.sel=[k];return null}ui.sel=null;return null}
    const path=[...ui.sel,k];const cand=ms.filter(m=>path.every((x,i)=>m[i]===x));
    if(!cand.length)return null;const full=cand.find(m=>m.length===path.length);if(full){ui.sel=null;return full}ui.sel=path;return null},
  draw(c,s,v){const {bx,by,cs}=v,bw=cs*N;
    c.fillStyle='rgba(0,0,0,.2)';D.rr(c,bx-cs*.2+4,by-cs*.2+10,bw+cs*.4,bw+cs*.4,cs*.25);c.fill();
    D.wood(c,bx-cs*.2,by-cs*.2,bw+cs*.4,bw+cs*.4,'#5b3a22','#3e2715',cs*.25);
    for(let i=0;i<64;i++){const r=i>>3,cc=i&7;c.fillStyle=(r+cc)%2?'#7a2d2a':'#efe2c8';c.fillRect(bx+cc*cs,by+r*cs,cs,cs)}
    const sel=v.sel;const ms=v.legal&&v.legal.length?v.legal:[];
    if(sel){const nexts=ms.filter(m=>sel.every((x,i)=>m[i]===x)).map(m=>m[sel.length]).filter(x=>x!=null);
      nexts.forEach(i=>{c.fillStyle='rgba(233,130,28,.45)';c.beginPath();c.arc(bx+((i&7)+.5)*cs,by+((i>>3)+.5)*cs,cs*.16,0,7);c.fill()});
      sel.forEach(i=>{c.strokeStyle='#e9821c';c.lineWidth=4;c.strokeRect(bx+(i&7)*cs+3,by+(i>>3)*cs+3,cs-6,cs-6)})}
    else{const starts=new Set(ms.map(m=>m[0]));starts.forEach(i=>{c.fillStyle='rgba(255,255,255,.12)';c.fillRect(bx+(i&7)*cs,by+(i>>3)*cs,cs,cs)})}
    const last=Array.isArray(v.last)?v.last:null;
    for(let i=0;i<64;i++){const x=s.b[i];if(!x)continue;let px=bx+((i&7)+.5)*cs,py=by+((i>>3)+.5)*cs;
      if(last&&i===last[last.length-1]&&v.anim<1){const seg=last.length-1,tt=v.anim*seg,k=Math.min(seg-1,Math.floor(tt)),f=tt-k;const a=last[k],b2=last[k+1];
        px=bx+(((a&7)+((b2&7)-(a&7))*f)+.5)*cs;py=by+(((a>>3)+((b2>>3)-(a>>3))*f)+.5)*cs-Math.sin(f*Math.PI)*cs*.3}
      const red=x<=2;D.stone(c,px,py,cs*.38,red?'#c8382f':'#1c1c1c',red?'#f06a5f':'#555');
      c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=2;c.beginPath();c.arc(px,py,cs*.25,0,7);c.stroke();
      if(king(x)){c.fillStyle='#f5c23b';const w=cs*.2;c.beginPath();c.moveTo(px-w,py+w*.5);c.lineTo(px-w,py-w*.4);c.lineTo(px-w*.5,py);c.lineTo(px,py-w*.6);c.lineTo(px+w*.5,py);c.lineTo(px+w,py-w*.4);c.lineTo(px+w,py+w*.5);c.fill()}}
  }
});
})();
