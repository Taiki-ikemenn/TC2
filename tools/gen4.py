# js/catalog4.js を作る（ファミリー型ゲーム）。 python3 tools/gen4.py [件数]
import json, sys, random
random.seed(7)
E = []
PALS = [['#f3efe7','#e9821c','#2f5fc4','#2b2f3a'],['#eef3e6','#3fa56a','#e9821c','#2b4a1c'],['#eaf2fa','#2f9ec4','#e2493f','#1f3a5a'],['#f6eef4','#9b6fd6','#f5c23b','#3a2350'],
        ['#fff6e6','#e2493f','#3fa56a','#5a3010'],['#e9f6f3','#2aa198','#e9821c','#14403a'],['#f1f0fa','#5b6cd6','#f2a93b','#232a5a'],['#fbefe8','#d9603f','#4fb3e8','#5a2a18']]
DARK = [['#1f2a3a','#4fb3e8','#f5c23b'],['#2a2342','#e2493f','#f5c23b'],['#10142a','#9b6fd6','#4fb3e8'],['#203a2a','#a8d672','#f5c23b'],['#2a3a6a','#f5c23b','#e2493f'],['#3a1f2a','#f2a93b','#4fb3e8']]
def add(id, t, en, g, m, d, f, p, price=None, mo='grid', pal=None, pl=None):
    if price is None: price = random.choice([0,100,100,200,200,300,300,400,500,600]) if random.random() < .72 else 0
    if pal is None: pal = random.choice(PALS)
    e = dict(id=id, t=t, en=en, g=g, m=m, pl=pl or ('1〜2人' if 'local' in m or 'online' in m else '1人'), d=d, price=price, mo=mo, pal=pal, f=f, p=p)
    if len(pal) > 3: e['tc'] = pal[3]
    E.append(e)

BO = ['npc','local','online']
# ---- mnk ----
MNK = [('mk_ttt_mis','逆まるばつ','MISERE TIC TAC TOE',3,3,3,0,1,0),('mk_ttt_wrap','ループまるばつ','TORUS TIC TAC TOE',3,3,3,0,0,1),
 ('mk_four44','よんもく4×4','FOUR BY FOUR',4,4,4,0,0,0),('mk_three44m','さんもくよけ','AVOID THREE',4,4,3,0,1,0),('mk_four55','よんもく5×5','FOUR ON FIVE',5,5,4,0,0,0),
 ('mk_four66','よんもく6×6','FOUR ON SIX',6,6,4,0,0,0),('mk_four55w','ループよんもく','TORUS FOUR',5,5,4,0,0,1),('mk_five88','ごもく8×8','FIVE ON EIGHT',8,8,5,0,0,0),
 ('mk_five99','ミニ五目','MINI GOMOKU',9,9,5,0,0,0),('mk_five11','五目11路','GOMOKU 11',11,11,5,0,0,0),('mk_five13','五目13路','GOMOKU 13',13,13,5,0,0,0),('mk_six13','六目ならべ','CONNECT SIX',13,13,6,0,0,0),
 ('mk_five99m','五目よけ','AVOID FIVE',9,9,5,0,1,0),('mk_four66m','よんもくよけ','AVOID FOUR',6,6,4,0,1,0),('mk_five10w','ループ五目','TORUS GOMOKU',10,10,5,0,0,1),
 ('mk_c3','コネクト3','CONNECT THREE',5,4,3,1,0,0),('mk_c4big','コネクト4ワイド','CONNECT FOUR WIDE',9,7,4,1,0,0),('mk_c5','コネクト5','CONNECT FIVE',9,8,5,1,0,0),
 ('mk_c4mis','コネクト4よけ','AVOID CONNECT',7,6,4,1,1,0),('mk_c4wrap','つつ型コネクト4','CYLINDER CONNECT',7,6,4,1,0,1),('mk_c4tall','のっぽコネクト4','TALL CONNECT',6,9,4,1,0,0),
 ('mk_c5wide','コネクト5ワイド','CONNECT FIVE WIDE',11,8,5,1,0,0),('mk_c3mini','ミニコネクト','MINI CONNECT',4,4,3,1,0,0),('mk_c4small','コネクト4ミニ','SMALL CONNECT',5,5,4,1,0,0)]
for id,t,en,w,h,k,gr,mi,wr in MNK:
    d = f'{w}×{h}の盤で' + ('石を下から積み、' if gr else '') + (f'{k}つ並べた方が負け。' if mi else f'{k}つ並べたら勝ち。') + ('盤のはしがつながっている。' if wr else '') + 'NPC・ふたり・オンライン対戦。'
    add(id,t,en,'board',BO,d,'mnk',dict(w=w,h=h,k=k,grav=gr,mis=mi,wrap=wr),mo='rings' if not gr else 'grid')
# ---- kalah ----
for id,t,en,pp,sd,cap,rest,nx,dd in [('kl_kalah4','カラハ','KALAH',6,4,1,'own',0,'いちばん基本のカラハ。'),('kl_kalah3','カラハ3','KALAH THREE',6,3,1,'own',0,'種3つで短く遊べるカラハ。'),
  ('kl_kalah5','カラハ5','KALAH FIVE',6,5,1,'own',0,'種5つでじっくり。'),('kl_mini','ミニカラハ','MINI KALAH',4,3,1,'own',0,'穴4つのミニ版。'),('kl_big','ビッグカラハ','BIG KALAH',8,4,1,'own',0,'穴8つの大きな盤。'),
  ('kl_nocap','やさしいカラハ','SIMPLE KALAH',6,4,0,'own',0,'横どりなしで、まき方だけで勝負。'),('kl_rev','ひっくりカラハ','REVERSE KALAH',6,4,1,'emp',0,'空にした人が残りをもらえる変わりルール。'),('kl_noex','カラハ一手ずつ','STRICT KALAH',6,4,1,'own',1,'ゴールでのもう1回がないルール。')]:
    add(id,t,en,'board',BO,dd+'NPC・ふたり・オンライン対戦。','kalah',dict(pits=pp,seeds=sd,cap=bool(cap),rest=rest,noExtra=bool(nx)),mo='pits')
