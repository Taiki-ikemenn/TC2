/* ブラックジャック */
(function(){
const D=TC2.draw;
const val=h=>{let t=0,a=0;for(const c of h){if(!c.up)continue;const v=c.r>10?10:c.r;t+=v;if(c.r===1)a++}while(a>0&&t+10<=21){t+=10;a--}return t};
const soft=h=>{let t=0,a=0;for(const c of h){const v=c.r>10?10:c.r;t+=v;if(c.r===1)a++}return a>0&&t+10<=21};
TC2.games.blackjack={help:'ディーラーより21に近ければ勝ち。21をこえたら負け（バースト）。絵札は10、Aは1か11。最初の2枚で21ならブラックジャック（1.5倍）。<br>{a} ヒット（もう1枚）　{b} スタンド（止める）　{x} ダブル（賭けを2倍にして1枚だけ引く）。チップはこのゲームの中だけで使います。勝つとコインも少しもらえます。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const sv=api.load()||{chips:1000};let chips=sv.chips<10?1000:sv.chips;
  let deck=TC2.deck(4),ph=[],dh=[],bet=50,phase='bet',msg='',anims=[],res=null,doubled=false,streak=0;
  const bar=api.bar([]);
  function draw1(h,up=true){if(deck.length<20)deck=TC2.deck(4);const c=deck.pop();c.up=up;c.t=performance.now();h.push(c);TC2.tone(900,.03,'sine',.08);return c}
  function betBar(){bar.set([{label:'-',icon:'minus',fn:()=>{bet=Math.max(10,bet-10);ui()},key:'l'},{label:`${bet} チップで勝負`,icon:'play',fn:deal,first:true},{label:'+',icon:'plus',fn:()=>{bet=Math.min(chips,Math.min(500,bet+10));ui()},key:'r'}])}
  function playBar(){bar.set([{label:'ヒット',icon:'plus',fn:hit,first:true},{label:'スタンド',icon:'check',fn:stand,key:'b'},{label:'ダブル',icon:'coin',fn:dbl,key:'x',dis:ph.length!==2||chips<bet}])}
  function ui(){api.hud(`<span>チップ <b>${TC2.fmt(chips)}</b></span><span>賭け <b>${bet}</b></span><span>連勝 <b>${streak}</b></span>`);if(phase==='bet')betBar();else if(phase==='play')playBar();else bar.set([{label:'次のゲーム',icon:'refresh',fn:next,first:true}])}
  function deal(){if(chips<bet){bet=Math.max(10,Math.floor(chips/10)*10)}if(chips<10){chips=1000;api.msg('チップを1000にもどしました',1500)}
    chips-=bet;doubled=false;ph=[];dh=[];res=null;phase='play';
    draw1(ph);setTimeout(()=>draw1(dh),180);setTimeout(()=>draw1(ph),360);setTimeout(()=>{draw1(dh,false);if(val(ph)===21)stand(true);else ui()},540);ui();bar.set([])}
  function hit(){if(phase!=='play')return;draw1(ph);if(val(ph)>21){finish()}else if(val(ph)===21)stand();else ui()}
  function dbl(){if(phase!=='play'||ph.length!==2||chips<bet)return;chips-=bet;bet*=2;doubled=true;draw1(ph);setTimeout(()=>{if(val(ph)>21)finish();else stand()},400)}
  function stand(){if(phase!=='play')return;phase='dealer';bar.set([]);dh[1].up=true;dh[1].t=performance.now();TC2.tone(700,.04,'sine',.1);
    const step=()=>{const v=val(dh);if(v<17||(v===17&&soft(dh)&&false)){draw1(dh);api.after(520,step)}else finish()};api.after(600,step)}
  function finish(){phase='done';dh.forEach(c=>c.up=true);const p=val(ph),d=val(dh);const bj=p===21&&ph.length===2,dbj=d===21&&dh.length===2;let win=0;
    if(p>21){res='バースト…';win=0}else if(bj&&!dbj){res='ブラックジャック！';win=Math.floor(bet*2.5)}else if(dbj&&!bj){res='ディーラーのブラックジャック';win=0}
    else if(d>21){res='ディーラーがバースト！ 勝ち';win=bet*2}else if(p>d){res='勝ち！';win=bet*2}else if(p===d){res='ひきわけ';win=bet}else{res='負け';win=0}
    chips+=win;if(win>bet){streak++;TC2.sfx('win');api.win();TC2.addCoins(bj?10:5,'ブラックジャック');api.trophy('w1','はじめての勝利');if(bj)api.trophy('bj','ブラックジャック！');if(streak>=5)api.trophy('s5','5連勝')}
    else if(win<bet){streak=0;TC2.sfx('lose')}
    if(doubled)bet=Math.round(bet/2);
    api.best(chips,'high');if(chips>=3000)api.trophy('c3k','チップ3000');api.save({chips});ui()}
  function next(){phase='bet';ph=[];dh=[];res=null;ui()}
  api.loop((dt,t)=>{const w=C.w,h=C.h;ctx.clearRect(0,0,w,h);
    const g=ctx.createRadialGradient(w/2,h*1.1,h*.2,w/2,h*.6,h*1.1);g.addColorStop(0,'#2e7d5b');g.addColorStop(1,'#1c4d3a');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(w/2,-h*.25,w*.48,h*.85,0,0,Math.PI);ctx.stroke();
    const cw=Math.min(w*.1,h*.17),chh=cw*1.42;
    D.text(ctx,'ディーラーは17以上で止まります',w/2,h*.47,Math.max(12,cw*.14),'rgba(255,255,255,.45)',undefined,500);
    const row=(hand,y,label)=>{const n=hand.length;const gap=cw*.42;const total=cw+(n-1)*gap;let x=w/2-total/2;
      hand.forEach((c,i)=>{const k=Math.min(1,(performance.now()-(c.t||0))/260);const sx=w*.85,sy=h*.12;const cx=sx+(x+i*gap-sx)*k,cy=sy+(y-sy)*k;D.card(ctx,cx,cy,cw,chh,c)});
      if(n){const v=hand.some(c=>!c.up)?'?':val(hand);D.text(ctx,label+'  '+v,w/2,y-cw*.25,cw*.2,'#fff')}};
    row(dh,h*.13,'ディーラー');row(ph,h*.55,'あなた');
    // shoe
    D.card(ctx,w*.85,h*.12,cw*.9,chh*.9,null,{back:'#7d2e2e'});
    if(phase==='bet'){D.text(ctx,'賭けるチップを決めてください',w/2,h*.4,cw*.24,'#fff')}
    if(res){ctx.fillStyle='rgba(255,255,255,.9)';const tw=cw*3.6;D.rr(ctx,w/2-tw/2,h*.43,tw,cw*.6,cw*.3);ctx.fill();D.text(ctx,res,w/2,h*.43+cw*.3,cw*.24,'#1c4d3a')}
  });
  api.hints([['dir','えらぶ'],['a','決定'],['b','スタンド'],['x','ダブル'],['start','ポーズ']]);
  ui();
  return {onBtn(b){bar.onBtn(b)}};
}};
})();
