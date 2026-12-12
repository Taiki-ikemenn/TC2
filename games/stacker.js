/* タワーつみ */
(function(){
const D=TC2.draw;const CO=['#e2493f','#e9821c','#f5c23b','#3fa56a','#2f9ec4','#2f5fc4','#9b6fd6'];
TC2.games.stacker={help:'左右に動くブロックを、タイミングよく落として積み上げます。下のブロックからはみ出した部分は切り落とされます。ぴったり重ねるとボーナスで少し広がります。<br>{a} で落とす。タッチは画面をタップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const BW=300,BH=26;let st=[{x:0,w:BW}],cur,dir=1,sp=160,done=false,score=0,perfect=0,chips=[],cam=0;
  function spawn(){const top=st[st.length-1];cur={x:-260,w:top.w};dir=1;sp=160+st.length*7}
  spawn();
  function drop(){if(done)return;const top=st[st.length-1];const l=Math.max(cur.x,top.x),r=Math.min(cur.x+cur.w,top.x+top.w);const w=r-l;
    if(w<=0){done=true;TC2.sfx('lose');chips.push({x:cur.x,w:cur.w,y:st.length,vy:0,t:0});const nb=api.best(score,'high');TC2.addCoins(Math.min(50,score),'タワーつみ');if(score>=20)api.win();api.after(900,()=>api.result({title:`${score} だん`,win:null,lines:[['高さ',score+(nb?'（ベスト）':'')],['ぴったり',perfect+'回']]}));return}
    if(Math.abs(w-top.w)<4&&Math.abs(cur.x-top.x)<4){perfect++;st.push({x:top.x-3,w:Math.min(BW,top.w+6)});TC2.tone(880+Math.min(perfect,10)*40,.1,'sine',.15);if(perfect>=5)api.trophy('p5','ぴったり5回')}
    else{if(cur.x<l)chips.push({x:cur.x,w:l-cur.x,y:st.length,vy:0,t:0});if(cur.x+cur.w>r)chips.push({x:r,w:cur.x+cur.w-r,y:st.length,vy:0,t:0});st.push({x:l,w});TC2.tone(440,.06,'triangle',.15)}
    score++;if(score===30)api.trophy('h30','30だん');spawn()}
  C.cv.addEventListener('pointerdown',drop);
  api.loop((dt,t)=>{if(!done&&dt){cur.x+=dir*sp*dt;if(cur.x>260-cur.w+BW*.5){dir=-1}if(cur.x<-260){dir=1}}
    chips.forEach(c=>{c.vy+=900*dt;c.t+=dt});chips=chips.filter(c=>c.t<2);
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a3a6a');g.addColorStop(1,'#f3c99a');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const s=Math.min(w/700,h/700);const target=Math.max(0,st.length-10)*BH;cam+=(target-cam)*Math.min(1,dt*4);
    ctx.save();ctx.translate(w/2-BW*s/2,h-60*s+cam*s);ctx.scale(s,s);
    const blk=(x,y,ww,i)=>{ctx.fillStyle=CO[i%CO.length];ctx.fillRect(x,-y*BH-BH,ww,BH-2);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x,-y*BH-BH,ww,5)};
    st.forEach((b,i)=>blk(b.x,i,b.w,i));if(!done)blk(cur.x,st.length,cur.w,st.length);
    chips.forEach(c=>{ctx.globalAlpha=Math.max(0,1-c.t/2);ctx.fillStyle=CO[c.y%CO.length];ctx.fillRect(c.x,-c.y*BH-BH+c.vy*c.t*.5,c.w,BH-2);ctx.globalAlpha=1});
    ctx.restore();D.text(ctx,String(score),w/2,h*.18,Math.min(w,h)*.1,'rgba(255,255,255,.9)')});
  api.hints([['a','落とす'],['start','ポーズ']]);
  return {onBtn(k){if(k==='a'||k==='down')drop()}};
}};
})();
