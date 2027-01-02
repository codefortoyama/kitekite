/* ============================================================
   とやまきてきて空港：モックデータ定義
   - UI（main.js）とデータを分離しています
   - 将来 Supabase / Firebase / API に置き換える場合は
     このファイルの内容を fetch 結果に差し替えるだけで済みます
============================================================ */

/** 富山空港の位置情報（ライブマップの中心に使用） */
const AIRPORT = { name: "富山空港", iata: "TOY", lat: 36.6483, lon: 137.1875 };

/**
 * 富山空港周辺のADS-Bデータ（GitHub Actionsが定期取得して書き出す静的JSON）。
 * 外部API（adsb.fi / adsb.lol）はCORS非対応でブラウザから直接叩けないため、
 * scripts/fetch-planes.mjs がサーバー間通信で取得し、このファイルに保存する。
 */
const PLANES_DATA_URL = "data/planes.json";

/**
 * トップのヒーロー画像候補（Wikimedia Commonsより、富山空港の写真を選定）。
 * ページ表示のたびにランダムで1枚選び、Commons APIから画像URL・撮影者・
 * ライセンスを取得して表示する（js/main.js の initHeroPhoto）。
 * ここには「富山空港カテゴリー」内で内容を確認済みのファイル名だけを追加すること
 * （カテゴリーには無関係な写真も混在しているため、機械的な全件表示はしない）。
 */
const HERO_PHOTOS = [
  "File:Toyama Airport.jpg",
  "File:Toyama Airport Aerial photograph.2009.jpg",
  "File:Toyama Kitokito Airport.jpg",
  "File:Toyama airport as seen from air 20080916.jpg",
  "File:Toyama kitokito airport terminal building.jpg",
  "File:Toyama Airport-富山空港.jpg"
  // File:Toyama Airport 001.jpg は除外：Artistフィールドが長大なユーザープロフィール
  // テンプレートになっており、クレジット表示に不向きなため
];

/**
 * 富山空港発着2路線（東京＝富山・富山＝札幌）の月別旅客輸送実績（直近12ヶ月）。
 * 出典：ANA公式「ANA月次輸送実績 2026年10月」国内線路線別旅客輸送実績
 * （https://www.anahd.co.jp/group/pr/pdf/20261207-2.pdf、2026年12月7日公表）
 * 富山空港の国内定期便は東京線・札幌線ともに全便ANA運航のため、この数値が
 * 国内定期便の利用実績にあたる。yoy=前年比(%)、loadFactor=搭乗率(%)。
 * 国内線路線別の最新公表対象：2026年10月（2026年11月分は未公表）。最終確認日：2027年1月2日
 */
const ANA_TOYAMA_STATS = {
  tokyo: [
    { month: "2025-11", passengers: 22223, yoy: 103.0, loadFactor: 79.9 },
    { month: "2025-12", passengers: 22967, yoy: 122.4, loadFactor: 72.3 },
    { month: "2026-01", passengers: 15623, yoy: 97.3,  loadFactor: 53.8 },
    { month: "2026-02", passengers: 17432, yoy: 133.4, loadFactor: 63.8 },
    { month: "2026-03", passengers: 22612, yoy: 110.3, loadFactor: 67.7 },
    { month: "2026-04", passengers: 21176, yoy: 108.3, loadFactor: 77.2 },
    { month: "2026-05", passengers: 22340, yoy: 104.7, loadFactor: 78.0 },
    { month: "2026-06", passengers: 19885, yoy: 98.8,  loadFactor: 73.1 },
    { month: "2026-07", passengers: 20393, yoy: 101.1, loadFactor: 71.8 },
    { month: "2026-08", passengers: 22737, yoy: 96.7,  loadFactor: 75.6 },
    { month: "2026-09", passengers: 20023, yoy: 97.6, loadFactor: 71.3 },
    { month: "2026-10", passengers: 22344, yoy: 97.5, loadFactor: 78.0 }
  ],
  sapporo: [
    { month: "2025-11", passengers: 7497,  yoy: 113.7, loadFactor: 87.5 },
    { month: "2025-12", passengers: 1813,  yoy: 36.4,  loadFactor: 88.7 },
    { month: "2026-01", passengers: 1170,  yoy: 25.9,  loadFactor: 89.0 },
    { month: "2026-02", passengers: 3575,  yoy: 72.9,  loadFactor: 67.3 },
    { month: "2026-03", passengers: 7924,  yoy: 109.1, loadFactor: 77.0 },
    { month: "2026-04", passengers: 6330,  yoy: 106.7, loadFactor: 63.6 },
    { month: "2026-05", passengers: 7386,  yoy: 92.9,  loadFactor: 71.8 },
    { month: "2026-06", passengers: 6942,  yoy: 83.6,  loadFactor: 69.7 },
    { month: "2026-07", passengers: 7571,  yoy: 87.3,  loadFactor: 73.6 },
    { month: "2026-08", passengers: 8893,  yoy: 79.3,  loadFactor: 86.4 },
    { month: "2026-09", passengers: 8616,  yoy: 86.4, loadFactor: 86.5 },
    { month: "2026-10", passengers: 8525,  yoy: 86.2, loadFactor: 82.8 }
  ]
};

