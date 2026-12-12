/* クアルト */
(function(){
const D=TC2.draw;const LN=[];for(let i=0;i<4;i++){LN.push([0,1,2,3].map(k=>i*4+k));LN.push([0,1,2,3].map(k=>k*4+i))}LN.push([0,5,10,15],[3,6,9,12]);
const shared=(b,l)=>{if(l.some(i=>b[i]<0))return false;let a=15,o=15;l.forEach(i=>{a&=b[i];o&=~b[i]});return (a|o)&15};
const any=b=>LN.some(l=>shared(b,l));
function gen(s){const ms=[];const av=[];for(let p=0;p<16;p++)if(!s.used[p]&&p!==s.give)av.push(p);for(let i=0;i<16;i++)if(s.b[i]<0){if(!av.length)ms.push([i,-1]);else av.forEach(g=>ms.push([i,g]))}return ms}
function app(s,m){const b=s.b.slice(),used=s.used.slice();b[m[0]]=s.give;used[s.give]=1;return {b,used,give:m[1],t:1-s.t,w:any(b)?s.t:null,n:s.n+1}}
function danger(b,piece){for(let i=0;i<16;i++)if(b[i]<0){const nb=b.slice();nb[i]=piece;if(any(nb))return true}return false}
TC2.board('quarto',{
  colors:['#e9821c','#2f5fc4'],names:['先手','後手'],depth:[1,2,2],
  help:'16個のコマには「高い/低い」「濃い/うすい」「四角/丸」「穴あり/なし」の4つの特徴があります。置くコマは相手がえらんで渡してくれます。置いたら、次に相手が置くコマをえらんで渡します。たて・よこ・ななめに4つ並んで、どれか1つの特徴が全部同じになったら、置いた人の勝ち。<br>{dir} でマスをえらび {a} で置く → 相手に渡すコマをえらんで {a}。',
  init(seed){const r=TC2.rng(seed||Math.random()*1e9|0);return {b:new Array(16).fill(-1),used:new Array(16).fill(0),give:Math.floor(r()*16),t:0,n:0,w:null}},turn:s=>s.t,legal:gen,apply:app,
  winner(s){if(s.w!=null)return s.w;return s.n>=16?'draw':null},
  evaluate(){return 0},
  ai(s,lv){const ms=gen(s);const win=ms.find(m=>{const nb=s.b.slice();nb[m[0]]=s.give;return any(nb)});if(win&&lv>1)return win;
    if(lv===1)return win&&Math.random()<.5?win:ms[Math.random()*ms.length|0];
    const safe=ms.filter(m=>{if(m[1]<0)return true;const nb=s.b.slice();nb[m[0]]=s.give;return !danger(nb,m[1])});
    const pool=safe.length?safe:ms;if(lv===2)return pool[Math.random()*pool.length|0];
    // lv3: prefer placements that leave few safe gives for opponent
    let best=pool[0],bv=-1e9;for(const m of pool.slice(0,120)){const n=app(s,m);const nm=gen(n);const nsafe=nm.filter(x=>{if(x[1]<0)return true;const nb=n.b.slice();nb[x[0]]=n.give;return !danger(nb,x[1])}).length;const v=-nsafe+Math.random()*.5;if(v>bv){bv=v;best=m}}return best},
  geom(v){const cs=Math.min(v.aw/7.2,v.ah/4.6);v.cs=cs;v.bx=v.ax+(v.aw-cs*7)/2;v.by=v.ay+(v.ah-cs*4)/2},
  cells(s,v){const o=[];for(let i=0;i<16;i++)o.push({k:i,x:v.bx+(i%4+.5)*v.cs,y:v.by+((i>>2)+.5)*v.cs,w:v.cs*.9,h:v.cs*.9});
    if(this._pend!=null)for(let p=0;p<16;p++)if(!s.used[p]&&p!==s.give)o.push({k:'g'+p,x:v.bx+v.cs*4.6+(p%4)*v.cs*.62,y:v.by+v.cs*.5+(p>>2)*v.cs*.95,w:v.cs*.58,h:v.cs*.9});return o},
  input(s,k,ui){const ms=gen(s);if(typeof k==='string'){if(ui.sel==null)return null;const m=ms.find(m=>m[0]===ui.sel&&m[1]===+k.slice(1));if(m){ui.sel=null;this._pend=null}return m||null}
    if(s.b[k]>=0)return null;const last=ms.find(m=>m[0]===k&&m[1]<0);if(last)return last;ui.sel=k;this._pend=k;return null},
  ownCursor:true,
  draw(c,s,v){const cs=v.cs;if(v.sel==null)this._pend=null;
    const piece=(x,y,p,sz,hl)=>{const tall=p&1,dark=p&2,sq=p&4,hol=p&8;const h=sz*(tall?.95:.6),w=sz*.62;const col=dark?'#6b3e22':'#e8c48a';
      c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,h*.5,w*.55,w*.18,0,0,7);c.fill();c.fillStyle=col;
      if(sq){c.fillRect(-w/2,-h/2,w,h);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-w/2,-h/2,w,h*.12)}else{D.rr(c,-w/2,-h/2,w,h,w/2);c.fill()}
      if(hol){c.fillStyle=dark?'#2e1a0e':'#a97c45';c.beginPath();c.ellipse(0,-h/2+w*.22,w*.26,w*.12,0,0,7);c.fill()}
      if(hl){c.strokeStyle='#e9821c';c.lineWidth=3;c.strokeRect(-w/2-5,-h/2-5,w+10,h+10)}c.restore()};
    c.fillStyle='rgba(255,252,244,.85)';c.beginPath();c.arc(v.bx+cs*2,v.by+cs*2,cs*2.25,0,7);c.fill();
    for(let i=0;i<16;i++){const x=v.bx+(i%4+.5)*cs,y=v.by+((i>>2)+.5)*cs;c.strokeStyle='rgba(43,47,58,.2)';c.lineWidth=2;c.beginPath();c.arc(x,y,cs*.42,0,7);c.stroke();let p=s.b[i];if(i===v.sel)p=s.give;if(p>=0)piece(x,y,p,cs*.8,i===v.sel)}
    // give / tray
    D.text(c,v.sel==null?(s.give!=null&&s.give>=0?'置くコマ':''):'相手に渡すコマをえらぶ',v.bx+cs*5.6,v.by-cs*.25,cs*.22,v.sel==null?'#4f5662':'#c0392b');
    if(v.sel==null&&s.give>=0){c.fillStyle='rgba(233,130,28,.15)';D.rr(c,v.bx+cs*5,v.by+cs*.1,cs*1.2,cs*1.4,cs*.2);c.fill();piece(v.bx+cs*5.6,v.by+cs*.85,s.give,cs*.95,false)}
    else for(let p=0;p<16;p++){if(s.used[p]||p===s.give)continue;const x=v.bx+cs*4.6+(p%4)*cs*.62,y=v.by+cs*.5+(p>>2)*cs*.95;piece(x,y,p,cs*.55,v.cursor&&v.cursor.k==='g'+p)}
    if(v.cursor&&typeof v.cursor.k==='number'){const cc=v.cursor;c.strokeStyle='#e9821c';c.lineWidth=4;c.beginPath();c.arc(cc.x,cc.y,cs*.46,0,7);c.stroke()}}
});
})();
