/* 数字ならべファミリー：4×4・6×6・9×9、むずかしさ、対角線ルール */
(function(){
const D=TC2.draw;
TC2.fam.sudokuf=function(g,p){
  const n=p.n,bw=n===6?3:Math.sqrt(n),bh=n===6?2:Math.sqrt(n),holes=p.holes,diag=!!p.diag;
  function ok(b,i,v){const r=i/n|0,c=i%n;for(let k=0;k<n;k++){if(b[r*n+k]===v||b[k*n+c]===v)return false}const r0=r-r%bh,c0=c-c%bw;for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)if(b[(r0+y)*n+c0+x]===v)return false;
    if(diag){if(r===c)for(let k=0;k<n;k++)if(b[k*n+k]===v)return false;if(r+c===n-1)for(let k=0;k<n;k++)if(b[k*n+n-1-k]===v)return false}return true}
  function solve(b,cnt,lim){const i=b.indexOf(0);if(i<0)return cnt+1;const vs=TC2.shuffle(Array.from({length:n},(_,k)=>k+1));for(const v of vs){if(ok(b,i,v)){b[i]=v;cnt=solve(b,cnt,lim);if(cnt>=lim){if(lim===1)return cnt;b[i]=0;return cnt}b[i]=0}}return cnt}
  function make(){const sol=new Array(n*n).fill(0);solve(sol,0,1);const puz=sol.slice();const order=TC2.shuffle([...Array(n*n).keys()]);let removed=0;const lim=performance.now()+900;
    for(const i of order){if(removed>=holes||performance.now()>lim)break;const v=puz[i];puz[i]=0;const t=puz.slice();if(solve(t,0,2)!==1)puz[i]=v;else removed++}return {sol,puz}}
  TC2.games[g.id]={help:`${n}×${n}のマスに 1〜${n} を入れます。たて・よこ・太線の区切り${diag?'・2本の対角線':''}の中に同じ数字が入らないように全部うめたらクリア。<br>{dir} でマス、{l}{r} か {x}{y} で数字をえらび {a} で入れる。{b} で消す。タッチは下の数字をえらんでマスをタップ。`,
  create(api){
    const {sol,puz}=make();const b=puz.slice();let sel=1,miss=0,t0=null;const AW=640,AH=780,cs=Math.min(560/n,80),ox=(AW-cs*n)/2,oy=90;const gu=TC2.gridUI(n,n,ox,oy,cs);
    const padY=oy+cs*n+40,pw=Math.min(64,(AW-60)/n);
    function put(G,v){const i=gu.cy*n+gu.cx;if(puz[i])return;if(!t0)t0=G.t;if(v===0){b[i]=0;TC2.sfx('back');return}b[i]=v;if(v!==sol[i]){miss++;TC2.sfx('ng')}else TC2.tone(600+v*30,.05,'sine',.12);
      if(b.every((x,k)=>x===sol[k])){const sec=Math.round(G.t-t0);if(miss===0)api.trophy('perfect','ミスなしでクリア');if(n===9)api.trophy('nine','9×9をクリア');G.end(sec,{mode:'low',win:true,title:'クリア',label:'タイム',unit:' 秒',coins:Math.round(holes*.7),lines:[['ミス',miss+' 回']]})}}
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f7f5ef',init(){},
      draw(G,c){D.text(c,`ミス ${miss}`,30,45,24,'#2b2f3a','left');D.text(c,t0?Math.floor(G.t-t0)+' 秒':'',AW-30,45,24,'#6b7280','right');
        const ci=gu.cy*n+gu.cx,cv=b[ci];
        for(let i=0;i<n*n;i++){const x=ox+(i%n)*cs,y=oy+(i/n|0)*cs,r=i/n|0,q=i%n;let bg=(((r/bh|0)+(q/bw|0))%2)?'#fff':'#f1eee6';if(diag&&(r===q||r+q===n-1))bg='#eaf2fa';if(r===gu.cy||q===gu.cx)bg='#fdf3e2';c.fillStyle=bg;c.fillRect(x,y,cs,cs);
          const v=b[i];if(v){const wrong=!puz[i]&&v!==sol[i];D.text(c,String(v),x+cs/2,y+cs/2+1,cs*.55,puz[i]?'#2b2f3a':wrong?'#e2493f':'#2f5fc4',undefined,puz[i]?800:600);if(cv&&v===cv&&i!==ci){c.fillStyle='rgba(233,130,28,.15)';c.fillRect(x,y,cs,cs)}}}
        c.strokeStyle='#c9c2b2';c.lineWidth=1;for(let k=0;k<=n;k++){c.beginPath();c.moveTo(ox+k*cs,oy);c.lineTo(ox+k*cs,oy+n*cs);c.moveTo(ox,oy+k*cs);c.lineTo(ox+n*cs,oy+k*cs);c.stroke()}
        c.strokeStyle='#4a4a4a';c.lineWidth=3;for(let k=0;k<=n;k+=bw){c.beginPath();c.moveTo(ox+k*cs,oy);c.lineTo(ox+k*cs,oy+n*cs);c.stroke()}for(let k=0;k<=n;k+=bh){c.beginPath();c.moveTo(ox,oy+k*cs);c.lineTo(ox+n*cs,oy+k*cs);c.stroke()}
        gu.cursor(c);
        const px0=(AW-pw*(n+1))/2;for(let v=0;v<=n;v++){const x=px0+v*pw;const left=v?n-b.filter((x,k)=>x===v&&x===sol[k]).length:0;c.fillStyle=v===sel?'#e9821c':'#fff';D.rr(c,x+4,padY,pw-8,pw-8,12);c.fill();c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=2;c.stroke();
          D.text(c,v?String(v):'けす',x+pw/2-0,padY+(pw-8)/2,v?pw*.42:pw*.26,v===sel?'#fff':left===0&&v?'#bbb':'#2b2f3a')}},
      tap(G,x,y){const h=gu.hit(x,y);if(h){put(G,sel);return}const px0=(AW-pw*(n+1))/2;if(y>padY&&y<padY+pw){const v=Math.floor((x-px0)/pw);if(v>=0&&v<=n){sel=v;TC2.sfx('move')}}},
      btn(G,k){if(gu.move(k))return;if(k==='l'||k==='x'){sel=(sel+n)%(n+1);TC2.sfx('move')}else if(k==='r'||k==='y'){sel=(sel+1)%(n+1);TC2.sfx('move')}else if(k==='a')put(G,sel);else if(k==='b')put(G,0)},
      tpad:{dpad:true,btns:['a','b']},hints:[['dir','マス'],['l','数字'],['r','数字'],['a','入れる'],['b','けす']]});
  }};
};
})();
