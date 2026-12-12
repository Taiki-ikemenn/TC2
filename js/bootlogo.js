/* TC2 boot logo animation (canvas). draw(ctx,w,h,t) is deterministic so it can also render the logo video. */
(function(){
const P={frame:'M13.5 1.5H118.5A12 12 0 0 1 130.5 13.5V30.5A12 12 0 0 1 118.5 42.5H13.5A12 12 0 0 1 1.5 30.5V13.5A12 12 0 0 1 13.5 1.5Z',
  t1:'M18 13H40',t2:'M29 13V32',c:'M70 15.5a10 10 0 1 0 0 13',two:'M89 17.5a7 7 0 0 1 13.5-2c1.3 3.6-1.5 6-4 8.2L89.5 32h14'};
const L={frame:330,t1:22,t2:19,c:50,two:46};
const ease=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3);
const seg=(t,a,b)=>ease((t-a)/(b-a));
let paths=null;
function measure(){try{const ns='http://www.w3.org/2000/svg';const sv=document.createElementNS(ns,'svg');sv.setAttribute('width','0');sv.setAttribute('height','0');sv.style.position='absolute';document.body.appendChild(sv);
  for(const k in P){const pa=document.createElementNS(ns,'path');pa.setAttribute('d',P[k]);sv.appendChild(pa);L[k]=Math.ceil(pa.getTotalLength())+4}sv.remove()}catch(e){L.two=70;L.c=60;L.frame=340}}
function draw(c,w,h,t,o={}){if(!paths){paths={};for(const k in P)paths[k]=new Path2D(P[k]);measure()}
  const dark=o.dark;
  // background
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,dark?'#1b1e25':'#f5f3ef');g.addColorStop(1,dark?'#23262e':'#e6ebf1');c.fillStyle=g;c.fillRect(0,0,w,h);
  const blobs=[['#f6c9a0',.22,.3,.38],['#bcd6f2',.8,.25,.42],['#c8e6d2',.6,.85,.45],['#e9d6f0',.12,.85,.3]];
  c.save();c.filter='blur('+Math.round(Math.min(w,h)*.09)+'px)';c.globalAlpha=dark?.25:.75;
  blobs.forEach(([col,x,y,r],i)=>{c.fillStyle=col;c.beginPath();c.arc(w*(x+.03*Math.sin(t*.6+i)),h*(y+.03*Math.cos(t*.5+i*2)),Math.min(w,h)*r,0,7);c.fill()});
  c.restore();
  const ink=dark?'#f1f2f5':'#17191e';
  const S=Math.min(w/132*.42,h/44*.3);const lw=132*S,lh=44*S;const x0=w/2-lw/2,y0=h/2-lh/2-h*.03;
  const pop=t<1.05?1:1+.06*Math.sin(Math.min(1,(t-1.05)/.35)*Math.PI);
  c.save();c.translate(w/2,y0+lh/2);c.scale(pop,pop);c.translate(-lw/2,-lh/2);c.scale(S,S);c.lineCap='round';c.lineJoin='round';
  const stroke=(k,k0,k1,col,wd)=>{const p=seg(t,k0,k1);if(p<=0)return;c.strokeStyle=col;c.lineWidth=wd;if(p>=1)c.setLineDash([]);else{c.setLineDash([L[k],L[k]]);c.lineDashOffset=L[k]*(1-p)}c.stroke(paths[k])};
  stroke('frame',0,.9,ink,2.4);stroke('t1',.45,.62,ink,4.2);stroke('t2',.55,.75,ink,4.2);stroke('c',.62,.95,ink,4.2);
  // glow ring behind the 2
  if(t>1.05){const k=Math.min(1,(t-1.05)/.8);c.setLineDash([]);c.strokeStyle=`rgba(233,130,28,${(1-k)*.5})`;c.lineWidth=1.5;c.beginPath();c.arc(96,24.5,6+k*28,0,7);c.stroke()}
  stroke('two',1.02,1.3,'#e9821c',4.2);
  c.restore();
  // shine sweep
  if(t>1.1&&t<1.9){const k=(t-1.1)/.8;c.save();c.beginPath();c.rect(x0,y0,lw,lh);c.clip();const sx=x0-lw*.3+k*lw*1.6;const sg=c.createLinearGradient(sx-lw*.12,0,sx+lw*.12,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,dark?'rgba(255,255,255,.18)':'rgba(255,255,255,.65)');sg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=sg;c.fillRect(x0,y0,lw,lh);c.restore()}
  // subtitle
  const a=seg(t,1.3,1.9);if(a>0){c.save();c.globalAlpha=a;const fs=Math.max(10,lh*.2);c.font=`500 ${fs}px "Noto Sans JP",sans-serif`;c.fillStyle=dark?'#b8bdc7':'#4f5662';c.textAlign='center';c.textBaseline='top';
    const sp=fs*(.9-.3*a);const txt='TAI CONSOLE 2';let tw=0;for(const ch of txt)tw+=c.measureText(ch).width+sp;tw-=sp;let x=w/2-tw/2;c.textAlign='left';for(const ch of txt){c.fillText(ch,x,y0+lh+lh*.45);x+=c.measureText(ch).width+sp}c.restore()}
  // fade out
  if(o.fadeOut&&t>o.fadeOut){c.fillStyle=`rgba(${dark?'27,30,37':'245,243,239'},${Math.min(1,(t-o.fadeOut)/.4)})`;c.fillRect(0,0,w,h)}
}
window.TC2LOGO={draw,DUR:3.2};
})();
