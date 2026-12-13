# 富山きてきて空港（β版）

富山空港を応援する**非公式**の私設ファンサイトです。
ビルド不要の HTML / CSS / JavaScript のみで構成され、GitHub Pages で公開しています。

- **公開URL**: https://codefortoyama.github.io/kitekite/
- **リポジトリ**: https://github.com/codefortoyama/kitekite
- **運営**: Code for Toyama City（有志）

> ⚠ 本サイトは富山空港・航空会社・行政機関・交通事業者とは関係のない非公式サイトです。
> 掲載の所要時間・運賃はサンプル（目安）です。正確な情報は各事業者の公式サイトをご確認ください。

---

## 1. ファイル構成

```
kitekite/
├── index.html          # トップページ（SEO / OGP / 構造化データ含む）
├── privacy.html        # プライバシーポリシー
├── guidelines.html     # 投稿ガイドライン
├── links.html          # 富山空港リンク集
├── survey.html         # 観光アンケート分析ダッシュボード
├── css/
│   └── style.css       # 全ページ共通のスタイル
├── js/
│   ├── data.js         # データ・設定（投稿 / 比較データ / API設定）
│   ├── ai-topics.js    # 出典確認・承認済みのAIおすすめ情報
│   └── main.js         # UIロジック（ナビ / 描画 / 絞り込み / ライブマップ）
├── img/                # 写真（ヒーロー背景・機材写真）
├── ogp.png             # OGP画像（1200×630）
├── gas/
│   └── helpful-counter.gs  # 「役に立った」集計用 Apps Script（§10）
├── data/
│   └── planes.json     # 機体位置データ（GitHub Actionsが自動生成・§7）
├── scripts/
│   ├── fetch-planes.mjs   # planes.json を生成するNodeスクリプト（§7）
│   └── collect-ai-topics.mjs # AIおすすめ情報の掲載候補を作るNodeスクリプト（§4）
├── doc/                # 調査レポート・レビュー資料
├── .github/workflows/
│   ├── update-planes.yml      # fetch-planes.mjs を定期実行（§7）
│   └── collect-ai-topics.yml  # 公式RSSをAI要約し、確認用PRを作成（§4）
├── .nojekyll           # GitHub Pages で Jekyll 処理を無効化
├── release.md          # 変更履歴
└── README.md           # このファイル
```

**データとUIの分離**: 表示内容・設定は `js/data.js` に、確認済みAIおすすめ情報は `js/ai-topics.js` に分けて管理します。

| 定数 | 内容 |
|---|---|
| `POSTS` | 掲載する投稿（管理者が承認したものを追記） |
| `CATEGORIES` | 投稿カテゴリー（8種） |
| `ROUTE_TABS` | 移動時間比較（東京→富山 / 富山→東京、各10スポット） |
| `FARES` | 運賃比較（購入パターン別6行） |
| `ANA_TOYAMA_STATS` | ANA月次輸送実績（東京－富山／富山－札幌、直近12ヶ月） |
| `AI_TOPICS` | `js/ai-topics.js` に置く、確認済みAIおすすめ情報 |
| `HERO_PHOTOS` | ヒーロー画像候補（Wikimedia Commons） |
| `AIRPORT` | 富山空港の座標（ライブマップの中心） |
| `PLANES_DATA_URL` | 機体位置データ（GitHub Actionsが生成する静的JSON）のパス |
| `ROUTE_API` | 便名→経路の照会API（TOY発着判定用） |
| `GOOGLE_FORM` | 旧・直接POST用設定（現在は無効。§9参照） |
| `HELPFUL_API` | 「役に立った」集計APIのURL（未設定ならローカル動作） |

**外部依存**: Leaflet 1.9.4（地図描画・CDN読込・SRI付き）、Google アナリティクス（GA4・測定ID `G-0SFK86LPGH`・全ページに設置）、Wikimedia Commons API（ヒーロー画像）、EvoLiNQのGTFSウィジェット（バス時刻表）。AI候補の収集・要約はGitHub Actionsから実行し、ブラウザーからAI APIへは接続しません。Leafletが読み込めない環境では静的地図に自動フォールバックします。