# ---- take ----
for id,t,en,pp,dd in [('tk_sub3','とりっこ3','TAKE ONE TO THREE',dict(type='sub',set=[1,2,3],min=13,max=21),'1〜3こずつ取る、いちばん基本の取りあい。'),
  ('tk_sub134','とりっこ1・3・4','TAKE 1 3 4',dict(type='sub',set=[1,3,4],min=14,max=22),'取れる数が1・3・4の取りあい。'),('tk_sub25','とりっこ2・5','TAKE 2 5',dict(type='sub',set=[1,2,5],min=14,max=22),'1・2・5こを取れる取りあい。'),
  ('tk_subm','さいごはとらない','LAST LOSES',dict(type='sub',set=[1,2,3],mis=1,min=13,max=21),'最後の1こを取ったら負け。'),('tk_multi','山わけとりっこ','MULTI HEAP TAKE',dict(type='multi',set=[1,2,3],heaps=3,lo=3,hi=9),'3つの山から1〜3こずつ。'),
  ('tk_nimm','逆ニム','MISERE NIM',dict(type='nim',mis=1,heaps=4,lo=1,hi=7),'最後を取ったら負けのニム。'),('tk_nim3','3山ニム','THREE HEAP NIM',dict(type='nim',heaps=3,lo=3,hi=10),'大きな3つの山のニム。'),
  ('tk_wyt','ワイソフのゲーム','WYTHOFF',dict(type='wythoff'),'片方か、両方から同じ数を取れる2山ゲーム。'),('tk_kay','ケイルズ','KAYLES',dict(type='kayles',min=9,max=13),'1列のピンを1本か2本ずつたおす。'),
  ('tk_kaym','逆ケイルズ','MISERE KAYLES',dict(type='kayles',mis=1,min=8,max=12),'最後のピンをたおしたら負け。'),('tk_grundy','グランディ','GRUNDY',dict(type='grundy',min=9,max=14),'山を大きさのちがう2つに分けていく。'),
  ('tk_fib','フィボナッチとりっこ','FIBONACCI NIM',dict(type='fib',min=15,max=25),'前の人の2倍までしか取れない取りあい。')]:
    add(id,t,en,'board',BO,dd+'NPC・ふたり・オンライン対戦。','take',pp,mo='heaps')
# ---- lights ----
LT = [(3,'plus',0,2),(4,'plus',0,2),(6,'plus',0,2),(7,'plus',0,2),(5,'x',0,2),(6,'x',0,2),(5,'sq',0,2),(6,'sq',0,2),(5,'ring',0,2),(6,'ring',0,2),(5,'knight',0,2),(6,'knight',0,2),
      (5,'line',0,2),(4,'plus',1,2),(5,'plus',1,2),(6,'x',1,2),(4,'plus',0,3),(5,'plus',0,3),(5,'x',0,3),(4,'sq',0,3),(5,'plus',1,3),(4,'plus',0,4),(5,'ring',1,2),(7,'sq',0,2)]
PN = {'plus':'十字','x':'バツ','sq':'四角','ring':'わっか','knight':'けいま','line':'ロング十字'}
PE = {'plus':'CROSS','x':'X','sq':'SQUARE','ring':'RING','knight':'KNIGHT','line':'LONG CROSS'}
for n,pt,wr,k in LT:
    id = f'lt_{pt}{n}{"w" if wr else ""}{"c%d"%k if k>2 else ""}'
    t = f'ライト{PN[pt]}{n}×{n}' + ('ループ' if wr else '') + (f'{k}色' if k>2 else '')
    d = f'{n}×{n}のライトを全部消すパズル。押すと{PN[pt]}の形で切りかわる。' + ('盤はループ。' if wr else '') + (f'{k}色が順に回る。' if k>2 else '')
    add(id,t,f'LIGHTS {PE[pt]} {n}','puzzle',['solo'],d,'lights',dict(n=n,pat=pt,wrap=wr,col=k),mo='grid',pal=random.choice(DARK))

# ---- group 2: puzzles ----
for w,h,o,pic,t,en in [(3,3,'row',0,'スライド3×3','SLIDE 8'),(5,5,'row',0,'スライド24','SLIDE 24'),(6,6,'row',0,'スライド35','SLIDE 35'),(4,3,'row',0,'よこながスライド','WIDE SLIDE'),
  (4,4,'snake',0,'ぐるぐるスライド','SPIRAL SLIDE'),(4,4,'rev',0,'さかさスライド','REVERSE SLIDE'),(4,4,'row',1,'いろスライド','COLOR SLIDE'),(5,5,'row',1,'いろスライド5×5','COLOR SLIDE 5')]:
    add(f'sl_{w}{h}{o}{pic}',t,en,'puzzle',['solo'],f'{w}×{h}のスライドパズル。'+('外側からぐるぐるの順にならべる。' if o=='snake' else '大きい順にならべる。' if o=='rev' else '色のグラデーションをつなげる。' if pic else '数字を順番にならべる。'),'slide',dict(w=w,h=h,order=o,pic=pic),mo='grid')
for n,ho,dg,t,en in [(4,6,0,'ミニナンプレ やさしい','MINI SUDOKU EASY'),(4,10,0,'ミニナンプレ','MINI SUDOKU'),(4,9,1,'ミニナンプレ対角','MINI SUDOKU X'),(6,14,0,'ナンプレ6 やさしい','SUDOKU 6 EASY'),(6,20,0,'ナンプレ6','SUDOKU 6'),(6,24,0,'ナンプレ6 むずかしい','SUDOKU 6 HARD'),
  (9,36,0,'ナンプレ入門','SUDOKU STARTER'),(9,48,0,'ナンプレ上級','SUDOKU HARD'),(9,54,0,'ナンプレ達人','SUDOKU EXPERT'),(9,44,1,'対角ナンプレ','SUDOKU X')]:
    add(f'su_{n}_{ho}{"x" if dg else ""}',t,en,'puzzle',['solo'],f'{n}×{n}の数字パズル。'+('対角線にも同じ数字が入らない。' if dg else '')+'問題は毎回自動で作られる。','sudokuf',dict(n=n,holes=ho,diag=dg),mo='grid',pal=['#f6f3ec','#2b2f3a','#2f5fc4','#2b2f3a'])
