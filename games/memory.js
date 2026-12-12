/* 神経衰弱 */
(function(){
const D=TC2.draw;
const SH=['circle','star','heart','diamond','tri','square','moon','sun','drop','leaf','bolt','flower','ring','cross','hex'];
const CL=['#e2493f','#e9821c','#f5c23b','#3fa56a','#2f9ec4','#2f5fc4','#9b6fd6','#d6559b','#6b4a2a','#2b2f3a','#18a39a','#c0392b','#7a8b2e','#e07a5f','#5b6cff'];
function shape(c,k,x,y,r,col){c.fillStyle=col;c.strokeStyle=col;c.lineWidth=r*.22;c.beginPath();
  if(k==='circle'){c.arc(x,y,r,0,7);c.fill()}
  else if(k==='ring'){c.arc(x,y,r*.8,0,7);c.stroke()}
  else if(k==='square'){D.rr(c,x-r*.85,y-r*.85,r*1.7,r*1.7,r*.25);c.fill()}
  else if(k==='diamond'){c.moveTo(x,y-r*1.1);c.lineTo(x+r*.8,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r*.8,y);c.fill()}
  else if(k==='tri'){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8);c.fill()}
  else if(k==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r*1.05;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.fill()}
  else if(k==='heart'){D.suit(c,'h',x,y,r,col)}
  else if(k==='moon'){c.arc(x,y,r,0,7);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(x+r*.45,y-r*.25,r*.85,0,7);c.fill();c.globalCompositeOperation='source-over'}
  else if(k==='sun'){c.arc(x,y,r*.5,0,7);c.fill();c.lineCap='round';for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7);c.lineTo(x+Math.cos(a)*r*1.05,y+Math.sin(a)*r*1.05);c.stroke()}}
  else if(k==='drop'){c.moveTo(x,y-r*1.1);c.bezierCurveTo(x+r*.2,y-r*.5,x+r*.9,y,x+r*.8,y+r*.35);c.arc(x,y+r*.35,r*.8,0,Math.PI);c.bezierCurveTo(x-r*.9,y,x-r*.2,y-r*.5,x,y-r*1.1);c.fill()}
  else if(k==='leaf'){c.ellipse(x,y,r*.55,r*1.05,Math.PI/4,0,7);c.fill()}
  else if(k==='bolt'){c.moveTo(x+r*.2,y-r*1.1);c.lineTo(x-r*.7,y+r*.15);c.lineTo(x-r*.05,y+r*.15);c.lineTo(x-r*.25,y+r*1.1);c.lineTo(x+r*.7,y-r*.2);c.lineTo(x+r*.05,y-r*.2);c.closePath();c.fill()}
  else if(k==='flower'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;c.beginPath();c.arc(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.42,0,7);c.fill()}c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*.28,0,7);c.fill()}
  else if(k==='cross'){c.fillRect(x-r*.3,y-r,r*.6,r*2);c.fillRect(x-r,y-r*.3,r*2,r*.6)}
  else if(k==='hex'){for(let i=0;i<6;i++){const a=i*Math.PI/3;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}}
