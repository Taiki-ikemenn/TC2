/* ミニオセロ 6x6 */
(function(){
const D=TC2.draw,N=6,DIR=[-9,-8,-7,-1,1,7,8,9];
const W=[100,-20,10,10,-20,100,-20,-40,-5,-5,-40,-20,10,-5,3,3,-5,10,10,-5,3,3,-5,10,-20,-40,-5,-5,-40,-20,100,-20,10,10,-20,100];
function flips(b,i,p){if(b[i]!==-1)return null;const out=[];const r=(i/N)|0,c=i%N;
  for(let k=0;k<8;k++){const ddr=[-1,-1,-1,0,0,1,1,1][k],ddc=[-1,0,1,-1,1,-1,0,1][k];let rr=r+ddr,cc=c+ddc,tmp=[];
    while(rr>=0&&rr<N&&cc>=0&&cc<N&&b[rr*N+cc]===1-p){tmp.push(rr*N+cc);rr+=ddr;cc+=ddc}
    if(tmp.length&&rr>=0&&rr<N&&cc>=0&&cc<N&&b[rr*N+cc]===p)out.push(...tmp)}
  return out.length?out:null}
const moves=(b,p)=>{const m=[];for(let i=0;i<N*N;i++)if(b[i]===-1&&flips(b,i,p))m.push(i);return m};
const count=(b,p)=>b.reduce((a,x)=>a+(x===p),0);
TC2.board('othello6',{
  colors:['#1b1b1b','#f6f4ee'],names:['黒（先手）','白'],depth:[1,4,7],
  help:'自分の石で相手の石を縦・横・ななめにはさむと、はさまれた石が自分の色になります。置ける場所は小さな点で表示されます。置ける場所がないときは自動でパス。最後に石が多い方の勝ちです。<br>{dir} で場所をえらび {a} で置く。NPC戦では {x} で「待った」ができます。',
  init(){const b=new Array(N*N).fill(-1);b[14]=1;b[15]=0;b[20]=0;b[21]=1;return {b,t:0,fl:[]}},
  turn:s=>s.t,
  legal(s){const m=moves(s.b,s.t);return m.length?m:['pass']},
  apply(s,m){const b=s.b.slice();if(m==='pass')return {b,t:1-s.t,fl:[],pass:true};const f=flips(b,m,s.t);b[m]=s.t;f.forEach(i=>b[i]=s.t);return {b,t:1-s.t,fl:f}},
  winner(s){if(moves(s.b,0).length||moves(s.b,1).length)return null;const a=count(s.b,0),c=count(s.b,1);return a===c?'draw':a>c?0:1},
  evaluate(s,p){const b=s.b;let v=0;for(let i=0;i<N*N;i++)if(b[i]===p)v+=W[i];else if(b[i]===1-p)v-=W[i];
    const empt=b.filter(x=>x===-1).length;if(empt<10)v+=(count(b,p)-count(b,1-p))*12;
    v+=(moves(b,p).length-moves(b,1-p).length)*8;return v},
  order(s,ms){return ms.slice().sort((a,b)=>W[b]-W[a])},
  score:(s,p)=>count(s.b,p),
  sound(s,m){if(m==='pass')return;TC2.sfx('place');if(s.fl.length>3)TC2.tone(660,.08,'sine',.12,.06)},
  geom(v){TC2.gridFit(v,N,N,.04)},
  cells(s,v){return TC2.gridCells(v,N,N)},
  prefCell(s,cs){const m=moves(s.b,s.t);return m.length?cs[m[0]]:null},
  input(s,k){return moves(s.b,s.t).includes(k)?k:null},
  draw(c,s,v){const {bx,by,cs}=v,bw=cs*N;
    c.fillStyle='rgba(0,0,0,.18)';D.rr(c,bx-cs*.18+4,by-cs*.18+10,bw+cs*.36,bw+cs*.36,cs*.3);c.fill();
    c.fillStyle='#1f5a3e';D.rr(c,bx-cs*.18,by-cs*.18,bw+cs*.36,bw+cs*.36,cs*.3);c.fill();
    const g=c.createLinearGradient(bx,by,bx+bw,by+bw);g.addColorStop(0,'#3a9a68');g.addColorStop(1,'#2e8058');c.fillStyle=g;c.fillRect(bx,by,bw,bw);
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.2;for(let i=0;i<=N;i++){c.beginPath();c.moveTo(bx+i*cs,by);c.lineTo(bx+i*cs,by+bw);c.moveTo(bx,by+i*cs);c.lineTo(bx+bw,by+i*cs);c.stroke()}
    c.fillStyle='rgba(0,0,0,.45)';[[2,2],[4,2],[2,4],[4,4]].forEach(([x,y])=>{c.beginPath();c.arc(bx+x*cs,by+y*cs,cs*.06,0,7);c.fill()});
    const fl=new Set(s.fl||[]);
    for(let i=0;i<N*N;i++){const p=s.b[i];const x=bx+((i%N)+.5)*cs,y=by+(((i/N)|0)+.5)*cs;
      if(p===-1){if(v.legal.includes(i)){c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.arc(x,y,cs*.12,0,7);c.fill()}continue}
      let sx=1,col=p;if((fl.has(i)||i===v.last)&&v.anim<1){if(fl.has(i)){const a=v.anim;sx=Math.abs(Math.cos(a*Math.PI));col=a<.5?1-p:p}else sx=.6+.4*v.anim}
      c.save();c.translate(x,y);c.scale(Math.max(.06,sx),1);
      D.stone(c,0,0,cs*.4,col===0?'#151515':'#e9e6de',col===0?'#4a4a4a':'#ffffff');c.restore()}
    if(typeof v.last==='number'&&v.anim>=1){const i=v.last;c.fillStyle='#e9821c';c.beginPath();c.arc(bx+((i%N)+.5)*cs,by+(((i/N)|0)+.5)*cs,cs*.07,0,7);c.fill()}
  }
});
})();
