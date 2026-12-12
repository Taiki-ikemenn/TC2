/* ペンタゴ */
(function(){
const D=TC2.draw,N=6;
function rot(b,q,d){const nb=b.slice();const r0=(q>>1)*3,c0=(q&1)*3;for(let r=0;r<3;r++)for(let c=0;c<3;c++){const src=(r0+r)*N+c0+c;const nr=d>0?c:2-c,nc=d>0?2-r:r;nb[(r0+nr)*N+c0+nc]=b[src]}return nb}
function five(b,p){for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let k=0;while(k<5){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=N||cc<0||cc>=N||b[rr*N+cc]!==p)break;k++}if(k===5)return true}return false}
function lines(b,p){let v=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let me=0,op=0,ok=true;for(let k=0;k<5;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=N||cc<0||cc>=N){ok=false;break}const x=b[rr*N+cc];if(x===p)me++;else if(x===1-p)op++}
  if(!ok)continue;if(!op)v+=[0,1,4,16,80,1000][me];if(!me)v-=[0,1,4,16,90,1000][op]}return v}
function gen(s){const m=[];for(let i=0;i<N*N;i++)if(s.b[i]===-1)for(let q=0;q<4;q++)for(const d of [1,-1])m.push([i,q,d]);return m}
function app(s,m){let b=s.b.slice();b[m[0]]=s.t;b=rot(b,m[1],m[2]);const a=five(b,s.t),o=five(b,1-s.t);return {b,t:1-s.t,n:s.n+1,w:a&&o?'draw':a?s.t:o?1-s.t:null}}
TC2.board('pentago',{
  colors:['#22252b','#efece4'],names:['黒（先手）','白'],depth:[1,1,2],
  help:'まずビー玉を1つ置き、そのあと4つの区画のどれかを右か左に90度回します。回したあとに、たて・よこ・ななめに5つ並んだら勝ち。<br>{dir} でマスをえらび {a} で置く → 回したい区画の矢印をえらんで {a}。',
  init(){return {b:new Array(N*N).fill(-1),t:0,n:0,w:null}},turn:s=>s.t,legal:gen,apply:app,
  winner(s){if(s.w!=null)return s.w;return s.n>=36?'draw':null},
  evaluate(s,p){return lines(s.b,p)},
  ai(s,lv){const ms=gen(s);const sc=ms.map(m=>{const n=app(s,m);if(n.w===s.t)return [1e9,m];if(n.w===1-s.t)return [-1e9,m];return [lines(n.b,s.t)+Math.random()*(lv===1?60:2),m]}).sort((a,b)=>b[0]-a[0]);
    if(lv<3)return (lv===1&&Math.random()<.4?sc[Math.random()*Math.min(10,sc.length)|0]:sc[0])[1];
    let best=sc[0][1],bv=-Infinity;for(const [v0,m] of sc.slice(0,14)){if(v0>=1e9)return m;const n=app(s,m);let worst=Infinity;for(const r of gen(n)){const nn=app(n,r);let v=nn.w===n.t?-1e9:nn.w===s.t?1e9:lines(nn.b,s.t);if(v<worst)worst=v;if(worst<=-1e9)break}if(worst>bv){bv=worst;best=m}}return best},
  geom(v){const cs=Math.min(v.aw/(N+2),v.ah/(N+1.6));v.cs=cs;v.gap=cs*.18;v.bx=v.ax+(v.aw-cs*N-v.gap)/2;v.by=v.ay+(v.ah-cs*N-v.gap)/2},
  cxy(v,i){const r=(i/N)|0,c=i%N;return [v.bx+c*v.cs+(c>=3?v.gap:0)+v.cs/2,v.by+r*v.cs+(r>=3?v.gap:0)+v.cs/2]},
  arrows(v){const o=[];const W=v.cs*N+v.gap;for(let q=0;q<4;q++){const qx=q&1,qy=q>>1;const x0=v.bx+(qx?W:0),y0=v.by+(qy?W:0);const sx=qx?1:-1,sy=qy?1:-1;
    o.push({k:'r'+q+'+',x:x0+sx*v.cs*.45,y:y0+(qy?-v.cs*1.2:v.cs*1.2),q,d:1});o.push({k:'r'+q+'-',x:x0+(qx?-v.cs*1.2:v.cs*1.2),y:y0+sy*v.cs*.45,q,d:-1})}return o},
  cells(s,v,){const o=[];for(let i=0;i<N*N;i++){const [x,y]=this.cxy(v,i);o.push({k:i,x,y,w:v.cs*.9,h:v.cs*.9})}if(this._pend!=null)this.arrows(v).forEach(a=>o.push({k:a.k,x:a.x,y:a.y,w:v.cs*.8,h:v.cs*.8}));return o},
  input(s,k,ui){if(typeof k==='string'){if(ui.sel==null)return null;const q=+k[1],d=k[2]==='+'?1:-1;const m=[ui.sel,q,d];ui.sel=null;this._pend=null;return m}
    if(s.b[k]!==-1)return null;ui.sel=k;this._pend=k;return null},
  ownCursor:true,
  draw(c,s,v){const cs=v.cs,W=cs*N+v.gap;if(v.sel==null)this._pend=null;
    for(let q=0;q<4;q++){const x=v.bx+(q&1)*(cs*3+v.gap),y=v.by+(q>>1)*(cs*3+v.gap);c.fillStyle='rgba(0,0,0,.12)';D.rr(c,x+3,y+8,cs*3,cs*3,cs*.3);c.fill();c.fillStyle='#c94a3a';D.rr(c,x,y,cs*3,cs*3,cs*.3);c.fill()}
    for(let i=0;i<N*N;i++){const [x,y]=this.cxy(v,i);let p=s.b[i];if(i===v.sel)p=s.t;c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(x,y,cs*.36,0,7);c.fill();if(p>=0)D.stone(c,x,y,cs*.36,p===0?'#22252b':'#efece4',p===0?'#5a5f6a':'#fff');if(i===v.sel){c.strokeStyle='#ffb347';c.lineWidth=3;c.beginPath();c.arc(x,y,cs*.4,0,7);c.stroke()}}
    if(v.sel!=null){this.arrows(v).forEach(a=>{const hl=v.cursor&&v.cursor.k===a.k;c.fillStyle=hl?'#17191e':'rgba(255,255,255,.9)';c.beginPath();c.arc(a.x,a.y,cs*.36,0,7);c.fill();c.strokeStyle=hl?'#fff':'#17191e';c.lineWidth=3;c.beginPath();c.arc(a.x,a.y,cs*.18,a.d>0?-2.4:-.7,a.d>0?.9:2.6,a.d<0);c.stroke()});D.text(c,'回す区画と向きをえらんでください',v.bx+W/2,v.by+W+cs*.55,cs*.26,'#c0392b')}
    if(v.cursor&&typeof v.cursor.k==='number'){const cc=v.cursor;c.strokeStyle='#e9821c';c.lineWidth=4;c.beginPath();c.arc(cc.x,cc.y,cs*.44,0,7);c.stroke()}}
});
})();
