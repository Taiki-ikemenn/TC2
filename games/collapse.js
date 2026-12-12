/* まとめて消すファミリー：盤の大きさ・色の数・せりあがり・手数制限 */
(function(){
const D=TC2.draw;const CL=['#e2493f','#2f5fc4','#3fa56a','#f2a93b','#9b6fd6','#2aa198'];
TC2.fam.collapse=function(g,p){
  const W=p.w||10,H=p.h||10,K=p.k||4,rise=!!p.rise,limit=p.moves||0;
  TC2.games[g.id]={help:`となりあった同じ色のブロック（2こ以上）をまとめて消します。たくさん一度に消すほど高得点（消した数×消した数）。${rise?'消すたびに下から新しい列がせりあがってきます。上までとどいたら終わり。':''}${limit?`手数は${limit}回まで。`:'消せるブロックがなくなったら終わり。全部消すとボーナス。'}<br>{dir} でえらび {a} で消す。タッチはそのままタップ。`,
  create(api){
    const AW=600,cs=Math.min(560/W,560/H),AH=cs*H+130,ox=(AW-cs*W)/2,oy=100;const gu=TC2.gridUI(W,H,ox,oy,cs);
    let b=[],score=0,moves=0;for(let x=0;x<W;x++){b.push([]);for(let y=0;y<(rise?Math.floor(H/2):H);y++)b[x].push(Math.floor(Math.random()*K))}// column-major, index 0 = bottom
    const get=(x,yTop)=>{const y=H-1-yTop;return b[x]&&b[x][y]};
    function group(x,y){const c=b[x][y];if(c==null)return [];const seen=new Set([x+','+y]),st=[[x,y]],o=[];while(st.length){const [a,bb]=st.pop();o.push([a,bb]);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,ny=bb+dy;if(b[nx]&&b[nx][ny]===c&&!seen.has(nx+','+ny)){seen.add(nx+','+ny);st.push([nx,ny])}}}return o}
    function anyMove(){for(let x=0;x<W;x++)for(let y=0;y<b[x].length;y++){const c=b[x][y];if((b[x+1]&&b[x+1][y]===c)||b[x][y+1]===c)return true}return false}
    function hit(G,x,yTop){const y=H-1-yTop;if(!b[x]||b[x][y]==null)return;const gp=group(x,y);if(gp.length<2){TC2.sfx('ng');return}
      const rm=new Set(gp.map(q=>q.join(',')));for(let cx=0;cx<W;cx++)b[cx]=b[cx].filter((v,cy)=>!rm.has(cx+','+cy));score+=gp.length*gp.length;moves++;TC2.tone(300+Math.min(gp.length,20)*30,.08,'triangle',.12);
      if(!rise){b=b.filter(col=>col.length);while(b.length<W)b.push([])}
      if(rise){for(let cx=0;cx<W;cx++)b[cx].unshift(Math.floor(Math.random()*K));if(b.some(col=>col.length>H)){G.end(score,{title:`${score} 点`,sub:'上までとどいた',coinDiv:30});return}}
      if(gp.length>=10)api.trophy('big','10こ以上まとめて消した');
      const empty=b.every(c=>!c.length);if(empty){score+=1000;api.trophy('clear','全部消した');api.win()}
      if(empty||(limit&&moves>=limit)||(!rise&&!anyMove())){const left=b.reduce((a,c)=>a+c.length,0);G.end(score,{win:empty?true:null,title:`${score} 点`,lines:[['のこり',left+' こ']],coinDiv:30})}}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f3f1ec',init(){},
      draw(G,c){D.text(c,`${score} 点`,24,48,30,'#2b2f3a','left');if(limit)D.text(c,`のこり ${limit-moves} 手`,AW-24,48,24,'#e2493f','right');
        let hl=null;if(TC2.dev!=='touch'){const y=H-1-gu.cy;if(b[gu.cx]&&b[gu.cx][y]!=null){const gp=group(gu.cx,y);if(gp.length>1)hl=new Set(gp.map(q=>q.join(',')))}}
        c.fillStyle='#e6e1d6';c.fillRect(ox,oy,cs*W,cs*H);
        for(let x=0;x<W;x++)for(let y=0;y<b[x].length;y++){const px=ox+x*cs,py=oy+(H-1-y)*cs;c.fillStyle=CL[b[x][y]];c.globalAlpha=hl&&!hl.has(x+','+y)?.55:1;D.rr(c,px+2,py+2,cs-4,cs-4,cs*.22);c.fill();c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.3)';D.rr(c,px+cs*.18,py+cs*.14,cs*.64,cs*.18,cs*.08);c.fill()}
        gu.cursor(c,'#2b2f3a')},
      tap(G,x,y){const h=gu.hit(x,y);if(h)hit(G,h[0],h[1])},
      btn(G,k){if(gu.move(k))return;if(k==='a')hit(G,gu.cx,gu.cy)},
      tpad:false,hints:[['dir','えらぶ'],['a','消す'],['start','ポーズ']]});
  }};
};
})();
