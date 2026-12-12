/* レーンレースファミリー：車線の数・スピード・ガソリン・夜道・オイル */
(function(){
const D=TC2.draw;const CC=['#e2493f','#f2a93b','#3fa56a','#9b6fd6','#2aa198','#5a6a7a'];
TC2.fam.racer=function(g,p){
  const AW=480,AH=680,LN=p.lanes||3,sp=p.sp||1,fuel=!!p.fuel,night=!!p.night,oil=!!p.oil,free=!!p.free;
  TC2.games[g.id]={help:`前を走る車をよけながら、どこまで走れるか。${fuel?'ガソリンが減っていくので、赤い缶を取ってね。':''}${oil?'黒いオイルをふむとすべります。':''}${night?'夜道なので前があまり見えません。':''}<br>${free?'{left}{right} でなめらかに動く。':'{left}{right} で車線を変える。'}タッチは画面の左右をタップ${free?'（押しっぱなし）':''}。`,
  create(api){
    const rw=Math.min(AW-60,LN*100),rx=(AW-rw)/2,lw=rw/LN;let lane=Math.floor(LN/2),X=rx+(lane+.5)*lw,cars=[],items=[],dist=0,v=300*sp,gas=100,slide=0,sp0=1,t=0;const R=Math.random;
    const lx=l=>rx+(l+.5)*lw;
    function crash(G,why){TC2.sfx('hit');if(navigator.vibrate)navigator.vibrate(80);const sc=Math.floor(dist/20);if(sc>=200)api.trophy('200','200m');if(sc>=500)api.trophy('500','500m');G.end(sc,{title:`${sc} m`,sub:why,label:'きょり',unit:' m',coinDiv:10})}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#7fbf6a',init(){},
      step(G,dt){t+=dt;v=(300+dist*.02)*sp;dist+=v*dt;sp0-=dt;
        if(sp0<=0){sp0=Math.max(.35,1.1-dist/12000)/sp;const l=Math.floor(R()*LN);cars.push({l,y:-60,vv:v*(.35+R()*.25),c:CC[Math.floor(R()*CC.length)]});if(fuel&&R()<.25)items.push({l:Math.floor(R()*LN),y:-40,k:'f'});if(oil&&R()<.3)items.push({l:Math.floor(R()*LN),y:-40,k:'o'})}
        if(free){const a=api.axis();let ax=a.x;if(G.ptr&&G.px!=null)ax=G.px<AW/2?-1:1;X+=ax*300*dt}else{const tx=lx(lane);X+=(tx-X)*Math.min(1,dt*12)}
        if(slide>0){slide-=dt;X+=Math.sin(t*20)*120*dt}X=Math.max(rx+18,Math.min(rx+rw-18,X));
        if(fuel){gas-=dt*7;if(gas<=0){crash(G,'ガス欠');return}}
        for(const c of cars){c.y+=(v-c.vv)*dt;const cx=lx(c.l);if(Math.abs(c.y-(AH-110))<56&&Math.abs(cx-X)<lw*.5-6){crash(G,'ぶつかった');return}}
        cars=cars.filter(c=>c.y<AH+80);
        for(const it of items){it.y+=v*dt;if(!it.got&&Math.abs(it.y-(AH-110))<34&&Math.abs(lx(it.l)-X)<lw*.45){it.got=1;if(it.k==='f'){gas=Math.min(100,gas+35);TC2.tone(900,.08,'sine',.1)}else{slide=.8;TC2.tone(200,.15,'sawtooth',.06)}}}items=items.filter(i=>!i.got&&i.y<AH+40)},
      draw(G,c){c.fillStyle='#55585e';c.fillRect(rx,0,rw,AH);c.fillStyle='#f2f2f2';c.fillRect(rx-6,0,6,AH);c.fillRect(rx+rw,0,6,AH);
        const off=(dist%80);c.fillStyle='rgba(255,255,255,.75)';for(let l=1;l<LN;l++)for(let y=-80+off;y<AH;y+=80)c.fillRect(rx+l*lw-3,y,6,40);
        c.fillStyle='#5fa04a';for(let y=-120+(dist*.9%120);y<AH;y+=120){c.beginPath();c.arc(rx-30,y,16,0,7);c.arc(rx+rw+30,y+60,16,0,7);c.fill()}
        for(const it of items){const x=lx(it.l);if(it.k==='f'){c.fillStyle='#e2493f';D.rr(c,x-12,it.y-16,24,32,5);c.fill();c.fillStyle='#fff';c.fillRect(x-6,it.y-6,12,4)}else{c.fillStyle='rgba(20,20,20,.75)';c.beginPath();c.ellipse(x,it.y,24,12,0,0,7);c.fill()}}
        const car=(x,y,col,me)=>{c.fillStyle='rgba(0,0,0,.25)';D.rr(c,x-lw*.28+3,y-40+5,lw*.56,80,12);c.fill();c.fillStyle=col;D.rr(c,x-lw*.28,y-40,lw*.56,80,12);c.fill();c.fillStyle='rgba(30,40,60,.75)';D.rr(c,x-lw*.2,y+(me?-22:2),lw*.4,22,5);c.fill();c.fillStyle=me?'#fff4b0':'#ff8a7a';c.fillRect(x-lw*.22,y+(me?-40:34),8,5);c.fillRect(x+lw*.22-8,y+(me?-40:34),8,5)};
        for(const k of cars)car(lx(k.l),k.y,k.c,false);car(X,AH-110,'#2f5fc4',true);
        if(night){const gr=c.createRadialGradient(X,AH-220,40,X,AH-200,300);gr.addColorStop(0,'rgba(10,15,30,0)');gr.addColorStop(1,'rgba(10,15,30,.93)');c.fillStyle=gr;c.fillRect(0,0,AW,AH)}
        D.text(c,`${Math.floor(dist/20)} m`,20,34,26,'#fff','left');if(fuel){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(AW-150,24,130,14);c.fillStyle=gas<25?'#e2493f':'#f5c23b';c.fillRect(AW-150,24,1.3*Math.max(0,gas),14)}},
      tap(G,x){if(!free){if(x<AW/2)lane=Math.max(0,lane-1);else lane=Math.min(LN-1,lane+1);TC2.sfx('move')}},
      btn(G,k){if(free)return;if(k==='left'){lane=Math.max(0,lane-1);TC2.sfx('move')}if(k==='right'){lane=Math.min(LN-1,lane+1);TC2.sfx('move')}},
      tpad:{dpad:true,btns:[]},hints:[['dir','左右'],['start','ポーズ']]});
  }};
};
})();