for w,h,m,wr,t,en in [(8,8,8,0,'地雷さがし 入門','MINES STARTER'),(9,9,12,0,'地雷さがし かんたん','MINES EASY'),(12,10,22,0,'地雷さがし ふつう','MINES NORMAL'),(16,10,32,0,'地雷さがし ワイド','MINES WIDE'),(16,12,40,0,'地雷さがし むずかしい','MINES HARD'),
  (16,12,48,0,'地雷さがし 上級','MINES EXPERT'),(6,6,7,0,'ミニ地雷','MINI MINES'),(10,10,25,0,'地雷さがし 密集','DENSE MINES'),(20,12,45,0,'地雷さがし 大盤','BIG MINES'),
  (8,8,10,1,'ループ地雷 かんたん','TORUS MINES EASY'),(10,10,18,1,'ループ地雷','TORUS MINES'),(12,10,26,1,'ループ地雷 むずかしい','TORUS MINES HARD'),(7,12,14,0,'たて地雷','TALL MINES'),(14,8,30,0,'地雷さがし ぎっしり','PACKED MINES')]:
    add(f'mi_{w}{h}_{m}{"w" if wr else ""}',t,en,'puzzle',['solo'],f'{w}×{h}に地雷{m}こ。'+('盤のはしがつながったループ盤。' if wr else '')+'数字をたよりに安全なマスを開ける。','minesf',dict(w=w,h=h,m=m,wrap=wr),mo='grid',pal=random.choice(DARK))
for n,go,fb,rk,bs,t,en in [(3,256,0,0,2,'ミニ2048','MINI 2048'),(5,4096,0,0,2,'ワイド2048','WIDE 2048'),(6,8192,0,0,2,'ビッグ2048','BIG 2048'),(4,1024,0,0,2,'1024','1024'),(4,2048,0,2,2,'岩あり2048','ROCK 2048'),
  (5,2048,0,4,2,'岩だらけ2048','ROCKY 2048'),(4,233,1,0,1,'フィボナッチ合体','FIBONACCI MERGE'),(5,987,1,0,1,'フィボナッチ合体5','FIBONACCI MERGE 5'),(4,3072,0,0,3,'3072','THREES MERGE'),(4,2560,0,0,5,'5の合体','FIVES MERGE')]:
    add(f'mg_{n}_{go}_{rk}',t,en,'puzzle',['solo'],f'{n}×{n}の盤でタイルを合体させて{go}をめざす。'+(f'岩{rk}こが道をふさぐ。' if rk else '')+('フィボナッチ数どうしで合体。' if fb else ''),'merge',dict(n=n,goal=go,fib=fb,rocks=rk,base=bs),mo='grid',pal=['#f5efe3','#e9821c','#f5c23b','#5a4a3a'])
for c,r,st,tl,vs,t,en in [(4,3,2,0,0,'しんけいすいじゃく12','PAIRS 12'),(5,4,2,0,0,'しんけいすいじゃく20','PAIRS 20'),(6,5,2,0,0,'しんけいすいじゃく30','PAIRS 30'),(8,5,2,0,0,'しんけいすいじゃく40','PAIRS 40'),(6,6,2,0,0,'しんけいすいじゃく36','PAIRS 36'),
  (4,4,2,40,0,'タイムアタックペア','TIME PAIRS'),(6,4,2,60,0,'タイムアタックペア24','TIME PAIRS 24'),(6,3,3,0,0,'3枚そろえ18','TRIPLES 18'),(6,4,3,0,0,'3枚そろえ24','TRIPLES 24'),(8,3,4,0,0,'4枚そろえ','QUADS'),
  (4,4,2,0,1,'たいせんペア','VS PAIRS'),(6,4,2,0,1,'たいせんペア24','VS PAIRS 24'),(6,5,2,0,1,'たいせんペア30','VS PAIRS 30'),(6,3,3,0,1,'たいせん3枚','VS TRIPLES')]:
    add(f'pr_{c}{r}_{st}_{tl}_{vs}',t,en,'puzzle',['npc'] if vs else ['solo'],f'{c*r}枚のカードで{st}枚ずつそろえる記憶ゲーム。'+(f'{tl}秒以内に。' if tl else '')+('NPCと取りあう。' if vs else ''),'pairs',dict(c=c,r=r,set=st,time=tl,vs=vs),mo='rings')
for n,md,sh,t,en in [(3,'up',0,'数字タッチ9','NUMBER TOUCH 9'),(4,'up',0,'数字タッチ16','NUMBER TOUCH 16'),(5,'up',0,'数字タッチ25','NUMBER TOUCH 25'),(6,'up',0,'数字タッチ36','NUMBER TOUCH 36'),(7,'up',0,'数字タッチ49','NUMBER TOUCH 49'),
  (4,'down',0,'さかさ数字タッチ','COUNTDOWN TOUCH'),(5,'down',0,'さかさ数字タッチ25','COUNTDOWN TOUCH 25'),(5,'alt',0,'赤青数字タッチ','RED BLUE TOUCH'),(6,'alt',0,'赤青数字タッチ36','RED BLUE TOUCH 36'),
  (3,'up',1,'シャッフル数字タッチ9','SHUFFLE TOUCH 9'),(4,'up',1,'シャッフル数字タッチ','SHUFFLE TOUCH'),(5,'up',1,'シャッフル数字タッチ25','SHUFFLE TOUCH 25')]:
    add(f'nt_{n}{md}{sh}',t,en,'puzzle',['solo'],f'{n}×{n}の数字を'+('大きい順' if md=='down' else '赤青交互' if md=='alt' else '順番')+'にすばやくタッチ。'+('押すたびに数字が入れかわる。' if sh else ''),'numtouch',dict(n=n,mode=md,shuf=sh),mo='grid',pal=['#f6f4ee','#2b2f3a','#e2493f','#2b2f3a'])