/**
 * 便名から経路（出発地・目的地）を調べるAPI（adsbdb.com・APIキー不要・CORS対応）
 * 富山空港（TOY / RJNT）発着便の判定に使用します
 */
const ROUTE_API = "https://api.adsbdb.com/v0/callsign/";

/**
 * Googleフォーム連携設定
 * ------------------------------------------------------------
 * formId が空文字("")の間はデモモード（実際には送信しない）。
 * 接続するには：
 *   1. Googleフォームを作成（質問の作り方は README.md §9 を参照）
 *   2. フォームの公開URL https://docs.google.com/forms/d/e/【この部分】/viewform
 *      の【この部分】を formId に貼り付ける
 *   3. 「事前入力したURLを取得」で各質問の entry.番号 を調べ、fields に貼り付ける
 * ※ 使わない項目（メール等）は "" のままでOK（送信されません）
 * ------------------------------------------------------------
 */
const GOOGLE_FORM = {
  // 注意: 新しいGoogleフォーム(2026年版)は外部からの直接POSTを受け付けないことを確認済み。
  // 直接POST方式は使用できないため空にしてある（README §9 参照）
  formId: "",
  fields: {
    name: "entry.1139978499",          // 投稿者名
    email: "entry.624071967",          // メールアドレス
    category: "entry.2006458663",      // カテゴリー（選択肢の文言は CATEGORIES の label と一致させること）
    title: "entry.875868549",          // タイトル
    body: "entry.1553291245",          // 本文
    url: "entry.1716255492",           // 参考URL
    confirmedDate: "entry.1493568941", // 情報を確認した日
    agree: "entry.4114057"             // 利用規約への同意（フォーム側の必須質問）
  },
  // 同意質問に送る値（フォーム側の選択肢の文言と一致させること）
  agreeValue: "同意します"
};

/**
 * 「役に立った」集計API（Googleスプレッドシート + Apps Script）
 * ------------------------------------------------------------
 * 空文字("")の間はローカル動作（自分の押下分だけ加算・集計なし）。
 * 有効にする手順は README §10 参照。gas/helpful-counter.gs をApps Scriptに
 * 貼り付けてウェブアプリとしてデプロイし、そのURL（.../exec）をここに貼る。
 * ------------------------------------------------------------
 */
const HELPFUL_API = "";

/** 投稿カテゴリー一覧（id は保存用、label は表示用、color はバッジ配色クラス） */
const CATEGORIES = [
  { id: "flight",   label: "フライト情報" },
  { id: "access",   label: "空港アクセス" },
  { id: "gourmet",  label: "空港グルメ" },
  { id: "souvenir", label: "お土産" },
  { id: "sightsee", label: "周辺観光" },
  { id: "event",    label: "イベント" },
  { id: "tips",     label: "便利情報" },
  { id: "report",   label: "利用レポート" }
];

