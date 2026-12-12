/* 四目ならべ */
(function(){
const D=TC2.draw,C=7,R=6;
function win(b,i,p){const r=i/C|0,c=i%C;for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let n=1;for(const sg of [1,-1]){let x=c+dx*sg,y=r+dy*sg;while(x>=0&&x<C&&y>=0&&y<R&&b[y*C+x]===p){n++;x+=dx*sg;y+=dy*sg}}if(n>=4)return true}return false}
function winLine(b,p){for(let i=0;i<C*R;i++){if(b[i]!==p)continue;const r=i/C|0,c=i%C;for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){const L=[];for(let k=0;k<4;k++){const x=c+dx*k,y=r+dy*k;if(x<0||x>=C||y<0||y>=R||b[y*C+x]!==p)break;L.push(y*C+x)}if(L.length===4)return L}}return []}
TC2.board('connect4',{
  colors:['#e2493f','#f5c23b'],names:['赤（先手）','黄'],depth:[2,5,8],noise1:120,
  help:'列をえらんでコマを落とします。縦・横・ななめに4つそろえたら勝ち。<br>{dir} で列をえらび {a} で落とす。NPC戦では {x} で「待った」。',
  init(){return {b:new Array(C*R).fill(-1),t:0,w:null,n:0,li:-1}},
  turn:s=>s.t,
  legal(s){const m=[];for(const c of [3,2,4,1,5,0,6])if(s.b[c]===-1)m.push(c);return m},
  apply(s,m){const b=s.b.slice();let r=R-1;while(b[r*C+m]!==-1)r--;const i=r*C+m;b[i]=s.t;return {b,t:1-s.t,w:win(b,i,s.t)?s.t:null,n:s.n+1,li:i}},
  winner(s){if(s.w!=null)return s.w;return s.n>=C*R?'draw':null},
  evaluate(s,p){const b=s.b;let v=0;for(let r=0;r<R;r++)if(b[r*C+3]===p)v+=6;else if(b[r*C+3]===1-p)v-=6;
    for(let i=0;i<C*R;i++){const r=i/C|0,c=i%C;for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){const x3=c+dx*3,y3=r+dy*3;if(x3<0||x3>=C||y3<0||y3>=R)continue;
      let me=0,op=0;for(let k=0;k<4;k++){const q=b[(r+dy*k)*C+c+dx*k];if(q===p)me++;else if(q===1-p)op++}
      if(me&&!op)v+=me===3?50:me===2?10:1;else if(op&&!me)v-=op===3?60:op===2?10:1}}return v},
  geom(v){TC2.gridFit(v,C,R+1,.06)},
  cells(s,v){const out=[];for(let c=0;c<C;c++)out.push({k:c,x:v.bx+(c+.5)*v.cs,y:v.by+v.cs*(R/2+1),w:v.cs,h:v.cs*(R+1)});return out},
  ownCursor:true,
  prefCell(s,cs){return cs[3]},
  input(s,k){return s.b[k]===-1?k:null},
  sound(s){TC2.tone(300,.08,'triangle',.2,.12);TC2.noise(.05,.1,.12,1500)},
  draw(c,s,v){const {bx,by,cs}=v,top=by+cs,bw=cs*C,bh=cs*R;
    // hover disc
    const cur=v.cursor;const t=s.t;
    if(cur&&!v.over){const x=bx+(cur.k+.5)*cs;D.stone(c,x,by+cs*.5,cs*.4,t===0?'#d63c32':'#efb72c',t===0?'#f07a6f':'#ffe08a');
      c.fillStyle='rgba(233,130,28,.12)';c.fillRect(bx+cur.k*cs,top,cs,bh)}
    // pieces behind board
    const L=s.w!=null?winLine(s.b,s.w):[];
    for(let i=0;i<C*R;i++){const p=s.b[i];if(p===-1)continue;const col=i%C,row=i/C|0;let y=top+(row+.5)*cs;
      if(i===s.li&&v.anim<1){const a=v.anim;y=by+cs*.5+(y-by-cs*.5)*a*a}
      D.stone(c,bx+(col+.5)*cs,y,cs*.4,p===0?'#d63c32':'#efb72c',p===0?'#f07a6f':'#ffe08a',false)}
    // board with holes
    c.save();c.beginPath();D.rr(c,bx-cs*.12,top-cs*.08,bw+cs*.24,bh+cs*.2,cs*.22);for(let r=0;r<R;r++)for(let k=0;k<C;k++){c.moveTo(bx+(k+.5)*cs+cs*.41,top+(r+.5)*cs);c.arc(bx+(k+.5)*cs,top+(r+.5)*cs,cs*.41,0,7,true)}
    c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=cs*.3;c.shadowOffsetY=cs*.08;const g=c.createLinearGradient(0,top,0,top+bh);g.addColorStop(0,'#3a6fd6');g.addColorStop(1,'#2a56b4');c.fillStyle=g;c.fill('evenodd');c.restore();
    c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=2;for(let r=0;r<R;r++)for(let k=0;k<C;k++){c.beginPath();c.arc(bx+(k+.5)*cs,top+(r+.5)*cs,cs*.41,0,7);c.stroke()}
    L.forEach(i=>{D.ring(c,bx+(i%C+.5)*cs,top+((i/C|0)+.5)*cs,cs*.3,'#fff',4)});
    if(cur&&!v.over){c.strokeStyle='#e9821c';c.lineWidth=4;D.rr(c,bx+cur.k*cs+3,top+2,cs-6,bh-4,cs*.3);c.stroke()}
  }
});
})();
