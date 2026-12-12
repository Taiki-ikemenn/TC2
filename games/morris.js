/* ナインメンズモリス */
(function(){
const D=TC2.draw;
const PT=[[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]];
const MILLS=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]];
const ADJ=PT.map(()=>[]);MILLS.forEach(m=>{ADJ[m[0]].push(m[1]);ADJ[m[1]].push(m[0],m[2]);ADJ[m[2]].push(m[1])});
const inMill=(b,i)=>MILLS.some(m=>m.includes(i)&&m.every(j=>b[j]===b[i]));
const cnt=(b,p)=>b.reduce((a,x)=>a+(x===p),0);
function removable(b,p){const o=[];for(let i=0;i<24;i++)if(b[i]===1-p&&!inMill(b,i))o.push(i);if(!o.length)for(let i=0;i<24;i++)if(b[i]===1-p)o.push(i);return o}
function gen(s){const p=s.t,b=s.b,out=[];const base=[];
  if(s.h[p]>0){for(let i=0;i<24;i++)if(b[i]===-1)base.push([-1,i])}
  else{const fly=cnt(b,p)===3;for(let i=0;i<24;i++){if(b[i]!==p)continue;const tg=fly?[...Array(24).keys()].filter(j=>b[j]===-1):ADJ[i].filter(j=>b[j]===-1);tg.forEach(j=>base.push([i,j]))}}
  for(const [f,t] of base){const nb=b.slice();if(f>=0)nb[f]=-1;nb[t]=p;if(inMill(nb,t))removable(nb,p).forEach(r=>out.push([f,t,r]));else out.push([f,t,-1])}return out}
TC2.board('morris',{
  colors:['#f4f1ea','#2b2f3a'],names:['白（先手）','黒'],depth:[1,3,4],noise1:30,
  help:'はじめにおたがい9個ずつコマを点に置き、置き終わったら線にそってとなりの点へ動かします。たて・よこの線で3つ並べる（ミル）と、相手のコマを1つ取れます（ミルの中のコマは、ほかに取れるものがあるときは取れません）。コマが3つになると好きな点へ飛べます。相手を2つにするか、動けなくしたら勝ち。<br>{dir} でえらび {a}。ミルができたら取る相手のコマをえらびます。',
  init(){return {b:new Array(24).fill(-1),h:[9,9],t:0,n:0}},turn:s=>s.t,
  legal:gen,
  apply(s,m){const b=s.b.slice(),h=s.h.slice(),p=s.t;if(m[0]===-1)h[p]--;else b[m[0]]=-1;b[m[1]]=p;if(m[2]>=0)b[m[2]]=-1;return {b,h,t:1-p,n:s.n+1,cap:m[2]>=0}},
  winner(s){const p=s.t;if(s.h[p]===0&&cnt(s.b,p)<3)return 1-p;if(!gen(s).length)return 1-p;if(s.n>=220)return 'draw';return null},
  evaluate(s,p){const q=1-p;let v=(cnt(s.b,p)+s.h[p]-cnt(s.b,q)-s.h[q])*60;MILLS.forEach(m=>{const a=m.filter(i=>s.b[i]===p).length,e=m.filter(i=>s.b[i]===-1).length,o=m.filter(i=>s.b[i]===q).length;if(a===2&&e===1)v+=12;if(o===2&&e===1)v-=14});
    for(let i=0;i<24;i++){if(s.b[i]===p)v+=ADJ[i].filter(j=>s.b[j]===-1).length;if(s.b[i]===q)v-=ADJ[i].filter(j=>s.b[j]===-1).length}return v},
  order(s,ms){return ms.slice().sort((a,b)=>(b[2]>=0)-(a[2]>=0))},
  score:(s,p)=>`${s.b.filter(x=>x===p).length}${s.h[p]?'（手 '+s.h[p]+'）':''}`,
  sound(s){TC2.sfx(s.cap?'hit':'place')},
  geom(v){const sz=Math.min(v.aw,v.ah)*.92;v.cs=sz/6;v.bx=v.ax+(v.aw-sz)/2;v.by=v.ay+(v.ah-sz)/2},
  cells(s,v){return PT.map(([x,y],i)=>({k:i,x:v.bx+x*v.cs,y:v.by+y*v.cs,w:v.cs*.8,h:v.cs*.8}))},
  input(s,k,ui){const ms=gen(s);const p=s.t;const sel=ui.sel;
    if(sel&&typeof sel==='object'){const m=ms.find(m=>m[0]===sel.f&&m[1]===sel.t&&m[2]===k);if(m){ui.sel=null;return m}return null}
    if(s.h[p]>0){const c=ms.filter(m=>m[0]===-1&&m[1]===k);if(!c.length)return null;if(c[0][2]<0)return c[0];ui.sel={f:-1,t:k};return null}
    if(s.b[k]===p){ui.sel=k;return null}if(sel==null)return null;const c=ms.filter(m=>m[0]===sel&&m[1]===k);if(!c.length)return null;if(c[0][2]<0){ui.sel=null;return c[0]}ui.sel={f:sel,t:k};return null},
  draw(c,s,v){const {bx,by,cs}=v;D.wood(c,bx-cs*.5,by-cs*.5,cs*7,cs*7,'#e9c182','#d6a764',cs*.4);c.strokeStyle='#5a3412';c.lineWidth=Math.max(2,cs*.06);
    [[0,6],[1,5],[2,4]].forEach(([a,b])=>c.strokeRect(bx+a*cs,by+a*cs,(b-a)*cs,(b-a)*cs));c.beginPath();[[3,0,3,2],[3,4,3,6],[0,3,2,3],[4,3,6,3]].forEach(([a,b,cc,d])=>{c.moveTo(bx+a*cs,by+b*cs);c.lineTo(bx+cc*cs,by+d*cs)});c.stroke();
    const pend=v.sel&&typeof v.sel==='object'?v.sel:null;const rmv=pend?new Set(v.legal.filter(m=>m[0]===pend.f&&m[1]===pend.t).map(m=>m[2])):new Set();
    PT.forEach(([x,y],i)=>{const px=bx+x*cs,py=by+y*cs;c.fillStyle='#5a3412';c.beginPath();c.arc(px,py,cs*.09,0,7);c.fill();let p=s.b[i];if(pend){if(i===pend.f)p=-1;if(i===pend.t)p=s.t}if(p>=0)D.stone(c,px,py,cs*.3,p===0?'#efece4':'#22252b',p===0?'#fff':'#5a5f6a');
      if(rmv.has(i)){c.strokeStyle='#e2493f';c.lineWidth=4;c.setLineDash([5,4]);c.beginPath();c.arc(px,py,cs*.38,0,7);c.stroke();c.setLineDash([])}
      if(i===v.sel){c.strokeStyle='#e9821c';c.lineWidth=4;c.beginPath();c.arc(px,py,cs*.36,0,7);c.stroke()}});
    if(pend)D.text(c,'取る相手のコマをえらんでください',bx+cs*3,by-cs*.8,cs*.28,'#c0392b');
    if(v.cursor){const cc=v.cursor;c.strokeStyle='rgba(233,130,28,.85)';c.lineWidth=3;c.beginPath();c.arc(cc.x,cc.y,cs*.4,0,7);c.stroke()}
    // hands
    for(const p of [0,1])for(let k=0;k<s.h[p];k++){D.stone(c,p===0?bx-cs*.95:bx+cs*6.95,by+cs*6-k*cs*.62,cs*.22,p===0?'#efece4':'#22252b',p===0?'#fff':'#5a5f6a')}},
  ownCursor:true
});
})();
