/* series grouping: many variants of one game are shown as one tile; open it to choose a variant */
(function(){
const {$,$$,esc}=TC2;const CAT=TC2_CATALOG;
const BASE={tictactoe:'mnk',gomoku:'mnk',connect4:'mnk_g',othello:'reversi',othello6:'reversi',nim:'take',lightsout:'lights',sudoku:'sudokuf',mines:'minesf',g2048:'merge',snake:'snakes',breakout:'bricks',blocks:'neo_tetro',flappy:'neo_flap',invaders:'shmup',floodit:'flood',memory:'pairs',oware:'kalah',mancala:'kalah',slide15:'slide',fifteen:'slide'};
const NAMES={reversi:'オセロ'};
CAT.forEach(g=>{if(!g.s&&BASE[g.id]){g.s=BASE[g.id];g.sn=NAMES[g.s]||null}});
const bySer={};CAT.forEach(g=>{if(g.s)(bySer[g.s]=bySer[g.s]||[]).push(g)});
Object.values(bySer).forEach(a=>{const nm=a.find(x=>x.f&&x.sn)||a[0];a.forEach(x=>{if(!x.sn)x.sn=nm.sn||nm.t});a.sort((x,y)=>(x.f?1:0)-(y.f?1:0))});
const pseudo={};
function ps(k){if(pseudo[k])return pseudo[k];const a=bySer[k];const f=a[0];const ms=[...new Set(a.flatMap(x=>x.m))];
  pseudo[k]={id:'S:'+k,series:k,t:a[0].sn,en:(f.en||'').replace(/\s*\d+$/,''),g:f.g,m:ms,art:f.art,pl:f.pl,price:Math.min(...a.map(x=>x.price)),d:`${a.length}種類のルール・むずかしさから選べます。`,vars:a,pal:f.pal};return pseudo[k]}
TC2.seriesOf=g=>g&&g.s&&bySer[g.s]&&bySer[g.s].length>1?ps(g.s):null;
TC2.groupSeries=list=>{const seen=new Set(),out=[];for(const g of list){if(g.s&&bySer[g.s]&&bySer[g.s].length>1){if(seen.has(g.s))continue;seen.add(g.s);const P=ps(g.s);P._vis=list.filter(x=>x.s===g.s);out.push(P)}else out.push(g)}return out};
const oById=TC2.byId;TC2.byId=id=>{if(typeof id==='string'&&id.startsWith('S:')){const k=id.slice(2);return bySer[k]?ps(k):null}return oById(id)};
const oOwned=TC2.owned;TC2.owned=g=>g&&g.series?g.vars.some(x=>oOwned(x)):oOwned(g);
let back='home';
function seriesView(P){if(TC2.screen!=='series')back=TC2.screen||'home';const u=TC2.user;const a=P.vars;const own=a.filter(x=>oOwned(x)).length;
  const el=TC2._show('series',`${TC2._topbar('')}<div class="grid scroll"><div style="display:flex;gap:1.6rem;align-items:center;margin-bottom:1rem"><div class="tile" style="width:9rem;height:9rem;border-radius:1.2rem;flex:none">${P.art}</div><div><div style="color:var(--tx2);letter-spacing:.2em;font-size:.85rem">シリーズ</div><h1 style="font-size:2.4rem;margin:.2rem 0">${esc(P.t)}</h1><div style="color:var(--tx2)">${a.length} 種類　持っている ${own} 種類</div></div></div>
    <div class="secT">${I('grid')}ルール・むずかしさをえらぶ</div><div style="max-width:70rem">${a.map((g,i)=>{const s=u.stats[g.id];const lab=g.t.startsWith(P.t)?(g.t.slice(P.t.length).trim()||'ふつう'):g.t;
      return `<button class="nv srow" data-v="${g.id}" ${i===0?'data-first':''}><span class="tile" style="width:3rem;height:3rem;border-radius:.6rem">${g.art}</span><span class="st"><b>${esc(lab)}</b><small>${esc(g.d||'')}</small></span><span class="sv">${oOwned(g)?(s&&s.best!=null?'ベスト '+esc(String(s.best)):'持っている'):g.price?I('coin')+TC2.fmt(TC2.priceOf(g)):'無料'}</span></button>`}).join('')}</div></div>`,{onBack:()=>TC2.go(back)});
  TC2._wireTop(el);$$('[data-v]',el).forEach(b=>b.addEventListener('click',()=>{const g=oById(b.dataset.v);if(oOwned(g))TC2.launch(g.id);else TC2.detail(g)}));
  TC2.hints([['a','えらぶ'],['b','もどる']]);TC2.setBg&&TC2.setBg(P.art)}
TC2.seriesView=seriesView;
const oDetail=TC2.detail;TC2.detail=function(g){if(g&&g.series){seriesView(g);return}return oDetail.apply(this,arguments)};
const oLaunch=TC2.launch;TC2.launch=function(id,lo){if(typeof id==='string'&&id.startsWith('S:')){const P=TC2.byId(id);if(P)seriesView(P);return}return oLaunch.apply(this,arguments)};
})();