## 2. ローカルでの起動方法

環境構築は不要です。

```sh
git clone https://github.com/codefortoyama/kitekite.git
cd kitekite
```

- **最も簡単**: `index.html` をブラウザでダブルクリックして開く（file:// ではライブマップのJSON取得など一部機能が制限されます）
- ローカルサーバーを使う場合（推奨）: `python -m http.server 8000` → http://localhost:8000

## 3. 公開と更新の方法

すでに **GitHub Pages（mainブランチ / ルート）で公開済み**です。更新は push するだけ:

```sh
git add -A
git commit -m "変更内容"
git push
```

push後 1〜2分で https://codefortoyama.github.io/kitekite/ に反映されます。

補足:

- canonical / OGP / JSON-LD のURLは公開URLに設定済み
- OGP画像（`ogp.png`・1200×630px）は配置済み。差し替える場合は同じサイズで上書きする
- リポジトリは codefortoyama Organization 管理。メンバーに編集権限を付与して複数人運用が可能

## 4. ページ構成と実装

トップページのセクション順:

| # | セクション | 実装内容 |
|---|---|---|
| - | 非公式告知バナー | ヘッダー直下に全幅・琥珀色の枠付きで「非公式の私設ファンサイト」を明示 |
| - | ヘッダー | 上部固定。ロゴに**β版バッジ**。メニュー: 移動時間比較／フライトマップ／アクセス／みんなの投稿／協力者募集／情報を投稿する（767px以下はハンバーガー） |
| 1 | メインビジュアル | 背景写真とサイトタイトルは維持し、紹介文／大きな「AIのおすすめ情報」表示をカルーセル化。手動切替・一時停止・動きを減らす設定に対応 |
| 2 | 移動時間比較 | **方向タブ**（東京→富山 / 富山→東京、WAI-ARIAタブ・矢印キー対応）。**飛行機が有利なスポットを上に自動ソート**。PC=表／スマホ=カード。飛行機/新幹線/互角をアイコン＋文字＋色の3重表現 |
| 2 | 運賃比較 | 同セクション内「運賃でくらべる」。**購入パターン別**（当日/早期予約/セール/パック/**駐車場代**/見落とし費用）。駐車場代の行で富山空港の無料駐車場（1,531台・何泊でも無料）を紹介 |
| 3 | 日帰り出張シミュレーション | ビジネス層向け。羽田－富山線の実際の時刻表（NH315/NH322、NH312/NH321）を使い、東京⇔富山それぞれの日帰り出張で現地に使える時間を試算。無料駐車場・アンケート分析（ビジネス利用者データ）への導線あり |
| 4 | フライトマップ | **Leaflet + ADS-Bオープンデータのライブマップ**（§8）。TOY発着便は赤色表示。ステータス行に「うち富山空港発着（確認分）：N機」。公式フライト情報へのリンクボタン付き |
| 5 | 富山県内のアクセス | **車を主役に**：無料駐車場／富山ICまで渋滞知らず（ビジネスの限られた時間を有効活用）／レンタカー窓口あり |
| 6 | みんなの投稿 | `POSTS` からカード生成。カテゴリー絞り込み、「役に立った」ボタン（§10）、0件時の空状態表示。`sample: true` の投稿にのみ「サンプル投稿」バッジ |
| 7 | 投稿フォーム | **Googleフォームの公式埋め込み（iframe）**。投稿は管理者確認後に掲載（§6・§9） |
| 8 | 協力者募集 | 運営を手伝う仲間の募集。Slack招待リンクとGitHubリポジトリへのカード |
| 9 | 空港の諸元・機材 | 諸元（コード・滑走路・標高など）を「参考値」表記付きで掲載。機材は `img/` の写真で紹介 |
| 10 | このサイトについて | 免責事項と、プライバシーポリシー／投稿ガイドライン／富山空港リンク集へのリンク |
| - | フッター | サイト名・非公式表記・© Code for Toyama City・ページ上部へ戻る |