for d,pg,aj,t,en in [(3,3,0,'ハノイの塔3','HANOI 3'),(5,3,0,'ハノイの塔5','HANOI 5'),(6,3,0,'ハノイの塔6','HANOI 6'),(7,3,0,'ハノイの塔7','HANOI 7'),(8,3,0,'ハノイの塔8','HANOI 8'),(6,4,0,'4本ハノイ','FOUR PEG HANOI'),(4,3,1,'となりハノイ','ADJACENT HANOI'),(5,3,1,'となりハノイ5','ADJACENT HANOI 5')]:
    add(f'hn_{d}_{pg}_{aj}',t,en,'puzzle',['solo'],f'{d}まいの円盤を右の棒へ移す。'+(f'棒が{pg}本。' if pg>3 else '')+('となりの棒にしか動かせない。' if aj else ''),'hanoi',dict(d=d,pegs=pg,adj=aj),mo='bars')
for bd,dg,t,en in [('english',0,'ペグソリテア','PEG SOLITAIRE'),('french',0,'フランス式ペグ','FRENCH PEGS'),('cross',0,'ミニ十字ペグ','MINI CROSS PEGS'),('plus',1,'ちびペグ','TINY PEGS'),('diamond',0,'ダイヤペグ','DIAMOND PEGS'),
  ('square',1,'四角ペグ','SQUARE PEGS'),('tri5',0,'三角ペグ','TRIANGLE PEGS'),('tri6',0,'三角ペグ21','TRIANGLE PEGS 21'),('wiegleb',0,'大十字ペグ','BIG CROSS PEGS'),('asym',0,'ゆがみペグ','ASYMMETRIC PEGS'),('english',1,'ななめペグ','DIAGONAL PEGS')]:
    add(f'pg_{bd}{dg}',t,en,'puzzle',['solo'],'ピンを飛びこえて取っていき、最後の1本をめざす。'+('ななめにも飛べる。' if dg else ''),'peg',dict(board=bd,diag=dg),mo='pawns')
for L,K,dp,T,t,en in [(3,5,0,8,'いろあて3','CODE 3'),(4,6,0,10,'いろあて','CODE BREAKER'),(4,6,1,10,'いろあて かぶりあり','CODE BREAKER DUP'),(5,8,0,12,'いろあて5','CODE 5'),(5,8,1,12,'いろあて5 かぶりあり','CODE 5 DUP'),
  (4,8,0,9,'いろあて 8色','CODE 8 COLORS'),(3,6,1,7,'いろあて ミニ','MINI CODE'),(6,8,1,14,'いろあて6','CODE 6'),(4,5,1,8,'いろあて はやうち','QUICK CODE')]:
    add(f'cb_{L}{K}{dp}{T}',t,en,'puzzle',['solo'],f'{K}色から作られた{L}けたの色の並びを{T}回以内に当てる推理ゲーム。'+('同じ色が入ることもある。' if dp else ''),'codebreak',dict(len=L,colors=K,dup=dp,tries=T),mo='rings')

# ---- group 3: action ----
PJ={'rain':'いし','side':'よこ','ring':'まわり','bounce':'はねる','laser':'ビーム','seek':'おいかけ','mix':'ミックス'}
PE2={'rain':'RAIN','side':'SIDE','ring':'RING','bounce':'BOUNCE','laser':'LASER','seek':'CHASER','mix':'MIX'}
for pt in ['rain','side','ring','bounce','laser','seek','mix']:
    for mv,sp,cn,suf,ensuf in [('xy',1,0,'','') ,('xy',1.4,1,'ハード',' HARD'),('x',1,1,'よこだけ',' LINE')]:
        if pt in ('side','laser') and mv=='x' and False: pass
        add(f'dg_{pt}_{mv}_{int(sp*10)}',f'{PJ[pt]}よけ{suf}',f'DODGE {PE2[pt]}{ensuf}','action',['solo'],f'{PJ[pt]}の攻撃をよけ続けるサバイバル。'+('左右だけで動く。' if mv=='x' else '')+('コインでボーナス。' if cn else ''),'dodge',dict(pat=pt,mv=mv,sp=sp,coin=cn),mo='stars',pal=random.choice(DARK))
for id,t,en,pp,dd in [('dg_rain_hyper','いしよけ超','DODGE RAIN EX',dict(pat='rain',mv='xy',sp=1.9,coin=1),'とても速い石の雨。'),('dg_mix_hyper','ミックスよけ超','DODGE MIX EX',dict(pat='mix',mv='xy',sp=1.7,coin=1),'すべての攻撃が速く来る。'),('dg_bounce_x','はねるよけライン','DODGE BOUNCE LINE',dict(pat='bounce',mv='x',sp=1.2,coin=0),'左右だけではねる玉をよける。')]:
    add(id,t,en,'action',['solo'],dd,'dodge',pp,mo='stars',pal=random.choice(DARK))
for id,t,en,pp,dd in [('ct_basic','フルーツキャッチ','FRUIT CATCH',dict(),'くだものを受けとめる基本のキャッチ。'),('ct_bomb','ばくだんキャッチ','BOMB CATCH',dict(bomb=.2),'ばくだんをよけながら受けとめる。'),('ct_wind','かぜキャッチ','WINDY CATCH',dict(wind=1),'風で流されるくだものを追いかける。'),
  ('ct_fast','スピードキャッチ','SPEED CATCH',dict(sp=1.5),'速く落ちてくる。'),('ct_time','30秒キャッチ','30 SEC CATCH',dict(time=30,gold=1),'30秒でどれだけ取れるか。'),('ct_time60','60秒キャッチ','60 SEC CATCH',dict(time=60,bomb=.15,gold=1),'60秒・ばくだんあり。'),
  ('ct_small','ちびかごキャッチ','TINY BASKET',dict(w=60),'小さなかごで受けとめる。'),('ct_big','おおかごキャッチ','BIG BASKET',dict(w=150,sp=1.4),'大きなかご、でも速い。'),('ct_one','いっこもおとせない','NO MISS CATCH',dict(lives=1),'1こ落としたら終わり。'),
  ('ct_storm','あらしキャッチ','STORM CATCH',dict(wind=1,bomb=.15,sp=1.2),'風とばくだん。'),('ct_star','ほしキャッチ','STAR CATCH',dict(gold=1,lives=5),'金の星をねらう。'),('ct_bombtime','ばくだん30秒','BOMB RUSH',dict(time=30,bomb=.3),'ばくだんだらけの30秒。'),
  ('ct_windfast','かぜスピード','WINDY SPEED',dict(wind=1,sp=1.5),'風と速さ。'),('ct_smallbomb','ちびかごばくだん','TINY BOMB',dict(w=65,bomb=.2),'小さなかごとばくだん。'),('ct_marathon','キャッチマラソン','CATCH MARATHON',dict(lives=10,sp=.9),'10こ落とすまで続く。'),('ct_hard','キャッチ上級','CATCH EXPERT',dict(sp=1.6,bomb=.25,wind=1,w=80),'全部入りの上級。')]:
    add(id,t,en,'action',['solo'],dd,'catcher',pp,mo='burst',pal=['#eaf5fb','#e2493f','#3fa56a','#2b4a1c'])
