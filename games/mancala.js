/* マンカラ (Kalah 6x4) */
(function(){
const D=TC2.draw;const COL=['#e2493f','#2f5fc4','#f5c23b','#3fa56a','#f4f1ea','#9b6fd6'];
// 0-5 p0 pits (left->right bottom), 6 p0 store (right), 7-12 p1 pits (right->left top), 13 p1 store (left)
function sow(s,m){const a=s.a.slice(),p=s.t;let n=a[m];a[m]=0;let i=m;const skip=p===0?13:6;
  while(n>0){i=(i+1)%14;if(i===skip)continue;a[i]++;n--}
  let extra=false,cap=0;const store=p===0?6:13;
  if(i===store)extra=true;
  else if(a[i]===1&&((p===0&&i<=5)||(p===1&&i>=7&&i<=12))){const o=12-i;if(a[o]>0){cap=a[o]+1;a[store]+=cap;a[o]=0;a[i]=0}}
  let t=extra?p:1-p;
  const s0=a.slice(0,6).reduce((x,y)=>x+y,0),s1=a.slice(7,13).reduce((x,y)=>x+y,0);let end=false;
  if(s0===0||s1===0){for(let k=0;k<6;k++){a[6]+=a[k];a[k]=0;a[13]+=a[k+7];a[k+7]=0}end=true}
  return {a,t,extra,cap,end,last:i}}
TC2.board('mancala',{
  colors:['#e9821c','#2f5fc4'],names:['手前（先手）','奥'],depth:[2,6,9],noise1:6,
  help:'自分の側のくぼみを1つえらぶと、中の石を反時計回りに1つずつまきます。最後の石が自分のゴール（端の大きな穴）に入ったらもう一回。最後の石が自分側の空のくぼみに入ったら、向かいの石といっしょにゴールへ。片側が空になったら終わり、ゴールの石が多い方の勝ち。<br>{dir} でくぼみをえらび {a} でまく。',
  init(){const a=new Array(14).fill(4);a[6]=0;a[13]=0;return {a,t:0,end:false}},
  turn:s=>s.t,
  legal(s){const m=[];const r=s.t===0?[0,1,2,3,4,5]:[7,8,9,10,11,12];for(const i of r)if(s.a[i]>0)m.push(i);return m},
  apply:sow,
  winner(s){if(!s.end)return null;return s.a[6]===s.a[13]?'draw':s.a[6]>s.a[13]?0:1},
  evaluate(s,p){const me=p===0?6:13,op=p===0?13:6;let v=(s.a[me]-s.a[op])*10;const side=p===0?[0,5]:[7,12],oside=p===0?[7,12]:[0,5];
    for(let i=side[0];i<=side[1];i++)v+=s.a[i]*.6;for(let i=oside[0];i<=oside[1];i++)v-=s.a[i]*.6;return v},
  order(s,ms){return ms.slice().sort((a,b)=>((b+s.a[b])%14===(s.t===0?6:13))-((a+s.a[a])%14===(s.t===0?6:13)))},
  score:(s,p)=>s.a[p===0?6:13],
  sound(s,m){for(let k=0;k<Math.min(6,s.a.length);k++)TC2.tone(700+k*60,.04,'sine',.1,k*.04);if(s.extra)TC2.tone(1100,.12,'triangle',.14,.28);if(s.cap)TC2.sfx('pop')},
  geom(v){const w=Math.min(v.aw,v.ah*2.6);v.bw=w;v.bh=w/2.6;v.bx=v.ax+(v.aw-w)/2;v.by=v.ay+(v.ah-v.bh)/2;v.pw=w/8},
  pos(v,i){const pw=v.pw;if(i===6)return [v.bx+pw*7.35,v.by+v.bh/2];if(i===13)return [v.bx+pw*.65,v.by+v.bh/2];
    if(i<6)return [v.bx+pw*(1.5+i),v.by+v.bh*.72];return [v.bx+pw*(1.5+(12-i)),v.by+v.bh*.28]},
  cells(s,v){const out=[];for(const i of [0,1,2,3,4,5,7,8,9,10,11,12]){const [x,y]=this.pos(v,i);out.push({k:i,x,y,w:v.pw*.92,h:v.bh*.4})}return out},
  input(s,k){return this.legal(s).includes(k)?k:null},
  draw(c,s,v){const {bx,by,bw,bh,pw}=v;
    c.fillStyle='rgba(0,0,0,.18)';D.rr(c,bx+4,by+12,bw,bh,bh*.3);c.fill();
    D.wood(c,bx,by,bw,bh,'#b07a45','#8a5a2e',bh*.3);
    for(let i=0;i<14;i++){const [x,y]=this.pos(v,i);const store=i===6||i===13;const rw=store?pw*.42:pw*.4,rh=store?bh*.38:bh*.17;
      c.fillStyle='#6a421d';c.beginPath();c.ellipse(x,y,rw,rh,0,0,7);c.fill();c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(x,y+rh*.15,rw*.92,rh*.85,0,0,7);c.fill();
      // stones
      const n=s.a[i];const rnd=TC2.rng(i*131+7);const sr=pw*.07;
      for(let k=0;k<Math.min(n,30);k++){const ang=rnd()*7,rad=rnd();const sx=x+Math.cos(ang)*rad*(rw-sr*1.4),sy=y+Math.sin(ang)*rad*(rh-sr*1.4);D.stone(c,sx,sy,sr,COL[(k+i)%COL.length],'#fff',false)}
      const ty=store?y:(i<6?y+bh*.2:y-bh*.2);D.text(c,String(n),x,ty,pw*.2,'#fff3dd');
      if(v.last===i&&v.anim<1){D.ring(c,x,y,rw*(1+.1*v.anim),'rgba(255,220,150,'+(1-v.anim)+')',3)}}
    const lg=new Set(v.legal||[]);lg.forEach(i=>{const [x,y]=this.pos(v,i);c.strokeStyle='rgba(255,230,180,.45)';c.lineWidth=2;c.beginPath();c.ellipse(x,y,pw*.44,bh*.19,0,0,7);c.stroke()});
    D.text(c,'奥',bx+pw*.65,by+bh*.2,pw*.15,'#f6e3c4');D.text(c,'手前',bx+pw*7.35,by+bh*.8,pw*.15,'#f6e3c4');
    if(v.cursor){const cc=v.cursor;c.strokeStyle='#ffb347';c.lineWidth=4;c.beginPath();c.ellipse(cc.x,cc.y,pw*.46,bh*.2,0,0,7);c.stroke()}
  },
  ownCursor:true
});
})();
