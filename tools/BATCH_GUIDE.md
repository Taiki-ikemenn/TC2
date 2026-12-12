# ゲームを10本ずつ追加する手順（TC2）

目標：合計500本（オンライン対戦50本・オフライン150本以上・ショップ300本）。1回の作業で **10本** 作り、テストして、バージョンを上げて main に push する。

## 1. 今の状態を確認
- `js/catalog.js` と `js/catalog2.js` の id を全部数える。すでにある id・同じ遊び方のゲームは作らない。
- オンライン対戦（`m` に `'online'`）が50本に届くまでは、ターン制のボードゲームを優先して混ぜる。
- 50本をこえたら、パズル・アクション・カード・NPC対戦などを増やす。新しいゲームの多くは `price>0`（ショップ）にする（ショップ300本が目標）。

## 0. ふたつの作業の流れ（同時に動くので注意）
- 流れA：ボードゲーム（オンライン対戦）とカードゲーム → カタログは **js/catalog2.js** に追加
- 流れB：パズルとアクション（ひとり用・NPC・ふたり） → カタログは **js/catalog3.js** に追加
- id を決める前と push の直前に `git pull --rebase origin main` して、ほかの流れが追加した id とかぶらないか確認する。

## 2. カタログに追加（流れAは js/catalog2.js、流れBは js/catalog3.js の末尾）
```js
TC2_ADD([
 {id:'xxx',t:'日本語タイトル',en:'ENGLISH',g:'board|card|puzzle|action',m:['npc','local','online'|'solo'],pl:'1〜2人',
  d:'1〜2文の説明',price:0か100〜600,mo:'hex|grid|heaps|domino|choco|pits|rook|pawns|blobs|rings|bars|burst|stars|maze',pal:['背景','色1','色2','線の色'],tc:'タイトル文字色'},
]);
```

## 3. ゲーム本体 games/<id>.js（1本1ファイル、遊ぶときだけ読み込まれる）
- ターン制2人ゲームは `TC2.board(id, def)` を使う（例: games/othello.js, games/hex.js, games/amazons.js）。NPC・ふたり・オンライン対戦は自動で使える。
  - 必須: colors, names, init(seed), turn, legal, apply（新しい state を返す。元を変えない）, winner(null/0/1/'draw'), evaluate, depth[3] または ai(s,level), geom(v), cells(s,v), input(s,k,ui), draw(c,s,v), help
  - move は JSON にできる値（数・配列・小さいオブジェクト）にする（オンラインで送るため）
- ひとり用・アクションは `TC2.games[id]={help, create(api){... return {onBtn(b){}}}}`（例: games/snake.js, games/g2048.js, games/blocks.js）
  - api.canvas(), api.loop(fn), api.held(b), api.axis(), api.tpad({...}), api.bar([...]), api.hud(html), api.msg(t,ms), api.result({...}), api.best(v,'high'|'low'), api.win(), api.trophy(k,名前), TC2.addCoins(n,理由), api.save/load
- 操作はすべて コントローラー（十字・A/B/X/Y/L/R）・タッチ・キーボード でできるようにする。
- 絵文字は使わない。図形は canvas で描く。明るくやさしい色、AIっぽいネオンやキラキラは避ける。
- help には {a}{b}{x}{y}{l}{r}{dir}{start} を書くとボタン記号になる。

## 4. テスト
```
cd TC2 && python3 -m http.server 8765 &   # 別に起動
python3 tools/test_games.py id1,id2,...,id10 npc 3
```
全部 `ERRORS: []` になること。スクリーンショット（/home/claude/shots/g_<id>.png）も見て、表示がおかしくないか確認。

## 5. 公開（ほかの流れとぶつからないように）
```
git add games js/catalog2.js js/catalog3.js && git commit -m "add 10 games (wip)"
git pull --rebase origin main            # ここでほかの流れの公開を取りこむ
python3 tools/release.py <version.json の次のマイナー版> "新しいゲーム10本" "タイトル／…"
git add -A && git commit -m "v1.N.0: +10 games (合計 X 本)"
git -c push.negotiate=true push origin main
```
push が断られたら、最後の release コミットを `git reset --hard HEAD~1` で取り消し、`git pull --rebase origin main` してから release.py をもう一度実行して push する（force push はしない）。
サイトは version.json を1分ごとに確認しているので、開いている人にもアップデートのお知らせが出る。

## 6. ヘルプとゲームニュースについて
- 「ヘルプ」ソフトの「ゲームの遊びかた」は、各ゲームの `help` テキストをそのまま表示する。だから help は遊び方がわかるようにきちんと書く。
- 「ゲームニュース」の新作記事は catalog の `d`（説明）と、アップデートログ（release.py に渡す文）から自動で作られる。release.py にはタイトルを「／」区切りで必ず入れる。
