/* ペグソリテアファミリー：イギリス式・フランス式・三角・ダイヤ・小さい十字など */
(function(){
const D=TC2.draw;
const B={
 english:['..ooo..','..ooo..','ooooooo','ooo_ooo','ooooooo','..ooo..','..ooo..'],
 french:['..ooo..','.ooooo.','ooo_ooo','ooooooo','ooooooo','.ooooo.','..ooo..'],
 cross:['.ooo.','ooooo','oo_oo','ooooo','.ooo.'],
 plus:['..o..','.ooo.','oo_oo','.ooo.','..o..'],
 diamond:['....o....','...ooo...','..ooooo..','.ooooooo.','oooo_oooo','.ooooooo.','..ooooo..','...ooo...','....o....'],
 square:['oooooo','oooooo','oo_ooo','oooooo','oooooo','oooooo'],
 tri5:['_','oo','ooo','oooo','ooooo'],tri6:['_','oo','ooo','oooo','ooooo','oooooo'],
 wiegleb:['...ooo...','...ooo...','...ooo...','ooooooooo','oooo_oooo','ooooooooo','...ooo...','...ooo...','...ooo...'],
 asym:['..ooo...','..ooo...','..ooo...','oooooooo','ooo_oooo','oooooooo','..ooo...','..ooo...'],
};
TC2.fam.peg=function(g,p){
  const L=B[p.board],tri=p.board.startsWith('tri'),H=L.length,W=Math.max(...L.map(r=>r.length));
  const DIR=tri?[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1]]:p.diag?[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]]:[[0,1],[0,-1],[1,0],[-1,0]];
  TC2.games[g.id]={help:`ピンを、となりのピンを飛びこえて向こうの空いた穴に動かします。飛びこえたピンは取られます${tri?'（三角の盤では6方向）':p.diag?'（ななめにも飛べます）':''}。最後に1本だけ残せたら大成功。<br>{dir} でピンをえらび {a}、行き先の穴をえらんで {a}。{b} でえらび直し、{x} で1手もどす。`,
  create(api){
    const AW=640,AH=700,cs=Math.min(560/W,560/H,90),ox=(AW-cs*W)/2,oy=110+(560-cs*H)/2;
    let b=L.map(r=>[...r.padEnd(W,'.')].map(ch=>ch==='o'?1:ch==='_'?0:-1)),sel=null,hist=[],cx=Math.floor(W/2),cy=Math.floor(H/2);
    const pos=(r,c)=>tri?[ox+(c+(W-1-r)/2)*cs+cs/2,oy+r*cs*.9+cs/2]:[ox+c*cs+cs/2,oy+r*cs+cs/2];
    const pegs=()=>b.flat().filter(v=>v===1).length;
    function canMove(r,c){return DIR.some(([dr,dc])=>{const r2=r+2*dr,c2=c+2*dc;return b[r2]&&b[r2][c2]===0&&b[r+dr][c+dc]===1})}
    function anyMove(){for(let r=0;r<H;r++)for(let c=0;c<W;c++)if(b[r][c]===1&&canMove(r,c))return true;return false}
    function act(G,r,c){if(!b[r]||b[r][c]==null||b[r][c]<0)return;if(b[r][c]===1){sel=[r,c];TC2.sfx('move');return}
      if(!sel)return;const dr=(r-sel[0])/2,dc=(c-sel[1])/2;if(!DIR.some(d=>d[0]===dr&&d[1]===dc)||b[sel[0]+dr][sel[1]+dc]!==1){TC2.sfx('ng');return}
      hist.push(JSON.stringify(b));b[sel[0]][sel[1]]=0;b[sel[0]+dr][sel[1]+dc]=0;b[r][c]=1;sel=null;TC2.tone(500,.05,'triangle',.12);
      if(!anyMove()){const left=pegs();if(left===1){api.trophy('one','1本だけ残した');api.win()}G.end(left,{mode:'low',win:left===1?true:left<=3?'draw':false,title:left===1?'大成功':`のこり ${left} 本`,label:'残ったピン',unit:' 本',coins:Math.max(2,20-left*2)})}}
    function nearest(x,y){let best=null,bd=1e9;for(let r=0;r<H;r++)for(let c=0;c<W;c++){if(b[r][c]<0)continue;const [px,py]=pos(r,c);const dd=Math.hypot(px-x,py-y);if(dd<bd){bd=dd;best=[r,c]}}return bd<cs*.6?best:null}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f1ece2',init(){},
      draw(G,c){D.text(c,`のこり ${pegs()} 本`,30,50,28,'#2b2f3a','left');D.wood(c,ox-20,oy-20,cs*W+40,(tri?cs*.9*H:cs*H)+40,'#e3c08a','#c99a5a',30);
        for(let r=0;r<H;r++)for(let q=0;q<W;q++){const v=b[r][q];if(v<0)continue;const [x,y]=pos(r,q);c.fillStyle='rgba(80,45,15,.35)';c.beginPath();c.arc(x,y,cs*.18,0,7);c.fill();
          if(v===1){const s=sel&&sel[0]===r&&sel[1]===q;D.stone(c,x,y-(s?cs*.08:0),cs*.32,s?'#e9821c':'#3d6fd1','#fff')}}
        if(TC2.dev!=='touch'&&b[cy]&&b[cy][cx]>=0){const [x,y]=pos(cy,cx);D.ring(c,x,y,cs*.42,'#e9821c',4)}},
      tap(G,x,y){const h=nearest(x,y);if(h){cy=h[0];cx=h[1];act(G,h[0],h[1])}},
      btn(G,k){const d={left:[0,-1],right:[0,1],up:[-1,0],down:[1,0]}[k];if(d){let r=cy,c2=cx;for(let s=0;s<W+H;s++){r+=d[0];c2+=d[1];if(r<0||c2<0||r>=H||c2>=W)break;if(b[r][c2]>=0){cy=r;cx=c2;TC2.sfx('move');break}}return}
        if(k==='a')act(G,cy,cx);else if(k==='b')sel=null;else if(k==='x'&&hist.length){b=JSON.parse(hist.pop());sel=null;TC2.sfx('back')}},
      tpad:{dpad:true,btns:['a','x']},hints:[['dir','えらぶ'],['a','けってい'],['b','やめる'],['x','もどす']]});
  }};
};
})();
