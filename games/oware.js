/* アワレ（Oware / Abapa） */
(function(){
const D=TC2.draw;const COL=['#e2493f','#2f5fc4','#f5c23b','#3fa56a','#f4f1ea','#9b6fd6'];
// pits 0-5 p0 (bottom, left->right), 6-11 p1 (top, right->left). counter-clockwise sowing.
const side=(i)=>i<6?0:1;
function sow(a,m){a=a.slice();let n=a[m];a[m]=0;let i=m;while(n>0){i=(i+1)%12;if(i===m)continue;a[i]++;n--}return {a,last:i}}
function apply(s,m){const p=s.t;let {a,last}=sow(s.a,m);const st=s.st.slice();let cap=0;
  if(side(last)!==p){const b=a.slice();let i=last,c=0;while(side(i)!==p&&(b[i]===2||b[i]===3)){c+=b[i];b[i]=0;i=(i+11)%12;if(side(i)===p)break}
    const oppLeft=b.filter((x,k)=>side(k)!==p).reduce((x,y)=>x+y,0);if(c&&oppLeft>0){a=b;st[p]+=c;cap=c}}
  return {a,st,t:1-p,cap}}
function legal(s){const p=s.t,r=p===0?[0,1,2,3,4,5]:[6,7,8,9,10,11];let ms=r.filter(i=>s.a[i]>0);
  const opp=s.a.filter((x,k)=>side(k)!==p).reduce((x,y)=>x+y,0);if(opp===0){const feed=ms.filter(m=>{const n=apply(s,m);return n.a.filter((x,k)=>side(k)!==p).reduce((x,y)=>x+y,0)>0});if(feed.length)ms=feed}return ms}
TC2.board('oware',{
  colors:['#e9821c','#2f5fc4'],names:['手前（先手）','奥'],depth:[2,5,8],noise1:4,
  help:'自分の側のくぼみをえらぶと、中の種を反時計回りに1つずつまきます（12個以上あるときは、えらんだくぼみは飛ばします）。最後の種が相手側に落ちて、そのくぼみが2個か3個になったら取れます。その手前のくぼみも2個か3個なら続けて取れます。相手の種がなくなったら、あげられる手をえらばなければいけません。25個以上取った方の勝ち。<br>{dir} でくぼみをえらび {a} でまく。',
  init(){return {a:new Array(12).fill(4),st:[0,0],t:0}},turn:s=>s.t,
  legal(s){const m=legal(s);return m.length?m:['end']},
  apply(s,m){if(m==='end'){const st=s.st.slice();s.a.forEach((x,k)=>st[side(k)]+=x);return {a:new Array(12).fill(0),st,t:1-s.t,done:true}}return apply(s,m)},
  winner(s){if(s.st[0]>=25)return 0;if(s.st[1]>=25)return 1;if(s.done||s.a.every(x=>x===0))return s.st[0]===s.st[1]?'draw':s.st[0]>s.st[1]?0:1;return null},
  evaluate(s,p){return (s.st[p]-s.st[1-p])*10+s.a.filter((x,k)=>side(k)===p).reduce((x,y)=>x+y,0)*.3},
  score:(s,p)=>s.st[p],
  sound(s){for(let k=0;k<4;k++)TC2.tone(700+k*70,.04,'sine',.1,k*.04);if(s.cap)TC2.sfx('pop')},
  geom(v){const w=Math.min(v.aw,v.ah*2.4);v.bw=w;v.bh=w/2.4;v.bx=v.ax+(v.aw-w)/2;v.by=v.ay+(v.ah-v.bh)/2;v.pw=w/7.4},
  pos(v,i){const pw=v.pw;if(i<6)return [v.bx+pw*(1.2+i),v.by+v.bh*.7];return [v.bx+pw*(1.2+(11-i)),v.by+v.bh*.3]},
  cells(s,v){return [...Array(12).keys()].map(i=>{const [x,y]=this.pos(v,i);return {k:i,x,y,w:v.pw*.9,h:v.bh*.38}})},
  input(s,k){return legal(s).includes(k)?k:null},ownCursor:true,
  draw(c,s,v){const {bx,by,bw,bh,pw}=v;c.fillStyle='rgba(0,0,0,.18)';D.rr(c,bx+4,by+12,bw,bh,bh*.25);c.fill();D.wood(c,bx,by,bw,bh,'#b07a45','#8a5a2e',bh*.25);
    for(let i=0;i<12;i++){const [x,y]=this.pos(v,i);const rw=pw*.42,rh=bh*.17;c.fillStyle='#6a421d';c.beginPath();c.ellipse(x,y,rw,rh,0,0,7);c.fill();
      const n=s.a[i];const rnd=TC2.rng(i*97+3);for(let k=0;k<Math.min(n,24);k++){const ang=rnd()*7,rad=rnd();D.stone(c,x+Math.cos(ang)*rad*(rw-pw*.08),y+Math.sin(ang)*rad*(rh-pw*.06),pw*.065,COL[(k+i)%6],'#fff',false)}
      D.text(c,String(n),x,i<6?y+bh*.22:y-bh*.22,pw*.2,'#fff3dd')}
    D.text(c,'取った数',bx+pw*.35,by+bh*.5,pw*.14,'#f6e3c4');D.text(c,String(s.st[1]),bx+bw-pw*.45,by+bh*.3,pw*.3,'#cfe0ff');D.text(c,String(s.st[0]),bx+bw-pw*.45,by+bh*.7,pw*.3,'#ffe0bf');
    if(v.cursor){const cc=v.cursor;c.strokeStyle='#ffb347';c.lineWidth=4;c.beginPath();c.ellipse(cc.x,cc.y,pw*.46,bh*.2,0,0,7);c.stroke()}}
});
})();
