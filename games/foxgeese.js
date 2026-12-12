/* キツネとガチョウ */
(function(){
const D=TC2.draw,N=7;const ok=(r,c)=>r>=0&&r<N&&c>=0&&c<N&&((r>=2&&r<=4)||(c>=2&&c<=4));
function gen(s){const b=s.b,m=[];if(s.t===0){// geese: up/left/right
    for(let i=0;i<N*N;i++){if(b[i]!==0)continue;const r=(i/N)|0,c=i%N;for(const [dr,dc] of [[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(ok(rr,cc)&&b[rr*N+cc]===-1)m.push([i,rr*N+cc])}}}
  else{const i=b.indexOf(1);const r=(i/N)|0,c=i%N;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(ok(rr,cc)&&b[rr*N+cc]===-1)m.push([i,rr*N+cc]);const r2=r+2*dr,c2=c+2*dc;if(ok(rr,cc)&&b[rr*N+cc]===0&&ok(r2,c2)&&b[r2*N+c2]===-1)m.push([i,r2*N+c2])}}return m}
TC2.board('foxgeese',{
  colors:['#f4f1ea','#e9821c'],names:['ガチョウ（13羽・先手）','キツネ（1匹）'],depth:[2,4,6],noise1:60,
  help:'ガチョウ13羽とキツネ1匹の追いかけっこ。ガチョウは前（上）と横に1マス、キツネはたて・よこ自由に1マス動けます。キツネはとなりのガチョウを飛びこえて取れます。ガチョウはキツネを囲んで動けなくしたら勝ち、キツネはガチョウを4羽未満にしたら勝ち。<br>{dir} でえらび {a} でコマ→行き先。',
  init(){const b=new Array(N*N).fill(-1);for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(!ok(r,c))b[r*N+c]=-9;else if(r>=4)b[r*N+c]=0}b[2*N+3]=1;return {b,t:0,n:0}},turn:s=>s.t,legal:gen,
  apply(s,m){const b=s.b.slice();const pc=b[m[0]];b[m[0]]=-1;b[m[1]]=pc;let cap=false;if(pc===1){const r0=(m[0]/N)|0,c0=m[0]%N,r1=(m[1]/N)|0,c1=m[1]%N;if(Math.abs(r1-r0)+Math.abs(c1-c0)===2){b[((r0+r1)/2)*N+(c0+c1)/2]=-1;cap=true}}return {b,t:1-s.t,n:s.n+1,cap}},
  winner(s){const g=s.b.filter(x=>x===0).length;if(g<4)return 1;if(!gen(s).length)return 1-s.t;if(s.n>=200)return 'draw';return null},
  evaluate(s,p){const g=s.b.filter(x=>x===0).length;const fm=gen({b:s.b,t:1}).length;let v=g*40-fm*12;const fi=s.b.indexOf(1);v+=((fi/N)|0)*-3;return p===0?v:-v},
  sound(s){TC2.sfx(s.cap?'hit':'place')},
  geom(v){TC2.gridFit(v,N,N,.04)},cells(s,v){return TC2.gridCells(v,N,N,(c,r)=>ok(r,c)?r*N+c:null)},
  input(s,k,ui){const ms=gen(s);if(s.b[k]===s.t){ui.sel=k;return null}if(ui.sel==null){if(s.t===1){ui.sel=s.b.indexOf(1);}else return null}return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null},
  draw(c,s,v){const {bx,by,cs}=v;
    for(let i=0;i<N*N;i++){const r=(i/N)|0,cc=i%N;if(!ok(r,cc))continue;c.fillStyle='#9ccf7a';c.fillRect(bx+cc*cs-1,by+r*cs-1,cs+2,cs+2)}
    c.strokeStyle='#5d8f3e';c.lineWidth=3;for(let i=0;i<N*N;i++){const r=(i/N)|0,cc=i%N;if(!ok(r,cc))continue;const x=bx+(cc+.5)*cs,y=by+(r+.5)*cs;if(ok(r,cc+1)){c.beginPath();c.moveTo(x,y);c.lineTo(x+cs,y);c.stroke()}if(ok(r+1,cc)){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+cs);c.stroke()}}
    const tg=v.sel!=null?v.legal.filter(m=>m[0]===v.sel).map(m=>m[1]):[];
    for(let i=0;i<N*N;i++){const r=(i/N)|0,cc=i%N;if(!ok(r,cc))continue;const x=bx+(cc+.5)*cs,y=by+(r+.5)*cs;c.fillStyle='#5d8f3e';c.beginPath();c.arc(x,y,cs*.08,0,7);c.fill();const p=s.b[i];
      if(p===0){c.fillStyle='#fff';c.beginPath();c.ellipse(x,y+cs*.06,cs*.3,cs*.22,0,0,7);c.fill();c.beginPath();c.arc(x+cs*.12,y-cs*.16,cs*.13,0,7);c.fill();c.fillStyle='#e9a23b';c.beginPath();c.moveTo(x+cs*.22,y-cs*.18);c.lineTo(x+cs*.36,y-cs*.12);c.lineTo(x+cs*.22,y-cs*.1);c.fill();c.fillStyle='#222';c.beginPath();c.arc(x+cs*.14,y-cs*.19,cs*.025,0,7);c.fill()}
      if(p===1){c.fillStyle='#e9821c';c.beginPath();c.moveTo(x-cs*.28,y-cs*.3);c.lineTo(x-cs*.12,y-cs*.08);c.lineTo(x+cs*.12,y-cs*.08);c.lineTo(x+cs*.28,y-cs*.3);c.lineTo(x+cs*.3,y+cs*.05);c.lineTo(x,y+cs*.32);c.lineTo(x-cs*.3,y+cs*.05);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(x-cs*.18,y+cs*.08);c.lineTo(x,y+cs*.32);c.lineTo(x+cs*.18,y+cs*.08);c.fill();c.fillStyle='#222';c.beginPath();c.arc(x-cs*.1,y-cs*.02,cs*.035,0,7);c.arc(x+cs*.1,y-cs*.02,cs*.035,0,7);c.arc(x,y+cs*.28,cs*.04,0,7);c.fill()}
      if(tg.includes(i)){c.fillStyle='rgba(233,130,28,.6)';c.beginPath();c.arc(x,y,cs*.14,0,7);c.fill()}if(i===v.sel){c.strokeStyle='#17191e';c.lineWidth=3;c.beginPath();c.arc(x,y,cs*.42,0,7);c.stroke()}}}
});
})();
