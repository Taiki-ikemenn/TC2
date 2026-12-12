/* ブロックくずしファミリー：ならべ方・かたいブロック・マルチボール・動くブロック・パドルの大きさ */
(function(){
const D=TC2.draw;const CL=['#e2493f','#e9821c','#f5c23b','#3fa56a','#2f9ec4','#5b6cd6','#9b6fd6'];
const LAY={
 rows:(c,r)=>true, pyramid:(c,r,C,R)=>Math.abs(c-(C-1)/2)<=r*.75+.5, checker:(c,r)=>(c+r)%2===0, frame:(c,r,C,R)=>r===0||r===R-1||c===0||c===C-1||(r===Math.floor(R/2)&&c%3===1),
 diamond:(c,r,C,R)=>Math.abs(c-(C-1)/2)/(C/2)+Math.abs(r-(R-1)/2)/(R/2)<=1, stripes:(c,r)=>c%3!==2, wave:(c,r,C,R)=>Math.abs(r-(R-1)/2-Math.sin(c*.8)*R/3)<1.3, random:(c,r)=>((c*7+r*13)%5)!==0,
 smile:(c,r,C,R)=>{const x=(c-(C-1)/2)/(C/2),y=(r-(R-1)/2)/(R/2);return (Math.abs(x)>.3&&Math.abs(x)<.6&&y<-.2)||(y>.25&&Math.abs(x)<.7&&y<.75)}, columns:(c,r)=>c%2===0, cross:(c,r,C,R)=>Math.abs(c-(C-1)/2)<1.2||Math.abs(r-(R-1)/2)<1.1, heart:(c,r,C,R)=>{const x=(c-(C-1)/2)/(C/2)*1.2,y=-(r-(R-1)/2)/(R/2)*1.2+.2;return Math.pow(x*x+y*y-1,3)-x*x*y*y*y<0}};
TC2.fam.bricks=function(g,p){
  const AW=520,AH=680,C=p.c||10,Rw=p.r||6,lay=LAY[p.lay||'rows'],hard=p.hard||0,multi=!!p.multi,move=!!p.move,pw0=p.pw||90,sp=p.sp||1,levels=p.lv||3,lives0=p.lives||3;
  TC2.games[g.id]={help:`ボールを打ち返してブロックを全部こわそう。${hard?'色のこいブロックは何回か当てないとこわれません。':''}${multi?'ときどきボールがふえます。':''}${move?'ブロックの列が左右に動きます。':''}全${levels}ステージ。<br>{left}{right} でパドル、{a} でボールを打ち出す。タッチは指でなぞってタップで発射。`,
  create(api){
    let pad={x:AW/2,w:pw0},balls=[],bricks=[],lv=1,lives=lives0,score=0,items=[],bw,bh,shift=0;
    function build(){bricks=[];bw=(AW-40)/C;bh=24;for(let r=0;r<Rw;r++)for(let c=0;c<C;c++){if(!lay(c,r,C,Rw))continue;const hp=hard&&(r<Math.ceil(Rw*hard)||((c+r+lv)%4===0&&lv>1))?Math.min(3,1+Math.floor(lv/2)+(r===0?1:0)):1;bricks.push({c,r,hp,mh:hp})}if(!bricks.length)bricks.push({c:0,r:0,hp:1,mh:1});serve()}
    function serve(){balls=[{x:pad.x,y:AH-70,vx:0,vy:0,stuck:true}]}
    function launch(){for(const b of balls)if(b.stuck){b.stuck=false;const s=(330+lv*25)*sp;const a=-Math.PI/2+(Math.random()-.5)*.6;b.vx=Math.cos(a)*s;b.vy=Math.sin(a)*s;TC2.tone(700,.04,'square',.06)}}
    build();
    const bx=(br)=>20+br.c*bw+(move?Math.sin(shift+br.r)*20:0),by=br=>80+br.r*(bh+4);
    return TC2.arcade(api,{W:AW,H:AH,bg:'#1f2a3a',outer:'#e3e8ef',init(){},
      step(G,dt){shift+=dt*.9;const a=api.axis();pad.x+=a.x*480*dt;if(G.ptr&&G.px!=null)pad.x+=(G.px-pad.x)*Math.min(1,dt*18);pad.x=Math.max(pad.w/2,Math.min(AW-pad.w/2,pad.x));
        for(const b of balls){if(b.stuck){b.x=pad.x;b.y=AH-62;continue}
          const steps=3;for(let s=0;s<steps;s++){b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;if(b.x<8){b.x=8;b.vx=Math.abs(b.vx)}if(b.x>AW-8){b.x=AW-8;b.vx=-Math.abs(b.vx)}if(b.y<8){b.y=8;b.vy=Math.abs(b.vy)}
            if(b.vy>0&&b.y>AH-58&&b.y<AH-40&&Math.abs(b.x-pad.x)<pad.w/2+8){const o=(b.x-pad.x)/(pad.w/2),sp2=Math.hypot(b.vx,b.vy)*1.01,an=-Math.PI/2+o*1.05;b.vx=Math.cos(an)*sp2;b.vy=Math.sin(an)*sp2;b.y=AH-58;TC2.tone(440,.03,'triangle',.08)}
            for(const br of bricks){if(br.hp<=0)continue;const x=bx(br),y=by(br);if(b.x>x-7&&b.x<x+bw+7&&b.y>y-7&&b.y<y+bh+7){const ox=Math.min(b.x-(x-7),x+bw+7-b.x),oy=Math.min(b.y-(y-7),y+bh+7-b.y);if(ox<oy)b.vx*=-1;else b.vy*=-1;
                br.hp--;score+=10;TC2.tone(520+br.r*40,.04,'square',.06);if(br.hp<=0&&multi&&Math.random()<.12)items.push({x:x+bw/2,y:y+bh/2});break}}}}
        balls=balls.filter(b=>b.y<AH+20);if(!balls.length){lives--;TC2.sfx('ng');if(lives<=0){G.end(score,{title:`${score} 点`,lines:[['ステージ',lv+' / '+levels]],coins:Math.round(score/60)});return}serve()}
        items.forEach(it=>{it.y+=160*dt;if(it.y>AH-60&&it.y<AH-40&&Math.abs(it.x-pad.x)<pad.w/2){it.got=1;const src=balls.find(b=>!b.stuck)||balls[0];for(let k=0;k<2;k++){const an=-Math.PI/2+(k?-.5:.5),s=Math.hypot(src.vx,src.vy)||360;balls.push({x:src.x,y:src.y,vx:Math.cos(an)*s,vy:Math.sin(an)*s})}TC2.tone(900,.08,'sine',.1)}});items=items.filter(i=>!i.got&&i.y<AH);
        if(bricks.every(b=>b.hp<=0)){TC2.sfx('win');if(lv>=levels){api.win();api.trophy('all','全ステージクリア');if(lives===lives0)api.trophy('nomiss','ミスなしでクリア');G.end(score+lives*100,{win:true,title:'クリア',lines:[['のこりボール',String(lives)]],coins:Math.round(score/50)+15});return}lv++;api.msg(`ステージ ${lv}`,1200);build()}},
      draw(G,c){for(const br of bricks){if(br.hp<=0)continue;const x=bx(br),y=by(br);const col=CL[br.r%CL.length];c.fillStyle=col;c.globalAlpha=br.mh>1?.55+.45*(br.hp/br.mh):1;D.rr(c,x+2,y,bw-4,bh,5);c.fill();c.globalAlpha=1;
          c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+5,y+3,bw-10,5);if(br.hp>1){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;D.rr(c,x+4,y+2,bw-8,bh-4,4);c.stroke()}}
        for(const it of items){c.fillStyle='#f5c23b';c.beginPath();c.arc(it.x,it.y,9,0,7);c.fill();D.text(c,'+',it.x,it.y+1,14,'#5a4a10')}
        c.fillStyle='#e8eef6';D.rr(c,pad.x-pad.w/2,AH-56,pad.w,14,7);c.fill();c.fillStyle='#4fb3e8';c.fillRect(pad.x-pad.w/2+8,AH-52,pad.w-16,4);
        for(const b of balls){c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,7,0,7);c.fill()}
        D.text(c,`${score}`,20,36,24,'#fff','left');D.text(c,`ステージ ${lv}/${levels}`,AW/2,36,20,'#a8b6c8');D.text(c,'●'.repeat(Math.max(0,lives)),AW-20,36,18,'#4fb3e8','right');
        if(balls.some(b=>b.stuck))D.text(c,TC2.dev==='touch'?'タップで発射':'Aで発射',AW/2,AH-110,22,'rgba(255,255,255,.7)')},
      tap(G){launch()},btn(G,k){if(k==='a'||k==='up')launch()},
      tpad:{dpad:true,btns:['a']},hints:[['dir','パドル'],['a','発射'],['start','ポーズ']]});
  }};
};
})();