for md,lab,en in [('run','ジャンプラン','JUMP RUN'),('dbl','2段ジャンプラン','DOUBLE JUMP RUN'),('flip','グラビティラン','GRAVITY RUN'),('hop','あしばジャンプ','PLATFORM HOP'),('duck','とりよけラン','DUCK RUN')]:
    for sp,suf,es,colr in [(1,'','','#3fa56a'),(1.35,'ハード',' HARD','#c98a3a'),(1.7,'エクストリーム',' EXTREME','#9b6fd6')]:
        add(f'jp_{md}_{int(sp*100)}',lab+suf,en+es,'action',['solo'],{'run':'障害物をとびこえて走る。','dbl':'2段ジャンプで高い障害物もこえる。','flip':'重力を反転して床と天井を走る。','hop':'足場から足場へわたる。','duck':'ジャンプとしゃがみを使い分ける。'}[md]+('スピードアップ版。' if sp>1 else ''),'jumper',dict(mode=md,sp=sp,col=colr),mo='bars',pal=random.choice(PALS))
add('jp_flip_slow','やさしいグラビティラン','EASY GRAVITY RUN','action',['solo'],'ゆっくりの重力反転ラン。','jumper',dict(mode='flip',sp=.8),mo='bars',price=0)
BL=[('rows',10,6,0,0,0,90,1,3),('pyramid',11,8,0,0,0,90,1,3),('checker',10,7,0,0,0,90,1,3),('frame',10,7,.3,0,0,90,1,3),('diamond',11,9,0,1,0,90,1,3),('stripes',12,6,.4,0,0,90,1,3),('wave',12,7,0,0,1,90,1,3),
  ('random',10,7,.3,1,0,90,1.1,4),('smile',13,9,0,0,0,90,1,2),('columns',11,7,.5,0,0,80,1,3),('cross',11,9,0,1,0,90,1,3),('heart',13,10,0,0,0,90,1,2),('rows',12,8,.5,0,0,70,1.2,4),('pyramid',11,8,.4,1,1,90,1.1,4),
  ('checker',12,8,0,1,1,100,1.15,4),('frame',12,9,.6,1,0,80,1.2,5),('diamond',13,11,.3,0,1,80,1.2,4),('stripes',12,7,0,1,0,120,1,3),('wave',13,8,.3,1,1,80,1.25,5),('random',12,8,.6,0,1,70,1.3,5),
  ('rows',8,4,0,0,0,130,.85,2),('smile',13,9,.3,1,1,80,1.2,4),('heart',13,10,.4,1,0,80,1.2,3),('columns',12,8,0,0,1,90,1.1,4),('cross',13,11,.5,0,1,80,1.25,4),('checker',10,6,0,0,0,140,.8,2),('pyramid',13,10,.7,1,1,70,1.35,6),('rows',10,6,1,0,0,90,1.1,3)]
LJ={'rows':'ならび','pyramid':'ピラミッド','checker':'いちまつ','frame':'わく','diamond':'ダイヤ','stripes':'しま','wave':'なみ','random':'ばらばら','smile':'にっこり','columns':'はしら','cross':'じゅうじ','heart':'ハート'}
for i,(ly,cc,rr,hd,mu,mv,pw,sp,lv) in enumerate(BL):
    tags=('かたい' if hd>.45 else '')+('マルチ' if mu else '')+('うごく' if mv else '')
    nm=f'ブロックくずし {LJ[ly]}'+(f'・{tags}' if tags else '')+(' やさしい' if pw>=130 else '')
    add(f'br_{i:02d}_{ly}',nm,f'BRICKS {ly.upper()} {i+1}','action',['solo'],f'{LJ[ly]}の形にならんだブロックをくずす。全{lv}ステージ。'+('かたいブロックが多い。' if hd>.45 else '')+('ボールがふえる。' if mu else '')+('ブロックが動く。' if mv else ''),'bricks',dict(lay=ly,c=cc,r=rr,hard=hd,multi=mu,move=mv,pw=pw,sp=sp,lv=lv),mo='bars',pal=random.choice(DARK))

# ---- group 4: more action ----
SJ={'wave':'へんたい','zig':'ジグザグ','dive':'きゅうこうか','rock':'いんせき','swarm':'むれ','turret':'ほうだい'}
WJ={'single':'','spread':'スプレッド','laser':'レーザー','twin':'ツイン'}
SH=[('wave','single',1,0),('wave','spread',1.2,1),('zig','twin',1,0),('zig','laser',1.3,1),('dive','single',1,0),('dive','spread',1.3,1),('rock','single',1,0),('rock','laser',1.2,1),
    ('swarm','spread',1,0),('swarm','twin',1.3,1),('turret','twin',1,0),('turret','laser',1.3,1),('wave','laser',1.5,1),('zig','spread',1.5,1),('dive','twin',1.5,1),('rock','twin',1.5,0),
    ('swarm','laser',1.6,1),('turret','spread',1.6,1),('wave','twin',.85,0),('rock','spread',.85,0),('dive','laser',1,1),('zig','single',1.2,1),('turret','single',1.1,0),('swarm','single',1.1,0)]
