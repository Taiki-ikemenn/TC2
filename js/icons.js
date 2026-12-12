/* TC2 icons, avatars, logo — all hand-made SVG (no emoji) */
(function(){
const P={
home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
pad:'<path d="M7 7.5h10a5 5 0 0 1 4.8 6.4l-1 3.4a2.5 2.5 0 0 1-4.2 1L15 16.5H9l-1.6 1.8a2.5 2.5 0 0 1-4.2-1l-1-3.4A5 5 0 0 1 7 7.5z"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.8" cy="11.2" r=".6" fill="currentColor"/><circle cx="17.8" cy="13.4" r=".6" fill="currentColor"/>',
bag:'<path d="M4.5 8h15l-1.2 12.2a1 1 0 0 1-1 .8H6.7a1 1 0 0 1-1-.8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/>',
grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/>',
gear:'<path d="M19.00 9.04 L21.91 9.58 L21.91 14.42 L19.00 14.96 L19.04 14.86 L20.72 17.29 L17.29 20.72 L14.86 19.04 L14.96 19.00 L14.42 21.91 L9.58 21.91 L9.04 19.00 L9.14 19.04 L6.71 20.72 L3.28 17.29 L4.96 14.86 L5.00 14.96 L2.09 14.42 L2.09 9.58 L5.00 9.04 L4.96 9.14 L3.28 6.71 L6.71 3.28 L9.14 4.96 L9.04 5.00 L9.58 2.09 L14.42 2.09 L14.96 5.00 L14.86 4.96 L17.29 3.28 L20.72 6.71 L19.04 9.14Z"/><circle cx="12" cy="12" r="3.3"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
useradd:'<circle cx="10" cy="8" r="4"/><path d="M2.5 21a7.5 7.5 0 0 1 15 0M19.5 7v6M16.5 10h6"/>',
users:'<circle cx="9" cy="8" r="3.6"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0"/><circle cx="17.2" cy="9" r="2.8"/><path d="M16.3 14.3a5 5 0 0 1 5.2 5.7"/>',
swap:'<path d="M5 8h13l-3.5-3.5M19 16H6l3.5 3.5"/>',
link:'<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1.2 1.2"/><path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1.2-1.2"/>',
cloud:'<path d="M7 19h10.5a4.5 4.5 0 0 0 .6-9A6.5 6.5 0 0 0 5.6 9.6 4.8 4.8 0 0 0 7 19z"/><path d="M9.5 14.2l2.5-2.5 2.5 2.5M12 11.7V17"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
solo:'<circle cx="12" cy="7.5" r="3.5"/><path d="M5.5 20.5a6.5 6.5 0 0 1 13 0"/>',
bot:'<rect x="4.5" y="8" width="15" height="11.5" rx="3.5"/><path d="M12 4.5V8M2.5 12.5v3M21.5 12.5v3M9.5 16.5h5"/><circle cx="12" cy="3.6" r="1.1"/><circle cx="9.3" cy="12.8" r="1.2" fill="currentColor"/><circle cx="14.7" cy="12.8" r="1.2" fill="currentColor"/>',
trophy:'<path d="M7.5 3.5h9v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5H4.5a3.2 3.2 0 0 0 3.4 4.4M16.5 5.5h3a3.2 3.2 0 0 1-3.4 4.4M12 13.5v3.5M8.5 20.5h7M9.8 17h4.4v3.5H9.8z"/>',
bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
power:'<path d="M12 3v8.5"/><path d="M7 6.5a7.5 7.5 0 1 0 10 0"/>',
play:'<path d="M7.5 4.8l11.5 7.2-11.5 7.2z" fill="currentColor"/>',
pause:'<path d="M8 5v14M16 5v14"/>',
heart:'<path d="M12 20s-7.5-4.5-8.6-9.6A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.6 3.2C19.5 15.5 12 20 12 20z"/>',
heartF:'<path d="M12 20s-7.5-4.5-8.6-9.6A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.6 3.2C19.5 15.5 12 20 12 20z" fill="currentColor"/>',
more:'<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".9" fill="currentColor"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
kb:'<rect x="2.5" y="6" width="19" height="12" rx="2.4"/><path d="M6 9.5h.01M9 9.5h.01M12 9.5h.01M15 9.5h.01M18 9.5h.01M6 12.2h.01M9 12.2h.01M12 12.2h.01M15 12.2h.01M18 12.2h.01M7.5 15h9"/>',
touch:'<path d="M10.2 13.2V7a1.6 1.6 0 0 1 3.2 0v5l3.4.8a2 2 0 0 1 1.5 2.3l-.8 4.3a2 2 0 0 1-2 1.6h-4.2a2 2 0 0 1-1.6-.8l-2.9-3.9a1.5 1.5 0 0 1 2.2-2z"/><path d="M7.6 7a4.2 4.2 0 0 1 8.4 0"/>',
vol:'<path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
mute:'<path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
coin:'<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="6"/><path d="M9.6 9.6h4.8M12 9.6v5.2"/>',
crown:'<path d="M3.5 8l4.5 4 4-6.5 4 6.5 4.5-4-2 11h-13z"/><path d="M6 21h12"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
chev:'<path d="M9 5l7 7-7 7"/>',
refresh:'<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
flag:'<path d="M5 21V3.5M5 4h12.5l-2.5 4 2.5 4H5"/>',
puzzle:'<path d="M10 4.5a2 2 0 0 1 4 0V6h4v4h-1.5a2 2 0 0 0 0 4H18v4h-4v-1.5a2 2 0 0 0-4 0V18H6v-4h1.5a2 2 0 0 0 0-4H6V6h4z"/>',
bolt:'<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
board:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 3.5v17M3.5 12h17"/><circle cx="7.8" cy="7.8" r="2" fill="currentColor"/><circle cx="16.2" cy="16.2" r="2"/>',
cards:'<rect x="3" y="5" width="11" height="15" rx="2" transform="rotate(-8 8.5 12.5)"/><rect x="10" y="4" width="11" height="15" rx="2"/><path d="M15.5 9l1.5 2.5-1.5 2.5-1.5-2.5z"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
minus:'<path d="M5 12h14"/>',
hash:'<path d="M9 3.5L7 20.5M17 3.5l-2 17M4 9h16.5M3.5 15H20"/>',
door:'<path d="M14 4H6v16h8"/><path d="M11 12h10M17.5 8.5L21 12l-3.5 3.5"/>',
screen:'<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8.5 20.5h7M12 17v3.5"/>',
save:'<path d="M5 3.5h11l3.5 3.5v12a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5z"/><path d="M8 3.5v5h7v-5M8 20.5v-6h8v6"/>',
chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
signal:'<path d="M5 19v-3M10 19v-6M15 19v-9M20 19V6"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
gift:'<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5v8h14v-8M12 8.5v12M12 8.5c-1.5-3.5-5.5-4-5.5-1.5S10 8.5 12 8.5zM12 8.5c1.5-3.5 5.5-4 5.5-1.5S14 8.5 12 8.5z"/>',
star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
trash:'<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
tablet:'<rect x="4.5" y="2.5" width="15" height="19" rx="2.4"/><path d="M11 18.5h2"/>',
shield:'<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
run:'<circle cx="14" cy="4.5" r="2"/><path d="M6 20l3.5-5 3 2 1-5.5 3.5 3H20M9 9l3.5-2 2.5 3"/>',
up:'<path d="M12 19V5M5 12l7-7 7 7"/>',
down:'<path d="M12 5v14M5 12l7 7 7-7"/>',
dl:'<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
music:'<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
camera:'<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>',
image:'<rect x="3" y="4.5" width="18" height="15" rx="2.2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M3.5 17l5-5 4 4 3-3 5 5"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.3-2.7 4"/><circle cx="12" cy="17.2" r=".9" fill="currentColor"/>',
news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2h-1"/><path d="M7 8.5h7M7 12h7M7 15.5h4"/>',
mail:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
g:'<path d="M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a3.9 3.9 0 0 1-1.7 2.5v2.1h2.7c1.6-1.5 2.5-3.6 2.5-6.2z"/><path d="M12 20.5c2.3 0 4.2-.8 5.5-2.1l-2.7-2.1c-.7.5-1.7.8-2.8.8-2.2 0-4-1.5-4.7-3.4H4.6v2.2A8.5 8.5 0 0 0 12 20.5z"/><path d="M7.3 13.7a5 5 0 0 1 0-3.4V8.1H4.6a8.5 8.5 0 0 0 0 7.8z"/><path d="M12 6.9c1.2 0 2.3.4 3.2 1.2l2.4-2.4A8.5 8.5 0 0 0 4.6 8.1l2.7 2.2C8 8.4 9.8 6.9 12 6.9z"/>',
};
let s='<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0"><defs>';
for(const k in P) s+=`<symbol id="i-${k}" viewBox="0 0 24 24">${P[k]}</symbol>`;
s+='</defs></svg>';
document.body.insertAdjacentHTML('afterbegin',s);

window.I=(id,size,style)=>`<svg class="ic"${size||style?` style="${size?'font-size:'+size+';':''}${style||''}"`:''}><use href="#i-${id}"/></svg>`;

/* logo */
window.LOGO=(h)=>`<svg viewBox="0 0 132 44" style="height:${h||'2rem'};width:auto" aria-label="TC2">
<rect x="1.5" y="1.5" width="129" height="41" rx="12" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".9"/>
<path d="M18 13h22M29 13v19" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" fill="none"/>
<path d="M70 15.5a10 10 0 1 0 0 13" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" fill="none"/>
<path d="M89 17.5a7 7 0 0 1 13.5-2c1.3 3.6-1.5 6-4 8.2L89.5 32h14" stroke="#e9821c" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>`;

/* avatars : simple flat illustrations */
const AV=[
 ['#f2a65a','<path d="M28 40l6-20 12 13M72 40l-6-20-12 13" fill="#e4893a"/><circle cx="50" cy="56" r="27" fill="#fff3e4"/><circle cx="40" cy="53" r="3.4" fill="#2b2b2b"/><circle cx="60" cy="53" r="3.4" fill="#2b2b2b"/><path d="M46 62q4 4 8 0" stroke="#2b2b2b" stroke-width="2.6" fill="none" stroke-linecap="round"/>','ねこ'],
 ['#7bb0e8','<circle cx="30" cy="32" r="11" fill="#5b4636"/><circle cx="70" cy="32" r="11" fill="#5b4636"/><circle cx="50" cy="55" r="28" fill="#7a5a44"/><ellipse cx="50" cy="64" rx="13" ry="10" fill="#d8b896"/><circle cx="40" cy="50" r="3.4" fill="#1d1d1d"/><circle cx="60" cy="50" r="3.4" fill="#1d1d1d"/><ellipse cx="50" cy="60" rx="4.5" ry="3.2" fill="#1d1d1d"/>','くま'],
 ['#a8d5a2','<ellipse cx="40" cy="26" rx="7" ry="18" fill="#fff"/><ellipse cx="60" cy="26" rx="7" ry="18" fill="#fff"/><circle cx="50" cy="58" r="26" fill="#fff"/><circle cx="41" cy="55" r="3.2" fill="#2b2b2b"/><circle cx="59" cy="55" r="3.2" fill="#2b2b2b"/><path d="M47 63l3 3 3-3" stroke="#e48a9a" stroke-width="2.6" fill="none" stroke-linecap="round"/>','うさぎ'],
 ['#f6d365','<circle cx="50" cy="54" r="28" fill="#fff8e1"/><path d="M50 58l9 5-9 5-9-5z" fill="#f08c2e"/><circle cx="40" cy="48" r="3.6" fill="#2b2b2b"/><circle cx="60" cy="48" r="3.6" fill="#2b2b2b"/><path d="M44 26q6-8 12 0" stroke="#f08c2e" stroke-width="4" fill="none" stroke-linecap="round"/>','ひよこ'],
 ['#9fc9d8','<rect x="24" y="30" width="52" height="44" rx="14" fill="#eef3f6"/><path d="M50 30V20" stroke="#eef3f6" stroke-width="4"/><circle cx="50" cy="18" r="5" fill="#f2a65a"/><rect x="33" y="44" width="34" height="14" rx="7" fill="#2b3440"/><circle cx="42" cy="51" r="3" fill="#7fe0c8"/><circle cx="58" cy="51" r="3" fill="#7fe0c8"/>','ロボ'],
 ['#c8b6e2','<path d="M30 76V46a20 20 0 0 1 40 0v30l-7-6-6 6-7-6-7 6-6-6z" fill="#fff"/><circle cx="42" cy="48" r="3.6" fill="#2b2b2b"/><circle cx="58" cy="48" r="3.6" fill="#2b2b2b"/><ellipse cx="50" cy="58" rx="4" ry="5" fill="#2b2b2b"/>','おばけ'],
 ['#8fd3c1','<ellipse cx="50" cy="58" rx="30" ry="22" fill="#5fb56b"/><circle cx="36" cy="38" r="11" fill="#5fb56b"/><circle cx="64" cy="38" r="11" fill="#5fb56b"/><circle cx="36" cy="38" r="6" fill="#fff"/><circle cx="64" cy="38" r="6" fill="#fff"/><circle cx="37" cy="39" r="3" fill="#2b2b2b"/><circle cx="63" cy="39" r="3" fill="#2b2b2b"/><path d="M38 62q12 8 24 0" stroke="#2b4d2f" stroke-width="3" fill="none" stroke-linecap="round"/>','かえる'],
 ['#f1a7a7','<path d="M50 18l9 18 20 3-14.5 14 3.5 20L50 63.5 32 73l3.5-20L21 39l20-3z" fill="#fff5c7"/><circle cx="44" cy="46" r="2.8" fill="#2b2b2b"/><circle cx="56" cy="46" r="2.8" fill="#2b2b2b"/><path d="M46 53q4 3 8 0" stroke="#2b2b2b" stroke-width="2.4" fill="none" stroke-linecap="round"/>','ほし'],
 ['#3c4a6b','<path d="M50 16c12 10 14 26 10 40H40c-4-14-2-30 10-40z" fill="#f2f2f2"/><circle cx="50" cy="38" r="6" fill="#6cb6ff"/><path d="M40 56l-8 10 10-2M60 56l8 10-10-2" fill="#e9821c"/><path d="M45 60l5 16 5-16z" fill="#ffc24d"/>','ロケット'],
 ['#e7c9a0','<circle cx="50" cy="52" r="27" fill="#f7f0e6"/><path d="M23 48c4-18 18-24 27-24s23 6 27 24c-8-6-14-8-27-8s-19 2-27 8z" fill="#3b2a20"/><circle cx="40" cy="55" r="3.2" fill="#2b2b2b"/><circle cx="60" cy="55" r="3.2" fill="#2b2b2b"/><path d="M45 64q5 4 10 0" stroke="#c4574a" stroke-width="2.6" fill="none" stroke-linecap="round"/>','ひと'],
 ['#b5d86a','<path d="M50 20c18 6 26 24 18 44-6 12-30 12-36 0-8-20 0-38 18-44z" fill="#4f8f3a"/><path d="M50 24v50" stroke="#2f5f25" stroke-width="3"/><path d="M50 40l-10-6M50 52l12-7M50 62l-11-6" stroke="#2f5f25" stroke-width="2.4" stroke-linecap="round"/>','はっぱ'],
 ['#f0b8d0','<rect x="20" y="44" width="60" height="20" rx="9" fill="#e74c5b"/><path d="M32 44l8-12h20l8 12z" fill="#e74c5b"/><path d="M38 43l5-8h14l5 8z" fill="#cfe8ff"/><circle cx="34" cy="66" r="7" fill="#2b2b2b"/><circle cx="66" cy="66" r="7" fill="#2b2b2b"/><circle cx="34" cy="66" r="3" fill="#ccc"/><circle cx="66" cy="66" r="3" fill="#ccc"/>','くるま'],
];
window.AVATARS=AV;
window.AVA=(i,size)=>{const a=AV[(i|0)%AV.length];return `<span class="ava" style="width:${size};height:${size}"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${a[0]}"/>${a[1]}</svg></span>`};
})();
