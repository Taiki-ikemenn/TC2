/* まるばつ */
(function(){
const D=TC2.draw,LN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const wl=b=>LN.find(l=>b[l[0]]!==-1&&b[l[0]]===b[l[1]]&&b[l[1]]===b[l[2]]);
TC2.board('tictactoe',{
  colors:['#e9821c','#2f5fc4'],names:['まる（先手）','ばつ'],depth:[1,3,9],noise1:3e6,
  help:'交互にまるとばつを書き、縦・横・ななめに3つ並べたら勝ち。<br>{dir} でマスをえらび {a} で書く。',
  init(){return {b:new Array(9).fill(-1),t:0}},
  turn:s=>s.t,
  legal(s){const m=[];for(const i of [4,0,2,6,8,1,3,5,7])if(s.b[i]===-1)m.push(i);return m},
  apply(s,m){const b=s.b.slice();b[m]=s.t;return {b,t:1-s.t}},
  winner(s){const l=wl(s.b);if(l)return s.b[l[0]];return s.b.includes(-1)?null:'draw'},
  evaluate(){return 0},
  geom(v){TC2.gridFit(v,3,3,.1)},
  cells(s,v){return TC2.gridCells(v,3,3)},
  prefCell(s,cs){return cs[4]},
  input(s,k){return s.b[k]===-1?k:null},
  sound(s){TC2.tone(s.t===1?520:440,.07,'sine',.2)},
  draw(c,s,v){const {bx,by,cs}=v,bw=cs*3;
    c.fillStyle='rgba(255,255,255,.7)';D.rr(c,bx-cs*.15,by-cs*.15,bw+cs*.3,bw+cs*.3,cs*.2);c.fill();
    c.strokeStyle='#2b2f3a';c.lineWidth=cs*.05;c.lineCap='round';
    for(let i=1;i<3;i++){c.beginPath();c.moveTo(bx+i*cs,by+cs*.12);c.lineTo(bx+i*cs,by+bw-cs*.12);c.moveTo(bx+cs*.12,by+i*cs);c.lineTo(bx+bw-cs*.12,by+i*cs);c.stroke()}
    for(let i=0;i<9;i++){const p=s.b[i];if(p===-1)continue;const x=bx+(i%3+.5)*cs,y=by+((i/3|0)+.5)*cs,r=cs*.28;const a=i===v.last?Math.min(1,v.anim*1.2):1;c.lineWidth=cs*.09;
      if(p===0){c.strokeStyle='#e9821c';c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*a);c.stroke()}
      else{c.strokeStyle='#2f5fc4';c.beginPath();c.moveTo(x-r,y-r);const t1=Math.min(1,a*2);c.lineTo(x-r+2*r*t1,y-r+2*r*t1);c.stroke();if(a>.5){const t2=(a-.5)*2;c.beginPath();c.moveTo(x+r,y-r);c.lineTo(x+r-2*r*t2,y-r+2*r*t2);c.stroke()}}}
    const l=wl(s.b);if(l){const p=(i)=>[bx+(i%3+.5)*cs,by+((i/3|0)+.5)*cs];const [a,b]=[p(l[0]),p(l[2])];c.strokeStyle='rgba(43,47,58,.8)';c.lineWidth=cs*.06;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
  }
});
})();
