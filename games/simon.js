/* おぼえてタッチ */
(function(){
const D=TC2.draw;const CO=[['#e2493f','#ff9a8f',330],['#2f9ec4','#9fe0ff',440],['#f5c23b','#fff0a8',554],['#3fa56a','#a8f0c4',660]];
TC2.games.simon={help:'光って音が鳴った順番をおぼえて、同じ順番で押します。1回ごとに1つずつ長くなります。<br>{dir} の上・右・下・左が4つのボタンに対応。{a} でも押せます。タッチは直接タップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let seq=[],pos=0,phase='show',lit=-1,litT=0,cur=0,done=false;
  function next(){seq.push(Math.random()*4|0);pos=0;phase='show';let k=0;const sp=Math.max(260,560-seq.length*22);
    const step=()=>{if(done)return;if(k>=seq.length){phase='input';api.msg('同じ順に押してください',1200);return}light(seq[k]);k++;api.after(sp,step)};api.after(700,step)}
  function light(i){lit=i;litT=performance.now();TC2.tone(CO[i][2],.28,'triangle',.2)}
  function press(i){if(phase!=='input'||done)return;cur=i;light(i);if(seq[pos]!==i){done=true;TC2.sfx('lose');const sc=seq.length-1;const nb=api.best(sc,'high');TC2.addCoins(Math.min(40,sc*3),'おぼえてタッチ');if(sc>=10)api.win();if(sc>=15)api.trophy('m15','15こ覚えた');
      api.after(700,()=>api.result({title:`${sc} こ`,win:null,lines:[['おぼえた数',sc+(nb?'（ベスト）':'')]]}));return}
    pos++;if(pos>=seq.length){phase='show';if(seq.length===8)api.trophy('m8','8こ覚えた');api.after(500,next)}}
  let geo={};C.cv.addEventListener('pointerdown',e=>{const r=C.cv.getBoundingClientRect(),x=e.clientX-r.left-geo.cx,y=e.clientY-r.top-geo.cy;const d=Math.hypot(x,y);if(d<geo.r*.3||d>geo.r)return;const a=Math.atan2(y,x);const i=a<-Math.PI*3/4||a>Math.PI*3/4?3:a<-Math.PI/4?0:a<Math.PI/4?1:2;press(i)});
  next();
  api.loop((dt,t)=>{const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#24272e';ctx.fillRect(0,0,w,h);const r=Math.min(w,h-8*R)*.42,cx=w/2,cy=4.5*R+(h-6*R)/2;geo={cx,cy,r};
    for(let i=0;i<4;i++){const a0=-Math.PI*3/4+i*Math.PI/2+.04,a1=a0+Math.PI/2-.08;const on=lit===i&&performance.now()-litT<240;ctx.fillStyle=on?CO[i][1]:CO[i][0];ctx.globalAlpha=on?1:.75;
      ctx.beginPath();ctx.arc(cx,cy,r,a0,a1);ctx.arc(cx,cy,r*.34,a1,a0,true);ctx.closePath();ctx.fill();ctx.globalAlpha=1;if(TC2.dev!=='touch'&&phase==='input'&&i===cur){ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke()}}
    ctx.fillStyle='#17191e';ctx.beginPath();ctx.arc(cx,cy,r*.3,0,7);ctx.fill();D.text(ctx,String(Math.max(0,seq.length-(phase==='show'?1:0))),cx,cy,r*.18,'#fff');
    api.hud(`<span>${phase==='show'?'見て、おぼえて':'あなたの番'}</span><span>長さ <b>${seq.length}</b></span>`)});
  api.hints([['dir','上・右・下・左'],['a','いまのボタン']]);
  return {onBtn(k){const m={up:0,right:1,down:2,left:3};if(k in m){press(m[k])}if(k==='a')press(cur)}};
}};
})();
