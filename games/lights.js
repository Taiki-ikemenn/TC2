/* ライトパズルファミリー：押した形（十字・バツ・四角・まわり・ナイト）、ループ盤、3色 */
(function(){
const D=TC2.draw;
const PAT={plus:[[0,0],[1,0],[-1,0],[0,1],[0,-1]],x:[[0,0],[1,1],[-1,-1],[1,-1],[-1,1]],sq:[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]],ring:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]],knight:[[0,0],[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],line:[[0,0],[1,0],[-1,0],[2,0],[-2,0],[0,1],[0,-1],[0,2],[0,-2]]};
const NAMES={plus:'押したマスと上下左右',x:'押したマスとななめ4つ',sq:'押したマスとまわり8つ',ring:'押したマスのまわり8つ（押したマスは変わらない）',knight:'押したマスと桂馬とびの位置',line:'押したマスと上下左右2マスまで'};
TC2.fam.lights=function(g,p){
  const n=p.n,pat=PAT[p.pat||'plus'],wrap=!!p.wrap,K=p.col||2,scr=p.scr||Math.round(n*n*.45);
  TC2.games[g.id]={help:`ライトを全部消すとクリア。マスを押すと、${NAMES[p.pat||'plus']}の色が変わります${K>2?`（${K}色が順番に回ります）`:''}。${wrap?'盤のはしは反対側とつながっています。':''}<br>{dir} でえらび {a} で押す。{x} で最初から。`,
  create(api){
    let b,moves,start,gu;const AW=600,AH=680;
    function press(c,r,arr){for(const [dx,dy] of pat){let x=c+dx,y=r+dy;if(wrap){x=(x+n)%n;y=(y+n)%n}else if(x<0||y<0||x>=n||y>=n)continue;arr[y*n+x]=(arr[y*n+x]+1)%K}}
    function gen(){b=new Array(n*n).fill(0);let k=0;while(b.every(v=>!v)||k<scr){const i=Math.random()*n*n|0;for(let t=0;t<K-1;t++)press(i%n,i/n|0,b);k++}start=b.slice();moves=0}
    const cols=K===2?['#3b4252','#f5c23b']:K===3?['#3b4252','#4fb3e8','#e2493f']:['#3b4252','#3fa56a','#f5c23b','#e2493f'];
    function tap(c,r,G){press(c,r,b);moves++;TC2.tone(420+r*30+c*20,.05,'sine',.12);if(b.every(v=>!v)){TC2.sfx('ok');if(moves<=scr)api.trophy('par','目安の手数以内でクリア');if(n>=6)api.trophy('big','大きな盤をクリア');G.end(moves,{mode:'low',win:true,title:'クリア',label:'手数',unit:' 手',coins:Math.max(5,Math.round(n*n/2+(moves<=scr?10:0))),lines:[['目安',scr+' 手']]})}}
    gen();
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f4f1ea',
      init(G){const cs=Math.min(540/n,108);gu=TC2.gridUI(n,n,(AW-cs*n)/2,110+(540-cs*n)/2,cs)},
      draw(G,c){D.text(c,`手数 ${moves}`,40,50,30,'#2b2f3a','left');D.text(c,`目安 ${scr} 手`,AW-40,50,24,'#6b7280','right');
        for(let r=0;r<n;r++)for(let q=0;q<n;q++){const v=b[r*n+q],x=gu.cx0(q),y=gu.cy0(r),s=gu.cs;c.fillStyle=cols[v];D.rr(c,x+s*.06,y+s*.06,s*.88,s*.88,s*.18);c.fill();if(v){c.fillStyle='rgba(255,255,255,.35)';D.rr(c,x+s*.14,y+s*.12,s*.72,s*.22,s*.1);c.fill()}}
        if(wrap){c.setLineDash([8,8]);c.strokeStyle='#7a9a4a';c.lineWidth=3;c.strokeRect(gu.x-8,gu.y-8,gu.cs*n+16,gu.cs*n+16);c.setLineDash([])}
        gu.cursor(c)},
      tap(G,x,y){const h=gu.hit(x,y);if(h)tap(h[0],h[1],G)},
      btn(G,k){if(gu.move(k))return;if(k==='a')tap(gu.cx,gu.cy,G);if(k==='x'){b=start.slice();moves=0;TC2.sfx('back')}},
      tpad:{dpad:true,btns:['a','x']},hints:[['dir','えらぶ'],['a','押す'],['x','最初から'],['start','ポーズ']]});
  }};
};
})();