for i,(pt,wp,sp,bs) in enumerate(SH):
    add(f'sh_{pt}_{wp}_{int(sp*100)}',f'スターシューター {SJ[pt]}'+(f'・{WJ[wp]}' if WJ[wp] else '')+(' ハード' if sp>=1.5 else ''),f'STAR SHOOTER {pt.upper()} {wp.upper()}','action',['solo'],f'{SJ[pt]}の敵をうちおとすシューティング。'+(f'武器は{WJ[wp]}。' if WJ[wp] else '')+('ボス戦あり。' if bs else '')+('速い。' if sp>=1.5 else ''),'shmup',dict(pat=pt,wep=wp,sp=sp,boss=bs),mo='stars',pal=random.choice(DARK))
SN=[(20,0,'none',1,0,0,'へびゲーム','SNAKE CLASSIC'),(16,1,'none',1,0,0,'ループへび','WRAP SNAKE'),(20,0,'box',1,0,0,'はこへび','BOX SNAKE'),(20,1,'cross',1,0,0,'じゅうじへび','CROSS SNAKE'),(20,1,'pillars',1.1,0,0,'はしらへび','PILLAR SNAKE'),
    (22,1,'rooms',1.1,0,0,'へやへび','ROOM SNAKE'),(20,1,'random',1,0,0,'いわへび','ROCK SNAKE'),(14,0,'none',1.4,0,0,'はやへび','FAST SNAKE'),(24,1,'none',1,0,3,'ぐんぐんへび','GROW SNAKE'),(16,0,'none',1,0,0,'へび20','SNAKE TO 20'),
    (20,1,'none',1,1,0,'へびバトル','SNAKE BATTLE'),(20,0,'box',1,1,0,'へびバトル はこ','SNAKE BATTLE BOX'),(22,1,'pillars',1.1,1,0,'へびバトル はしら','SNAKE BATTLE PILLARS'),(18,1,'cross',1.2,1,0,'へびバトル じゅうじ','SNAKE BATTLE CROSS')]
for n,wr,mp,sp,vs,gr,t,en in SN:
    gl=20 if t=='へび20' else 0
    add(f'sn_{n}_{wr}_{mp}_{int(sp*10)}_{vs}_{gr}',t,en,'action',['npc'] if vs else ['solo'],('NPCのへびと対決。' if vs else '')+f'{n}×{n}の'+('ループする' if wr else '')+'フィールドでエサを食べて長くなる。'+({'none':'','box':'まわりはかべ。','cross':'十字のかべ。','pillars':'柱がたくさん。','rooms':'部屋にわかれている。','random':'岩が散らばる。'}[mp])+('1こで3つのびる。' if gr else '')+(f'長さ{gl}でクリア。' if gl else ''),'snakes',dict(n=n,wrap=wr,map=mp,sp=sp,vs=vs,grow=gr or 1,goal=gl),mo='maze',pal=['#eef3e6','#3fa56a','#e2493f','#2b4a1c'])
for c,r,tm,bd,sp,gd,t,en in [(3,3,30,0,1,0,'もぐらたたき30','WHACK 30'),(4,3,30,.2,1,0,'うさぎにちゅうい','DONT HIT BUNNY'),(4,4,40,.15,1.2,1,'もぐらたたき16','WHACK 16'),(3,2,20,0,1.3,0,'もぐら20秒','WHACK SPRINT'),(5,3,45,.25,1.1,1,'もぐらまつり','WHACK FESTIVAL'),
    (3,3,60,.1,1,1,'もぐら60秒','WHACK 60'),(2,2,20,0,1.6,0,'もぐら4つ穴','WHACK FOUR'),(4,4,30,.35,1.4,1,'もぐら上級','WHACK EXPERT'),(5,4,40,.2,1.3,1,'もぐら20穴','WHACK 20 HOLES'),(3,3,30,.3,1,1,'きんもぐら','GOLDEN MOLE')]:
    add(f'wh_{c}{r}_{tm}_{int(bd*100)}_{int(sp*10)}',t,en,'action',['solo'],f'{c*r}この穴から出てくるもぐらを{tm}秒でたたく。'+('うさぎはたたかない。' if bd else '')+('金のもぐらは5点。' if gd else ''),'whack',dict(c=c,r=r,time=tm,bad=bd,sp=sp,gold=gd),mo='burst',pal=['#bfe3a0','#9a6b4a','#e2493f','#2b4a1c'])
for L,bpm,dn,ln,spd,t,en in [(3,90,.45,35,1,'リズムタップ やさしい','RHYTHM EASY'),(3,120,.55,40,1.1,'リズムタップ3','RHYTHM THREE'),(4,100,.5,40,1,'リズムタップ','RHYTHM TAP'),(4,120,.6,45,1.15,'リズムタップ ふつう','RHYTHM NORMAL'),(4,140,.65,50,1.3,'リズムタップ むずかしい','RHYTHM HARD'),
    (4,160,.7,50,1.45,'リズムタップ げきむず','RHYTHM EXTREME'),(5,110,.55,45,1.1,'リズムタップ5','RHYTHM FIVE'),(5,140,.65,50,1.3,'リズムタップ5 むずかしい','RHYTHM FIVE HARD'),(3,150,.6,40,1.4,'はやうちリズム3','RHYTHM RUSH'),
    (4,80,.4,60,.9,'のんびりリズム','RHYTHM RELAX'),(4,128,.75,40,1.25,'ぎっしりリズム','RHYTHM DENSE'),(5,170,.7,45,1.5,'リズムタップ5 げきむず','RHYTHM FIVE EXTREME'),(3,110,.7,60,1.1,'リズムマラソン','RHYTHM MARATHON'),(4,150,.5,30,1.6,'スピードノーツ','SPEED NOTES')]:
    add(f'rt_{L}_{bpm}_{int(dn*100)}_{ln}',t,en,'action',['solo'],f'{L}レーンのリズムゲーム。テンポ{bpm}、約{ln}秒。','rhythm',dict(lanes=L,bpm=bpm,dens=dn,len=ln,spd=spd),mo='bars',pal=random.choice(DARK))
