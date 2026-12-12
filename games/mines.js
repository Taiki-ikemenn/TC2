/* マインスイーパー */
(function(){
const D=TC2.draw;const NC=['','#2f5fc4','#3fa56a','#e2493f','#1d3d80','#8a2b1f','#18a39a','#2b2f3a','#8a909b'];
TC2.games.mines={help:'地雷のないマスを全部開けたらクリア。数字はまわり8マスにある地雷の数です。最初の1マスは必ず安全。<br>{dir} でえらぶ　{a} 開ける　{x} 旗を立てる　{y} 数字のまわりをまとめて開ける。タッチは「旗モード」ボタンで切り替え、長押しでも旗。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let tEnd=0,W=9,H=9,M=10,lv=0,grid=null,first=true,cur=0,over=false,t0=0,flagMode=false,boom=-1,openT={};
  const bar=api.bar([]);
  async function setup(){const v=await api.choose('マインスイーパー','難しさを選んでください',[{label:'かんたん',icon:'grid',sub:'9×9　地雷10',value:1},{label:'ふつう',icon:'grid',sub:'16×12　地雷30',value:2},{label:'むずかしい',icon:'grid',sub:'24×14　地雷64',value:3}],{cols:3,noClose:true});
    lv=v||1;[W,H,M]=lv===1?[9,9,10]:lv===2?[16,12,30]:[24,14,64];grid=Array.from({length:W*H},()=>({m:false,o:false,f:false,n:0}));first=true;over=false;cur=Math.floor(H/2)*W+Math.floor(W/2);t0=0;
    if(TC2.dev==='touch')bar.set([{label:'旗モード',icon:'flag',fn:()=>{flagMode=!flagMode;setBar()}}]);setBar()}
  function setBar(){if(TC2.dev==='touch')bar.set([{label:flagMode?'旗モード ON':'旗モード OFF',icon:'flag',fn:()=>{flagMode=!flagMode;setBar()}}])}
  const nb=i=>{const x=i%W,y=(i/W)|0,o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx>=0&&nx<W&&ny>=0&&ny<H)o.push(ny*W+nx)}return o};
  function plant(safe){const ban=new Set([safe,...nb(safe)]);let k=0;while(k<M){const i=Math.random()*W*H|0;if(ban.has(i)||grid[i].m)continue;grid[i].m=true;k++}grid.forEach((c,i)=>c.n=nb(i).filter(j=>grid[j].m).length);t0=performance.now()}
  function open(i){if(over)return;const c=grid[i];if(c.o||c.f)return;if(first){plant(i);first=false}
    if(c.m){boom=i;lose();return}
    const st=[i];let n=0;while(st.length){const j=st.pop();const q=grid[j];if(q.o||q.f)continue;q.o=true;n++;openT[j]=performance.now();if(q.n===0)nb(j).forEach(k=>{if(!grid[k].o)st.push(k)})}
    TC2.tone(n>5?700:560,.04,'sine',.1);check()}
  function chord(i){const c=grid[i];if(!c.o||!c.n)return;const fl=nb(i).filter(j=>grid[j].f).length;if(fl!==c.n){TC2.sfx('err');return}nb(i).forEach(j=>{if(!grid[j].f&&!grid[j].o)open(j)})}
  function flag(i){const c=grid[i];if(c.o||over)return;c.f=!c.f;TC2.tone(c.f?900:600,.04,'square',.06)}
  function lose(){over=true;tEnd=performance.now();grid.forEach(c=>{if(c.m)c.o=true});TC2.sfx('boom');api.after(900,()=>api.result({title:'ドカン！',win:false,sub:'地雷をふんでしまいました'}))}
  function check(){if(grid.every(c=>c.m||c.o)){over=true;tEnd=performance.now();const sec=Math.round((performance.now()-t0)/1000);api.win();grid.forEach(c=>{if(c.m)c.f=true});
    const key='best'+lv;const S=TC2.user.saves.mines?TC2.user.saves.mines.d:{};const nbst=!S[key]||sec<S[key];if(nbst){S[key]=sec;api.save(S)}api.best(sec,'low');
    api.trophy('c'+lv,['','かんたんをクリア','ふつうをクリア','むずかしいをクリア'][lv]);
    api.after(500,()=>api.result({title:'クリア！',win:true,coins:[0,15,40,90][lv],coinWhy:'クリア',lines:[['タイム',sec+' 秒'+(nbst?'（ベスト）':'')]]}))}}
  let geo={};function cellAt(e){const r=C.cv.getBoundingClientRect(),x=e.clientX-r.left-geo.x0,y=e.clientY-r.top-geo.y0;const c=Math.floor(x/geo.cs),rr=Math.floor(y/geo.cs);return c>=0&&c<W&&rr>=0&&rr<H?rr*W+c:-1}
  let pt=null,lp=false;C.cv.addEventListener('pointerdown',e=>{if(!grid)return;const i=cellAt(e);if(i<0)return;cur=i;lp=false;clearTimeout(pt);pt=setTimeout(()=>{lp=true;flag(i);navigator.vibrate&&navigator.vibrate(20)},450)});
  C.cv.addEventListener('pointerup',e=>{clearTimeout(pt);if(!grid||lp)return;const i=cellAt(e);if(i<0)return;if(e.button===2||flagMode)flag(i);else if(grid[i].o)chord(i);else open(i)});
  C.cv.addEventListener('contextmenu',e=>e.preventDefault());
  api.loop((dt,t)=>{const w=C.w,h=C.h;ctx.clearRect(0,0,w,h);ctx.fillStyle='#e6eaef';ctx.fillRect(0,0,w,h);if(!grid)return;const R=TC2.rem();
    const cs=Math.min((w-4*R)/W,(h-12*R)/H);const x0=(w-cs*W)/2,y0=(h-cs*H)/2+R;geo={x0,y0,cs};
    for(let i=0;i<W*H;i++){const c=grid[i],x=x0+(i%W)*cs,y=y0+((i/W)|0)*cs;
      if(!c.o){ctx.fillStyle=((i%W)+((i/W)|0))%2?'#aeb9c6':'#b9c3cf';ctx.fillRect(x,y,cs,cs);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x,y,cs,cs*.08);
        if(c.f){ctx.strokeStyle='#2b2f3a';ctx.lineWidth=Math.max(1.5,cs*.07);ctx.beginPath();ctx.moveTo(x+cs*.38,y+cs*.8);ctx.lineTo(x+cs*.38,y+cs*.2);ctx.stroke();ctx.fillStyle='#e2493f';ctx.beginPath();ctx.moveTo(x+cs*.38,y+cs*.2);ctx.lineTo(x+cs*.75,y+cs*.36);ctx.lineTo(x+cs*.38,y+cs*.52);ctx.fill()}}
      else{ctx.fillStyle=i===boom?'#f3a59d':(((i%W)+((i/W)|0))%2?'#f2f4f7':'#eaedf1');ctx.fillRect(x,y,cs,cs);
        if(c.m){ctx.fillStyle='#2b2f3a';ctx.beginPath();ctx.arc(x+cs/2,y+cs/2,cs*.24,0,7);ctx.fill();ctx.strokeStyle='#2b2f3a';ctx.lineWidth=cs*.07;for(let a=0;a<4;a++){const an=a*Math.PI/4;ctx.beginPath();ctx.moveTo(x+cs/2-Math.cos(an)*cs*.36,y+cs/2-Math.sin(an)*cs*.36);ctx.lineTo(x+cs/2+Math.cos(an)*cs*.36,y+cs/2+Math.sin(an)*cs*.36);ctx.stroke()}}
        else if(c.n)D.text(ctx,String(c.n),x+cs/2,y+cs/2+1,cs*.58,NC[c.n])}}
    if(TC2.dev!=='touch'&&!over){D.focusRect(ctx,x0+(cur%W)*cs-2,y0+((cur/W)|0)*cs-2,cs+4,cs+4,cs*.15,t)}
    const fl=grid.filter(c=>c.f).length;api.hud(`<span>地雷 <b>${M-fl}</b></span><span>タイム <b>${t0?Math.round(((over?tEnd:performance.now())-t0)/1000):0}</b></span>`)});
  api.hints([['dir','えらぶ'],['a','開ける'],['x','旗'],['y','まとめて開ける']]);setup();
  return {onBtn(k){if(!grid||over)return;const x=cur%W,y=(cur/W)|0;if(k==='left')cur=y*W+(x+W-1)%W;if(k==='right')cur=y*W+(x+1)%W;if(k==='up')cur=((y+H-1)%H)*W+x;if(k==='down')cur=((y+1)%H)*W+x;
    if(['left','right','up','down'].includes(k))TC2.sfx('move');if(k==='a'){if(grid[cur].o)chord(cur);else open(cur)}if(k==='x')flag(cur);if(k==='y')chord(cur)}};
}};
})();
