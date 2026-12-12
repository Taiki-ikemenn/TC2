/* 数字タッチファミリー：大きさ・逆順・2色交互・入れかわり */
(function(){
const D=TC2.draw;
TC2.fam.numtouch=function(g,p){
  const n=p.n,N=n*n,mode=p.mode||'up',shuf=!!p.shuf;
  const seq=mode==='down'?Array.from({length:N},(_,i)=>N-i):mode==='alt'?(()=>{const h=Math.ceil(N/2),o=[];for(let i=1;i<=h;i++){o.push(['r',i]);if(o.length<N)o.push(['b',h+1-i])}return o})():Array.from({length:N},(_,i)=>i+1);
  TC2.games[g.id]={help:`${n}×${n}にちらばった数字を${mode==='down'?`${N}から1へ大きい順`:mode==='alt'?'赤は1から大きい順、青は大きい順から…と赤青交互':`1から${N}まで順番`}にタッチします。${shuf?'正しく押すたびに数字の位置が入れかわります。':''}タイムをちぢめよう。<br>{dir} でえらび {a}。タッチはそのままタップ。`,
  create(api){
    const AW=600,AH=720,cs=Math.min(540/n,110),ox=(AW-cs*n)/2,oy=140;const gu=TC2.gridUI(n,n,ox,oy,cs);
    let cells=TC2.shuffle(seq.slice()),k=0,t0=null,miss=0,flash=null;
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    function hit(G,i){if(cells[i]==null)return;if(!t0)t0=G.t;if(same(cells[i],seq[k])){cells[i]=null;k++;TC2.tone(400+k*8,.04,'sine',.12);
        if(shuf){const left=[];cells.forEach((v,j)=>{if(v!=null)left.push(v)});TC2.shuffle(left);let q=0;cells=cells.map(v=>v==null?null:left[q++])}
        if(k===N){const sec=+(G.t-t0).toFixed(2);api.trophy('done','クリア');if(miss===0)api.trophy('clean','ミスなし');G.end(sec,{mode:'low',win:true,title:sec+' 秒',label:'タイム',unit:' 秒',coins:Math.round(N/2),lines:[['ミス',miss+' 回']]})}}
      else{miss++;flash=[i,G.t];TC2.sfx('ng')}}
    const lab=v=>Array.isArray(v)?String(v[1]):String(v),colr=v=>Array.isArray(v)?(v[0]==='r'?'#e2493f':'#2f5fc4'):'#2b2f3a';
    return TC2.arcade(api,{W:AW,H:AH,bg:'#f6f4ee',init(){},
      draw(G,c){const nx=seq[k];D.text(c,'つぎ',40,55,22,'#6b7280','left');if(nx!=null)D.text(c,lab(nx),110,55,40,colr(nx),'left');D.text(c,t0?(G.t-t0).toFixed(1)+' 秒':'',AW-40,55,30,'#2b2f3a','right');
        for(let i=0;i<N;i++){const x=ox+(i%n)*cs,y=oy+(i/n|0)*cs,v=cells[i];const fl=flash&&flash[0]===i&&G.t-flash[1]<.3;c.fillStyle=v==null?'#ece8de':fl?'#f6c7c0':'#fff';D.rr(c,x+4,y+4,cs-8,cs-8,cs*.16);c.fill();
          if(v!=null)D.text(c,lab(v),x+cs/2,y+cs/2+1,cs*(N>36?.36:.44),colr(v))}
        gu.cursor(c)},
      tap(G,x,y){const h=gu.hit(x,y);if(h)hit(G,h[1]*n+h[0])},
      btn(G,k2){if(gu.move(k2))return;if(k2==='a')hit(G,gu.cy*n+gu.cx)},
      tpad:false,hints:[['dir','えらぶ'],['a','タッチ'],['start','ポーズ']]});
  }};
};
})();
