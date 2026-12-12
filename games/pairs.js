/* しんけいすいじゃくファミリー：枚数・3枚そろえ・時間制限・NPC対戦 */
(function(){
const D=TC2.draw;
const SH=['circle','square','tri','star','diamond','heart','cross','moon','hex','ring','drop','bolt'],CO=['#e2493f','#2f5fc4','#3fa56a','#f2a93b','#9b6fd6','#2aa198'];
function shape(c,k,x,y,r){const s=SH[k%SH.length];c.fillStyle=CO[(k/SH.length|0)%CO.length];c.strokeStyle=c.fillStyle;c.lineWidth=r*.28;c.beginPath();
  if(s==='circle')c.arc(x,y,r,0,7);else if(s==='square')c.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);else if(s==='tri'){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8)}
  else if(s==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}}
  else if(s==='diamond'){c.moveTo(x,y-r);c.lineTo(x+r*.75,y);c.lineTo(x,y+r);c.lineTo(x-r*.75,y)}
  else if(s==='heart'){c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.4,y-r*.1,x-r*.6,y-r*1.2,x,y-r*.4);c.bezierCurveTo(x+r*.6,y-r*1.2,x+r*1.4,y-r*.1,x,y+r*.9)}
  else if(s==='cross'){c.rect(x-r*.3,y-r,r*.6,r*2);c.rect(x-r,y-r*.3,r*2,r*.6)}
  else if(s==='moon'){c.arc(x,y,r,Math.PI*.3,Math.PI*1.7);c.arc(x+r*.45,y,r*.75,Math.PI*1.6,Math.PI*.4,true)}
  else if(s==='hex'){for(let i=0;i<6;i++){const a=i*Math.PI/3;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}}
  else if(s==='ring'){c.arc(x,y,r*.8,0,7);c.stroke();return}
  else if(s==='drop'){c.moveTo(x,y-r);c.quadraticCurveTo(x+r,y+r*.2,x,y+r);c.quadraticCurveTo(x-r,y+r*.2,x,y-r)}
  else{c.moveTo(x+r*.2,y-r);c.lineTo(x-r*.6,y+r*.15);c.lineTo(x,y+r*.15);c.lineTo(x-r*.2,y+r);c.lineTo(x+r*.6,y-r*.15);c.lineTo(x,y-r*.15)}
  c.closePath();c.fill()}
