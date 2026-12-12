/* タイミングファミリー：ぴったりストップ・ゲージ止め・リング合わせ */
(function(){
const D=TC2.draw;
TC2.fam.timing=function(g,p){
  const mode=p.mode,sp=p.sp||1,hide=!!p.hide,target=p.target||5;
  const H={stop:`ストップウォッチを${target}秒ぴったりで止めよう。${hide?'とちゅうから数字が見えなくなります。':''}5回のずれの合計が少ないほどよい。`,zone:'左右に動く針が緑のゾーンに入った瞬間に止めよう。成功するたびにゾーンがせまく、針が速くなる。',ring:'ちぢんでいく輪が、まん中の円にぴったり重なった瞬間に押そう。3回ミスで終わり。'}[mode];
  TC2.games[g.id]={help:H+'<br>{a} で止める。タッチは画面をタップ。',
  create(api){
    const AW=600,AH=560;let st={run:false,t0:0,res:[],shown:0},z={x:0,dir:1,w:120,c:300,lvl:0,sp:280*sp,flash:0,ok:null},rg={r:260,miss:0,ok:0,sp:120*sp,res:null,rt:0};
    function act(G){
      if(mode==='stop'){if(!st.run){st.run=true;st.t0=G.t;TC2.tone(600,.05,'sine',.1);return}st.run=false;const v=G.t-st.t0,e=Math.abs(v-target);st.res.push([v,e]);st.shown=v;TC2.tone(e<.05?1200:e<.2?800:300,.1,'triangle',.12);
        if(st.res.length>=5){const tot=st.res.reduce((a,b)=>a+b[1],0);const sc=Math.round(tot*1000)/1000;if(st.res.some(r=>r[1]<.02))api.trophy('just','ほぼぴったり');if(sc<.5)api.win();G.end(+sc.toFixed(3),{mode:'low',title:`ずれ ${sc.toFixed(3)} 秒`,label:'ずれの合計',unit:' 秒',coins:Math.max(2,Math.round(20-sc*10)),lines:st.res.map((r,i)=>[`${i+1}回目`,r[0].toFixed(3)+' 秒'])})}return}
      if(mode==='zone'){const inZ=Math.abs(z.x-z.c)<=z.w/2;if(inZ){z.lvl++;z.ok=true;z.flash=.3;TC2.tone(600+z.lvl*40,.06,'square',.08);z.w=Math.max(16,z.w*.88);z.sp*=1.06;z.c=60+Math.random()*(AW-120);if(z.lvl>=15)api.trophy('15','15回成功')}
        else{TC2.sfx('ng');G.end(z.lvl,{title:`${z.lvl} 回`,label:'成功',unit:' 回',coinDiv:1,coins:z.lvl*2})}return}
      if(mode==='ring'){const d=Math.abs(rg.r-60);let pt=d<4?3:d<10?2:d<20?1:0;rg.res=[pt,G.t];if(pt){rg.ok+=pt;TC2.tone(500+pt*200,.08,'sine',.12)}else{rg.miss++;TC2.sfx('ng')}rg.r=260;rg.sp*=1.04;
        if(rg.miss>=3){G.end(rg.ok,{title:`${rg.ok} 点`,coinDiv:2});if(rg.ok>=30)api.trophy('30','30点')}}}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f4f1ea',init(){},
      step(G,dt){if(mode==='zone'){z.x+=z.dir*z.sp*dt;if(z.x<20){z.x=20;z.dir=1}if(z.x>AW-20){z.x=AW-20;z.dir=-1}z.flash-=dt}
        if(mode==='ring'){rg.r-=rg.sp*dt;if(rg.r<20){rg.miss++;rg.res=[0,G.t];rg.r=260;TC2.sfx('ng');if(rg.miss>=3)G.end(rg.ok,{title:`${rg.ok} 点`,coinDiv:2})}}},
      draw(G,c){
        if(mode==='stop'){const v=st.run?G.t-st.t0:st.shown;const vis=!st.run||!hide||v<1.5;D.text(c,`目標 ${target.toFixed(3)} 秒`,AW/2,70,26,'#6b7280');c.fillStyle='#fff';D.rr(c,AW/2-200,140,400,170,30);c.fill();D.text(c,vis?v.toFixed(3):'?.???',AW/2,225,84,st.run?'#2b2f3a':'#2f5fc4');
          D.text(c,st.run?'もう一度押して止める':`${st.res.length+1}回目　押してスタート`,AW/2,360,24,'#8a7a62');st.res.forEach((r,i)=>D.text(c,`${r[0].toFixed(3)}（${r[1]<.05?'ぴったり':'ずれ '+r[1].toFixed(3)}）`,AW/2,410+i*28,20,r[1]<.05?'#3fa56a':'#6b7280'))}
        if(mode==='zone'){D.text(c,`成功 ${z.lvl}`,AW/2,80,36,'#2b2f3a');c.fillStyle='#e3ddd0';D.rr(c,20,240,AW-40,70,20);c.fill();c.fillStyle=z.flash>0?'#8fe39a':'#5fbf6a';c.fillRect(z.c-z.w/2,240,z.w,70);c.fillStyle='#2b2f3a';c.fillRect(z.x-3,220,6,110);c.beginPath();c.moveTo(z.x-12,212);c.lineTo(z.x+12,212);c.lineTo(z.x,228);c.fill()}
        if(mode==='ring'){const cx=AW/2,cy=AH/2+20;D.text(c,`${rg.ok} 点　ミス ${rg.miss}/3`,AW/2,50,26,'#2b2f3a');c.fillStyle='#2f9ec4';c.beginPath();c.arc(cx,cy,60,0,7);c.fill();c.strokeStyle='#e9821c';c.lineWidth=8;c.beginPath();c.arc(cx,cy,Math.max(4,rg.r),0,7);c.stroke();
          if(rg.res&&G.t-rg.res[1]<.6)D.text(c,['ミス','おしい','いいね','ぴったり'][rg.res[0]],cx,cy,28,'#fff')}},
      tap(G){act(G)},btn(G,k){if(k==='a'||k==='b')act(G)},
      tpad:{dpad:false,btns:['a']},hints:[['a','押す'],['start','ポーズ']]});
  }};
};
})();