/**
 * 投稿データ
 * フォームに届いた投稿を確認し、掲載してよいものだけをここに追記してください。
 * 追記する際は下のテンプレートをコピーして使います（id は重複しない番号に）。
 * image: 画像URL（null なら imageEmoji の装飾プレースホルダーを表示）
 *
 * 記入例:
 * {
 *   id: 1,
 *   title: "展望デッキから立山連峰がきれいに見えました",
 *   category: "report",        // CATEGORIES の id（flight / access / gourmet / souvenir / sightsee / event / tips / report）
 *   date: "2026-07-18",        // 掲載日または情報確認日（YYYY-MM-DD）
 *   author: "ニックネーム",
 *   body: "本文をここに。",
 *   image: null,
 *   imageEmoji: "🏔️",
 *   url: "",                   // 参考URL（空なら非表示）
 *   helpful: 0,                // 「役に立った」の初期値
 *   sample: false              // true にすると「サンプル投稿」バッジが付く
 * }
 */
const POSTS = [
{
  id: 1,
  title: "展望デッキから立山連峰がきれいに見えました",
  category: "report",        // CATEGORIES の id（flight / access / gourmet / souvenir / sightsee / event / tips / report）
  date: "2026-07-18",        // 掲載日または情報確認日（YYYY-MM-DD）
  author: "ニックネーム",
  body: "本文をここに。",
  image: null,
  imageEmoji: "🏔️",
  url: "",                   // 参考URL（空なら非表示）
  helpful: 0,                // 「役に立った」の初期値
  sample: true              // true にすると「サンプル投稿」バッジが付く
}

];

/**
 * 移動時間比較データ（2027年1月2日再確認。2026年10月時点の公式時刻表・交通案内を基にした目安）
 * 飛行機は出発空港での手続き45分、到着後の移動15分を加算。鉄道は標準的な乗換時間を加算しています。
 * advantage: "plane"（飛行機が便利） / "train"（新幹線が便利） / "even"（どちらも便利）
 * タブごとに routes を持ちます（東京→富山 / 富山→東京）。
 */
const ROUTE_TABS = [
  {
    id: "to-tokyo",
    label: "富山 → 東京",
    spotHeader: "訪問スポット",
    routes: ROUTES_TO_TOKYO()
  },
  {
    id: "to-toyama",
    label: "東京 → 富山",
    spotHeader: "訪問スポット",
    routes: ROUTES_TO_TOYAMA()
  }
];

/**
 * 運賃比較データ（公式情報を基にした目安）
 * 東京⇔富山間の交通費を「買い方」別に比較します。
 * ANAの金額は2026年11月19日以降購入・2026年10月25日〜2027年3月27日搭乗分の公式運賃表に基づく、
 * 大人1名・エコノミークラス・片道の目安です。運賃は搭乗日・購入時期・空席状況で変動し、旅客施設使用料は別です。
 * 「トクだ値1」「トクだ値14」は2026年9月で発売終了。新幹線の早特商品は設定期間・列車・席数が限定されます。
 * advantage: "plane" / "train" / "even"（時間比較と同じ凡例を使用）
 */