TC2.fam.pairs=function(g,p){
  const C=p.c,R=p.r,S=p.set||2,TL=p.time||0,VS=!!p.vs,N=C*R;
  TC2.games[g.id]={help:`裏返しのカードを${S}枚ずつめくって、同じ絵を${S}枚そろえたら取れます。${TL?`制限時間は${TL}秒。`:''}${VS?'NPCと交互にめくり、多く取った方の勝ち。そろえたらもう1回。':'少ない回数で全部取ろう。'}<br>{dir} でえらび {a} でめくる。タッチはカードをタップ。`,
  create(api){
    const kinds=N/S;const deck=TC2.shuffle([].concat(...Array.from({length:kinds},(_,k)=>Array(S).fill(k))));
    const st=new Array(N).fill(0);// 0 down,1 up,2 taken
    let up=[],tries=0,lock=false,t0=null,got=[0,0],turn=0,mem=new Map();
    const AW=Math.max(600,C*96),cw=Math.min((AW-40)/C,110),ch=Math.min(cw*1.25,560/R),AH=ch*R+140,ox=(AW-cw*C)/2,oy=110;const gu=TC2.gridUI(C,R,ox,oy,cw);
    function flip(G,i){if(lock||st[i]||G.over)return;if(!t0)t0=G.t;st[i]=1;up.push(i);mem.set(i,deck[i]);TC2.tone(600,.04,'triangle',.1);
      if(up.length>1&&deck[up[up.length-1]]!==deck[up[0]]){lock=true;tries++;api.after(VS?700:650,()=>{up.forEach(j=>st[j]=0);up=[];lock=false;if(VS){turn=1-turn;if(turn===1)npc(G)}})}
      else if(up.length===S){tries++;lock=true;api.after(350,()=>{up.forEach(j=>{st[j]=2;mem.delete(j)});up=[];lock=false;got[turn]++;TC2.sfx('ok');check(G);if(VS&&turn===1&&!G.over)npc(G)})}
      else if(VS&&turn===1)api.after(500,()=>npcPick(G))}
    function check(G){if(st.every(x=>x===2)){const sec=Math.round(G.t-t0);
      if(VS){const w=got[0]>got[1]?true:got[0]<got[1]?false:'draw';if(w===true){api.win();api.trophy('vs','NPCに勝った')}G.end(got[0],{win:w,title:w===true?'勝ち':w===false?'負け':'引き分け',label:'取った組',unit:' 組',noBest:true,coins:w===true?20:3,lines:[['NPC',got[1]+' 組']]})}
      else{if(tries<=kinds*1.6)api.trophy('mem','少ない回数でクリア');G.end(tries,{mode:'low',win:true,title:'クリア',label:'めくった回数',unit:' 回',coins:Math.round(N/2),lines:[['タイム',sec+' 秒']]})}}}
    function npcPick(G){if(G.over||turn!==1)return;const lv=api.opts.level||2,rem=lv===3?1:lv===2?.75:.4;
      const known=[...mem.entries()].filter(([i])=>st[i]===0);let pick=-1;
      if(up.length){const want=deck[up[0]];const k=known.find(([i,v])=>v===want&&Math.random()<rem);if(k)pick=k[0]}
      else{const cnt={};known.forEach(([i,v])=>(cnt[v]=cnt[v]||[]).push(i));const full=Object.values(cnt).find(a=>a.length>=S);if(full&&Math.random()<rem)pick=full[0]}
      if(pick<0){const down=[...Array(N).keys()].filter(i=>st[i]===0&&!mem.has(i));const any=[...Array(N).keys()].filter(i=>st[i]===0);const pool=down.length?down:any;pick=pool[Math.random()*pool.length|0]}
      flip(G,pick)}
    function npc(G){api.after(600,()=>npcPick(G))}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#eef3ee',init(){},
      step(G){if(TL&&t0&&!G.over&&G.t-t0>TL){G.end(st.filter(x=>x===2).length/S,{win:false,title:'時間切れ',label:'取った組',unit:' 組',coins:2})}},
      draw(G,c){if(VS){D.text(c,`あなた ${got[0]}`,30,50,28,turn===0?'#e9821c':'#2b2f3a','left');D.text(c,`NPC ${got[1]}`,AW-30,50,28,turn===1?'#2f5fc4':'#2b2f3a','right')}
        else{D.text(c,`めくった回数 ${tries}`,30,50,26,'#2b2f3a','left');if(TL)D.text(c,`のこり ${Math.max(0,Math.ceil(TL-(t0?G.t-t0:0)))} 秒`,AW-30,50,26,'#e2493f','right')}
        for(let i=0;i<N;i++){const x=ox+(i%C)*cw,y=oy+(i/C|0)*ch;if(st[i]===2){c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=2;D.rr(c,x+5,y+5,cw-10,ch-10,12);c.stroke();continue}
          if(st[i]===1){c.fillStyle='#fff';D.rr(c,x+5,y+5,cw-10,ch-10,12);c.fill();shape(c,deck[i],x+cw/2,y+ch/2,Math.min(cw,ch)*.26)}
          else{c.fillStyle='#4f7fb8';D.rr(c,x+5,y+5,cw-10,ch-10,12);c.fill();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;D.rr(c,x+11,y+11,cw-22,ch-22,8);c.stroke()}}
        if(TC2.dev!=='touch'){const x=ox+gu.cx*cw,y=oy+gu.cy*ch;c.strokeStyle='#e9821c';c.lineWidth=4;D.rr(c,x+2,y+2,cw-4,ch-4,14);c.stroke()}},
      tap(G,x,y){const q=Math.floor((x-ox)/cw),r=Math.floor((y-oy)/ch);if(q>=0&&r>=0&&q<C&&r<R&&!(VS&&turn===1)){gu.cx=q;gu.cy=r;flip(G,r*C+q)}},
      btn(G,k){if(gu.move(k))return;if(k==='a'&&!(VS&&turn===1))flip(G,gu.cy*C+gu.cx)},
      tpad:false,hints:[['dir','えらぶ'],['a','めくる'],['start','ポーズ']]});
  }};
};
})();
