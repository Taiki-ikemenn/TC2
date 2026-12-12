/* シム（三角形を作ったら負け） */
(function(){
const D=TC2.draw;const E=[];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)E.push([i,j]);
const TRI=[];for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)TRI.push([E.findIndex(e=>e[0]===a&&e[1]===b),E.findIndex(e=>e[0]===a&&e[1]===c),E.findIndex(e=>e[0]===b&&e[1]===c)]);
TC2.board('sim',{
  colors:['#e2493f','#2f5fc4'],names:['赤（先手）','青'],depth:[2,4,9],noise1:3e6,
  help:'6つの点の間に、交互に自分の色の線を引きます。自分の色だけで三角形ができてしまったら負け（相手の線は関係ありません）。15本の線のどこかで必ず決着がつきます。<br>{dir} で線をえらび {a} で引く。',
  init(){return {e:new Array(15).fill(-1),t:0,l:null}},turn:s=>s.t,
  legal(s){const m=[];for(let i=0;i<15;i++)if(s.e[i]===-1)m.push(i);return m},
  apply(s,m){const e=s.e.slice();e[m]=s.t;const lose=TRI.some(t=>t.includes(m)&&t.every(k=>e[k]===s.t));return {e,t:1-s.t,l:lose?s.t:null}},
  winner(s){return s.l!=null?1-s.l:null},
  evaluate(s,p){let v=0;TRI.forEach(t=>{const a=t.filter(k=>s.e[k]===p).length,o=t.filter(k=>s.e[k]===1-p).length;if(!o&&a===2)v-=3;if(!a&&o===2)v+=3});return v},
  geom(v){const R=Math.min(v.aw,v.ah)*.42;v.R=R;v.cx=v.ax+v.aw/2;v.cy=v.ay+v.ah/2},
  pt(v,i){const a=-Math.PI/2+i*Math.PI/3;return [v.cx+Math.cos(a)*v.R,v.cy+Math.sin(a)*v.R]},
  cells(s,v){return E.map(([a,b],k)=>{const A=this.pt(v,a),B=this.pt(v,b);const f=b-a===3?.3:.5;return {k,x:A[0]+(B[0]-A[0])*f,y:A[1]+(B[1]-A[1])*f,w:v.R*.22,h:v.R*.22}})},
  input(s,k){return s.e[k]===-1?k:null},ownCursor:true,
  draw(c,s,v){c.fillStyle='rgba(255,252,244,.8)';c.beginPath();c.arc(v.cx,v.cy,v.R*1.2,0,7);c.fill();c.lineCap='round';
    const lt=s.l!=null?TRI.find(t=>t.every(k=>s.e[k]===s.l)):null;
    E.forEach(([a,b],k)=>{const A=this.pt(v,a),B=this.pt(v,b);const p=s.e[k];c.strokeStyle=p===0?'#e2493f':p===1?'#2f5fc4':'rgba(43,47,58,.12)';c.lineWidth=p<0?v.R*.025:v.R*.05;if(lt&&lt.includes(k)){c.lineWidth=v.R*.09}
      c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.stroke();if(v.cursor&&v.cursor.k===k){c.strokeStyle=`rgba(233,130,28,${.5+.4*Math.sin(v.t*6)})`;c.lineWidth=v.R*.06;c.stroke()}});
    for(let i=0;i<6;i++){const [x,y]=this.pt(v,i);c.fillStyle='#2b2f3a';c.beginPath();c.arc(x,y,v.R*.06,0,7);c.fill()}}
});
})();
