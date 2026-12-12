/* ソリティア（クロンダイク） */
(function(){
const D=TC2.draw;const red=c=>c.s==='h'||c.s==='d';
TC2.games.klondike={help:'場のカードを、色ちがい（赤と黒）で数字が1つ小さい順に重ねていきます。空いた列にはKだけ置けます。上の4つの組札にはAから同じマークで順番に。すべて組札に送れたらクリア。<br>{dir} で場所をえらび {a} でカードを選んで、行き先で {a}。{y} で組札へ自動で送る。{x} で1手もどす。左上の山札を {a} でめくる。タッチはカード→行き先の順にタップ、ダブルタップで組札へ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;
  let st,hist=[],sel=null,cur={z:'stock',d:0},moves=0,t0=performance.now(),done=false,lastTap={k:'',t:0},auto=false;
  function deal(){const d=TC2.deck(1);const tab=[];for(let i=0;i<7;i++){tab.push([]);for(let j=0;j<=i;j++){const c=d.pop();c.up=j===i;tab[i].push(c)}}d.forEach(c=>c.up=false);st={stock:d,waste:[],f:[[],[],[],[]],t:tab}}
  deal();
  const snap=()=>hist.push(JSON.stringify(st));
  const g={};function layout(){const w=C.w,h=C.h,R=TC2.rem();const cw=Math.min((w-4*R)/7.8,(h-8*R)/5.2);g.cw=cw;g.ch=cw*1.4;g.gap=cw*.12;g.ox=(w-(cw*7+g.gap*6))/2;g.top=5.2*R;g.ty=g.top+g.ch+cw*.35;g.fan=Math.min(cw*.3,(h-g.ty-g.ch-2*R)/14);g.fanD=g.fan*.45}
  C.resize(layout);layout();
  const zx=z=>{if(z==='stock')return g.ox;if(z==='waste')return g.ox+(g.cw+g.gap);if(z[0]==='f')return g.ox+(g.cw+g.gap)*(3+ +z[1]);return g.ox+(g.cw+g.gap)*(+z[1])};
  function cardY(col,i){let y=g.ty;for(let k=0;k<i;k++)y+=st.t[col][k].up?g.fan:g.fanD;return y}
  const pile=z=>z==='stock'?st.stock:z==='waste'?st.waste:z[0]==='f'?st.f[+z[1]]:st.t[+z[1]];
  function canFound(c,fi){const f=st.f[fi];if(!f.length)return c.r===1;const t=f[f.length-1];return t.s===c.s&&c.r===t.r+1}
  function canTab(c,ti){const p=st.t[ti];if(!p.length)return c.r===13;const t=p[p.length-1];return t.up&&red(t)!==red(c)&&c.r===t.r-1}
  function grab(z,d){// returns {cards,from,idx}
    const p=pile(z);if(!p.length)return null;
    if(z==='waste'||z[0]==='f')return {from:z,idx:p.length-1};
    if(z[0]==='t'){const firstUp=p.findIndex(c=>c.up);const idx=Math.max(firstUp,p.length-1-d);if(idx<0||!p[idx].up)return null;return {from:z,idx}}return null}
  function moveTo(s,z){const src=pile(s.from),cards=src.slice(s.idx);if(!cards.length)return false;
    if(z[0]==='f'){if(cards.length!==1||!canFound(cards[0],+z[1]))return false}
    else if(z[0]==='t'){if(z===s.from||!canTab(cards[0],+z[1]))return false}else return false;
    snap();src.splice(s.idx);pile(z).push(...cards);const top=src[src.length-1];if(s.from[0]==='t'&&top&&!top.up){top.up=true;top.ft=performance.now()}
    moves++;TC2.sfx('place');cards.forEach(c=>c.mt=performance.now());checkWin();return true}
  function toFound(z){const p=pile(z);if(!p.length)return false;const c=p[p.length-1];if(!c.up)return false;for(let i=0;i<4;i++)if(canFound(c,i))return moveTo({from:z,idx:p.length-1},'f'+i);return false}
  function drawStock(){snap();if(st.stock.length){const c=st.stock.pop();c.up=true;c.mt=performance.now();st.waste.push(c);TC2.tone(800,.03,'sine',.08)}else{st.stock=st.waste.reverse().map(c=>(c.up=false,c));st.waste=[];TC2.tone(400,.06,'sine',.1)}moves++;sel=null}
  function checkWin(){if(st.f.every(f=>f.length===13)&&!done){done=true;const sec=Math.round((performance.now()-t0)/1000);api.win();const nb=api.best(sec,'low');api.trophy('clear','ソリティアをクリア');if(sec<300)api.trophy('fast','5分以内でクリア');
      api.after(600,()=>api.result({title:'クリア！',win:true,coins:40,coinWhy:'クリア',lines:[['タイム',fmtT(sec)+(nb?'（ベスト）':'')],['手数',moves]]}))}
    else if(!auto&&st.stock.length===0&&st.waste.length===0&&st.t.every(p=>p.every(c=>c.up))){auto=true;api.msg('自動で片づけます',1500);const step=()=>{if(done)return;for(const z of ['t0','t1','t2','t3','t4','t5','t6'])if(toFound(z)){api.after(120,step);return}};api.after(300,step)}}
  const fmtT=s=>`${(s/60|0)}:${String(s%60).padStart(2,'0')}`;
  function act(z,d){// main action
    if(z==='stock'){drawStock();return}
    if(sel){if(sel.from===z&&z[0]!=='t'){sel=null;return}if(moveTo(sel,z)){sel=null;return}const g2=grab(z,d);if(g2){sel=g2;TC2.sfx('pop');return}TC2.sfx('err');sel=null;return}
    const gg=grab(z,d);if(gg){sel=gg;TC2.sfx('pop')}else TC2.sfx('err')}
  function hitTest(x,y){// returns {z,d}
    if(y>=g.top&&y<=g.top+g.ch){for(const z of ['stock','waste','f0','f1','f2','f3'])if(x>=zx(z)&&x<=zx(z)+g.cw)return {z,d:0}}
    for(let i=0;i<7;i++){const x0=zx('t'+i);if(x<x0||x>x0+g.cw)continue;const p=st.t[i];if(!p.length){if(y>=g.ty&&y<=g.ty+g.ch)return {z:'t'+i,d:0};continue}
      for(let k=p.length-1;k>=0;k--){const yy=cardY(i,k);if(y>=yy&&y<=yy+(k===p.length-1?g.ch:(p[k].up?g.fan:g.fanD)))return {z:'t'+i,d:p.length-1-k}}}return null}
  C.cv.addEventListener('pointerdown',e=>{if(done)return;const r=C.cv.getBoundingClientRect();const h=hitTest(e.clientX-r.left,e.clientY-r.top);if(!h){sel=null;return}cur=h;
    const key=h.z+':'+h.d,now=performance.now();if(lastTap.k===key&&now-lastTap.t<350&&h.z!=='stock'){sel=null;if(!toFound(h.z))TC2.sfx('err');lastTap={k:'',t:0};return}lastTap={k:key,t:now};act(h.z,h.d)});
  api.loop((dt,t)=>{const w=C.w,h=C.h;ctx.clearRect(0,0,w,h);const gr=ctx.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2f7a5c');gr.addColorStop(1,'#245f48');ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
    const slot=(x,y,label)=>{ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;D.rr(ctx,x,y,g.cw,g.ch,g.cw*.09);ctx.stroke();if(label)D.text(ctx,label,x+g.cw/2,y+g.ch/2,g.cw*.25,'rgba(255,255,255,.3)')};
    slot(zx('stock'),g.top,st.stock.length?'':'↻');if(st.stock.length)D.card(ctx,zx('stock'),g.top,g.cw,g.ch,null,{back:'#7d2e2e'});
    slot(zx('waste'),g.top);const wv=st.waste.slice(-3);wv.forEach((c,i)=>{if(sel&&sel.from==='waste'&&i===wv.length-1)return;D.card(ctx,zx('waste')+i*g.cw*.18,g.top,g.cw,g.ch,c)});
    for(let i=0;i<4;i++){const f=st.f[i];slot(zx('f'+i),g.top,'A');if(f.length)D.card(ctx,zx('f'+i),g.top,g.cw,g.ch,f[f.length-1])}
    for(let i=0;i<7;i++){const p=st.t[i];slot(zx('t'+i),g.ty);p.forEach((c,k)=>{if(sel&&sel.from==='t'+i&&k>=sel.idx)return;D.card(ctx,zx('t'+i),cardY(i,k),g.cw,g.ch,c,{back:'#3a5bb0'})})}
    // selection floats
    if(sel){const src=pile(sel.from).slice(sel.idx);let bx=sel.from==='waste'?zx('waste')+(Math.min(3,st.waste.length)-1)*g.cw*.18:zx(sel.from),by=sel.from[0]==='t'?cardY(+sel.from[1],sel.idx):g.top;
      src.forEach((c,k)=>{ctx.save();ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=18;D.card(ctx,bx+6,by-12+k*g.fan,g.cw,g.ch,c,{shadow:false});ctx.restore()});
      ctx.strokeStyle='#ffb347';ctx.lineWidth=3;D.rr(ctx,bx+6,by-12,g.cw,g.ch+(src.length-1)*g.fan,g.cw*.09);ctx.stroke()}
    if(TC2.dev!=='touch'&&!done){const z=cur.z;let x=zx(z),y=g.top,hh=g.ch;if(z[0]==='t'){const p=st.t[+z[1]];const idx=Math.max(0,p.length-1-cur.d);y=p.length?cardY(+z[1],idx):g.ty;hh=p.length?(g.ch+(p.length-1-idx)*g.fan):g.ch}
      if(z==='waste')x+=(Math.max(1,Math.min(3,st.waste.length))-1)*g.cw*.18;D.focusRect(ctx,x-5,y-5,g.cw+10,hh+10,g.cw*.12,t)}
    const sec=Math.round((performance.now()-t0)/1000);api.hud(`<span>タイム <b>${fmtT(sec)}</b></span><span>手数 <b>${moves}</b></span>`);
  });
  api.hints([['dir','えらぶ'],['a','選ぶ/置く'],['y','組札へ'],['x','もどす'],['b','やめる']]);
  return {onBtn(b){if(done)return;const order=['stock','waste','f0','f1','f2','f3'];
    if(b==='left'||b==='right'){const dir=b==='right'?1:-1;if(cur.z[0]==='t'){cur={z:'t'+((+cur.z[1]+dir+7)%7),d:0}}else{const i=order.indexOf(cur.z);cur={z:order[(i+dir+6)%6],d:0}}TC2.sfx('move')}
    if(b==='down'){if(cur.z[0]!=='t'){const i=order.indexOf(cur.z);cur={z:'t'+(i<2?i:i+1),d:0}}else if(cur.d>0)cur.d--;TC2.sfx('move')}
    if(b==='up'){if(cur.z[0]==='t'){const p=st.t[+cur.z[1]];const ups=p.filter(c=>c.up).length;if(cur.d<ups-1)cur.d++;else{const i=+cur.z[1];cur={z:i<2?order[i]:(i===2?'waste':order[Math.min(5,i-1)]),d:0}}}TC2.sfx('move')}
    if(b==='a')act(cur.z,cur.d);
    if(b==='b'){sel=null}
    if(b==='y'){sel=null;if(!toFound(cur.z))TC2.sfx('err')}
    if(b==='x'&&hist.length){st=JSON.parse(hist.pop());sel=null;TC2.sfx('back')}}};
}};
})();