TC2.games.memory={help:'カードを2枚めくって、同じ絵柄ならもらえます。そろったらもう一度めくれます。多く取った方の勝ち。NPCはめくられたカードを覚えています（強いほど忘れにくい）。<br>{dir} でえらび {a} でめくる。',
create(api){
  const o=api.opts,mode=o.mode,u=TC2.user;const COLS=6,ROWS=4,NP=COLS*ROWS/2;
  const names=mode==='npc'?[u.name,'NPC']:[u.name,'プレイヤー2'];
  const kinds=TC2.shuffle(SH.map((s,i)=>i)).slice(0,NP);
  const cards=TC2.shuffle([...kinds,...kinds].map(k=>({k,up:false,own:-1,ft:0})));
  let turn=0,open=[],cur=0,lock=false,score=[0,0],seen=new Map(),over=false;
  const C=api.canvas(),ctx=C.ctx;const P=[0,1].map(i=>{const d=document.createElement('div');d.className='pside glass2';d.innerHTML=`${AVA(i===0?u.avatar:(mode==='npc'?4:1),'4.4rem')}<b>${TC2.esc(names[i])}</b><div class="sc">0</div>`;api.stage.appendChild(d);return d});
  const geo={};function layout(){const R=TC2.rem(),w=C.w,h=C.h,land=w>h*1.1,pw=13*R;
    if(land){P[0].style.cssText=`left:${2*R}px;width:${pw}px`;P[1].style.cssText=`right:${2*R}px;width:${pw}px`;geo.ax=pw+4*R;geo.aw=w-2*(pw+4*R);geo.ay=5*R;geo.ah=h-9*R}
    else{P[0].style.cssText=`left:${R}px;top:auto;bottom:${R}px;transform:none;width:calc(50% - ${1.5*R}px)`;P[1].style.cssText=`right:${R}px;top:auto;bottom:${R}px;transform:none;width:calc(50% - ${1.5*R}px)`;geo.ax=R;geo.aw=w-2*R;geo.ay=5*R;geo.ah=h-17*R}
    const cw=Math.min(geo.aw/COLS,geo.ah/ROWS/1.3)*.9;geo.cw=cw;geo.ch=cw*1.3;geo.gx=(Math.min(geo.aw/COLS,geo.ah/ROWS/1.3)-cw);geo.ox=geo.ax+(geo.aw-(cw+geo.gx)*COLS)/2+geo.gx/2;geo.oy=geo.ay+(geo.ah-(geo.ch+geo.gx*1.3)*ROWS)/2}
  C.resize(layout);layout();
  const pos=i=>[geo.ox+(i%COLS)*(geo.cw+geo.gx),geo.oy+((i/COLS)|0)*(geo.ch+geo.gx*1.3)];
  function status(){P.forEach((p,i)=>{p.classList.toggle('turn',!over&&turn===i);p.classList.toggle('idle',!over&&turn!==i);p.querySelector('.sc').textContent=score[i]});
    if(!over)api.msg(mode==='npc'?(turn===0?'あなたの番です':'NPCの番です'):TC2.esc(names[turn])+' の番です')}
  function flip(i){const c=cards[i];if(lock||over||c.up||c.own>=0)return;c.up=true;c.ft=performance.now();open.push(i);TC2.tone(520+open.length*120,.05,'sine',.12);
    seen.set(i,c.k);
    if(open.length===2){lock=true;const [a,b]=open;
      if(cards[a].k===cards[b].k){api.after(450,()=>{cards[a].own=cards[b].own=turn;score[turn]++;open=[];lock=false;TC2.sfx('pop');seen.delete(a);seen.delete(b);status();check();if(!over&&mode==='npc'&&turn===1)npc()})}
      else api.after(1000,()=>{cards[a].up=cards[b].up=false;open=[];lock=false;turn=1-turn;status();if(mode==='npc'&&turn===1)npc()})}}
  function npc(){const lv=o.level;const mem=[0,.35,.7,.97][lv];
    const known=[...seen.entries()].filter(([i])=>cards[i].own<0&&!cards[i].up&&Math.random()<mem);
    const pick=()=>{const hidden=cards.map((c,i)=>i).filter(i=>cards[i].own<0&&!cards[i].up);return hidden};
    api.after(650,()=>{let a=null,b=null;const by={};for(const [i,k] of known){if(by[k]!=null){a=by[k];b=i;break}by[k]=i}
      if(a==null){const h=pick().filter(i=>!known.some(([j])=>j===i));a=(h.length?h:pick())[Math.random()*(h.length||pick().length)|0]}
      flip(a);api.after(650,()=>{if(over)return;if(b==null){const k=cards[a].k;const m=known.find(([j,kk])=>kk===k&&j!==a);if(m)b=m[0];else{const h=pick().filter(i=>!known.some(([j])=>j===i));const pool=h.length?h:pick();b=pool[Math.random()*pool.length|0]}}flip(b)})})}
  function check(){if(cards.every(c=>c.own>=0)){over=true;api.msg(null);status();let title,win=null,coins=0;
      if(score[0]===score[1]){title='ひきわけ';win='draw'}else if(mode==='local'){title=names[score[0]>score[1]?0:1]+' の勝ち'}else{win=score[0]>score[1];title=win?'あなたの勝ち':'あなたの負け';if(win){api.win();coins=[0,15,30,50][o.level];api.trophy('w1','神経衰弱で勝利');if(o.level===3)api.trophy('w3','記憶の達人')}}
      api.after(700,()=>api.result({title,win,coins,lines:[[TC2.esc(names[0]),score[0]+'組'],[TC2.esc(names[1]),score[1]+'組']]}))}}
  C.cv.addEventListener('pointerdown',e=>{if(mode==='npc'&&turn===1)return;const r=C.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(let i=0;i<cards.length;i++){const [cx,cy]=pos(i);if(x>=cx&&x<=cx+geo.cw&&y>=cy&&y<=cy+geo.ch){cur=i;flip(i)}}});
  api.loop((dt,t)=>{ctx.clearRect(0,0,C.w,C.h);const now=performance.now();
    cards.forEach((c,i)=>{const [x,y]=pos(i);if(c.own>=0&&!c.up)return;let k=Math.min(1,(now-c.ft)/220);const showUp=c.up||c.own>=0;const sx=showUp?(k<.5?1-k*2:(k-.5)*2):1;const face=showUp&&k>=.5;
      ctx.save();ctx.translate(x+geo.cw/2,y+geo.ch/2);ctx.scale(Math.max(.04,sx),1);
      if(face){ctx.shadowColor='rgba(0,0,0,.18)';ctx.shadowBlur=10;D.rr(ctx,-geo.cw/2,-geo.ch/2,geo.cw,geo.ch,geo.cw*.1);ctx.fillStyle='#fffdf8';ctx.fill();ctx.shadowColor='transparent';shape(ctx,SH[c.k],0,0,geo.cw*.25,CL[c.k]);
        if(c.own>=0){ctx.strokeStyle=c.own===0?'#e9821c':'#2f5fc4';ctx.lineWidth=4;ctx.stroke()}}
      else D.card(ctx,-geo.cw/2,-geo.ch/2,geo.cw,geo.ch,null,{back:'#3a5bb0'});
      ctx.restore()});
    cards.forEach((c,i)=>{if(c.own>=0){const [x,y]=pos(i);ctx.globalAlpha=.25;ctx.fillStyle=c.own===0?'#e9821c':'#2f5fc4';D.rr(ctx,x,y,geo.cw,geo.ch,geo.cw*.1);ctx.fill();ctx.globalAlpha=1}});
    if(TC2.dev!=='touch'&&!(mode==='npc'&&turn===1)){const [x,y]=pos(cur);D.focusRect(ctx,x-4,y-4,geo.cw+8,geo.ch+8,geo.cw*.12,t)}
  });
  api.hints([['dir','えらぶ'],['a','めくる'],['start','ポーズ']]);status();
  return {onBtn(b){if(mode==='npc'&&turn===1)return;const c=cur%COLS,r=(cur/COLS)|0;
    if(b==='left')cur=r*COLS+(c+COLS-1)%COLS;if(b==='right')cur=r*COLS+(c+1)%COLS;if(b==='up')cur=((r+ROWS-1)%ROWS)*COLS+c;if(b==='down')cur=((r+1)%ROWS)*COLS+c;
    if(['left','right','up','down'].includes(b))TC2.sfx('move');if(b==='a')flip(cur)}};
}};
})();