サブページ（`privacy.html` / `guidelines.html` / `links.html`）は共通の `style.css` を読み込み、
ヘッダー・フッターのデザインを継承しています。暫定の連絡窓口として GitHub Issues を案内しています。

### AIおすすめ情報の収集・公開

- 収集元は次の公式サイトです。直近45日以内の情報を取得し、**富山空港に関連する記事だけ**をAIに渡します。
  - 富山空港公式サイト（RSS）
  - とやま観光ナビ（新着情報）
  - 富山県（新着情報）
  - 富山市観光協会（RSS）
  - 富山市（RSS）
  - 砺波市（RSS）
- `scripts/collect-ai-topics.mjs` の `SOURCES` に追加すると、他の市町村・観光協会も対象にできます。HTMLページを追加する場合は、そのページ用のパーサーが必要です。
- 空港関連の判定は「富山空港」「羽田便」「台北便」「空港連絡バス」などのキーワードで行います。小松空港・能登空港など他空港だけの話題は除外します。
- GitHub Actionsが毎日1回（日本時間11時頃）、`tripplanner` と同じ `ASSISTANT_*` 設定でOpenAI互換のChat Completions APIを呼び、見出し・要約候補を生成します。APIへ送るのは選別後の記事名・抜粋・URLだけで、サイト訪問者の情報は送信しません。
- 候補は `js/ai-topics.js` の変更を含む**Pull Request**として作成されます。自動マージ・自動公開はしません。担当者が内容・条件・日付・出典を確認し、PRをマージして初めてカルーセルに表示されます。
- 自動収集を有効にするには、GitHubリポジトリの **Settings → Secrets and variables → Actions** に設定します。
  - Secret `ASSISTANT_API_KEY`（または `OPENCODE_GO_API_KEY`）: AIサービスのAPIキー
  - Variable `ASSISTANT_BASE_URL`: OpenAI互換APIのベースURL。未設定時は `tripplanner/.env.example` と同じ `https://opencode.ai/inference/go/openai/v1`
  - Variable `ASSISTANT_MODEL`: 未設定時は `deepseek-v4.1-flash`
  - Variable `ASSISTANT_TIMEOUT_SEC` / `ASSISTANT_SESSION_HEADER`: 未設定時は `30` / `x-opencode-session`。セッションヘッダー不要のAPIでは `ASSISTANT_SESSION_HEADER=none`
- API設定がない場合は候補生成をスキップします。掲載から45日を過ぎた話題はカルーセルに表示しません。
- 収集結果の確認だけを行う場合: `AI_TOPIC_DRY_RUN=1 node scripts/collect-ai-topics.mjs`（AIには送信せず、抽出された記事を表示）
- `tripplanner/.env.example` はOpenCode Goを例示していますが、コーディングエージェント向けAPIのため、一般公開サイトで使う場合は提供元の利用条件・上限を確認してください。別のOpenAI互換APIへ切り替える場合は、上記のURL・モデル・ヘッダーを設定します。

## 5. 投稿の運用フロー

1. 利用者がサイトの埋め込みGoogleフォームから投稿
2. 管理者がGoogleフォームの「**回答**」タブで内容を確認（[投稿ガイドライン](guidelines.html)基準）
3. 掲載OKのものだけ `js/data.js` の `POSTS` に追記して push（そのまま自動公開はされない設計）

1件の形式（`data.js` 内にテンプレートコメントあり）:

```js
{
  id: 1,                     // 重複しない番号
  title: "投稿タイトル",
  category: "report",        // flight / access / gourmet / souvenir / sightsee / event / tips / report
  date: "2026-07-18",        // 掲載日または情報確認日
  author: "ニックネーム",
  body: "本文",
  image: null,               // 画像URL（null なら絵文字プレースホルダー）
  imageEmoji: "🏔️",
  url: "",                   // 参考URL（空なら非表示）
  helpful: 0,                // 「役に立った」初期値
  sample: false              // true で「サンプル投稿」バッジ表示
}
```

カテゴリーの読み替え: フライト情報→`flight`／空港アクセス→`access`／グルメ→`gourmet`／お土産→`souvenir`／周辺観光→`sightsee`／イベント→`event`／便利情報→`tips`／利用レポート→`report`

