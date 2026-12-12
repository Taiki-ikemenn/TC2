/* リズムゲームファミリー：レーンの数・テンポ・ノーツの多さ */
(function(){
const D=TC2.draw;
const KEYS={3:['left','down','right'],4:['left','down','up','right'],5:['left','down','up','right','a']};
const LAB={left:'←',down:'↓',up:'↑',right:'→',a:'A'};const LC=['#e2493f','#f2a93b','#3fa56a','#2f9ec4','#9b6fd6'];
TC2.fam.rhythm=function(g,p){
  const L=p.lanes||4,bpm=p.bpm||110,dens=p.dens||.5,len=p.len||40,spd=p.spd||1,K=KEYS[L];
  TC2.games[g.id]={help:`上から流れてくるノーツが下の線に重なった瞬間に、そのレーンのボタンを押そう。${L}レーン・テンポ${bpm}。タイミングがぴったりならPERFECT。<br>レーンのボタン：${K.map(k=>'{'+k+'}').join(' ')}。タッチは下のレーンをタップ。`,
  create(api){
    const AW=520,AH=700,lw=Math.min(100,(AW-60)/L),ox=(AW-lw*L)/2,hitY=AH-120,beat=60/bpm;const pxs=420*spd;
    const notes=[];const r=TC2.rng(Math.round(bpm*13+L*7+dens*100));for(let b=4;b<len/beat;b+=.5){if(b%1===.5&&r()>dens*.5)continue;if(r()>dens+.2)continue;const ln=Math.floor(r()*L);notes.push({t:b*beat,l:ln});if(r()<dens*.25&&L>3){let l2=Math.floor(r()*L);if(l2!==ln)notes.push({t:b*beat,l:l2})}}
    let t=-1,score=0,combo=0,maxc=0,judge=null,cnt={p:0,g:0,m:0},flash=new Array(L).fill(0),lastB=-1;
    function press(G,ln){flash[ln]=.15;let best=null,bd=1;for(const n of notes){if(n.done||n.l!==ln)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n}}
      if(best&&bd<.16){best.done=1;const pf=bd<.06;cnt[pf?'p':'g']++;combo++;maxc=Math.max(maxc,combo);score+=(pf?100:50)+Math.min(combo,50)*2;judge=[pf?'PERFECT':'GOOD',pf?'#f5c23b':'#4fb3e8',t];TC2.tone([523,587,659,784,880][ln],.08,'triangle',.12)}else{TC2.tone(180,.04,'square',.04)}}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#1d2033',outer:'#dfe4ec',init(){},
      step(G,dt){t+=dt;const b=Math.floor(t/beat);if(b!==lastB&&t>0){lastB=b;TC2.tone(b%4?880:1320,.02,'sine',.03)}
        for(const n of notes){if(!n.done&&t-n.t>.16){n.done=1;n.miss=1;cnt.m++;combo=0;judge=['MISS','#e2493f',t]}}
        flash=flash.map(f=>Math.max(0,f-dt));
        if(t>len+1){const tot=notes.length,acc=Math.round((cnt.p+cnt.g*.6)/Math.max(1,tot)*100);if(cnt.m===0)api.trophy('fc','フルコンボ');if(acc>=90)api.trophy('acc','せいかく90%');if(acc>=70)api.win();
          G.end(score,{win:acc>=70,title:acc>=95?'すばらしい':acc>=70?'クリア':'もう少し',lines:[['せいかくさ',acc+'%'],['PERFECT',String(cnt.p)],['GOOD',String(cnt.g)],['MISS',String(cnt.m)],['最大コンボ',String(maxc)]],coins:Math.round(acc/5)})}},
      draw(G,c){for(let i=0;i<L;i++){c.fillStyle=i%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.07)';c.fillRect(ox+i*lw,0,lw,AH);if(flash[i]>0){c.fillStyle=`rgba(255,255,255,${flash[i]*1.5})`;c.fillRect(ox+i*lw,hitY-200,lw,200)}}
        for(let b=Math.ceil(t/beat);b<(t+2)/beat;b++){const y=hitY-(b*beat-t)*pxs;c.fillStyle=b%4?'rgba(255,255,255,.06)':'rgba(255,255,255,.14)';c.fillRect(ox,y,lw*L,2)}
        c.fillStyle='rgba(255,255,255,.8)';c.fillRect(ox,hitY-2,lw*L,4);
        for(const n of notes){if(n.done)continue;const y=hitY-(n.t-t)*pxs;if(y<-30||y>AH)continue;c.fillStyle=LC[n.l];D.rr(c,ox+n.l*lw+6,y-11,lw-12,22,11);c.fill();c.fillStyle='rgba(255,255,255,.45)';D.rr(c,ox+n.l*lw+12,y-8,lw-24,6,3);c.fill()}
        for(let i=0;i<L;i++){c.fillStyle=flash[i]>0?LC[i]:'rgba(255,255,255,.12)';D.rr(c,ox+i*lw+6,hitY+18,lw-12,60,14);c.fill();D.text(c,TC2.dev==='touch'?'':LAB[K[i]],ox+(i+.5)*lw,hitY+48,26,'#fff')}
        if(judge&&t-judge[2]<.5)D.text(c,judge[0],AW/2,hitY-260,38,judge[1]);if(combo>2)D.text(c,combo+' COMBO',AW/2,hitY-215,24,'rgba(255,255,255,.8)');
        D.text(c,String(score),20,34,24,'#fff','left');if(t<0)D.text(c,'じゅんび…',AW/2,AH/2,30,'#fff');
        c.fillStyle='rgba(255,255,255,.2)';c.fillRect(20,52,AW-40,4);c.fillStyle='#4fb3e8';c.fillRect(20,52,(AW-40)*Math.max(0,Math.min(1,t/len)),4)},
      tap(G,x,y){if(y>hitY-150){const ln=Math.floor((x-ox)/lw);if(ln>=0&&ln<L)press(G,ln)}},
      btn(G,k){const i=K.indexOf(k);if(i>=0)press(G,i);else if(L<5&&k==='a')press(G,Math.floor(L/2))},
      tpad:false,hints:K.map((k,i)=>[k,'レーン'+(i+1)])});
  }};
};
})();
