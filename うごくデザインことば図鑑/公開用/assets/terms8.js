/* うごくデザインことば図鑑: 第6弾 アプリの画面(iPhoneアプリでよく使う部品 12語)
   app: true の用語は、作り方の手がかりを SwiftUI で書き、AIへの頼み方も SwiftUI 向けにする */
(function () {
  'use strict';
  ZUKAN.SHELVES.push({ id: 's-app', group: 'C', name: 'アプリの画面', desc: 'iPhoneアプリなどでよく使う部品' });
  ZUKAN.GROUPS.forEach(function (g) {
    if (g.id === 'C') g.desc = 'ボタンやメニューなど、Webページやアプリの部品の名前';
  });

  ZUKAN.TERMS = ZUKAN.TERMS.concat([
    {
      id: 't-tabbar', shelf: 's-app', app: true,
      name: 'タブバー', en: 'Tab bar', yomi: 'たぶばー',
      aliases: ['タブ切り替え', '下のメニュー', 'ボトムナビゲーション', 'TabView'],
      desc: 'アプリの画面のいちばん下に並ぶ、画面を切り替えるボタンの列。いつも同じ場所にあるので、どの画面からでも1回で行き来できます。項目は3〜5個がめやすです。',
      web: 'SwiftUIでは <code>TabView</code> の中に <code>Tab("ホーム", systemImage: "house") { ... }</code> を並べます。選んでいるタブは、アクセントカラーで色がつきます。',
      related: ['タブ', 'アイコン', 'グローバルナビ', 'ナビゲーションバー'],
      ask: 'iPhoneアプリの画面の下に、「ホーム」「さがす」「お気に入り」「マイページ」の4つのタブバーを作ってください。タブを押すと画面が切り替わり、選んでいるタブには色がつくようにしてください。',
      hint: 'タブを押すと、画面が切り替わります。'
    },
    {
      id: 't-push', shelf: 's-app', app: true,
      name: '画面遷移', en: 'Push navigation', yomi: 'がめんせんい',
      aliases: ['プッシュ遷移', '次の画面へ', '戻る', 'NavigationStack', 'NavigationLink'],
      desc: 'ある画面から別の画面へ移ること。iPhoneでは、一覧の行を押すと次の画面が右からすべりこみ、左上の「戻る」や、画面の左はしから右へなぞる操作で元にもどります。',
      web: 'SwiftUIでは、画面全体を <code>NavigationStack</code> で包み、行を <code>NavigationLink</code> にします。右からすべりこむ動きと「戻る」ボタンは、自動でついてきます。',
      related: ['ナビゲーションバー', 'トランジション', 'スライドイン', 'シート'],
      ask: 'iPhoneアプリで、動物の名前が並んだ一覧を作ってください。行を押すと、その動物のくわしい画面が右からすべりこんで表示され、「戻る」で一覧にもどれるようにしてください。',
      hint: '行を押すと次の画面へ。左上の「‹ どうぶつ」で戻ります。'
    },
    {
      id: 't-navbar', shelf: 's-app', app: true,
      name: 'ナビゲーションバー', en: 'Navigation bar', yomi: 'なびげーしょんばー',
      aliases: ['ナビバー', '画面のタイトル', '大きいタイトル', 'ラージタイトル', 'navigationTitle'],
      desc: '画面のいちばん上にある、タイトルや「戻る」ボタンが入る帯。iPhoneでは、はじめは大きなタイトルが出ていて、下へスクロールすると小さくなって帯の中におさまります。',
      web: 'SwiftUIでは、<code>NavigationStack</code> の中の画面に <code>.navigationTitle("設定")</code> をつけます。大きいタイトルにするには <code>.navigationBarTitleDisplayMode(.large)</code>。右上のボタンは <code>.toolbar</code> で足します。',
      related: ['ヘッダー', '画面遷移', 'スクロールアニメーション', 'タブバー'],
      ask: 'iPhoneアプリで「設定」という大きなタイトルの画面を作ってください。下へスクロールすると、タイトルが小さくなって画面の上の帯におさまるようにしてください。',
      hint: '見本をタップすると、スクロールしたときの形に変わります。'
    },
    {
      id: 't-sheet', shelf: 's-app', app: true,
      name: 'シート', en: 'Sheet', yomi: 'しーと',
      aliases: ['ハーフモーダル', 'ボトムシート', '下から出てくる画面', 'presentationDetents'],
      desc: '画面の下からせり上がってくる、もう1枚の画面。半分の高さで止めたり、上まで引き上げたりできます。今の画面を残したまま、少しだけ別のことをするときに使います。',
      web: 'SwiftUIでは <code>.sheet(isPresented: $isOpen) { ... }</code> で出します。<code>.presentationDetents([.medium, .large])</code> をつけると、半分と全部の2つの高さで止まります。',
      related: ['モーダル', 'スライドイン', 'オーバーレイ', 'アラート'],
      ask: 'iPhoneアプリで、ボタンを押すと下から画面がせり上がってくるシートを作ってください。はじめは半分の高さで止まり、上に引き上げると全部の高さになるようにしてください。',
      hint: '「くわしく」を押すとシートが出ます。上のつまみを押すと高さが変わり、暗いところを押すと閉じます。'
    },
    {
      id: 't-alert', shelf: 's-app', app: true,
      name: 'アラート', en: 'Alert', yomi: 'あらーと',
      aliases: ['確認ダイアログ', 'ダイアログ', '本当にいいですか', 'alert'],
      desc: '画面のまん中に出てくる、小さな確認の箱。「本当に消しますか?」のように、大事なことを決める前に聞くときに使います。答えるまで、ほかの操作はできません。',
      web: 'SwiftUIでは <code>.alert("この写真を削除しますか?", isPresented: $show) { ... }</code> で出します。消すボタンに <code>role: .destructive</code> をつけると、赤い文字になります。',
      related: ['モーダル', 'トースト', 'エラー', 'シート'],
      ask: 'iPhoneアプリで、「削除」ボタンを押したら「この写真を削除しますか?」というアラートを出してください。ボタンは「キャンセル」と、赤い文字の「削除」の2つにしてください。',
      hint: '「削除」を押すと、確認のアラートが出ます。'
    },
    {
      id: 't-safearea', shelf: 's-app', app: true,
      name: 'セーフエリア', en: 'Safe area', yomi: 'せーふえりあ',
      aliases: ['安全な範囲', '画面のふち', 'カメラの切りかき', 'ホームインジケーター', 'ignoresSafeArea'],
      desc: '画面の中で、カメラの切りかきや角の丸み、下のバーにかくれない、安全に使える範囲。文字やボタンはこの内側に置き、背景の色や写真だけを外側まで広げます。',
      web: 'SwiftUIでは、何もしなければ、文字やボタンは自動でセーフエリアの内側に入ります。背景を画面いっぱいにしたいときは、<code>ZStack</code> のいちばん下に置いた色や画像に <code>.ignoresSafeArea()</code> をつけます。',
      related: ['余白', 'パディングとマージン', 'レスポンシブ', 'ナビゲーションバー'],
      ask: 'iPhoneアプリで、背景のグラデーションは画面いっぱいに広げ、タイトルとボタンはセーフエリアの内側に置いた画面を作ってください。',
      hint: '見本をタップすると、セーフエリアを無視したときと見くらべられます。'
    },
    {
      id: 't-appicon', shelf: 's-app', app: true,
      name: 'アプリアイコン', en: 'App icon', yomi: 'あぷりあいこん',
      aliases: ['アイコン画像', 'ホーム画面のアイコン', 'アプリのマーク', 'AppIcon'],
      desc: 'ホーム画面に並ぶ、アプリの顔になる小さな絵。とても小さく表示されるので、形はシンプルにして、文字はなるべく入れないのがコツです。押すと、アイコンから広がるようにアプリが開きます。',
      web: 'Xcodeの <code>Assets</code> にある <code>AppIcon</code> に、1024×1024ピクセルの正方形の画像を1枚入れます。角はiPhoneが自動で丸めるので、画像は四角いままで大丈夫です。透明な部分は使わないようにします。',
      related: ['アイコン', '角丸', 'バッジ', 'フラットデザイン'],
      ask: '中学生が作る「単語帳アプリ」のアプリアイコンを作ってください。1024×1024の正方形で、小さくしても分かるように、文字は使わずシンプルな形と2〜3色だけにしてください。',
      tail: 'SVGの画像として書いて、そのまま開けば見られるようにしてください。',
      hint: 'オレンジのアイコンを押すと、アプリが開きます。'
    },
    {
      id: 't-swipe', shelf: 's-app', app: true,
      name: 'スワイプ操作', en: 'Swipe actions', yomi: 'すわいぷそうさ',
      aliases: ['スワイプで削除', 'スワイプアクション', '横にすべらせる', 'swipeActions'],
      desc: 'リストの行を指で横にすべらせると、うしろから「削除」などのボタンが出てくるしくみ。画面をすっきりさせたまま、よく使う操作をすぐに呼び出せます。',
      web: 'SwiftUIでは、<code>List</code> の行に <code>.swipeActions { Button("削除", role: .destructive) { ... } }</code> をつけます。右へすべらせたときのボタンは <code>.swipeActions(edge: .leading)</code> で足せます。',
      related: ['テーブル', 'アラート', '押下', 'トランジション'],
      ask: 'iPhoneアプリで、やることリストを作ってください。行を左にスワイプすると赤い「削除」ボタンが出て、押すとその行が消えるようにしてください。',
      hint: '行を左にすべらせてみよう。「削除」を押すと消えます。'
    },
    {
      id: 't-refresh', shelf: 's-app', app: true,
      name: 'プルして更新', en: 'Pull to refresh', yomi: 'ぷるしてこうしん',
      aliases: ['プルトゥリフレッシュ', '引っぱって更新', '下に引いて更新', 'refreshable'],
      desc: 'リストのいちばん上で、画面を下に引っぱってはなすと、くるくる回る印が出て、新しい内容に入れかわるしくみ。更新ボタンを置かなくても、指1本で最新の情報を見られます。',
      web: 'SwiftUIでは、<code>List</code> に <code>.refreshable { await 読みこむ() }</code> をつけるだけで、引っぱる動きと、くるくる回る印がつきます。',
      related: ['ローディング', 'イージング', 'フェードイン', 'スワイプ操作'],
      ask: 'iPhoneアプリで、お知らせの一覧を作ってください。リストを下に引っぱってはなすと、くるくる回る印が出て、1秒後に新しいお知らせがいちばん上に1つ増えるようにしてください。',
      hint: 'リストを下に引っぱって、はなしてみよう(タップでも動きます)。'
    },
    {
      id: 't-segment', shelf: 's-app', app: true,
      name: 'セグメントコントロール', en: 'Segmented control', yomi: 'せぐめんとこんとろーる',
      aliases: ['セグメンテッドコントロール', '切り替えボタン', '見せ方の切り替え', 'Picker'],
      desc: 'となりあったボタンがひとつながりになった、切り替えスイッチ。「日・週・月」のように、同じ内容の見せ方を2〜4つから選ぶときに使います。選んだところへ白い板がすべって動きます。',
      web: 'SwiftUIでは、<code>Picker</code> に <code>.pickerStyle(.segmented)</code> をつけると、この形になります。選んだ値に合わせて、下のグラフや一覧を切り替えます。',
      related: ['タブ', 'トグル', '選択中', 'タブバー'],
      ask: 'iPhoneアプリで、「日」「週」「月」を切り替えるセグメントコントロールを作ってください。切り替えると、下の棒グラフがアニメーションしながら変わるようにしてください。',
      hint: '「日・週・月」を押すと、グラフが変わります。'
    },
    {
      id: 't-dynamictype', shelf: 's-app', app: true,
      name: 'ダイナミックタイプ', en: 'Dynamic Type', yomi: 'だいなみっくたいぷ',
      aliases: ['文字サイズの設定', '文字を大きく', 'アクセシビリティ', '読みやすさ'],
      desc: 'iPhoneの「設定」で選んだ文字の大きさに合わせて、アプリの文字も大きくなったり小さくなったりするしくみ。目が見えにくい人も読みやすくなります。大きくしても、文字がはみ出さないように作るのが大切です。',
      web: 'SwiftUIでは、<code>.font(.body)</code> や <code>.font(.title)</code> のような名前のついた大きさを使えば、設定に合わせて自動で変わります。<code>.font(.system(size: 16))</code> のように数字で決めると変わらないので、気をつけます。',
      related: ['見出しと本文', '行間', 'ウェイト', 'レスポンシブ'],
      control: { prop: '--dt', min: 0.8, max: 1.7, step: 0.05, value: 1, label: '文字の大きさ(設定)', unit: '倍', digits: 1 },
      ask: 'iPhoneアプリで、レシピを読む画面を作ってください。iPhoneの設定で文字を大きくしたら、アプリの文字も大きくなり、はみ出さずに折り返すようにしてください。',
      hint: 'スライダーで、iPhoneの文字の大きさの設定を変えてみよう。見本をタップしても変わります。'
    },
    {
      id: 't-notification', shelf: 's-app', app: true,
      name: '通知', en: 'Notification', yomi: 'つうち',
      aliases: ['プッシュ通知', 'ロック画面のお知らせ', 'バナー通知', 'UserNotifications'],
      desc: 'アプリを開いていないときでも、画面の上やロック画面に届くお知らせ。アプリのアイコンと短い文が出て、押すとそのアプリが開きます。送りすぎると、うるさく感じて通知を切られてしまいます。',
      web: 'SwiftUIのアプリでは <code>UserNotifications</code> を使います。まず <code>requestAuthorization</code> で「通知を送ってもいいですか?」と許可をもらい、時間を決めて届けるなら <code>UNTimeIntervalNotificationTrigger</code> で予約します。サーバーから届ける「プッシュ通知」には、Appleの APNs というしくみを使います。',
      related: ['トースト', 'バッジ', 'スライドイン', 'アプリアイコン'],
      ask: 'iPhoneアプリで、ボタンを押すと5秒後に「明日の朝練は7時から」という通知が届くようにしてください。はじめに、通知を送ってもいいか許可をたずねるようにしてください。',
      hint: '見本をタップすると、新しい通知が届きます。'
    }
  ]);
})();
