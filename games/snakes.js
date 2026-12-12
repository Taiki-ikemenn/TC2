/* へびゲームファミリー：かべ・ループ・障害物マップ・スピード・NPCへびと対決 */
(function(){
const D=TC2.draw;
TC2.fam.snakes=function(g,p){
  const n=p.n||20,wrap=!!p.wrap,map=p.map||'none',sp=p.sp||1,vs=!!p.vs,grow=p.grow||1,goal=p.goal||0;
  TC2.games[g.id]={help:`へびを動かしてエサを食べると長くなります。${wrap?'画面のはしは反対側につながっています。':'かべにぶつかると終わり。'}自分の体${map!=='none'?'や障害物':''}にぶつかってもおしまい。${vs?'<b>NPCのへびと対決</b>。先にぶつかった方の負け。':''}${goal?`長さ${goal}になればクリア。`:''}<br>{dir} で向きを変える。タッチはスワイプ。`,
  create(api){
    const AW=600,AH=660,cs=560/n,ox=20,oy=80;let wall=new Set(),S,E,dir,ndir,food,acc=0,score=0,eDir;
    const k=(x,y)=>y*n+x;
    if(map==='box'){for(let i=0;i<n;i++){wall.add(k(i,0));wall.add(k(i,n-1));wall.add(k(0,i));wall.add(k(n-1,i))}}
    if(map==='cross'){for(let i=4;i<n-4;i++){if(Math.abs(i-n/2)>2){wall.add(k(i,n>>1));wall.add(k(n>>1,i))}}}
    if(map==='pillars'){for(let y=4;y<n-3;y+=5)for(let x=4;x<n-3;x+=5){wall.add(k(x,y));wall.add(k(x+1,y));wall.add(k(x,y+1));wall.add(k(x+1,y+1))}}
    if(map==='rooms'){for(let i=0;i<n;i++){if(i%7!==3){wall.add(k(i,Math.floor(n/3)));wall.add(k(i,Math.floor(2*n/3)))}}}
    if(map==='random'){const r=TC2.rng(n*31+7);for(let i=0;i<n*n*.04;i++){const x=2+Math.floor(r()*(n-4)),y=2+Math.floor(r()*(n-4));if(Math.abs(y-n/2)>1)wall.add(k(x,y))}}
    S=[[4,n>>1],[3,n>>1],[2,n>>1]];dir=[1,0];ndir=[1,0];if(vs){E=[[n-5,(n>>1)-2],[n-4,(n>>1)-2],[n-3,(n>>1)-2]];eDir=[-1,0]}
    [...S,...(E||[])].forEach(([x,y])=>{wall.delete(k(x,y))});
    const occ=()=>{const o=new Set(wall);S.forEach(([x,y])=>o.add(k(x,y)));if(E)E.forEach(([x,y])=>o.add(k(x,y)));return o};
    function placeFood(){const o=occ();let t=0;do{food=[Math.random()*n|0,Math.random()*n|0];t++}while(o.has(k(food[0],food[1]))&&t<500)}
    placeFood();let pendS=0,pendE=0;
    function nxt(h,d){let x=h[0]+d[0],y=h[1]+d[1];if(wrap){x=(x+n)%n;y=(y+n)%n}return [x,y]}
    function bad(c,o){return c[0]<0||c[1]<0||c[0]>=n||c[1]>=n||o.has(k(c[0],c[1]))}
    function aiDir(){const h=E[0],o=occ();const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>!(d[0]===-eDir[0]&&d[1]===-eDir[1]));const lv=api.opts.level||2;
      const sc=opts.map(d=>{const c=nxt(h,d);if(bad(c,o))return [-1e9,d];let free=0;const seen=new Set([k(c[0],c[1])]),q=[c];while(q.length&&free<60){const a=q.shift();free++;for(const dd of [[1,0],[-1,0],[0,1],[0,-1]]){const b=nxt(a,dd);if(!bad(b,o)&&!seen.has(k(b[0],b[1]))){seen.add(k(b[0],b[1]));q.push(b)}}}
        const dist=Math.abs(c[0]-food[0])+Math.abs(c[1]-food[1]);return [free*(lv>1?3:1)-dist*(lv===3?2:1)+Math.random()*(lv===1?20:3),d]});sc.sort((a,b)=>b[0]-a[0]);eDir=sc[0][1]}
    function over(G,win,why){if(win)api.win();if(win&&vs)api.trophy('vs','NPCへびに勝った');G.end(score,{win:vs||goal?win:null,title:vs?(win?'勝ち':'負け'):goal&&win?'クリア':`長さ ${S.length}`,sub:why,label:'エサ',unit:' こ',coinDiv:2})}
    let sx=null,sy=null;
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f0f4ea',init(){},
      step(G,dt){acc+=dt;const iv=Math.max(.05,(.14-score*.0015)/sp);if(acc<iv)return;acc=0;dir=ndir;
        if(vs)aiDir();const o=occ();const h=nxt(S[0],dir);const eh=vs?nxt(E[0],eDir):null;
        const sDead=bad(h,o)&&!(S.length&&h[0]===S[S.length-1][0]&&h[1]===S[S.length-1][1]&&!pendS),eDead=vs&&(bad(eh,o)||(eh[0]===h[0]&&eh[1]===h[1]));
        if(sDead||eDead){TC2.sfx('hit');if(vs)over(G,!sDead&&eDead,sDead&&eDead?'相打ち':sDead?'ぶつかった':'NPCがぶつかった');else over(G,false,'ぶつかった');return}
        S.unshift(h);if(h[0]===food[0]&&h[1]===food[1]){score++;pendS+=grow;TC2.tone(600+score*10,.05,'square',.06);placeFood();if(goal&&S.length>=goal){over(G,true,'目標の長さ');return}}
        if(pendS>0)pendS--;else S.pop();
        if(vs){E.unshift(eh);if(eh[0]===food[0]&&eh[1]===food[1]){pendE+=grow;placeFood()}if(pendE>0)pendE--;else E.pop()}},
      draw(G,c){c.fillStyle='#e3ead8';c.fillRect(ox,oy,cs*n,cs*n);if(wrap){c.setLineDash([8,8]);c.strokeStyle='#7a9a4a';c.lineWidth=2;c.strokeRect(ox-3,oy-3,cs*n+6,cs*n+6);c.setLineDash([])}else{c.strokeStyle='#6b7a5a';c.lineWidth=4;c.strokeRect(ox-2,oy-2,cs*n+4,cs*n+4)}
        c.fillStyle='#8a8f80';wall.forEach(w=>{D.rr(c,ox+(w%n)*cs+1,oy+(w/n|0)*cs+1,cs-2,cs-2,cs*.2);c.fill()});
        c.fillStyle='#e2493f';c.beginPath();c.arc(ox+(food[0]+.5)*cs,oy+(food[1]+.5)*cs,cs*.38,0,7);c.fill();
        const body=(arr,col,hd)=>{arr.forEach(([x,y],i)=>{c.fillStyle=i===0?hd:col;D.rr(c,ox+x*cs+1,oy+y*cs+1,cs-2,cs-2,cs*.3);c.fill()})};
        if(E)body(E,'#a07ad6','#7a4fc4');body(S,'#5fbf6a','#2f8a45');
        D.text(c,`エサ ${score}`,24,44,26,'#2b2f3a','left');D.text(c,`長さ ${S.length}${goal?' / '+goal:''}`,AW-24,44,24,'#5a6a4a','right')},
      btn(G,k2){const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k2];if(d&&!(d[0]===-dir[0]&&d[1]===-dir[1]))ndir=d},
      tap(G,x,y){sx=x;sy=y},up(G,x,y){if(sx==null)return;const dx=x-sx,dy=y-sy;sx=null;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;const d=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];if(!(d[0]===-dir[0]&&d[1]===-dir[1]))ndir=d},
      tpad:{dpad:true,btns:[]},hints:[['dir','向き'],['start','ポーズ']]});
  }};
};
})();
