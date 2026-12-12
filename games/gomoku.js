/* 五目ならべ */
(function(){
const D=TC2.draw,N=15,DX=[[1,0],[0,1],[1,1],[1,-1]];
function line(b,i,p){// returns [{len,open}] for 4 dirs if p placed at i
  const r=Math.floor(i/N),c=i%N,res=[];
  for(const [dx,dy] of DX){let len=1,open=0;
    for(const sg of [1,-1]){let x=c+dx*sg,y=r+dy*sg;while(x>=0&&x<N&&y>=0&&y<N&&b[y*N+x]===p){len++;x+=dx*sg;y+=dy*sg}
      if(x>=0&&x<N&&y>=0&&y<N&&b[y*N+x]===-1)open++}
    res.push({len,open})}return res}
function five(b,i,p){return line(b,i,p).some(l=>l.len>=5)}
function val(ls){let v=0,f3=0,f4=0;for(const {len,open} of ls){
  if(len>=5)v+=1e7;else if(len===4)v+=open===2?2e5:open===1?(f4++,2e4):0;else if(len===3)v+=open===2?(f3++,6e3):open===1?600:0;else if(len===2)v+=open===2?300:open===1?40:0;else v+=open*4}
  if(f4>=2||(f4&&f3))v+=1.5e5;if(f3>=2)v+=4e4;return v}
function cands(b){const out=[];let any=false;for(let i=0;i<N*N;i++){if(b[i]!==-1){any=true;continue}const r=i/N|0,c=i%N;let near=false;
  for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const y=r+dy,x=c+dx;if(y>=0&&y<N&&x>=0&&x<N&&b[y*N+x]!==-1){near=true;break}}if(near)out.push(i)}
  if(!any)out.push(7*N+7);return out}
TC2.board('gomoku',{
  colors:['#151515','#efece4'],names:['黒（先手）','白'],
  help:'交互に石を置き、縦・横・ななめのどれかに5つ以上並べたら勝ちです。<br>{dir} で交点をえらび {a} で置く。NPC戦では {x} で「待った」。',
  init(){return {b:new Array(N*N).fill(-1),t:0,w:null,n:0}},
  turn:s=>s.t,
  legal(s){const m=[];for(let i=0;i<N*N;i++)if(s.b[i]===-1)m.push(i);return m},
  apply(s,m){const b=s.b.slice();b[m]=s.t;const w=five(b,m,s.t)?s.t:null;return {b,t:1-s.t,w,n:s.n+1}},
  winner(s){if(s.w!=null)return s.w;if(s.n>=N*N)return 'draw';return null},
  evaluate(){return 0},
  ai(s,lv){const b=s.b,p=s.t;const cs=cands(b);const sc=cs.map(i=>{const a=val(line(b,i,p)),d=val(line(b,i,1-p));const r=i/N|0,c=i%N;const center=-(Math.abs(r-7)+Math.abs(c-7));
      return {i,v:(lv===3?a*1.15+d:lv===2?a+d*.9:a*.8+d*.6)+center}}).sort((x,y)=>y.v-x.v);
    if(lv===3&&sc.length>1&&sc[0].v<1e7){// look one step ahead: avoid moves that let opponent make an open four we can't block
      const top=sc.slice(0,6);let best=top[0],bv=-Infinity;for(const m of top){const nb=b.slice();nb[m.i]=p;let worst=0;for(const j of cands(nb).slice(0,60)){const t=val(line(nb,j,1-p));if(t>worst)worst=t}const v=m.v-worst*.6;if(v>bv){bv=v;best=m}}return best.i}
    if(lv===1){const k=Math.min(sc.length,sc[0].v>=1e7?1:4);return sc[Math.random()*k|0].i}
    return sc[0].i},
  sound(){TC2.sfx('place')},
  geom(v){TC2.gridFit(v,N,N,.02)},
  cells(s,v){return TC2.gridCells(v,N,N)},
  prefCell(s,cs){return cs[7*N+7]},
  input(s,k){return s.b[k]===-1?k:null},
  draw(c,s,v){const {bx,by,cs}=v,bw=cs*N;
    c.fillStyle='rgba(0,0,0,.16)';D.rr(c,bx-cs*.3+4,by-cs*.3+10,bw+cs*.6,bw+cs*.6,cs*.4);c.fill();
    D.wood(c,bx-cs*.3,by-cs*.3,bw+cs*.6,bw+cs*.6,'#e9c182','#d6a764',cs*.4);
    c.strokeStyle='rgba(70,40,10,.75)';c.lineWidth=1.1;for(let i=0;i<N;i++){const o=(i+.5)*cs;c.beginPath();c.moveTo(bx+cs/2,by+o);c.lineTo(bx+bw-cs/2,by+o);c.moveTo(bx+o,by+cs/2);c.lineTo(bx+o,by+bw-cs/2);c.stroke()}
    c.fillStyle='rgba(70,40,10,.85)';[[3,3],[11,3],[7,7],[3,11],[11,11]].forEach(([x,y])=>{c.beginPath();c.arc(bx+(x+.5)*cs,by+(y+.5)*cs,cs*.11,0,7);c.fill()});
    for(let i=0;i<N*N;i++){const p=s.b[i];if(p===-1)continue;const x=bx+(i%N+.5)*cs,y=by+((i/N|0)+.5)*cs;let r=cs*.45;if(i===v.last&&v.anim<1)r*=.7+.3*v.anim;
      D.stone(c,x,y,r,p===0?'#141414':'#e8e4da',p===0?'#4b4b4b':'#ffffff')}
    if(typeof v.last==='number'){const i=v.last;c.fillStyle='#e9821c';c.beginPath();c.arc(bx+(i%N+.5)*cs,by+((i/N|0)+.5)*cs,cs*.1,0,7);c.fill()}
    if(s.w!=null){// highlight win line
      for(let i=0;i<N*N;i++){if(s.b[i]!==s.w)continue;}}
  }
});
})();
