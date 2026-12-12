/* 地雷さがしファミリー：盤の大きさ・地雷の数・ループ盤 */
(function(){
const D=TC2.draw,NC=['','#2f5fc4','#3fa56a','#e2493f','#5b3fa0','#a0522d','#2aa198','#333','#777'];
TC2.fam.minesf=function(g,p){
  const W=p.w,H=p.h,M=p.m,wrap=!!p.wrap,N=W*H;
  TC2.games[g.id]={help:`${W}×${H}のマスに地雷が${M}こかくれています。数字はまわり8マスの地雷の数${wrap?'（盤のはしは反対側とつながっています）':''}。地雷以外を全部開けたらクリア。<br>{dir} でえらび {a} で開ける、{b} で旗。数字の上で {a} を押すと、旗の数が合っていればまわりをまとめて開けます。タッチはタップで開ける、長押しで旗。`,
  create(api){
    const AW=Math.max(600,Math.min(980,W*60+40)),cs=Math.min((AW-40)/W,560/H),AH=cs*H+130,ox=(AW-cs*W)/2,oy=100;const gu=TC2.gridUI(W,H,ox,oy,cs);
    let mine=null,open=new Array(N).fill(0),flag=new Array(N).fill(0),cnt=new Array(N).fill(0),t0=null,opened=0,holdT=null;
    const nb=i=>{const x=i%W,y=i/W|0,o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let nx=x+dx,ny=y+dy;if(wrap){nx=(nx+W)%W;ny=(ny+H)%H}else if(nx<0||ny<0||nx>=W||ny>=H)continue;o.push(ny*W+nx)}return [...new Set(o)].filter(j=>j!==i)};
    function place(safe){mine=new Array(N).fill(0);const ban=new Set([safe,...nb(safe)]);const idx=TC2.shuffle([...Array(N).keys()].filter(i=>!ban.has(i)));idx.slice(0,M).forEach(i=>mine[i]=1);for(let i=0;i<N;i++)cnt[i]=nb(i).reduce((a,j)=>a+mine[j],0)}
    function reveal(G,i){if(open[i]||flag[i])return;if(!mine)place(i),t0=G.t;open[i]=1;opened++;if(mine[i]){lose(G,i);return}if(!cnt[i]){const st=[i];while(st.length){const k=st.pop();for(const j of nb(k))if(!open[j]&&!flag[j]){open[j]=1;opened++;if(!cnt[j])st.push(j)}}}
      if(opened===N-M&&!G.over){const sec=Math.round(G.t-t0);api.trophy('clear','クリア');if(sec<60)api.trophy('fast','60秒以内にクリア');TC2.sfx('ok');G.end(sec,{mode:'low',win:true,title:'クリア',label:'タイム',unit:' 秒',coins:Math.round(M*1.2)})}}
    function lose(G,i){G.boom=i;for(let k=0;k<N;k++)if(mine[k])open[k]=1;TC2.sfx('hit');G.end(null,{win:false,title:'地雷をふんだ',coins:1,noBest:true,lines:[['開けたマス',`${opened-1} / ${N-M}`]]})}
    function act(G,i){if(open[i]&&cnt[i]){const f=nb(i).filter(j=>flag[j]).length;if(f===cnt[i])nb(i).forEach(j=>{if(!G.over)reveal(G,j)});return}reveal(G,i);TC2.tone(520,.03,'square',.06)}
    function tog(i){if(open[i])return;flag[i]^=1;TC2.tone(flag[i]?800:400,.05,'triangle',.1)}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#eef1f4',init(){},
      draw(G,c){D.text(c,`のこり ${M-flag.reduce((a,b)=>a+b,0)}`,30,50,28,'#2b2f3a','left');D.text(c,t0!=null?Math.floor(G.t-t0)+' 秒':'',AW-30,50,26,'#6b7280','right');
        for(let i=0;i<N;i++){const x=ox+(i%W)*cs,y=oy+(i/W|0)*cs;
          if(open[i]){c.fillStyle=mine&&mine[i]?(G.boom===i?'#f2b8b0':'#e4e6ea'):'#f8f8f6';c.fillRect(x+1,y+1,cs-2,cs-2);
            if(mine&&mine[i]){c.fillStyle='#2b2f3a';c.beginPath();c.arc(x+cs/2,y+cs/2,cs*.24,0,7);c.fill()}else if(cnt[i])D.text(c,String(cnt[i]),x+cs/2,y+cs/2+1,cs*.55,NC[cnt[i]])}
          else{c.fillStyle='#9fb4c8';D.rr(c,x+1.5,y+1.5,cs-3,cs-3,cs*.14);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x+cs*.15,y+cs*.12,cs*.7,cs*.12);
            if(flag[i]){c.fillStyle='#e2493f';c.beginPath();c.moveTo(x+cs*.38,y+cs*.22);c.lineTo(x+cs*.72,y+cs*.36);c.lineTo(x+cs*.38,y+cs*.5);c.fill();c.fillStyle='#333';c.fillRect(x+cs*.35,y+cs*.2,cs*.05,cs*.6)}}}
        gu.cursor(c)},
      tap(G,x,y){const h=gu.hit(x,y);if(!h)return;const i=h[1]*W+h[0];G.hi=i;clearTimeout(holdT);holdT=setTimeout(()=>{if(G.hi===i){tog(i);G.hi=-1;if(navigator.vibrate)navigator.vibrate(20)}},420)},
      up(G,x,y){clearTimeout(holdT);if(G.hi>=0){const i=G.hi;G.hi=-1;act(G,i)}},
      drag(G,x,y){const h=gu.hit(x,y);if(!h||h[1]*W+h[0]!==G.hi){G.hi=-1;clearTimeout(holdT)}},
      btn(G,k){if(gu.move(k))return;const i=gu.cy*W+gu.cx;if(k==='a')act(G,i);else if(k==='b'||k==='y')tog(i)},
      tpad:false,hints:[['dir','えらぶ'],['a','開ける'],['b','旗'],['start','ポーズ']]});
  }};
};
})();
