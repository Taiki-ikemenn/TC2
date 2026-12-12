/* スライドパズルファミリー：大きさ・ならべ順（ふつう／ぐるぐる／逆）・色タイル */
(function(){
const D=TC2.draw;
TC2.fam.slide=function(g,p){
  const W=p.w,H=p.h,N=W*H,mode=p.order||'row',pic=!!p.pic;
  function goal(){const o=new Array(N);if(mode==='snake'){let x=0,y=0,dx=1,dy=0,seen=new Set();for(let k=1;k<N;k++){o[y*W+x]=k;seen.add(y*W+x);let nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||seen.has(ny*W+nx)){[dx,dy]=[-dy,dx];nx=x+dx;ny=y+dy}x=nx;y=ny}o[y*W+x]=0;return o}
    for(let i=0;i<N-1;i++)o[i]=mode==='rev'?N-1-i:i+1;o[N-1]=0;return o}
  const G0=goal();
  TC2.games[g.id]={help:`タイルを空いたマスにすべらせて、${mode==='snake'?'1から外側をぐるぐる回る順':mode==='rev'?'左上から大きい順':'左上から1,2,3…の順'}にならべます。${pic?'色のグラデーションがきれいにつながればクリア。':''}<br>{dir} で空きマスのとなりのタイルを動かす。タッチはタイルをタップ（同じ列ならまとめて動く）。`,
  create(api){
    let b,moves=0,t0=0,hole;const AW=600,AH=700,cs=Math.min(560/W,560/H),ox=(AW-cs*W)/2,oy=110+(560-cs*H)/2;
    function shuffle(){b=G0.slice();hole=b.indexOf(0);let last=-1;for(let k=0;k<N*40;k++){const hx=hole%W,hy=hole/W|0;const nb=[];if(hx>0)nb.push(hole-1);if(hx<W-1)nb.push(hole+1);if(hy>0)nb.push(hole-W);if(hy<H-1)nb.push(hole+W);const c=nb.filter(x=>x!==last);const m=c[Math.random()*c.length|0];b[hole]=b[m];b[m]=0;last=hole;hole=m}if(b.every((v,i)=>v===G0[i]))shuffle()}
    shuffle();
    function moveFrom(i,G){if(i===hole)return;const hx=hole%W,hy=hole/W|0,x=i%W,y=i/W|0;if(x!==hx&&y!==hy)return;const step=x===hx?(y>hy?W:-W):(x>hx?1:-1);
      while(hole!==i){const n=hole+step;b[hole]=b[n];b[n]=0;hole=n;moves++}if(!t0)t0=G.t;TC2.tone(500,.03,'triangle',.1);
      if(b.every((v,k)=>v===G0[k])){const sec=Math.round(G.t-t0);api.trophy('clear','クリア');if(N>=25)api.trophy('big','5×5以上をクリア');G.end(moves,{mode:'low',win:true,title:'そろった',label:'手数',unit:' 手',coins:Math.round(N*1.5),lines:[['タイム',sec+' 秒']]})}}
    const hue=v=>{const gi=G0.indexOf(v),x=gi%W,y=gi/W|0;return `hsl(${200+x/(W-1||1)*120-y/(H-1||1)*60},65%,${70-y/(H-1||1)*25}%)`};
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f2efe8',
      init(){},
      draw(G,c){D.text(c,`手数 ${moves}`,40,50,30,'#2b2f3a','left');D.text(c,t0?`${Math.floor((G.over?G.t:G.t)-t0)} 秒`:'',AW-40,50,26,'#6b7280','right');
        c.fillStyle='#d8d2c4';D.rr(c,ox-10,oy-10,cs*W+20,cs*H+20,16);c.fill();
        for(let i=0;i<N;i++){const v=b[i];if(!v)continue;const x=ox+(i%W)*cs,y=oy+(i/W|0)*cs,ok=v===G0[i];
          c.fillStyle=pic?hue(v):ok?'#fff7e6':'#ffffff';D.rr(c,x+3,y+3,cs-6,cs-6,cs*.14);c.fill();c.strokeStyle=ok&&!pic?'#e9a94a':'rgba(0,0,0,.1)';c.lineWidth=2;c.stroke();
          D.text(c,String(v),x+cs/2,y+cs/2,cs*(pic?.26:.4),pic?'rgba(255,255,255,.9)':'#2b2f3a')}
        if(TC2.dev!=='touch'){const x=ox+(hole%W)*cs,y=oy+(hole/W|0)*cs;c.strokeStyle='#e9821c';c.lineWidth=4;c.setLineDash([10,8]);D.rr(c,x+5,y+5,cs-10,cs-10,cs*.14);c.stroke();c.setLineDash([])}},
      tap(G,x,y){const c=Math.floor((x-ox)/cs),r=Math.floor((y-oy)/cs);if(c>=0&&r>=0&&c<W&&r<H)moveFrom(r*W+c,G)},
      btn(G,k){const hx=hole%W,hy=hole/W|0;const m={left:hx<W-1?hole+1:-1,right:hx>0?hole-1:-1,up:hy<H-1?hole+W:-1,down:hy>0?hole-W:-1}[k];if(m!=null&&m>=0)moveFrom(m,G)},
      tpad:{dpad:true,btns:[]},hints:[['dir','タイルを動かす'],['start','ポーズ']]});
  }};
};
})();