for ln,sp,fu,ni,oi,fr,t,en in [(3,1,0,0,0,0,'ハイウェイ','HIGHWAY'),(4,1.1,0,0,0,0,'ハイウェイ4','HIGHWAY FOUR'),(5,1.2,0,0,0,0,'ワイドハイウェイ','WIDE HIGHWAY'),(3,1,1,0,0,0,'ガソリンレース','FUEL RACE'),(3,1.1,0,1,0,0,'よるのハイウェイ','NIGHT HIGHWAY'),
    (3,1.1,0,0,1,0,'オイルロード','OIL ROAD'),(4,1,0,0,0,1,'フリーハンドル','FREE STEER'),(4,1.2,1,0,1,0,'ラリーロード','RALLY ROAD'),(5,1.3,1,1,0,0,'よるのガソリンレース','NIGHT FUEL RACE'),(3,1.5,0,0,0,0,'スピードハイウェイ','SPEED HIGHWAY'),
    (4,1.3,0,1,1,1,'よるのフリーラン','NIGHT FREE RUN'),(2,1.2,0,0,0,0,'2車線ダッシュ','TWO LANE DASH'),(5,1,1,0,1,1,'ロングドライブ','LONG DRIVE'),(4,1.6,0,0,0,0,'ターボハイウェイ','TURBO HIGHWAY')]:
    add(f'rc_{ln}_{int(sp*10)}_{fu}{ni}{oi}{fr}',t,en,'action',['solo'],f'{ln}車線の道路で前の車をよけて走る。'+('ガソリンを取りながら。' if fu else '')+('夜道で見えにくい。' if ni else '')+('オイルですべる。' if oi else '')+('なめらかにハンドルを切る。' if fr else ''),'racer',dict(lanes=ln,sp=sp,fuel=fu,night=ni,oil=oi,free=fr),mo='bars',pal=['#55585e','#2f5fc4','#f5c23b'])
for md,ta,hd,sp,t,en in [('stop',5,0,1,'ぴったり5秒','JUST 5 SEC'),('stop',10,1,1,'かくれ10秒','HIDDEN 10 SEC'),('stop',3,0,1,'ぴったり3秒','JUST 3 SEC'),('stop',7,1,1,'かくれ7秒','HIDDEN 7 SEC'),('zone',0,0,1,'ゲージストップ','GAUGE STOP'),
    ('zone',0,0,1.4,'ゲージストップ はやい','FAST GAUGE'),('zone',0,0,.8,'ゲージストップ やさしい','EASY GAUGE'),('ring',0,0,1,'リングあわせ','RING MATCH'),('ring',0,0,1.4,'リングあわせ はやい','FAST RING'),('stop',15,1,1,'かくれ15秒','HIDDEN 15 SEC')]:
    add(f'tm_{md}_{ta}_{hd}_{int(sp*10)}',t,en,'action',['solo'],{'stop':f'{ta}秒ぴったりで止める感覚ゲーム。'+('とちゅうから数字が消える。' if hd else ''),'zone':'動く針をゾーンで止める。','ring':'ちぢむ輪を円に重ねる。'}[md],'timing',dict(mode=md,target=ta,hide=hd,sp=sp),mo='rings')

# ---- group 5: brain & cards ----
OPJ={'add':'たし算','sub':'ひき算','mul':'かけ算','div':'わり算','mix':'ミックス計算','missing':'□うめ計算','compare':'どっちが大きい','make10':'あわせていくつ','double':'2ばい計算','chain':'れんぞく計算'}
OPE={'add':'ADDITION','sub':'SUBTRACTION','mul':'MULTIPLY','div':'DIVISION','mix':'MIXED MATH','missing':'MISSING NUMBER','compare':'WHICH IS BIGGER','make10':'MAKE TEN','double':'DOUBLE IT','chain':'CHAIN MATH'}
RG={'s':(1,9,'1けた'),'m':(10,99,'2けた'),'l':(100,999,'3けた')}
MD={'time':('60秒','60 SEC'),'q':('20問','20 Q'),'sudden':('サドンデス','SUDDEN')}
combos=[]
for op in ['add','sub','mul','div','mix','missing','chain']:
    for rg in (['s','m'] if op in('mul','div','missing') else ['s','m','l']):
        for md in ['time','q','sudden']:
            combos.append((op,rg,md))
for op in ['compare','make10','double']:
    for rg in ['s','m']:
        for md in ['time','q']:
            combos.append((op,rg,md))
random.shuffle(combos)
for op,rg,md in combos[:53]:
    lo,hi,rl=RG[rg]
    if op=='make10' and rg=='m': lo,hi,rl=1,99,'100'
    add(f'mq_{op}_{rg}_{md}',f'{OPJ[op]} {rl} {MD[md][0]}',f'{OPE[op]} {rg.upper()} {MD[md][1]}','puzzle',['solo'],f'{rl}の{OPJ[op]}。'+{'time':'60秒で何問とけるか。','q':'20問のタイムアタック。','sudden':'まちがえるまで続くサドンデス。'}[md],'mathq',dict(op=op,lo=lo,hi=hi,mode=md),mo='grid',pal=random.choice(PALS),price=random.choice([0,0,100,100,200]))
RF=[('odd',2,45,1,'いろちがいさがし','ODD COLOR'),('odd',3,60,1.3,'いろちがいさがし ハード','ODD COLOR HARD'),('odd',2,30,.8,'いろちがい30秒','ODD COLOR 30'),('odd',4,60,1.6,'いろちがい 達人','ODD COLOR EXPERT'),
    ('shape',3,45,1,'かたちちがいさがし','ODD SHAPE'),('shape',4,60,1,'かたちちがい ハード','ODD SHAPE HARD'),('shape',2,30,1,'かたちちがい30秒','ODD SHAPE 30'),('shape',5,60,1,'かたちちがい 達人','ODD SHAPE EXPERT'),
    ('stroop',0,30,1,'もじのいろ30秒','COLOR WORDS 30'),('stroop',0,60,1,'もじのいろ60秒','COLOR WORDS 60'),('stroop',0,45,1,'もじのいろ','COLOR WORDS'),('stroop',0,90,1,'もじのいろ マラソン','COLOR WORDS MARATHON'),
    ('react',0,0,1,'はんのうテスト','REACTION TEST'),('react',0,0,1,'はやおしテスト','QUICK PRESS'),
    ('count',0,30,1,'いくつあった30秒','QUICK COUNT 30'),('count',0,60,1,'いくつあった','QUICK COUNT'),('count',0,90,1,'いくつあった マラソン','QUICK COUNT MARATHON'),('count',0,45,1,'しゅんかんカウント','FLASH COUNT'),
    ('odd',5,90,1.2,'いろちがい マラソン','ODD COLOR MARATHON'),('shape',3,90,1,'かたちちがい マラソン','ODD SHAPE MARATHON'),('odd',3,45,1,'いろちがい ふつう','ODD COLOR NORMAL'),('shape',4,45,1,'かたちちがい ふつう','ODD SHAPE NORMAL'),('stroop',0,20,1,'もじのいろ20秒','COLOR WORDS 20'),('count',0,20,1,'いくつあった20秒','QUICK COUNT 20')]
