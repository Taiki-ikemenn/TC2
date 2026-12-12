/* ブレイクスルー 6x6 */
(function(){
const D=TC2.draw,N=6;
function gen(b,p){const m=[],dir=p===0?-1:1;for(let i=0;i<N*N;i++){if(b[i]!==p)continue;const r=(i/N)|0,c=i%N,rr=r+dir;if(rr<0||rr>=N)continue;
  for(const dc of [-1,0,1]){const cc=c+dc;if(cc<0||cc>=N)continue;const j=rr*N+cc;if(dc===0){if(b[j]===-1)m.push([i,j])}else if(b[j]!==p)m.push([i,j])}}return m}
TC2.board('breakthrough',{
  colors:['#c0392b','#2b2f3a'],names:['赤（下から）','黒（上から）'],depth:[2,3,5],noise1:30,
  help:'コマは前・ななめ前に1マス進めます。相手のコマはななめ前にいるときだけ取れます（まっすぐ前では取れない）。相手のいちばん奥の列に1つでもたどりつくか、相手のコマを全部取れば勝ち。<br>{dir} でえらび {a} でコマ→行き先。',
  init(){const b=new Array(N*N).fill(-1);for(let i=0;i<N*2;i++){b[i]=1;b[N*N-1-i]=0}return {b,t:0}},turn:s=>s.t,
  legal(s){return gen(s.b,s.t)},
  apply(s,m){const b=s.b.slice();const cap=b[m[1]]!==-1;b[m[1]]=b[m[0]];b[m[0]]=-1;return {b,t:1-s.t,cap}},
  winner(s){for(let c=0;c<N;c++){if(s.b[c]===0)return 0;if(s.b[(N-1)*N+c]===1)return 1}if(!s.b.includes(0))return 1;if(!s.b.includes(1))return 0;if(!gen(s.b,s.t).length)return 1-s.t;return null},
  evaluate(s,p){let v=0;for(let i=0;i<N*N;i++){const x=s.b[i];if(x<0)continue;const r=(i/N)|0;const adv=x===0?N-1-r:r;let w=100+adv*adv*6;if(adv===N-2)w+=60;v+=x===p?w:-w}return v},
  order(s,ms){return ms.slice().sort((a,b)=>(s.b[b[1]]!==-1)-(s.b[a[1]]!==-1))},
  sound(s){TC2.sfx(s.cap?'hit':'place')},
  geom(v){TC2.gridFit(v,N,N,.05)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k,ui){const ms=gen(s.b,s.t);if(s.b[k]===s.t){ui.sel=k;return null}if(ui.sel==null)return null;return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null},
  draw(c,s,v){const {bx,by,cs}=v;D.wood(c,bx-cs*.15,by-cs*.15,cs*N+cs*.3,cs*N+cs*.3,'#e9dcc3','#d8c6a6',cs*.2);
    for(let i=0;i<N*N;i++){const x=bx+(i%N)*cs,y=by+((i/N)|0)*cs;if(((i%N)+((i/N)|0))%2){c.fillStyle='rgba(120,80,40,.15)';c.fillRect(x,y,cs,cs)}}
    if(v.sel!=null)v.legal.filter(m=>m[0]===v.sel).forEach(m=>{c.fillStyle='rgba(233,130,28,.4)';c.beginPath();c.arc(bx+(m[1]%N+.5)*cs,by+(((m[1]/N)|0)+.5)*cs,cs*.15,0,7);c.fill()});
    for(let i=0;i<N*N;i++){const p=s.b[i];if(p<0)continue;let x=bx+(i%N+.5)*cs,y=by+(((i/N)|0)+.5)*cs;if(v.last&&v.last[1]===i&&v.anim<1){const f=v.last[0];x=bx+((f%N)+((i%N)-(f%N))*v.anim+.5)*cs;y=by+(((f/N)|0)+(((i/N)|0)-((f/N)|0))*v.anim+.5)*cs}
      const col=p===0?'#c0392b':'#2b2f3a';c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x,y+cs*.3,cs*.28,cs*.08,0,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y-cs*.18,cs*.14,0,7);c.fill();c.beginPath();c.moveTo(x-cs*.26,y+cs*.3);c.quadraticCurveTo(x,y-cs*.35,x+cs*.26,y+cs*.3);c.fill();
      if(i===v.sel){c.strokeStyle='#e9821c';c.lineWidth=3;c.strokeRect(bx+(i%N)*cs+3,by+((i/N)|0)*cs+3,cs-6,cs-6)}}}
});
})();