const FARES = [
  {
    pattern: "当日・前日に購入",
    train: "13,180円（紙のきっぷ・普通車指定席・通常期）／12,980円（新幹線eチケット）",
    plane: "ANAシンプル：約11,770〜29,260円／ANAスタンダード：約13,860〜32,450円（1日前の運賃表の範囲）／ANAフレックス：約32,560円（ローシーズン）〜43,230円（ハイシーズン）",
    advantage: "even",
    point: "ANA公式の2026年11月19日以降購入分の運賃表を基にした目安です。シンプル・スタンダードも出発時刻20分前まで購入できる場合があります。対象運賃・空席・支払期限は予約時に確認してください。旅客施設使用料は別途です。"
  },
  {
    pattern: "1〜3週間前に予約",
    train: "13,180円（紙のきっぷ・普通車指定席・通常期）／12,980円（新幹線eチケット）",
    plane: "ANAシンプル・スタンダード：搭乗日・購入時期・空席状況により変動（公式運賃検索で確認）",
    advantage: "even",
    point: "「トクだ値1」「トクだ値14」は2026年9月で発売終了しました。現在は通常の新幹線eチケット運賃を掲載しています。ANA運賃も購入時期・空席状況で変わるため、旅行日を指定してご確認ください。"
  },
  {
    pattern: "28日以上前・早期購入",
    train: "eチケット早特28など：設定時のみ（期間・列車・席数限定）",
    plane: "ANAシンプル：約11,110〜28,050円／ANAスタンダード：約13,090〜31,240円（45日前の運賃設定例）",
    advantage: "even",
    point: "ANAは2026年11月19日以降購入分の公式運賃表にある45日前設定の範囲です。新幹線の早特28商品は通年販売ではなく、設定期間・対象列車・席数が限られます。購入前に各社の最新条件をご確認ください。"
  },
  {
    pattern: "宿泊とセット（パック）",
    train: "JR＋宿泊の旅行商品あり",
    plane: "ANA航空券＋宿泊（ダイナミックパッケージ）あり",
    advantage: "even",
    point: "価格は宿泊日、ホテル、列車・便の空き状況で変動します。泊まりの旅は交通費だけでなく旅行代金の総額で比較を。"
  },
  {
    pattern: "富山発で車を使う場合の駐車場代",
    train: "富山駅周辺は有料（施設ごとの時間料金・最大料金）",
    plane: "無料1,531台／有料111台（24時間最大600円）",
    advantage: "plane",
    point: "富山から自家用車で出発する場合の参考比較です。東京など他の出発地の駐車料金を比べたものではありません。富山空港の有料区画は6時間まで1時間100円、6〜24時間は600円。利用前に公式案内をご確認ください。"
  },
  {
    pattern: "見落としがちな費用",
    train: "東京駅までの交通費／eチケットは都区内制度の対象外",
    plane: "羽田空港までの交通費＋旅客施設使用料（対象の場合）＋富山空港連絡バス470円（片道）",
    advantage: "even",
    point: "新幹線eチケットは紙のきっぷと適用範囲が異なります。飛行機は羽田までの移動費や対象空港の旅客施設使用料に加え、富山駅へ向かう場合は連絡バス代も合計して比較してください。"
  }
];