for i,(md,n,tm,df,t,en) in enumerate(RF):
    add(f'rf_{md}_{i:02d}',t,en,'puzzle',['solo'],{'odd':'1つだけ色がちがうタイルを見つける。','shape':'1つだけ形がちがうものを見つける。','stroop':'文字の意味ではなく色をえらぶ。','react':'緑になった瞬間に押す反応速度テスト。','count':'一瞬だけ出る点の数を当てる。'}[md]+(f'{tm}秒。' if tm else ''),'reflex',dict(mode=md,n=n or 2,time=tm or 45,diff=df),mo='blobs',pal=random.choice(PALS),price=random.choice([0,100,100,200]))
for w,h,k,ri,mv,t,en in [(10,10,3,0,0,'まとめけし','COLLAPSE'),(12,10,4,0,0,'まとめけし ワイド','COLLAPSE WIDE'),(14,12,5,0,0,'まとめけし 大盤','COLLAPSE BIG'),(8,8,3,0,0,'ミニまとめけし','MINI COLLAPSE'),(10,10,4,0,15,'まとめけし 15手','COLLAPSE 15 MOVES'),
    (12,12,5,0,25,'まとめけし 25手','COLLAPSE 25 MOVES'),(10,12,4,1,0,'せりあがりけし','RISING COLLAPSE'),(12,14,5,1,0,'せりあがりけし ハード','RISING COLLAPSE HARD'),(8,10,3,1,0,'せりあがりけし やさしい','RISING COLLAPSE EASY'),
    (16,10,6,0,0,'6色まとめけし','SIX COLOR COLLAPSE'),(10,10,2,0,10,'2色10手','TWO COLOR TEN'),(12,10,3,0,20,'まとめけし 20手','COLLAPSE 20 MOVES'),(14,8,4,0,0,'よこながけし','LONG COLLAPSE'),(8,14,4,1,0,'たてながせりあがり','TALL RISING')]:
    add(f'co_{w}{h}_{k}_{ri}_{mv}',t,en,'puzzle',['solo'],f'{w}×{h}・{k}色のブロックをまとめて消す。'+('下からせりあがる。' if ri else '')+(f'{mv}手まで。' if mv else ''),'collapse',dict(w=w,h=h,k=k,rise=ri,moves=mv),mo='blobs',pal=random.choice(PALS))
for n,k,vs,t,en in [(10,4,0,'いろぬり ミニ','FLOOD MINI'),(14,6,0,'いろぬり14','FLOOD 14'),(18,6,0,'いろぬり18','FLOOD 18'),(14,8,0,'8色いろぬり','FLOOD 8 COLORS'),(20,7,0,'いろぬり 大盤','FLOOD BIG'),
    (10,5,1,'じんちとり ミニ','TERRITORY MINI'),(14,6,1,'じんちとり','TERRITORY'),(18,7,1,'じんちとり 大盤','TERRITORY BIG'),(12,8,1,'じんちとり 8色','TERRITORY 8 COLORS'),(16,5,1,'じんちとり 5色','TERRITORY 5 COLORS')]:
    add(f'fl_{n}_{k}_{vs}',t,en,'puzzle',['npc'] if vs else ['solo'],(f'NPCと色をえらびあって陣地を広げる。' if vs else '左上から色をぬり広げて1色にする。')+f'{n}×{n}・{k}色。','flood',dict(n=n,k=k,vs=vs),mo='grid',pal=random.choice(PALS))
for tp,wr,ps,t,en,dd in [('golf',0,1,'ゴルフ','GOLF SOLITAIRE','台札と1ちがいのカードを取っていく。'),('golf',1,1,'ゴルフ つながり','GOLF WRAP','KとAもつながるゴルフ。'),('tripeaks',1,1,'トライピークス','TRIPEAKS','3つの山を連続で取りくずす。'),
    ('tripeaks',0,1,'トライピークス ハード','TRIPEAKS HARD','KとAがつながらないトライピークス。'),('pyramid',0,1,'ピラミッド','PYRAMID','合計13になる2枚を取る。'),('pyramid',0,3,'ピラミッド 3回めくり','PYRAMID THREE PASS','山札を3回までめくれるピラミッド。'),
    ('acesup',0,1,'エースアップ','ACES UP','同じマークの弱いカードを捨てていく。'),('pyramid',0,2,'ピラミッド 2回めくり','PYRAMID TWO PASS','山札を2回までめくれる。'),('golf',1,1,'ゴルフ れんぞく','GOLF STREAK','連続で取るほど高得点のゴルフ。')]:
    add(f'so_{tp}_{wr}_{ps}' + ('b' if t.endswith('れんぞく') else ''),t,en,'card',['solo'],dd,'soli',dict(type=tp,wrap=wr,passes=ps),mo='domino',pal=['#2f6f5a','#ffffff','#e2493f','#ffffff'])

N = int(sys.argv[1]) if len(sys.argv) > 1 else len(E)
out = E[:N]
js = '/* ファミリー型ゲーム（tools/gen4.py で生成） */\nTC2_ADD(' + json.dumps(out, ensure_ascii=False, separators=(',',':')).replace('},{','},\n{') + ');\n'
open('js/catalog4.js','w',encoding='utf-8').write(js)
print(len(E), 'total family entries;', N, 'written')
