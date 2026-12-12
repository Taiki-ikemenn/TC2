/* ひとりトランプファミリー：ゴルフ・トライピークス・ピラミッド・エースアップ */
(function(){
const D=TC2.draw;
TC2.fam.soli=function(g,p){
  const T=p.type,wrap=!!p.wrap,passes=p.passes||1;
  const H={golf:`7列のカードの一番下を、台札と数が1つちがうカード（${wrap?'KとAもつながる':'KとAはつながらない'}）なら台札に乗せられます。山札をめくって台札を変えることもできます。列のカードを全部なくせばクリア。`,
    tripeaks:`3つの山のカードのうち、上に何も乗っていないカードを、台札と数が1つちがえば取れます（${wrap?'KとAもつながる':'KとAはつながらない'}）。続けて取るほど高得点。全部取ればクリア。`,
    pyramid:`ピラミッドの上に何も乗っていないカード2枚を、合計13になる組み合わせで取ります（J=11、Q=12、K=13はそれだけで取れる）。山札は${passes}回までめくれます。ピラミッドを全部取ればクリア。`,
    acesup:'4つの列に4枚ずつ配ります。列の一番下のカードと同じマークでもっと強いカードが別の列の一番下にあれば、弱い方を捨てられます（Aがいちばん強い）。空いた列には好きなカードを動かせます。最後にAが4枚だけ残ればクリア。'}[T];
  TC2.games[g.id]={help:H+'<br>{dir} でカードをえらび {a}。{x} で山札をめくる。タッチはカードをタップ。',
  create(api){
    const S=['s','h','d','c'];let deck=[];for(const s of S)for(let r=1;r<=13;r++)deck.push({r,s,up:true});TC2.shuffle(deck);
    const AW=900,AH=640,cw=78,ch=110;let st={},sel=null,cur=0,score=0,streak=0;
    const adj=(a,b)=>Math.abs(a-b)===1||(wrap&&Math.abs(a-b)===12);
    if(T==='golf'){st.cols=Array.from({length:7},()=>deck.splice(0,5));st.found=[deck.pop()];st.stock=deck}
    if(T==='tripeaks'){st.cards=deck.splice(0,28).map((c,i)=>({c,gone:false}));st.found=[deck.pop()];st.stock=deck}
    if(T==='pyramid'){st.cards=deck.splice(0,28).map(c=>({c,gone:false}));st.stock=deck;st.waste=[];st.pass=1}
    if(T==='acesup'){st.cols=[[],[],[],[]];st.stock=deck;st.cols.forEach(cl=>cl.push(st.stock.pop()))}
    // tripeaks layout positions
    const TP=[];if(T==='tripeaks'){for(let pk=0;pk<3;pk++)TP.push([pk*3*cw+1.5*cw+60,40]);for(let pk=0;pk<3;pk++)for(let k=0;k<2;k++)TP.push([pk*3*cw+cw+60+k*cw,40+ch*.45]);for(let k=0;k<9;k++)TP.push([cw/2+60+k*cw,40+ch*.9]);for(let k=0;k<10;k++)TP.push([60+k*cw,40+ch*1.35])}
    const tpCover=i=>{if(i<3)return [3+i*2,4+i*2];if(i<9){const k=i-3;const j=Math.floor(k/2)*3+k%2;return [9+j,10+j]}if(i<18){const k=i-9;return [18+k,19+k]}return []};
    const PY=[];if(T==='pyramid'){let i=0;for(let r=0;r<7;r++)for(let k=0;k<=r;k++){PY.push([AW/2-(r*cw)/2+k*cw-cw/2,20+r*ch*.42]);i++}}
    const pyCover=i=>{let r=0,s=0;while(s+r+1<=i){s+=r+1;r++}const k=i-s;if(r===6)return [];const ns=s+r+1;return [ns+k,ns+k+1]};
    const free=i=>T==='tripeaks'?tpCover(i).every(j=>st.cards[j].gone):pyCover(i).every(j=>st.cards[j].gone);
    function items(){const o=[];
      if(T==='golf'){st.cols.forEach((cl,i)=>{if(cl.length)o.push({id:'c'+i,x:60+i*(cw+20),y:30+(cl.length-1)*32,w:cw,h:ch})});o.push({id:'stock',x:60,y:AH-ch-30,w:cw,h:ch})}
      if(T==='tripeaks'){st.cards.forEach((q,i)=>{if(!q.gone&&free(i))o.push({id:'t'+i,x:TP[i][0],y:TP[i][1],w:cw,h:ch})});o.push({id:'stock',x:60,y:AH-ch-30,w:cw,h:ch})}
      if(T==='pyramid'){st.cards.forEach((q,i)=>{if(!q.gone&&free(i))o.push({id:'p'+i,x:PY[i][0],y:PY[i][1],w:cw,h:ch})});o.push({id:'stock',x:60,y:AH-ch-30,w:cw,h:ch});if(st.waste.length)o.push({id:'waste',x:60+cw+20,y:AH-ch-30,w:cw,h:ch})}
      if(T==='acesup'){st.cols.forEach((cl,i)=>o.push({id:'c'+i,x:180+i*(cw+40),y:30+Math.max(0,cl.length-1)*30,w:cw,h:ch}));o.push({id:'stock',x:60,y:30,w:cw,h:ch})}
      return o}
    const rv=c=>c.r===1?14:c.r;
    function check(G){let win=false,dead=false;
      if(T==='golf'){win=st.cols.every(c=>!c.length);const f=st.found[st.found.length-1];dead=!win&&!st.stock.length&&!st.cols.some(c=>c.length&&adj(c[c.length-1].r,f.r))}
      if(T==='tripeaks'){win=st.cards.every(q=>q.gone);const f=st.found[st.found.length-1];dead=!win&&!st.stock.length&&!st.cards.some((q,i)=>!q.gone&&free(i)&&adj(q.c.r,f.r))}
      if(T==='pyramid'){win=st.cards.every(q=>q.gone);if(!win&&!st.stock.length&&st.pass>=passes){const av=st.cards.map((q,i)=>!q.gone&&free(i)?q.c.r:null).filter(x=>x!=null);if(st.waste.length)av.push(st.waste[st.waste.length-1].r);dead=!av.some((a,i)=>a===13||av.some((b,j)=>j!==i&&a+b===13))}}
      if(T==='acesup'){const left=st.cols.reduce((a,c)=>a+c.length,0);win=!st.stock.length&&left===4&&st.cols.every(c=>c.length===1&&c[0].r===1);
        const tops=st.cols.map(c=>c[c.length-1]);dead=!win&&!st.stock.length&&!tops.some(t=>t&&tops.some(u=>u&&u!==t&&u.s===t.s&&rv(u)>rv(t)))&&!(st.cols.some(c=>!c.length)&&st.cols.some(c=>c.length>1))}
      if(win){api.win();api.trophy('clear','クリア');TC2.sfx('win');G.end(score+500,{win:true,title:'クリア',coins:25})}
      else if(dead){const left=T==='golf'?st.cols.reduce((a,c)=>a+c.length,0):T==='acesup'?st.cols.reduce((a,c)=>a+c.length,0):st.cards.filter(q=>!q.gone).length;G.end(score,{win:false,title:`のこり ${left} 枚`,lines:[['のこり',left+' 枚']],coins:Math.max(2,Math.round(score/50))})}}
    function draw1(G){if(!st.stock.length){if(T==='pyramid'&&st.pass<passes){st.stock=st.waste.reverse();st.waste=[];st.pass++;TC2.sfx('back')}else TC2.sfx('ng');check(G);return}
      const c=st.stock.pop();if(T==='pyramid')st.waste.push(c);else if(T==='acesup'){st.cols.forEach(cl=>cl.push(st.stock.length?st.stock.pop():null));st.cols.forEach(cl=>{if(cl[cl.length-1]===null)cl.pop()});st.cols[0].push(c);st.cols[0].sort?0:0}else{st.found.push(c);streak=0}TC2.tone(400,.04,'triangle',.08);check(G)}
    function act(G,id){if(id==='stock'){if(T==='acesup'){st.stock.push(st.stock.length?st.stock.pop():null);st.stock=st.stock.filter(Boolean);const n=Math.min(4,st.stock.length);if(!n){TC2.sfx('ng');return}st.cols.forEach(cl=>{if(st.stock.length)cl.push(st.stock.pop())});TC2.tone(400,.04,'triangle',.08);sel=null;check(G);return}draw1(G);sel=null;return}
      if(T==='golf'){const i=+id.slice(1),cl=st.cols[i],c=cl[cl.length-1],f=st.found[st.found.length-1];if(adj(c.r,f.r)){st.found.push(cl.pop());streak++;score+=10*streak;TC2.tone(500+streak*40,.05,'sine',.12);check(G)}else TC2.sfx('ng');return}
      if(T==='tripeaks'){const i=+id.slice(1),q=st.cards[i],f=st.found[st.found.length-1];if(adj(q.c.r,f.r)){q.gone=true;st.found.push(q.c);streak++;score+=10*streak;TC2.tone(500+streak*40,.05,'sine',.12);check(G)}else TC2.sfx('ng');return}
      if(T==='pyramid'){const card=id==='waste'?st.waste[st.waste.length-1]:st.cards[+id.slice(1)].c;const take=x=>{if(x==='waste')st.waste.pop();else st.cards[+x.slice(1)].gone=true};
        if(card.r===13){take(id);score+=20;sel=null;TC2.tone(700,.05,'sine',.12);check(G);return}
        if(!sel){sel=id;TC2.sfx('move');return}if(sel===id){sel=null;return}const c2=sel==='waste'?st.waste[st.waste.length-1]:st.cards[+sel.slice(1)].c;
        if(card.r+c2.r===13){take(id);take(sel);score+=30;TC2.tone(800,.05,'sine',.12);sel=null;check(G)}else{sel=id;TC2.sfx('ng')}return}
      if(T==='acesup'){const i=+id.slice(1),cl=st.cols[i];
        if(sel!=null&&sel!==i){if(!cl.length&&st.cols[sel].length){cl.push(st.cols[sel].pop());sel=null;TC2.sfx('move');check(G);return}sel=null}
        const t=cl[cl.length-1];if(!t){TC2.sfx('ng');return}const beat=st.cols.some(o=>{const u=o[o.length-1];return u&&u!==t&&u.s===t.s&&rv(u)>rv(t)});
        if(beat){cl.pop();score+=10;TC2.tone(600,.05,'sine',.12);check(G)}else if(st.cols.some(c=>!c.length)){sel=i;TC2.sfx('move')}else TC2.sfx('ng')}}
    function moveCur(k){const it=items();if(!it.length)return;const c=it[Math.min(cur,it.length-1)];const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];let best=null,bd=1e9;
      it.forEach((o,i)=>{const dx=(o.x+o.w/2)-(c.x+c.w/2),dy=(o.y+o.h/2)-(c.y+c.h/2);const along=dx*d[0]+dy*d[1];if(along<=5)return;const off=Math.abs(dx*d[1])+Math.abs(dy*d[0]);const v=along+off*2;if(v<bd){bd=v;best=i}});if(best!=null){cur=best;TC2.sfx('move')}}
    const card=(c,x,y,cd,hl)=>{D.card(c,x,y,cw,ch,cd);if(hl){c.strokeStyle=hl;c.lineWidth=5;D.rr(c,x-3,y-3,cw+6,ch+6,10);c.stroke()}};
    const back=(c,x,y,n)=>{if(!n){c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=2;D.rr(c,x,y,cw,ch,8);c.stroke();return}D.card(c,x,y,cw,ch,{r:1,s:'s',up:false});D.text(c,String(n),x+cw/2,y+ch+16,16,'#fff')};
    return TC2.arcade(api,{W:AW,H:AH,bg:'#2f6f5a',outer:'#e3ebe6',init(){},
      draw(G,c){const it=items();const ci=it[Math.min(cur,it.length-1)];const isCur=id=>TC2.dev!=='touch'&&ci&&ci.id===id;
        if(T==='golf'){st.cols.forEach((cl,i)=>cl.forEach((cd,k)=>card(c,60+i*(cw+20),30+k*32,cd,k===cl.length-1&&isCur('c'+i)?'#f5c23b':null)));back(c,60,AH-ch-30,st.stock.length);if(isCur('stock'))card(c,60,AH-ch-30,{r:1,s:'s',up:false},'#f5c23b');card(c,60+cw+30,AH-ch-30,st.found[st.found.length-1])}
        if(T==='tripeaks'){st.cards.forEach((q,i)=>{if(q.gone)return;const f=free(i);card(c,TP[i][0],TP[i][1],{...q.c,up:f},isCur('t'+i)?'#f5c23b':null)});back(c,60,AH-ch-30,st.stock.length);if(isCur('stock'))card(c,60,AH-ch-30,{r:1,s:'s',up:false},'#f5c23b');card(c,60+cw+30,AH-ch-30,st.found[st.found.length-1])}
        if(T==='pyramid'){st.cards.forEach((q,i)=>{if(q.gone)return;card(c,PY[i][0],PY[i][1],q.c,sel==='p'+i?'#e9821c':isCur('p'+i)?'#f5c23b':null)});back(c,60,AH-ch-30,st.stock.length);if(isCur('stock'))card(c,60,AH-ch-30,{r:1,s:'s',up:false},'#f5c23b');
          if(st.waste.length)card(c,60+cw+20,AH-ch-30,st.waste[st.waste.length-1],sel==='waste'?'#e9821c':isCur('waste')?'#f5c23b':null);D.text(c,`めくり ${st.pass}/${passes}`,60+cw/2,AH-ch-50,16,'#fff')}
        if(T==='acesup'){back(c,60,30,st.stock.length);if(isCur('stock'))card(c,60,30,{r:1,s:'s',up:false},'#f5c23b');st.cols.forEach((cl,i)=>{const x=180+i*(cw+40);if(!cl.length){c.strokeStyle=isCur('c'+i)?'#f5c23b':'rgba(255,255,255,.4)';c.lineWidth=isCur('c'+i)?5:2;D.rr(c,x,30,cw,ch,8);c.stroke()}cl.forEach((cd,k)=>card(c,x,30+k*30,cd,k===cl.length-1?(sel===i?'#e9821c':isCur('c'+i)?'#f5c23b':null):null))})}
        D.text(c,`${score} 点`,AW-30,AH-170,26,'#fff','right')},
      tap(G,x,y){const it=items();for(let i=it.length-1;i>=0;i--){const o=it[i];if(x>o.x&&x<o.x+o.w&&y>o.y&&y<o.y+o.h){cur=i;act(G,o.id);return}}},
      btn(G,k){if(['left','right','up','down'].includes(k)){moveCur(k);return}if(k==='a'){const it=items();const o=it[Math.min(cur,it.length-1)];if(o)act(G,o.id)}if(k==='x')act(G,'stock');if(k==='b')sel=null},
      tpad:false,hints:[['dir','えらぶ'],['a','けってい'],['x','山札'],['b','やめる']]});
  }};
};
})();