## 6. 移動時間・運賃の比較データ

`js/data.js` の `ROUTE_TABS`（各方向10スポット）と `FARES`（6パターン）で管理しています。

- 「東京 → 富山」: 富山県内の観光地へ／「富山 → 東京」: 首都圏のイベント会場・観光スポットへ
- 表示時に **飛行機有利 → 互角 → 新幹線有利** の順へ自動ソート（`main.js` の `sortByAdvantage`）
- 運賃はスポット別ではなく**購入パターン別**（変動が大きいため）。駐車場代の行のみ公式情報ベース（2026年10月31日確認）、他はサンプル表記

**所要時間・金額はサンプル（概算）です。** 定期的に各交通機関の公式情報と照らして見直してください。

## 7. ライブフライトマップの仕組み

Flightradar24は技術的（X-Frame-Options / CSP）にも規約的にも埋め込めないため、
**ADS-Bオープンデータ + Leaflet による自前ライブマップ**を実装しています（すべてAPIキー不要・無料）。

- 地図描画: [Leaflet 1.9.4](https://leafletjs.com/)（unpkg CDN・SRI付き）＋ OpenStreetMapタイル（初期ズーム: 7）
- 機体データ: adsb.fi / adsb.lol はCORS非対応でブラウザから直接叩けないため、**GitHub Actions**（`.github/workflows/update-planes.yml`）が `scripts/fetch-planes.mjs` を実行してサーバー間通信で取得し、`data/planes.json` に保存。`schedule` は5分おきだが、外部cronから1分おきに `workflow_dispatch` も呼んでいる。ブラウザ（`js/main.js`）は同一オリジンのこの静的JSONを60秒おきに読みに行く（`PLANES_DATA_URL`）。取得範囲は空港から半径150NM（約280km）
- 経路判定: **adsbdb.com**（`ROUTE_API`）で便名から出発地・目的地を照会し、**TOY / RJNT 発着とみられる機体を赤色表示**。ポップアップに「HND → TOY」形式で経路も表示
  - 照会は**富山空港に近い機体から優先**、1回の更新につき最大8便・400ms間隔（レート制限への配慮）。結果はセッション内キャッシュ
- 軌跡表示: 富山便と確認できた機体は、**ページを開いてからの飛行位置を赤い破線でつないで表示**（`js/main.js` の `trails`）。**Catmull-Romスプライン**（`splinePoints`、追加ライブラリなしの自前実装）で点列を滑らかな曲線に変換してから描画。ブラウザのメモリ内だけで保持し、保存・永続化はしない。3更新サイクル(約3分)見えなくなった機体の軌跡は自動で消去
- ステータス行: 総機数と「うち富山空港発着（確認分）」を表示。0機のときは「現在、このマップで確認できる富山便はありません」（**断定しない表現**にしている——運航の合間か、受信網の穴か、経路DB未登録かを画面からは区別できないため）
- 更新間隔: データ取得（GitHub Actions）は通常1分おき（`schedule` は5分おき）、ブラウザ側の再読み込みは60秒おき（ページ非表示中はスキップ）
- フォールバック: Leaflet読込失敗→静的OSM iframe／データ取得失敗→地図は残してステータス表示のみ／経路照会失敗→通常色のまま表示

運用上の注意:

- データは有志の受信ネットワーク由来のため**全機が写るとは限りません**（サイト上にも明記済み）
- 富山便は1日数往復（羽田線）のため、**飛んでいない時間帯があるのは正常**です
- `data/planes.json` はGitHub Actionsが自動コミットするため、手動編集しないこと

## 8. 投稿フォームの受け口

### 現在の方式: Googleフォームの公式埋め込み（iframe）

- 回答の確認: Googleフォームの「回答」タブ（スプレッドシート連携も可）
- 質問の変更: Googleフォーム側で編集すれば、サイトは自動的に追従
- 表示の高さ調整: `css/style.css` の `.gform-frame`（PC: 1450px / スマホ: 1600px）
- 画像添付は不可（Googleフォームのファイルアップロードはログイン必須のため）。参考URLでの共有を案内済み

**重要な調査結果（2026年7月実測）**:

- 新しいGoogleフォーム（2026年版UI）は、外部サイトからの `formResponse` への直接POSTを**一切受け付けません**（entryパラメータ方式・セッショントークン付き・GET方式すべてHTTP 400）。ネット上の「自作フォーム→Googleフォーム送信」系の解説は旧仕様です
- 「ファイルのアップロード」質問が1つでもあると**フォーム全体がログイン必須**になります（外部からの匿名回答が不可になる）

### 自作フォームに戻したい場合（Formspree等）

検証・確認画面・二重送信防止・ハニーポット付きの自作フォームが `index.html` に `hidden` で温存してあります。

1. `index.html` の `.gform-wrap` / `.gform-note` と `<form id="post-form">` の `hidden` を入れ替える
2. `js/main.js` の **`submitPost(payload)` の中身だけ**を接続先に書き換える

```js
// Formspree の例
function submitPost(payload) {
  if (payload.honeypot) return Promise.resolve({ ok: true });
  return fetch("https://formspree.io/f/【フォームID】", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(payload)
  }).then(function (res) {
    if (!res.ok) throw new Error("送信失敗");
    return { ok: true, demo: false };
  });
}
```

Supabase接続の場合は `status: "pending"` 列を持つテーブル＋承認済みのみSELECT可のRLSを推奨（承認フローを維持するため）。

## 9. 「役に立った」ボタンの集計

- **現在はローカル動作**: 押した状態は閲覧者のブラウザ（localStorage）に保存。全訪問者の合計は集計されません
- **集計を有効にするには**（Googleスプレッドシート + Apps Script・無料）:
  1. [sheets.new](https://sheets.new) でスプレッドシートを作成
  2. 「拡張機能 → Apps Script」に `gas/helpful-counter.gs` を貼り付けて保存
  3. 「デプロイ → 新しいデプロイ → ウェブアプリ」（実行: 自分／アクセス: **全員**）
  4. 発行された `…/exec` URLを `js/data.js` の `HELPFUL_API` に貼って push
- カウントはシートに `[投稿ID, カウント]` で保存（手動修正・リセット可）。二重カウントはlocalStorageで防止（再押下で-1）
- Apps Scriptのコード修正後は「デプロイを管理 → 新バージョン」で**再デプロイ**が必要

## 10. 運用チェックリスト

- [ ] Googleフォームから試験投稿し「回答」タブに届くか（シークレットウィンドウでログインなしで投稿できるか）
- [ ] Googleフォームの「回答を受付中」がオン、ファイルアップロード質問が無いことを確認
- [ ] Slack招待リンクの有効期限切れに注意（切れたら `index.html` の協力者募集セクションを更新。GitHub Issueへの導線も維持）
- [ ] 移動時間（`ROUTE_TABS`）・運賃（`FARES`）・駐車場情報を定期的に公式情報と照合
- [ ] ANA月次輸送実績（`ANA_TOYAMA_STATS`）を、毎月の公表（対象月の約2ヶ月後の月上旬）に合わせて更新
- [ ] 日帰り出張シミュレーション（index.htmlの`#business`）の便名・時刻を、ダイヤ改正（例年3月末・10月下旬）ごとに[公式時刻表](https://www.toyama-airport.jp/flight/tokyo)と照合
- [ ] 空港の諸元（滑走路・愛称など）を公式サイトの記載と照合
- [ ] `img/` の写真の権利関係を確認（自前撮影またはライセンス確認済みのもののみ）
- [ ] OGP画像（`ogp.png`）を用意する場合は1200×630pxで配置
- [ ] リンク集（`links.html`）のリンク切れチェック
- [ ] 正式版移行時: 各HTMLの「（β版）」表記と `beta-tag` を削除
- [ ] スマホ・タブレット・PCでの表示確認、キーボード操作の確認
- [ ] ブラウザのコンソールにエラーが出ていないことを確認

---

© Code for Toyama City（非公式ファンサイト）
