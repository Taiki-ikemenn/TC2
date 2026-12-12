/* アタックス 7x7 */
(function(){
const D=TC2.draw,N=7;
function gen(b,p){const m=[];for(let i=0;i<N*N;i++){if(b[i]!==p)continue;const r=(i/N)|0,c=i%N;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;const j=rr*N+cc;if(b[j]!==-1)continue;const far=Math.max(Math.abs(dr),Math.abs(dc))===2;m.push(far?[i,j]:[-1,j])}}
  // dedupe clone moves
  const seen=new Set();return m.filter(x=>{if(x[0]!==-1)return true;if(seen.has(x[1]))return false;seen.add(x[1]);return true})}
const cnt=(b,p)=>b.reduce((a,x)=>a+(x===p),0);
TC2.board('ataxx',{
  colors:['#e2493f','#4fb3e8'],names:['赤（先手）','青'],depth:[1,2,3],noise1:8,
  help:'自分のコマを1マス動かすと、元の場所にも残って増えます（クローン）。2マス先へは跳ぶことができ、こちらは元の場所から移動します。動いた先のまわり8マスの相手コマは全部自分の色に。盤が埋まったときコマが多い方の勝ち。<br>{dir} でえらび {a} でコマ→行き先。',
  init(){const b=new Array(N*N).fill(-1);b[0]=0;b[N*N-1]=0;b[N-1]=1;b[N*(N-1)]=1;[16,18,30,32].forEach(i=>b[i]=-2);return {b,t:0,fl:[]}},
  turn:s=>s.t,
  legal(s){const m=gen(s.b,s.t);return m.length?m:['pass']},
  apply(s,m){const b=s.b.slice();if(m==='pass')return {b,t:1-s.t,fl:[],pass:(s.pass||0)+1};const p=s.t;if(m[0]>=0)b[m[0]]=-1;b[m[1]]=p;const fl=[];const r=(m[1]/N)|0,c=m[1]%N;
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if(rr<0||rr>=N||cc<0||cc>=N)continue;const j=rr*N+cc;if(b[j]===1-p){b[j]=p;fl.push(j)}}return {b,t:1-p,fl,pass:0}},
  winner(s){const a=cnt(s.b,0),c=cnt(s.b,1);if(!a)return 1;if(!c)return 0;if(!s.b.includes(-1)||(s.pass>=2)||(!gen(s.b,0).length&&!gen(s.b,1).length))return a===c?'draw':a>c?0:1;return null},
  evaluate(s,p){return (cnt(s.b,p)-cnt(s.b,1-p))*10},
  order(s,ms){return ms.slice().sort((x,y)=>(x[0]===-1?-1:1)-(y[0]===-1?-1:1))},
  score:(s,p)=>cnt(s.b,p),
  sound(s,m){TC2.sfx('place');if(s.fl&&s.fl.length)TC2.tone(700+s.fl.length*60,.08,'sine',.12,.06)},
  geom(v){TC2.gridFit(v,N,N,.05)},cells(s,v){return TC2.gridCells(v,N,N)},
  input(s,k,ui){const ms=gen(s.b,s.t);if(s.b[k]===s.t){ui.sel=k;return null}if(ui.sel==null){const cl=ms.find(m=>m[0]===-1&&m[1]===k);return cl||null}
    const r0=(ui.sel/N)|0,c0=ui.sel%N,r=(k/N)|0,c=k%N;const d=Math.max(Math.abs(r-r0),Math.abs(c-c0));if(d===1)return ms.find(m=>m[0]===-1&&m[1]===k)||null;if(d===2)return ms.find(m=>m[0]===ui.sel&&m[1]===k)||null;return null},
  draw(c,s,v){const {bx,by,cs}=v;c.fillStyle='#2b2342';D.rr(c,bx-cs*.15,by-cs*.15,cs*N+cs*.3,cs*N+cs*.3,cs*.25);c.fill();
    const sel=v.sel;
    for(let i=0;i<N*N;i++){const x=bx+(i%N)*cs,y=by+((i/N)|0)*cs;c.fillStyle=s.b[i]===-2?'#1a1428':'#3b2f5c';D.rr(c,x+2,y+2,cs-4,cs-4,cs*.15);c.fill();
      if(sel!=null&&s.b[i]===-1){const d=Math.max(Math.abs(((i/N)|0)-((sel/N)|0)),Math.abs(i%N-sel%N));if(d<=2){c.fillStyle=d===1?'rgba(63,165,106,.45)':'rgba(245,194,59,.35)';D.rr(c,x+4,y+4,cs-8,cs-8,cs*.12);c.fill()}}
      const p=s.b[i];if(p<0)continue;let r=cs*.38;let col=p;if(s.fl&&s.fl.includes(i)&&v.anim<1){r*=.7+.3*v.anim;if(v.anim<.5)col=1-p}
      D.stone(c,x+cs/2,y+cs/2,r,col===0?'#d63c32':'#3a9bd6',col===0?'#ff8a80':'#a8e0ff');if(i===sel){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x+cs/2,y+cs/2,r+3,0,7);c.stroke()}}}
});
})();
