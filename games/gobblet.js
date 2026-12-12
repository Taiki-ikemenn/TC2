/* かぶせまるばつ（ゴブレット風） */
(function(){
const D=TC2.draw;const LN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const top=st=>st.length?st[st.length-1]:null;
const line=(b,p)=>LN.some(l=>l.every(i=>{const t=top(b[i]);return t&&t.p===p}));
function gen(s){const p=s.t,ms=[];const sizes=[...new Set(s.h[p])];
  for(const z of sizes)for(let i=0;i<9;i++){const t=top(s.b[i]);if(!t||t.z<z)ms.push(['h'+z,i])}
  for(let f=0;f<9;f++){const t=top(s.b[f]);if(!t||t.p!==p)continue;for(let i=0;i<9;i++){if(i===f)continue;const u=top(s.b[i]);if(!u||u.z<t.z)ms.push([f,i])}}return ms}
TC2.board('gobblet',{
  colors:['#e9821c','#2f5fc4'],names:['オレンジ（先手）','ブルー'],depth:[2,3,4],noise1:200,
  help:'大・中・小のコマを2つずつ持ってスタート。あいているマスか、自分より小さいコマの上にかぶせて置けます（相手のコマにもかぶせられる）。盤の上のコマを動かすこともできます。上から見て自分の色が3つ並んだら勝ち。<br>{dir} でえらび {a}。持ちゴマか盤のコマ→置くマス。',
  init(){return {b:Array.from({length:9},()=>[]),h:[[1,1,2,2,3,3],[1,1,2,2,3,3]],t:0,n:0}},turn:s=>s.t,
  legal:gen,
  apply(s,m){const b=s.b.map(x=>x.slice()),h=[s.h[0].slice(),s.h[1].slice()],p=s.t;let pc;if(typeof m[0]==='string'){const z=+m[0][1];h[p].splice(h[p].indexOf(z),1);pc={p,z}}else pc=b[m[0]].pop();b[m[1]].push(pc);
    const me=line(b,p),op=line(b,1-p);return {b,h,t:1-p,n:s.n+1,w:me?p:op?1-p:null}},
  winner(s){if(s.w!=null)return s.w;if(s.n>=80)return 'draw';return null},
  evaluate(s,p){let v=0;LN.forEach(l=>{let a=0,o=0;l.forEach(i=>{const t=top(s.b[i]);if(t){if(t.p===p)a+=t.z;else o+=t.z}});v+=a*a-o*o});return v},
  geom(v){const cs=Math.min(v.aw/5.2,v.ah/3.4);v.cs=cs;v.bx=v.ax+(v.aw-cs*3)/2;v.by=v.ay+(v.ah-cs*3)/2},
  cells(s,v){const o=TC2.gridCells(Object.assign({},v,{bx:v.bx,by:v.by}),3,3);for(const p of [0,1])[3,2,1].forEach((z,j)=>{if(s.h[p].includes(z))o.push({k:'h'+p+z,x:p===0?v.bx-v.cs*.85:v.bx+v.cs*3.85,y:v.by+v.cs*(j+.5),w:v.cs*.85,h:v.cs*.9})});return o},
  input(s,k,ui){const p=s.t;const ms=gen(s);if(typeof k==='string'){if(+k[1]!==p)return null;ui.sel='h'+k[2];return null}
    const t=top(s.b[k]);if(ui.sel==null){if(t&&t.p===p){ui.sel=k;return null}return null}
    if(t&&t.p===p&&ui.sel===k){ui.sel=null;return null}const m=ms.find(m=>m[0]===ui.sel&&m[1]===k);if(m){ui.sel=null;return m}if(t&&t.p===p){ui.sel=k}return null},
  draw(c,s,v){const {bx,by,cs}=v;c.fillStyle='rgba(255,252,244,.85)';D.rr(c,bx-cs*.1,by-cs*.1,cs*3.2,cs*3.2,cs*.2);c.fill();c.strokeStyle='#2b2f3a';c.lineWidth=cs*.04;c.lineCap='round';
    for(let i=1;i<3;i++){c.beginPath();c.moveTo(bx+i*cs,by+cs*.1);c.lineTo(bx+i*cs,by+cs*2.9);c.moveTo(bx+cs*.1,by+i*cs);c.lineTo(bx+cs*2.9,by+i*cs);c.stroke()}
    const pc=(x,y,q,hl)=>{const r=cs*[0,.17,.28,.4][q.z];D.stone(c,x,y,r,q.p===0?'#e9821c':'#2f5fc4',q.p===0?'#ffc27a':'#8fb5ff');c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=2;c.beginPath();c.arc(x,y,r*.6,0,7);c.stroke();if(hl){c.strokeStyle='#17191e';c.lineWidth=3;c.beginPath();c.arc(x,y,r+4,0,7);c.stroke()}};
    for(let i=0;i<9;i++){const st=s.b[i];const x=bx+(i%3+.5)*cs,y=by+(((i/3)|0)+.5)*cs;if(st.length>1){const u=st[st.length-2];c.globalAlpha=.25;pc(x+cs*.06,y+cs*.06,u,false);c.globalAlpha=1}const t=top(st);if(t)pc(x,y,t,v.sel===i)}
    for(const p of [0,1])[3,2,1].forEach((z,j)=>{const n=s.h[p].filter(x=>x===z).length;if(!n)return;const x=p===0?bx-cs*.85:bx+cs*3.85,y=by+cs*(j+.5);pc(x,y,{p,z},s.t===p&&v.sel==='h'+z);if(n>1)D.text(c,'×'+n,x+cs*.38,y+cs*.36,cs*.18,'#2b2f3a')});
    if(v.cursor){const cc=v.cursor;D.focusRect(c,cc.x-cc.w/2,cc.y-cc.h/2,cc.w,cc.h,cs*.15,v.t)}},
  ownCursor:true
});
})();
