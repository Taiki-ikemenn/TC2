/* はさみ将棋 9x9 */
(function(){
const D=TC2.draw,N=9;
function gen(b,p){const m=[];for(let i=0;i<81;i++){if(b[i]!==p)continue;const r=(i/N)|0,c=i%N;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<N&&cc>=0&&cc<N&&b[rr*N+cc]===-1){m.push([i,rr*N+cc]);rr+=dr;cc+=dc}}}return m}
function caps(b,to,p){const out=[];const r=(to/N)|0,c=to%N;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){let rr=r+dr,cc=c+dc,tmp=[];while(rr>=0&&rr<N&&cc>=0&&cc<N&&b[rr*N+cc]===1-p){tmp.push(rr*N+cc);rr+=dr;cc+=dc}
  if(tmp.length&&rr>=0&&rr<N&&cc>=0&&cc<N&&b[rr*N+cc]===p)out.push(...tmp)}return out}
TC2.board('hasami',{
  colors:['#c0392b','#2b2f3a'],names:['と（先手・下）','歩（上）'],depth:[1,2,2],noise1:40,noise2:6,
  help:'コマは将棋の飛車のように、たて・よこにまっすぐ何マスでも動けます（飛びこえはできません）。動いたあと、相手のコマを自分のコマ2つで前後か左右からはさむと取れます（何個並んでいても両はしをはさめばOK）。先に5枚取った方の勝ち。<br>{dir} でえらび {a} でコマ→行き先。',
  init(){const b=new Array(81).fill(-1);for(let c=0;c<N;c++){b[c]=1;b[72+c]=0}return {b,t:0,cap:[0,0],n:0,lc:[]}},turn:s=>s.t,
  legal(s){const m=gen(s.b,s.t);return m.length?m:['pass']},
  apply(s,m){if(m==='pass')return Object.assign({},s,{t:1-s.t,n:s.n+1,lc:[]});const b=s.b.slice();b[m[1]]=b[m[0]];b[m[0]]=-1;const cp=caps(b,m[1],s.t);cp.forEach(i=>b[i]=-1);const cap=s.cap.slice();cap[s.t]+=cp.length;return {b,t:1-s.t,cap,n:s.n+1,lc:cp}},
  winner(s){if(s.cap[0]>=5||s.cap[1]>=5)return s.cap[0]>=5?0:1;if(s.n>=240)return s.cap[0]===s.cap[1]?'draw':s.cap[0]>s.cap[1]?0:1;return null},
  evaluate(s,p){let v=(s.cap[p]-s.cap[1-p])*100;// threat: opponent pieces with one side covered
    for(let i=0;i<81;i++){if(s.b[i]!==1-p)continue;const r=(i/N)|0,c=i%N;if(c>0&&c<N-1&&((s.b[i-1]===p&&s.b[i+1]===-1)||(s.b[i+1]===p&&s.b[i-1]===-1)))v+=8;if(r>0&&r<N-1&&((s.b[i-N]===p&&s.b[i+N]===-1)||(s.b[i+N]===p&&s.b[i-N]===-1)))v+=8}return v+Math.random()},
  order(s,ms){if(ms[0]==='pass')return ms;const sc=m=>{const b=s.b.slice();b[m[1]]=b[m[0]];b[m[0]]=-1;return caps(b,m[1],s.t).length};return ms.map(m=>[sc(m),m]).sort((a,b)=>b[0]-a[0]).slice(0,36).map(x=>x[1])},
  score:(s,p)=>s.cap[p]+' 枚',
  sound(s){if(s.lc&&s.lc.length)TC2.sfx('hit');else TC2.sfx('place')},
  geom(v){TC2.gridFit(v,N,N,.04)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k,ui){const ms=gen(s.b,s.t);if(s.b[k]===s.t){ui.sel=k;return null}if(ui.sel==null)return null;return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null},
  draw(c,s,v){const {bx,by,cs}=v,bw=cs*N;D.wood(c,bx-cs*.2,by-cs*.2,bw+cs*.4,bw+cs*.4,'#e9c182','#d6a764',cs*.2);
    c.strokeStyle='rgba(70,40,10,.7)';c.lineWidth=1.2;for(let i=0;i<=N;i++){c.beginPath();c.moveTo(bx+i*cs,by);c.lineTo(bx+i*cs,by+bw);c.moveTo(bx,by+i*cs);c.lineTo(bx+bw,by+i*cs);c.stroke()}
    if(v.sel!=null)v.legal.filter(m=>m[0]===v.sel).forEach(m=>{c.fillStyle='rgba(233,130,28,.35)';c.fillRect(bx+(m[1]%N)*cs+2,by+((m[1]/N)|0)*cs+2,cs-4,cs-4)});
    for(let i=0;i<81;i++){const p=s.b[i];if(p<0)continue;const x=bx+(i%N+.5)*cs,y=by+(((i/N)|0)+.5)*cs;c.save();c.translate(x,y);if(p===1)c.rotate(Math.PI);const w=cs*.38;
      c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=4;c.shadowOffsetY=2;c.fillStyle='#f7e6c4';c.beginPath();c.moveTo(0,-w);c.lineTo(w*.75,-w*.55);c.lineTo(w*.85,w);c.lineTo(-w*.85,w);c.lineTo(-w*.75,-w*.55);c.closePath();c.fill();c.shadowColor='transparent';
      c.strokeStyle=i===v.sel?'#e9821c':'rgba(90,52,18,.6)';c.lineWidth=i===v.sel?3:1.2;c.stroke();D.text(c,p===0?'と':'歩',0,w*.18,w*.95,p===0?'#c0392b':'#2b2f3a');c.restore()}
    if(v.last&&Array.isArray(v.last)){const i=v.last[1];c.strokeStyle='rgba(233,130,28,.8)';c.lineWidth=2;c.strokeRect(bx+(i%N)*cs+1,by+((i/N)|0)*cs+1,cs-2,cs-2)}}
});
})();