/** 東京 → 富山方面（往路） */
function ROUTES_TO_TOYAMA() {
  return [
  {
    spot: "富山駅",
    trainRoute: "東京駅 → 北陸新幹線 → 富山駅",
    trainTime: "約2時間10分",
    planeRoute: "羽田空港 →✈ 富山空港 → 連絡バス",
    planeTime: "約2時間25分",
    advantage: "train",
    point: "東京駅から富山駅へ直行するなら新幹線が約15分短め。羽田への近さも含めて選びましょう。"
  },
  {
    spot: "富山城址公園",
    trainRoute: "東京駅 → 富山駅 → 徒歩・市内電車",
    trainTime: "約2時間25分",
    planeRoute: "羽田空港 →✈ 富山空港 → バスで市内へ",
    planeTime: "約2時間40分",
    advantage: "train",
    point: "富山駅経由では新幹線がやや短め。空港から市街地まではバスで約25分です。"
  },
  {
    spot: "富岩運河環水公園",
    trainRoute: "東京駅 → 富山駅 → 徒歩約10分",
    trainTime: "約2時間20分",
    planeRoute: "羽田空港 →✈ 富山空港 → バス → 富山駅 → 徒歩",
    planeTime: "約2時間35分",
    advantage: "train",
    point: "富山駅から歩けるスポットは新幹線が便利。カフェからの運河の眺めが人気。"
  },
  {
    spot: "立山駅（立山黒部アルペンルート起点）",
    trainRoute: "東京駅 → 富山駅 → 富山地方鉄道 → 立山駅",
    trainTime: "約3時間25〜40分",
    planeRoute: "羽田空港 →✈ 富山空港 → レンタカー",
    planeTime: "約2時間50分",
    advantage: "plane",
    point: "空港から立山駅は車で約50分。鉄道は電鉄富山での乗り換え時間により幅があります。"
  },
  {
    spot: "宇奈月温泉",
    trainRoute: "東京駅 → 黒部宇奈月温泉駅 → 富山地方鉄道",
    trainTime: "約2時間55分〜3時間15分",
    planeRoute: "羽田空港 →✈ 富山空港 → レンタカー",
    planeTime: "約3時間20分",
    advantage: "train",
    point: "黒部宇奈月温泉駅からの接続が合えば新幹線が有利。空港から車では約1時間20分です。"
  },
  {
    spot: "高岡駅（高岡大仏・山町筋）",
    trainRoute: "東京駅 → 新高岡駅 → 城端線ほか",
    trainTime: "約2時間35〜50分",
    planeRoute: "羽田空港 →✈ 富山空港 → レンタカー",
    planeTime: "約2時間50分",
    advantage: "even",
    point: "新高岡駅で城端線に乗り換えて高岡駅へ。所要時間は新幹線と在来線の接続により変わるため、利用日の時刻を確認しましょう。"
  },
  {
    spot: "雨晴海岸",
    trainRoute: "東京駅 → 新高岡駅 → 氷見線 雨晴駅",
    trainTime: "約3時間10〜40分",
    planeRoute: "羽田空港 →✈ 富山空港 → レンタカー",
    planeTime: "約3時間",
    advantage: "plane",
    point: "氷見線の接続待ちで所要時間が変わります。レンタカーなら海岸まで動きやすい経路です。"
  },
  {
    spot: "五箇山（合掌造り集落）",
    trainRoute: "東京駅 → 新高岡駅 → 世界遺産バス",
    trainTime: "約3時間45分〜4時間15分",
    planeRoute: "羽田空港 →✈ 富山空港 → レンタカー",
    planeTime: "約3時間10分",
    advantage: "plane",
    point: "空港〜相倉は車で約1時間10分。世界遺産バスは便数と接続時刻を事前に確認してください。"
  },
  {
    spot: "黒部ダム",
    trainRoute: "東京駅 → 富山駅 → アルペンルート乗り継ぎ",
    trainTime: "約6時間〜6時間30分",
    planeRoute: "羽田空港 →✈ 富山空港 → 車で立山駅 → アルペンルート",
    planeTime: "約5時間15〜45分",
    advantage: "plane",
    point: "立山駅〜黒部ダムだけで片道約2時間30分〜3時間が目安。マイカーは立山駅より先へ入れず、冬季は閉鎖されます。"
  },
  {
    spot: "砺波チューリップ公園",
    trainRoute: "東京駅 → 新高岡駅 → 城端線 砺波駅 → 徒歩",
    trainTime: "約3時間10〜35分",
    planeRoute: "羽田空港 →✈ 富山空港 → レンタカー約40分",
    planeTime: "約2時間50分",
    advantage: "plane",
    point: "城端線の接続で時間が変動。空港から車なら約40分を見込みます。"
  }
  ];
}

