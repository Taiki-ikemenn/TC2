/* 石取りゲーム（ニム） */
(function(){
const D=TC2.draw;const COL=['#8a5a3a','#3a2a1a','#c98a4a','#6b4a2a'];
TC2.board('nim',{
  colors:['#e9821c','#2f5fc4'],names:['先手','後手'],depth:[2,4,6],
  help:'4つの山があります。自分の番に、どれか1つの山から好きな数だけ石を取ります（1個以上）。最後の1個を取った人の勝ち。<br>{dir} で石をえらび {a}。えらんだ石から右の石をぜんぶ取ります。',
  init(seed){const r=TC2.rng(seed||Math.random()*1e9|0);const h=[];for(let i=0;i<4;i++)h.push(2+Math.floor(r()*6));return {h,t:0}},turn:s=>s.t,
  legal(s){const m=[];s.h.forEach((n,i)=>{for(let k=1;k<=n;k++)m.push([i,k])});return m},
  apply(s,m){const h=s.h.slice();h[m[0]]-=m[1];return {h,t:1-s.t,lm:m}},
  winner(s){return s.h.every(x=>x===0)?1-s.t:null},
  evaluate(s,p){const x=s.h.reduce((a,b)=>a^b,0);return (s.t===p?1:-1)*(x?5:-5)},
  ai(s,lv){const x=s.h.reduce((a,b)=>a^b,0);const ms=this.legal(s);
    if(x&&(lv===3||(lv===2&&Math.random()<.6))){for(let i=0;i<s.h.length;i++){const t=s.h[i]^x;if(t<s.h[i])return [i,s.h[i]-t]}}
    return ms[Math.random()*ms.length|0]},
  geom(v){v.cs=Math.min(v.aw/9,v.ah/5.2);v.bx=v.ax+(v.aw-v.cs*8)/2;v.by=v.ay+(v.ah-v.cs*4.4)/2},
  cells(s,v){const o=[];s.h.forEach((n,i)=>{for(let k=0;k<n;k++)o.push({k:i*10+k,x:v.bx+(k+.5)*v.cs,y:v.by+(i+.5)*v.cs*1.1,w:v.cs*.9,h:v.cs*.9})});return o},
  input(s,k){const i=(k/10)|0,j=k%10;if(j>=s.h[i])return null;return [i,s.h[i]-j]},
  ownCursor:true,
  draw(c,s,v){const cs=v.cs;for(let i=0;i<4;i++){const y=v.by+(i+.5)*cs*1.1;c.fillStyle='rgba(140,100,60,.15)';D.rr(c,v.bx-cs*.2,y-cs*.48,cs*8.4,cs*.96,cs*.3);c.fill();D.text(c,String(s.h[i]),v.bx-cs*.6,y,cs*.4,'#6b4a2a');
      const cur=v.cursor&&((v.cursor.k/10)|0)===i?v.cursor.k%10:99;
      for(let k=0;k<s.h[i];k++){const x=v.bx+(k+.5)*cs;const sel=k>=cur;D.stone(c,x,y-(sel?cs*.12:0),cs*.36,COL[(i+k)%4],'#fff');if(sel){c.strokeStyle='#e9821c';c.lineWidth=3;c.beginPath();c.arc(x,y-cs*.12,cs*.4,0,7);c.stroke()}}}
    if(v.last&&v.anim<1){D.text(c,`${v.last[1]}個取った`,v.bx+cs*4,v.by-cs*.4,cs*.35,'#e9821c')}}
});
})();
