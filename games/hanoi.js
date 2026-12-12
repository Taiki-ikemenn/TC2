/* ハノイの塔ファミリー：円盤の数・棒の数・となりの棒だけルール */
(function(){
const D=TC2.draw;
TC2.fam.hanoi=function(g,p){
  const d=p.d,P=p.pegs||3,adj=!!p.adj;
  const minMoves=adj?Math.pow(3,d)-1:P===3?Math.pow(2,d)-1:({3:5,4:9,5:13,6:17,7:25,8:33,9:41,10:49}[d]||Math.pow(2,d)-1);
  TC2.games[g.id]={help:`左の棒に積まれた${d}まいの円盤を、ぜんぶ右はしの棒へ移します。1回に1まいだけ、小さい円盤の上に大きい円盤はのせられません。${adj?'<b>円盤はとなりの棒にしか動かせません。</b>':''}${P>3?`棒は${P}本あります。`:''}<br>{left}{right} で棒をえらび {a} で持ち上げる・置く。タッチは棒をタップ。`,
  create(api){
    const AW=760,AH=520;let pegs=Array.from({length:P},(_,i)=>i===0?Array.from({length:d},(_,k)=>d-k):[]),cur=0,hold=null,moves=0,t0=null;
    const px=i=>AW*(i+1)/(P+1),baseY=440,dh=Math.min(36,300/d),maxW=Math.min(200,AW/(P+1)-10);
    function act(G,i){if(hold==null){if(!pegs[i].length){TC2.sfx('ng');return}hold={v:pegs[i].pop(),from:i};TC2.tone(500,.05,'sine',.1);if(!t0)t0=G.t;return}
      if(i===hold.from){pegs[i].push(hold.v);hold=null;return}
      const top=pegs[i][pegs[i].length-1];if((top!=null&&top<hold.v)||(adj&&Math.abs(i-hold.from)!==1)){TC2.sfx('ng');return}
      pegs[i].push(hold.v);hold=null;moves++;TC2.tone(380+i*60,.06,'triangle',.12);
      if(pegs[P-1].length===d){const sec=Math.round(G.t-t0);if(moves<=minMoves)api.trophy('min','最少手数でクリア');G.end(moves,{mode:'low',win:true,title:'完成',label:'手数',unit:' 手',coins:d*4+(moves<=minMoves?10:0),lines:[['最少手数',minMoves+' 手'],['タイム',sec+' 秒']]})}}
    const disc=(c,v,x,y)=>{const w=24+(maxW-24)*(v/d);c.fillStyle=`hsl(${(v*37)%360},62%,58%)`;D.rr(c,x-w/2,y-dh+3,w,dh-4,(dh-4)/2);c.fill();c.fillStyle='rgba(255,255,255,.3)';D.rr(c,x-w/2+6,y-dh+6,w-12,(dh-4)*.3,4);c.fill()};
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f3f0ea',init(){},
      draw(G,c){D.text(c,`手数 ${moves}`,30,44,28,'#2b2f3a','left');D.text(c,`最少 ${minMoves} 手`,AW-30,44,22,'#8a7a62','right');
        c.fillStyle='#b98a5a';D.rr(c,30,baseY,AW-60,22,8);c.fill();
        for(let i=0;i<P;i++){const x=px(i);c.fillStyle=i===P-1?'#8a6a3a':'#a07a4a';D.rr(c,x-6,baseY-dh*d-40,12,dh*d+40,6);c.fill();
          pegs[i].forEach((v,k)=>disc(c,v,x,baseY-k*dh));if(i===cur&&TC2.dev!=='touch'){c.fillStyle='#e9821c';c.beginPath();c.moveTo(x,baseY+34);c.lineTo(x-12,baseY+52);c.lineTo(x+12,baseY+52);c.fill()}}
        if(hold)disc(c,hold.v,px(cur),baseY-dh*d-60+Math.sin(G.t*6)*4)},
      tap(G,x,y){const i=Math.round(x/(AW/(P+1)))-1;if(i>=0&&i<P){cur=i;act(G,i)}},
      btn(G,k){if(k==='left'){cur=(cur+P-1)%P;TC2.sfx('move')}else if(k==='right'){cur=(cur+1)%P;TC2.sfx('move')}else if(k==='a'||k==='down'||k==='up')act(G,cur)},
      tpad:{dpad:true,btns:['a']},hints:[['dir','棒をえらぶ'],['a','持つ・置く'],['start','ポーズ']]});
  }};
};
})();
