/* ハイ&ロー */
(function(){
const D=TC2.draw;
TC2.games.highlow={help:'次のカードが今のカードより「高い」か「低い」かを当てます。同じ数字はセーフ。当てるたびにポイントが倍に。「ここでやめる」でポイントを確定。はずれると、その回のポイントはなくなります。A=1、K=13。<br>{dir} でえらんで {a} で決定。{y} でここでやめる。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let deck=TC2.deck(1),cur=deck.pop(),nxt=null,pot=10,bank=0,streak=0,phase='guess',flipT=0,res='',best=0,round=1;cur.up=true;
  const bar=api.bar([]);
  function ui(){api.hud(`<span>確定ポイント <b>${bank}</b></span><span>今回 <b>${pot}</b></span><span>連続 <b>${streak}</b></span><span>${round} / 10 回目</span>`);
    if(phase==='guess')bar.set([{label:'ハイ',icon:'up',fn:()=>guess(1),first:true},{label:'ロー',icon:'down',fn:()=>guess(-1)},{label:'ここでやめる',icon:'check',fn:cash,key:'y',dis:streak===0}]);
    else if(phase==='lost'||phase==='cash')bar.set([{label:round>=10?'結果を見る':'次へ',icon:'refresh',fn:next,first:true}]);else bar.set([])}
  function guess(d){if(phase!=='guess')return;if(deck.length<2)deck=TC2.deck(1);nxt=deck.pop();nxt.up=true;flipT=performance.now();phase='reveal';ui();
    api.after(500,()=>{const ok=(d>0&&nxt.r>=cur.r)||(d<0&&nxt.r<=cur.r);
      if(ok){streak++;pot*=2;res=nxt.r===cur.r?'同じ数字でセーフ':'あたり！';TC2.sfx('pop');if(streak>=5)api.trophy('s5','5連続であたり');cur=nxt;nxt=null;phase='guess'}
      else{res='はずれ…';TC2.sfx('lose');phase='lost';pot=0}ui()})}
  function cash(){if(phase!=='guess'||!streak)return;bank+=pot;TC2.sfx('coin');res=`${pot} ポイント確定！`;phase='cash';ui()}
  function next(){if(round>=10){end();return}round++;pot=10;streak=0;res='';if(deck.length<10)deck=TC2.deck(1);cur=deck.pop();cur.up=true;nxt=null;phase='guess';ui()}
  function end(){phase='end';ui();const nb=api.best(bank,'high');if(bank>=500)api.trophy('p500','500ポイント達成');const coins=Math.min(80,Math.floor(bank/20));if(bank>0)api.win();
    api.result({title:`${bank} ポイント`,win:bank>0?true:null,coins,coinWhy:'ハイ&ロー',lines:[['10回の合計',bank+(nb?'（ベスト）':'')]]})}
  api.loop(()=>{const w=C.w,h=C.h;ctx.clearRect(0,0,w,h);const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f3e6d3');g.addColorStop(1,'#e8d3b6');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const cw=Math.min(w*.16,h*.3),ch=cw*1.4,y=h*.42-ch/2;D.card(ctx,w/2-cw*1.15,y,cw,ch,cur);
    if(nxt){const k=Math.min(1,(performance.now()-flipT)/300);ctx.save();ctx.translate(w/2+cw*.15+cw/2,y+ch/2);ctx.scale(Math.abs(Math.cos(k*Math.PI))||.04,1);D.card(ctx,-cw/2,-ch/2,cw,ch,k<.5?null:nxt);ctx.restore()}
    else D.card(ctx,w/2+cw*.15,y,cw,ch,null,{back:'#7d2e2e'});
    D.text(ctx,'いまのカード',w/2-cw*.65,y-cw*.18,cw*.13,'#6b4a2a');D.text(ctx,'次のカード',w/2+cw*.65,y-cw*.18,cw*.13,'#6b4a2a');
    if(res)D.text(ctx,res,w/2,y+ch+cw*.3,cw*.2,phase==='lost'?'#c73b3b':'#2b6a3c');
  });
  api.hints([['dir','えらぶ'],['a','決定'],['y','ここでやめる']]);ui();
  return {onBtn(b){bar.onBtn(b)}};
}};
})();