/** 富山 → 東京方面（首都圏のイベント会場・観光スポットへ） */
function ROUTES_TO_TOKYO() {
  return [
  {
    spot: "東京駅・丸の内",
    trainRoute: "富山駅 → 北陸新幹線 → 東京駅",
    trainTime: "約2時間10分",
    planeRoute: "富山空港 →✈ 羽田空港 → モノレール・京急",
    planeTime: "約2時間35〜40分",
    advantage: "train",
    point: "都心のど真ん中へは乗り換えなしの新幹線が最短。"
  },
  {
    spot: "さいたまスーパーアリーナ",
    trainRoute: "富山駅 → 北陸新幹線 → 大宮駅 → さいたま新都心駅",
    trainTime: "約1時間55分〜2時間5分",
    planeRoute: "富山空港 →✈ 羽田空港 → 電車・バス",
    planeTime: "約3時間20分",
    advantage: "train",
    point: "富山〜大宮は代表列車で約1時間44分。大宮から1駅のため新幹線が明確に有利です。"
  },
  {
    spot: "東京ドーム",
    trainRoute: "富山駅 → 東京駅 → 中央線・三田線ほか 水道橋",
    trainTime: "約2時間30分",
    planeRoute: "富山空港 →✈ 羽田空港 → 電車",
    planeTime: "約3時間",
    advantage: "train",
    point: "東京駅から2駅圏内。野球観戦もライブも新幹線がスムーズ。"
  },
  {
    spot: "渋谷・原宿",
    trainRoute: "富山駅 → 東京駅 → 山手線 渋谷駅",
    trainTime: "約2時間35〜45分",
    planeRoute: "富山空港 →✈ 羽田空港 → リムジンバス・京急",
    planeTime: "約2時間50〜55分",
    advantage: "even",
    point: "羽田から渋谷方面は直行バスもあり、荷物が多い日は飛行機も快適。"
  },
  {
    spot: "東京スカイツリー",
    trainRoute: "富山駅 → 東京駅 → 押上駅",
    trainTime: "約2時間45〜50分",
    planeRoute: "富山空港 →✈ 羽田空港 → 京急・浅草線直通 押上駅",
    planeTime: "約2時間50分",
    advantage: "even",
    point: "羽田からは押上まで乗り換えなしの直通電車があるのが隠れた強み。"
  },
  {
    spot: "東京ビッグサイト",
    trainRoute: "富山駅 → 東京駅 → りんかい線 国際展示場駅",
    trainTime: "約2時間50分〜3時間",
    planeRoute: "富山空港 →✈ 羽田空港 → 直行バス・りんかい線",
    planeTime: "約2時間30〜50分",
    advantage: "plane",
    point: "羽田〜有明・ビッグサイト方面のバスは約20〜40分。道路状況と運行便を確認してください。"
  },
  {
    spot: "お台場（ダイバーシティほか）",
    trainRoute: "富山駅 → 東京駅 → ゆりかもめ・りんかい線",
    trainTime: "約2時間50分〜3時間",
    planeRoute: "富山空港 →✈ 羽田空港 → 直行バス約20分",
    planeTime: "約2時間30〜50分",
    advantage: "plane",
    point: "羽田からお台場方面は直行バスが利用可能。道路状況により所要時間が変わります。"
  },
  {
    spot: "幕張メッセ",
    trainRoute: "富山駅 → 東京駅 → 京葉線 海浜幕張駅",
    trainTime: "約3時間〜3時間10分",
    planeRoute: "富山空港 →✈ 羽田空港 → 高速バス 海浜幕張",
    planeTime: "約2時間50分〜3時間10分",
    advantage: "even",
    point: "羽田から海浜幕張へ直行バスあり。東京駅の京葉線ホームは遠いので注意。"
  },
  {
    spot: "横浜アリーナ（新横浜）",
    trainRoute: "富山駅 → 北陸新幹線 → 東京駅 → 東海道線 → 横浜駅 → 横浜線 新横浜駅",
    trainTime: "約2時間50分〜3時間",
    planeRoute: "富山空港 →✈ 羽田空港 → 直行バス 新横浜",
    planeTime: "約2時間50分〜3時間10分",
    advantage: "even",
    point: "羽田〜新横浜のバスは約40〜60分。渋滞と東京駅での乗換時間により優劣が変わります。"
  },
  {
    spot: "横浜・みなとみらい",
    trainRoute: "富山駅 → 東京駅 → 東海道線 → みなとみらい線",
    trainTime: "約2時間50分〜3時間",
    planeRoute: "富山空港 →✈ 羽田空港 → 京急 横浜駅",
    planeTime: "約2時間40分〜3時間",
    advantage: "even",
    point: "羽田から横浜は約30分、みなとみらい地区は約24〜47分が目安。目的地により差が変わります。"
  }
  ];
}
