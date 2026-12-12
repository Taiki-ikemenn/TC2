/* はんのう・目のゲームファミリー：ちがう色さがし・色の名前・反応速度・数えて・ちがう形 */
(function(){
const D=TC2.draw;const CN=[['あか','#e2493f'],['あお','#2f5fc4'],['みどり','#3fa56a'],['きいろ','#e0a91c'],['むらさき','#9b6fd6'],['ちゃ','#8a5a3a']];
TC2.fam.reflex=function(g,p){
  const mode=p.mode,T=p.time||45,n0=p.n||2,diff=p.diff||1;
  const H={odd:`タイルの中に1つだけ色がちがうものがあります。見つけてタッチ。正解するたびに数がふえ、色の差が小さくなります。制限時間${T}秒。`,stroop:`表示される文字の「意味」ではなく、<b>文字の色</b>をえらびます。制限時間${T}秒。`,react:'画面が緑になったらすぐ押す。早押しはフライング。5回の平均タイムで勝負。',count:`一瞬だけ表示される点の数を当てる。${T}秒でいくつ当てられるか。`,shape:`1つだけ形がちがうものを見つけてタッチ。制限時間${T}秒。`}[mode];
  TC2.games[g.id]={help:H+'<br>{dir} でえらび {a}。タッチはそのままタップ。',
  create(api){
    const AW=600,AH=680;let ok=0,ng=0,left=T,t0=null,st=null,cur=0,fb=null;const R=Math.random;
    function newQ(){
      if(mode==='odd'||mode==='shape'){const n=Math.min(9,n0+Math.floor(ok/(mode==='odd'?3:4)));const odd=Math.floor(R()*n*n);const h=R()*360,dl=Math.max(4,(26-ok*1.2)/diff);st={n,odd,h,dl,sh:Math.floor(R()*4),sh2:0};st.sh2=(st.sh+1+Math.floor(R()*3))%4;cur=Math.floor(n*n/2)}
      else if(mode==='stroop'){const w=Math.floor(R()*CN.length);let c=Math.floor(R()*CN.length);if(R()<.75)while(c===w)c=Math.floor(R()*CN.length);const opts=TC2.shuffle([c,...TC2.shuffle([...Array(CN.length).keys()].filter(x=>x!==c)).slice(0,3)]);st={w,c,opts}}
      else if(mode==='count'){const k=3+Math.floor(R()*Math.min(12,4+ok));const pts=[];while(pts.length<k){const x=80+R()*440,y=120+R()*260;if(pts.every(q=>Math.hypot(q[0]-x,q[1]-y)>40))pts.push([x,y])}const set=new Set([k]);while(set.size<4){const d=k+Math.floor(R()*7)-3;if(d>0)set.add(d)}st={k,pts,opts:TC2.shuffle([...set]),shown:0}}
      else if(mode==='react'){st=st||{res:[]};st.wait=1.2+R()*2.5;st.go=false;st.since=0}}
    newQ();
    function fin(G){if(mode==='react'){const avg=Math.round(st.res.reduce((a,b)=>a+b,0)/st.res.length);if(avg<300)api.trophy('fast','平均0.3秒以内');G.end(avg,{mode:'low',title:`${avg} ミリ秒`,label:'平均',unit:' ms',coins:Math.max(3,Math.round((600-avg)/20)),lines:st.res.map((r,i)=>[`${i+1}回目`,r+' ms'])})}
      else{if(ok>=20)api.trophy('20','20問');G.end(ok,{title:`${ok} 問`,label:'正解',unit:' 問',coins:Math.min(50,ok*2),lines:[['まちがい',ng+' 回']]})}}
    function pick(G,i){if(!t0)t0=G.t;let right=false;
      if(mode==='odd'||mode==='shape')right=i===st.odd;else if(mode==='stroop')right=st.opts[i]===st.c;else if(mode==='count')right=st.opts[i]===st.k;
      if(right){ok++;TC2.tone(700+Math.min(ok,15)*30,.05,'sine',.12);fb=['○',G.t,'#3fa56a']}else{ng++;left-=2;TC2.sfx('ng');fb=['×',G.t,'#e2493f']}newQ()}
    function choiceRects(){return [0,1,2,3].map(i=>[60+(i%2)*250,440+(i>>1)*110,230,96])}
    function grid(){const n=st.n,cs=Math.min(520/n,110),ox=(AW-cs*n)/2,oy=100+(540-cs*n)/2;return {n,cs,ox,oy}}
    function shape(c,k,x,y,r){c.beginPath();if(k===0)c.arc(x,y,r,0,7);else if(k===1)c.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);else if(k===2){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8);c.closePath()}else{c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath()}c.fill()}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f5f3ee',init(){},
      step(G,dt){if(mode==='react'){if(st.res.length>=5)return;if(st.started){if(!st.go){st.wait-=dt;if(st.wait<=0){st.go=true;st.since=0;TC2.tone(900,.05,'sine',.1)}}else st.since+=dt}return}
        if(t0!=null){left-=dt;if(left<=0){fin(G);return}}if(mode==='count')st.shown+=dt},
      draw(G,c){
        if(mode==='react'){const go=st.go;c.fillStyle=!st.started?'#e9eef4':go?'#5fbf6a':'#e2b04a';c.fillRect(0,0,AW,AH);D.text(c,!st.started?'押してスタート':go?'いま！':'まって…',AW/2,AH/2-20,54,'#fff');if(!st.started)D.text(c,'押してスタート',AW/2,AH/2-20,54,'#2b2f3a');
          st.res.forEach((r,i)=>D.text(c,`${i+1}回目　${r} ms`,AW/2,AH/2+60+i*30,22,'#2b2f3a'));if(st.flying&&G.t-st.flying<1)D.text(c,'フライング',AW/2,120,36,'#e2493f');return}
        D.text(c,`正解 ${ok}`,30,44,24,'#3fa56a','left');D.text(c,t0?`のこり ${Math.max(0,Math.ceil(left))} 秒`:'タッチでスタート',AW-30,44,22,t0?'#e2493f':'#8a7a62','right');
        if(mode==='odd'||mode==='shape'){const {n,cs,ox,oy}=grid();for(let i=0;i<n*n;i++){const x=ox+(i%n)*cs,y=oy+(i/n|0)*cs;
            if(mode==='odd'){c.fillStyle=`hsl(${st.h},62%,${i===st.odd?55+st.dl*.5:55}%)`;D.rr(c,x+4,y+4,cs-8,cs-8,cs*.16);c.fill()}
            else{c.fillStyle=`hsl(${st.h},55%,52%)`;shape(c,i===st.odd?st.sh2:st.sh,x+cs/2,y+cs/2,cs*.32)}
            if(i===cur&&TC2.dev!=='touch'){c.strokeStyle='#2b2f3a';c.lineWidth=4;D.rr(c,x+2,y+2,cs-4,cs-4,cs*.18);c.stroke()}}}
        if(mode==='stroop'){c.fillStyle='#fff';D.rr(c,60,110,AW-120,260,24);c.fill();D.text(c,CN[st.w][0],AW/2,240,96,CN[st.c][1],undefined,900);D.text(c,'文字の色は？',AW/2,140,20,'#8a7a62')}
        if(mode==='count'){c.fillStyle='#fff';D.rr(c,40,90,AW-80,320,24);c.fill();if(st.shown<Math.max(.45,1.1-ok*.04)){c.fillStyle='#2f5fc4';st.pts.forEach(([x,y])=>{c.beginPath();c.arc(x,y,14,0,7);c.fill()})}else D.text(c,'いくつ？',AW/2,250,40,'#8a7a62')}
        if(mode==='stroop'||mode==='count'){choiceRects().forEach(([x,y,w,h],i)=>{c.fillStyle=i===cur&&TC2.dev!=='touch'?'#fff1dc':'#fff';D.rr(c,x,y,w,h,18);c.fill();c.strokeStyle=i===cur&&TC2.dev!=='touch'?'#e9821c':'rgba(0,0,0,.1)';c.lineWidth=i===cur?5:2;c.stroke();
          D.text(c,mode==='stroop'?CN[st.opts[i]][0]:String(st.opts[i]),x+w/2,y+h/2,mode==='stroop'?34:44,'#2b2f3a')})}
        if(fb&&G.t-fb[1]<.35)D.text(c,fb[0],AW/2,AH/2-40,160,fb[2]+'99')},
      tap(G,x,y){if(mode==='react'){act(G);return}if(mode==='odd'||mode==='shape'){const {n,cs,ox,oy}=grid();const q=Math.floor((x-ox)/cs),r=Math.floor((y-oy)/cs);if(q>=0&&r>=0&&q<n&&r<n){cur=r*n+q;pick(G,cur)}return}
        choiceRects().forEach(([rx,ry,w,h],i)=>{if(x>rx&&x<rx+w&&y>ry&&y<ry+h){cur=i;pick(G,i)}})},
      btn(G,k){if(mode==='react'){if(k==='a')act(G);return}const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];
        if(d){const n=(mode==='odd'||mode==='shape')?st.n:2;const x=(cur%n+d[0]+n)%n,y=((cur/n|0)+d[1]+n)%n;cur=y*n+x;if(mode!=='odd'&&mode!=='shape')cur=Math.min(3,cur);TC2.sfx('move')}if(k==='a')pick(G,cur)},
      tpad:false,hints:[['dir','えらぶ'],['a','けってい'],['start','ポーズ']]});
    function act(G){if(!st.started){st.started=true;newQ();return}if(!st.go){st.flying=G.t;TC2.sfx('ng');st.wait=1.2+Math.random()*2.5;return}const ms=Math.round(st.since*1000);st.res.push(ms);TC2.tone(800,.05,'sine',.1);if(st.res.length>=5){fin(G);return}st.go=false;st.wait=1.2+Math.random()*2.5}
  }};
};
})();
