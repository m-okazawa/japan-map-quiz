/* -------------------------------------------------------------
 * にほんちずクイズ - Application Logic
 * Interactive Learning & Quiz system using Web Audio & Speech API
 * ------------------------------------------------------------- */

// Dynamic Injection of CSS rule to toggle Rubies (Furigana) smoothly
const rubyStyle = document.createElement('style');
rubyStyle.innerHTML = "body.ruby-off rt { display: none !important; }";
document.head.appendChild(rubyStyle);

// 47 Japanese Prefectures Complete Database for Children
// 小学4年生までに習う漢字はそのまま書き、習わない漢字をふくむ語だけ [漢字|よみ] と書いてふりがなをつける。
const PREFECTURES = {
  "1": { name: "北海道", kana: "ほっかいどう", capital: "札幌", capitalKana: "さっぽろ", region: "hokkaido-tohoku", info: "日本で一番広い所だよ。おいしいじゃがいもやメロン、ソフトクリーム、カニやサケがたくさんとれるよ！" },
  "2": { name: "青森県", kana: "あおもりけん", capital: "青森", capitalKana: "あおもり", region: "hokkaido-tohoku", info: "りんごの[収穫量|しゅうかくりょう]が日本一！夏の大きな「ねぶた祭り」には、たくさんの人が集まるよ。" },
  "3": { name: "岩手県", kana: "いわてけん", capital: "盛岡", capitalKana: "もりおか", region: "hokkaido-tohoku", info: "二番目に広い県だよ。「わんこそば」という、おわんにおそばを次々に入れて食べる名物があるよ。" },
  "4": { name: "宮城県", kana: "みやぎけん", capital: "仙台", capitalKana: "せんだい", region: "hokkaido-tohoku", info: "「ずんだもち」や「牛タン」がおいしいよ。昔の[武士|ぶし]「[伊達政宗|だてまさむね]」が作った[仙台|せんだい]の町が有名だよ。" },
  "5": { name: "秋田県", kana: "あきたけん", capital: "秋田", capitalKana: "あきた", region: "hokkaido-tohoku", info: "おいしいお米「あきたこまち」がとれるよ。もふもふしてかわいい「秋田犬」や、お面をかぶった「なまはげ」が有名だよ。" },
  "6": { name: "山形県", kana: "やまがたけん", capital: "山形", capitalKana: "やまがた", region: "hokkaido-tohoku", info: "果物の「さくらんぼ」の[収穫量|しゅうかくりょう]が日本一！[将棋|しょうぎ]のコマをたくさん作っている町もあるよ。" },
  "7": { name: "福島県", kana: "ふくしまけん", capital: "福島", capitalKana: "ふくしま", region: "hokkaido-tohoku", info: "あまくてジューシーな「モモ」や「ナシ」がたくさんとれるよ。木で作られた赤い牛のおもちゃ「赤べこ」が有名だよ。" },
  "8": { name: "茨城県", kana: "いばらきけん", capital: "水戸", capitalKana: "みと", region: "kanto", info: "ねばねばしておいしい「[納豆|なっとう]」や、あまい「メロン」が有名！[宇宙|うちゅう]について研究する科学の町があるよ。" },
  "9": { name: "栃木県", kana: "とちぎけん", capital: "宇都宮", capitalKana: "うつのみや", region: "kanto", info: "「いちご」の[収穫量|しゅうかくりょう]がずーっと日本一！「[宇都宮|うつのみや]のギョーザ」や、[世界遺産|せかいいさん]の「日光東照宮」が有名だよ。" },
  "10": { name: "群馬県", kana: "ぐんまけん", capital: "前橋", capitalKana: "まえばし", region: "kanto", info: "お[鍋|なべ]に入れるとおいしい「こんにゃく」や「ネギ」がたくさんとれるよ。もくもくと湯気が上がる「[草津温泉|くさつおんせん]」が有名だよ。" },
  "11": { name: "埼玉県", kana: "さいたまけん", capital: "さいたま", capitalKana: "さいたま", region: "kanto", info: "ネギやブロッコリーなどの野菜をたくさん作っているよ。かわいい[駄菓子|だがし]の町や、鉄道の博物館があるよ。" },
  "12": { name: "千葉県", kana: "ちばけん", capital: "千葉", capitalKana: "ちば", region: "kanto", info: "土の中で育つ「落花生（ピーナッツ）」がたくさんとれるよ。大きな飛行場（成田空港）や、有名なテーマパークがあるよ！" },
  "13": { name: "東京都", kana: "とうきょうと", capital: "新宿", capitalKana: "しんじゅく", region: "kanto", info: "日本の首都（[政治|せいじ]や[経済|けいざい]の中心）だよ。たくさんの人がくらしていて、スカイツリーや東京タワーなどの高いビルがいっぱい！" },
  "14": { name: "神奈川県", kana: "かながわけん", capital: "横浜", capitalKana: "よこはま", region: "kanto", info: "大きな船が来る[横浜|よこはま]みなとみらいが有名！昔の[政府|せいふ]があった「[鎌倉|かまくら]」には、大きな[大仏|だいぶつ]さまがいるよ。" },
  "15": { name: "新潟県", kana: "にいがたけん", capital: "新潟", capitalKana: "にいがた", region: "chubu", info: "おいしいお米「コシヒカリ」や、おせんべいが有名！冬にはたくさんの雪がふるので、スキー場がたくさんあるよ。" },
  "16": { name: "富山県", kana: "とやまけん", capital: "富山", capitalKana: "とやま", region: "chubu", info: "周りを高い山にかこまれていて、きれいで冷たい水が流れているよ。「ホタルイカ」や、薬の町として有名だよ。" },
  "17": { name: "石川県", kana: "いしかわけん", capital: "金沢", capitalKana: "かなざわ", region: "chubu", info: "きらきら光る「[金箔|きんぱく]」をたくさん作っているよ。昔ながらの美しい家やお寺が残る[金沢|かなざわ]の町が有名だよ。" },
  "18": { name: "福井県", kana: "ふくいけん", capital: "福井", capitalKana: "ふくい", region: "chubu", info: "たくさんの「[恐竜|きょうりゅう]のほね」が見つかった、[恐竜王国|きょうりゅうおうこく]！きれいな海でとれる「[越前|えちぜん]ガニ」や、メガネのフレーム作りが有名だよ。" },
  "19": { name: "山梨県", kana: "やまなしけん", capital: "甲府", capitalKana: "こうふ", region: "chubu", info: "日本一高い「[富士山|ふじさん]」の北側にあるよ。あまくておいしい「ぶどう」や「もも」の[収穫量|しゅうかくりょう]が日本一！" },
  "20": { name: "長野県", kana: "ながのけん", capital: "長野", capitalKana: "ながの", region: "chubu", info: "周りを高い山にかこまれた、自然がいっぱいの県だよ。赤い「りんご」や、つるつるとおいしい「信州そば」が有名だよ。" },
  "21": { name: "岐阜県", kana: "ぎふけん", capital: "岐阜", capitalKana: "ぎふ", region: "chubu", info: "屋根が三角の形をした昔の家「[白川郷|しらかわごう]」があるよ。きれいな川で魚をとる「[鵜飼|うかい]」も有名！" },
  "22": { name: "静岡県", kana: "しずおかけん", capital: "静岡", capitalKana: "しずおか", region: "chubu", info: "お茶畑の広さが日本一！日本一高い山の「[富士山|ふじさん]」や、おいしい「うなぎ」が有名だよ。" },
  "23": { name: "愛知県", kana: "あいちけん", capital: "名古屋", capitalKana: "なごや", region: "chubu", info: "自動車をたくさん作って世界中に送っているよ。名古屋の「手羽先」や「みそカツ」など、おいしい食べ物がいっぱい！" },
  "24": { name: "三重県", kana: "みえけん", capital: "津", capitalKana: "つ", region: "kinki", info: "昔から神様の場所として大事にされてきた「[伊勢神宮|いせじんぐう]」があるよ。海にもぐって貝をとる「海女さん」が有名！" },
  "25": { name: "滋賀県", kana: "しがけん", capital: "大津", capitalKana: "おおつ", region: "kinki", info: "日本で一番大きな湖「[琵琶湖|びわこ]」が県の真ん中にあるよ！たぬきの焼き物（信楽焼）が有名だよ。" },
  "26": { name: "京都府", kana: "きょうとふ", capital: "京都", capitalKana: "きょうと", region: "kinki", info: "1000年以上昔、日本の中心だった町だよ。[金閣寺|きんかくじ]など、古いお寺や神社がたくさん残っているよ。" },
  "27": { name: "大阪府", kana: "おおさかふ", capital: "大阪", capitalKana: "おおさか", region: "kinki", info: "「たこ焼き」や「お好み焼き」などの[粉|こな]もん文化！おもしろいお笑いや、大きなお城の「大阪城」が有名！" },
  "28": { name: "兵庫県", kana: "ひょうごけん", capital: "神戸", capitalKana: "こうべ", region: "kinki", info: "北の海と南の海、両方に面しているよ。真っ白で美しい「[姫路城|ひめじじょう]」や、オシャレな神戸の港町が有名だよ。" },
  "29": { name: "奈良県", kana: "ならけん", capital: "奈良", capitalKana: "なら", region: "kinki", info: "京都よりさらに昔に日本の中心だった町だよ。東大寺にはとても大きな「[大仏|だいぶつ]さま」がいて、公園にはシカがいっぱい！" },
  "30": { name: "和歌山県", kana: "わかやまけん", capital: "和歌山", capitalKana: "わかやま", region: "kinki", info: "あまくておいしい「みかん」や「うめぼし」がたくさんとれるよ。" },
  "31": { name: "鳥取県", kana: "とっとりけん", capital: "鳥取", capitalKana: "とっとり", region: "chugoku-shikoku", info: "風が作った[砂|すな]のおか「[鳥取砂丘|とっとりさきゅう]」が有名だよ。あまくてシャキシャキした「[二十世紀梨|にじっせいきなし]」がたくさんとれるよ。" },
  "32": { name: "島根県", kana: "しまねけん", capital: "松江", capitalKana: "まつえ", region: "chugoku-shikoku", info: "日本中の神様が集まる「出雲大社」があるよ。きれいな[宍道湖|しんじこ]でとれる「シジミ」という貝が有名！" },
  "33": { name: "岡山県", kana: "おかやまけん", capital: "岡山", capitalKana: "おかやま", region: "chugoku-shikoku", info: "昔話「[桃太郎|ももたろう]」の家があったと言われているよ。あまい「マスカット（ぶどう）」や「[白桃|はくとう]」が有名！" },
  "34": { name: "広島県", kana: "ひろしまけん", capital: "広島", capitalKana: "ひろしま", region: "chugoku-shikoku", info: "海の中に[鳥居|とりい]が立っている「宮島（[厳島神社|いつくしまじんじゃ]）」があるよ。すっぱい「レモン」や、海の「カキ」、お好み焼きが有名だよ。" },
  "35": { name: "山口県", kana: "やまぐちけん", capital: "山口", capitalKana: "やまぐち", region: "chugoku-shikoku", info: "日本の本州の一番西にあるよ。おなかがぷっくりふくらむ高級なお魚の「フグ」が有名だよ。" },
  "36": { name: "徳島県", kana: "とくしまけん", capital: "徳島", capitalKana: "とくしま", region: "chugoku-shikoku", info: "夏に行われる「[阿波|あわ]おどり」というダンスのお祭りが有名だよ！すっぱい果物「すだち」や、あまい「さつまいも」がとれるよ。" },
  "37": { name: "香川県", kana: "かがわけん", capital: "高松", capitalKana: "たかまつ", region: "chugoku-shikoku", info: "日本で一番面積が小さい県だよ。コシが強くておいしい「[讃岐|さぬき]うどん」が有名で、うどん県とも[呼|よ]ばれるよ！" },
  "38": { name: "愛媛県", kana: "えひめけん", capital: "松山", capitalKana: "まつやま", region: "chugoku-shikoku", info: "あまくてジューシーな「みかん」がたくさんとれるよ！日本で一番古いと言われる[温泉|おんせん]「[道後温泉|どうごおんせん]」があるよ。" },
  "39": { name: "高知県", kana: "こうちけん", capital: "高知", capitalKana: "こうち", region: "chugoku-shikoku", info: "海の魚「カツオ」が有名で、わらで周りをあぶって食べる「カツオのたたき」が[絶品|ぜっぴん]！昔のヒーロー「[坂本龍馬|さかもとりょうま]」の生まれた所だよ。" },
  "40": { name: "福岡県", kana: "ふくおかけん", capital: "福岡", capitalKana: "ふくおか", region: "kyushu-okinawa", info: "九州で一番人が多い所だよ。つぶつぶピリ[辛|から]の「明太子」や、温かい「とんこつラーメン」が有名！" },
  "41": { name: "佐賀県", kana: "さがけん", capital: "佐賀", capitalKana: "さが", region: "kyushu-okinawa", info: "昔から[粘土|ねんど]でお皿を作ってきた「有田焼」などの焼き物の町！秋には色とりどりの「気球（バルーン）」が空を[舞|ま]うよ。" },
  "42": { name: "長崎県", kana: "ながさきけん", capital: "長崎", capitalKana: "ながさき", region: "kyushu-okinawa", info: "たくさんの小さな島にかこまれているよ。あまいケーキ「カステラ」や、昔、外国から船がやってきた「出島」が有名だよ。" },
  "43": { name: "熊本県", kana: "くまもとけん", capital: "熊本", capitalKana: "くまもと", region: "kyushu-okinawa", info: "大きな火の山「[阿蘇山|あそさん]」があるよ。赤い「トマト」や大きな「スイカ」、かっこいい「熊本城」が有名だよ。" },
  "44": { name: "大分県", kana: "おおいたけん", capital: "大分", capitalKana: "おおいた", region: "kyushu-okinawa", info: "[温泉|おんせん]のわき出る量が日本一の[温泉県|おんせんけん]！「別府」や「[湯布院|ゆふいん]」など、ブクブクお湯のわく[温泉街|おんせんがい]が有名だよ。" },
  "45": { name: "宮崎県", kana: "みやざきけん", capital: "宮崎", capitalKana: "みやざき", region: "kyushu-okinawa", info: "一年中あたたかくて、ヤシの木がならぶ南の国みたい！あまくて黄色い「マンゴー」や、おいしい「宮崎牛」が有名！" },
  "46": { name: "鹿児島県", kana: "かごしまけん", capital: "鹿児島", capitalKana: "かごしま", region: "kyushu-okinawa", info: "海の中にモクモクとけむりを出す「[桜島|さくらじま]」という火山があるよ！あまい「さつまいも」や、黒ブタのお肉が有名だよ。" },
  "47": { name: "沖縄県", kana: "おきなわけん", capital: "那覇", capitalKana: "なは", region: "kyushu-okinawa", info: "一年中あたたかくて、青い海がとってもきれい！あまい「サトウキビ」や「パイナップル」、[魔除け|まよけ]の「シーサー」が有名！" }
};

// Region Names mapping
const REGIONS = {
  "hokkaido-tohoku": "北海道・東北",
  "kanto": "関東",
  "chubu": "中部",
  "kinki": "関西",
  "chugoku-shikoku": "中国・四国",
  "kyushu-okinawa": "九州・沖縄"
};

// Global App State
const state = {
  mode: 'menu',             // 'menu', 'learn', 'quiz-a', 'quiz-b'
  region: 'all',            // 'all', 'hokkaido-tohoku', ...
  selectedCode: null,       // Code of prefecture currently clicked in learn mode
  isRubyOn: true,           // Furigana ON/OFF
  isSoundOn: true,          // Synth Audio effects
  isVoiceOn: true,          // Speech Synthesis read-out
  
  // Quiz parameters
  quizQueue: [],            // List of codes to ask
  quizCurrentIndex: 0,
  quizCorrectCount: 0,
  quizCurrentTarget: null,   // Target prefecture code for current question
  quizChoices: [],          // 4 codes for Quiz B choices
  
  // Persistence lists (LocalStorage)
  inspectedPrefectures: {}, // { "1": true } — prefectures whose details have been viewed
  learnedPrefectures: {},   // { "1": true, "24": true } — marked via the "おぼえた！" button
  highScores: {},           // { "quiz-a-all": 47, "quiz-b-kanto": 7 } — used for medals
  lastQuizCorrect: 0,       // correct answers in the most recently played quiz
  lastQuizTotal: 0          // number of questions in that quiz
};

// Sound effects synthesizer using Web Audio API
const SoundSynth = {
  ctx: null,
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  
  playCorrect() {
    if (!state.isSoundOn) return;
    this.init();
    
    const now = this.ctx.currentTime;
    // Play a nice sweet arpeggio (C5 -> E5 -> G5 -> C6)
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.08);
      
      gain.gain.setValueAtTime(0.15, now + index * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.3);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now + index * 0.08);
      osc.stop(now + index * 0.08 + 0.35);
    });
  },
  
  playWrong() {
    if (!state.isSoundOn) return;
    this.init();
    
    const now = this.ctx.currentTime;
    // Play a buzzer sound (sawtooth, rapid pitch drop down)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.25);
    
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.25);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.26);
  },
  
  playClear() {
    if (!state.isSoundOn) return;
    this.init();
    
    const now = this.ctx.currentTime;
    // Short triumphant fanfare
    const melody = [
      { f: 523.25, d: 0.12 }, // C5
      { f: 659.25, d: 0.12 }, // E5
      { f: 783.99, d: 0.12 }, // G5
      { f: 1046.50, d: 0.25 } // C6 (long)
    ];
    
    let time = now;
    melody.forEach((note) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, time);
      
      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + note.d);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(time);
      osc.stop(time + note.d + 0.05);

      time += note.d * 0.8;
    });
  },

  // Playful, celebratory jingle for when a child marks a prefecture "おぼえた！"
  playLearned() {
    if (!state.isSoundOn) return;
    this.init();

    const now = this.ctx.currentTime;

    // Bouncy rising major arpeggio (D-G-B-D) with a little hop
    const notes = [
      { f: 587.33,  t: 0.00, d: 0.13 }, // D5
      { f: 783.99,  t: 0.09, d: 0.13 }, // G5
      { f: 987.77,  t: 0.18, d: 0.13 }, // B5
      { f: 1174.66, t: 0.27, d: 0.24 }  // D6 (held)
    ];
    notes.forEach((n) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.22, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.05);
    });

    // Sparkle tail: a few quick twinkly high notes ✨
    const sparkle = [1567.98, 2093.00, 2637.02]; // G6, C7, E7
    sparkle.forEach((f, i) => {
      const t = now + 0.42 + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.13, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }
};

// -------------------------------------------------------------
// よみあげの声 (Web Speech API)
// -------------------------------------------------------------
const VOICE_KEY = 'speech_voice';   // えらんだ声の保存先（空なら おまかせ）
const VOICE_WAIT_MS = 4000;         // オンラインの声がこの時間鳴り出さなければ端末内の声にする
const MALE_VOICE_RE = /\bmale|男性|otoya|ichiro|hattori|daichi|keita|naoki/i;

// 声が自然に聞こえそうな順に点数をつける。
// 名前より先に「自然な音声かどうか」で決める（古い Haruka / Ayumi などは最後）。
function voiceScore(v) {
  const name = v.name || '';
  let score = 0;
  if (/natural|neural/i.test(name)) score = 100;                       // Edge の Nanami など
  else if (/premium|enhanced|プレミアム|拡張/i.test(name)) score = 80;   // Mac / iPhone の高品質版
  else if (/google/i.test(name)) score = 60;                           // Chrome の Google 日本語
  else if (/kyoko|o-?ren|siri/i.test(name)) score = 40;                // Mac / iPhone の標準
  if (/nanami/i.test(name)) score += 5;
  if (MALE_VOICE_RE.test(name)) score -= 10;                           // 同じくらいなら やさしい女性の声
  return score;
}

let jaVoices = [];
let onlineVoiceFailed = false;

function loadVoices() {
  jaVoices = window.speechSynthesis.getVoices()
    .filter(v => /^ja([-_]|$)/i.test(v.lang || ''))
    .sort((a, b) => voiceScore(b) - voiceScore(a));
  renderVoiceSelect();
}

function currentVoice() {
  const offline = onlineVoiceFailed || navigator.onLine === false;
  const local = jaVoices.filter(v => v.localService);
  const usable = offline && local.length ? local : jaVoices;
  const saved = localStorage.getItem(VOICE_KEY);
  return usable.find(v => v.voiceURI === saved) || usable[0] || null;
}

function renderVoiceSelect() {
  const sel = document.getElementById('voice-select');
  if (!sel) return;
  sel.innerHTML = '';
  const add = (value, label) => {
    const o = document.createElement('option');
    o.value = value;
    o.textContent = label;
    sel.appendChild(o);
  };
  add('', jaVoices.length ? `おまかせ（${jaVoices[0].name}）` : '日本語の声が見つかりません');
  jaVoices.forEach(v => add(v.voiceURI, v.name + (v.localService ? '' : '（要ネット接続）')));
  const saved = localStorage.getItem(VOICE_KEY);
  sel.value = jaVoices.some(v => v.voiceURI === saved) ? saved : '';
}

if (window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;   // 声の一覧はあとから届くことがある
}

// 漢字のままだと声が読みまちがえやすい語は、よみのほうを読ませる（長い語から順に置きかえる）
const SPEECH_READINGS = {
  '日本一': 'にほんいち', '日本中': 'にほんじゅう', '日本': 'にほん',
  '秋田犬': 'あきたけん', '富士山': 'ふじさん', '二十世紀梨': 'にじっせいきなし',
  '宮崎牛': 'みやざきぎゅう', '1000年以上': 'せんねんいじょう', '一年中': 'いちねんじゅう',
  '人が多い': 'ひとがおおい', '明太子': 'めんたいこ', '阿蘇山': 'あそさん', '桜島': 'さくらじま',
  'フレーム作り': 'フレームづくり', '海女': 'あま', '茶畑': 'ちゃばたけ', '出雲大社': 'いずもたいしゃ'
};

// 画面用の文を、声で読むための文に直す
function toSpeechText(text) {
  let t = text
    .replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1')   // [漢字|よみ] → 漢字
    .replace(/（[^）]*）/g, '')                  // （ ）の中の補足は読まない
    .replace(/[\s\u3000]+/g, '');               // 文の途中の空白は、声がとぎれる原因になる
  Object.keys(SPEECH_READINGS)
    .sort((a, b) => b.length - a.length)
    .forEach(w => { t = t.split(w).join(SPEECH_READINGS[w]); });
  return t;
}

// Text-to-speech engine using Web Speech API
const VoiceSpeech = {
  current: null,   // 読んでいる途中で破棄されないよう参照を持っておく

  speak(text, onEnd = null) {
    if (!state.isVoiceOn || !window.speechSynthesis) {
      // Voice is off: still fire the callback so quiz flow can proceed
      if (onEnd) onEnd();
      return;
    }

    // Prevent locking on cancel when not speaking
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }

    const voice = currentVoice();
    const online = !!voice && !voice.localService;
    const utterance = new SpeechSynthesisUtterance(toSpeechText(text));
    if (voice) utterance.voice = voice;
    utterance.lang = 'ja-JP';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;   // 高さを変えると、自然な声ほど不自然になる

    let settled = false;
    let watch = null;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(watch);
      if (onEnd) onEnd();
    };
    // オンラインの声が使えないときは、端末内の声で読み直す
    const retryLocal = () => {
      if (settled) return;
      if (this.current !== utterance || !online || onlineVoiceFailed || !jaVoices.some(v => v.localService)) {
        finish();
        return;
      }
      settled = true;
      clearTimeout(watch);
      onlineVoiceFailed = true;
      window.speechSynthesis.cancel();
      this.speak(text, onEnd);
    };

    utterance.onstart = () => clearTimeout(watch);
    utterance.onend = finish;
    // Fire on error too so the quiz never stalls
    utterance.onerror = e => {
      if (e.error === 'canceled' || e.error === 'interrupted' || e.error === 'not-allowed') finish();
      else retryLocal();
    };
    if (online) watch = setTimeout(retryLocal, VOICE_WAIT_MS);

    this.current = utterance;
    window.speechSynthesis.speak(utterance);
  }
};

// Advance to the next quiz question only AFTER the answer has finished being
// spoken (plus a short pause), so the read-out is never cut off mid-sentence.
// Falls back to a fixed minimum delay when voice is off.
function speakThenAdvance(feedbackText, minVisualMs) {
  const minDelay = minVisualMs || 900;
  let done = false;
  const advance = () => {
    if (done) return;
    done = true;
    state.quizCurrentIndex++;
    nextQuizQuestion();
  };

  if (!state.isVoiceOn) {
    setTimeout(advance, minDelay);
    return;
  }

  const started = Date.now();
  const trailingPauseMs = 450; // small breath after the answer before next question
  VoiceSpeech.speak(feedbackText, () => {
    const elapsed = Date.now() - started;
    const wait = Math.max(trailingPauseMs, minDelay - elapsed);
    setTimeout(advance, wait);
  });

  // Safety net: never stall the quiz if the speech 'end' event never fires
  setTimeout(advance, 12000);
}

// -------------------------------------------------------------
// App Initialization & Event Listeners
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  loadSavedState();
  initMapEvents();
  computeRegionBBoxes();
  initUIEvents();
  renderMainMenuStats();
  
  // Show welcome toast to explain voice/speech requirement
  setTimeout(() => {
    showToast("🔊 遊びたいモードのボタンをおしてね！");
  }, 1000);
});

// Load state from local storage
function loadSavedState() {
  const savedInspected = localStorage.getItem('inspected_prefectures');
  if (savedInspected) {
    state.inspectedPrefectures = JSON.parse(savedInspected);
  }

  const savedLearned = localStorage.getItem('learned_prefectures');
  if (savedLearned) {
    state.learnedPrefectures = JSON.parse(savedLearned);
  }
  
  const savedScores = localStorage.getItem('prefectures_high_scores');
  if (savedScores) {
    state.highScores = JSON.parse(savedScores);
  }

  const savedLast = localStorage.getItem('prefectures_last_quiz');
  if (savedLast) {
    const last = JSON.parse(savedLast);
    state.lastQuizCorrect = last.correct || 0;
    state.lastQuizTotal = last.total || 0;
  }
}

// Save state to local storage
function saveState() {
  localStorage.setItem('inspected_prefectures', JSON.stringify(state.inspectedPrefectures));
  localStorage.setItem('learned_prefectures', JSON.stringify(state.learnedPrefectures));
  localStorage.setItem('prefectures_high_scores', JSON.stringify(state.highScores));
  localStorage.setItem('prefectures_last_quiz', JSON.stringify({
    correct: state.lastQuizCorrect,
    total: state.lastQuizTotal
  }));
}

// Remember the result of the quiz the child just played (works even if they
// stop partway) so the menu meter reflects their most recent attempt.
function recordLastQuizResult() {
  if (!state.quizQueue || state.quizQueue.length === 0) return;
  state.lastQuizCorrect = state.quizCorrectCount;
  state.lastQuizTotal = state.quizQueue.length;
  saveState();
}

// -------------------------------------------------------------
// UI Controls & Settings Event Handlers
// -------------------------------------------------------------
function initUIEvents() {
  // Toggle Ruby (Furigana)
  const btnRuby = document.getElementById('btn-toggle-ruby');
  btnRuby.addEventListener('click', () => {
    state.isRubyOn = !state.isRubyOn;
    if (state.isRubyOn) {
      document.body.classList.remove('ruby-off');
      btnRuby.classList.remove('active');
      btnRuby.querySelector('.btn-text').innerText = "ふりがな: ON";
      showToast("✨ ふりがなが ON になったよ！");
    } else {
      document.body.classList.add('ruby-off');
      btnRuby.classList.add('active');
      btnRuby.querySelector('.btn-text').innerText = "ふりがな: OFF";
      showToast("✨ ふりがなが OFF になったよ！");
    }
    // Re-render inspected prefecture sidebar to update text immediately if shown
    if (state.selectedCode && state.mode === 'learn') {
      inspectPrefecture(state.selectedCode);
    }
  });

  // Toggle Sound effects
  const btnSound = document.getElementById('btn-toggle-sound');
  btnSound.addEventListener('click', () => {
    state.isSoundOn = !state.isSoundOn;
    SoundSynth.init(); // Warm up AudioContext on click
    if (state.isSoundOn) {
      btnSound.classList.remove('active');
      btnSound.querySelector('.icon').innerText = "🔊";
      btnSound.querySelector('.btn-text').innerText = "音: ON";
      SoundSynth.playCorrect();
      showToast("🔊 [効果音|こうかおん]が ON になったよ！");
    } else {
      btnSound.classList.add('active');
      btnSound.querySelector('.icon').innerText = "🔇";
      btnSound.querySelector('.btn-text').innerText = "音: OFF";
      showToast("🔇 [効果音|こうかおん]が OFF になったよ。");
    }
  });

  // よみあげの声をえらぶ・ためす
  const testVoice = () => {
    onlineVoiceFailed = false;
    if (!state.isVoiceOn) { showToast("🔇 上の「声」を ON にしてね！"); return; }
    VoiceSpeech.speak("北海道はどこかな？クリックしてね！");
  };
  document.getElementById('voice-select').addEventListener('change', e => {
    localStorage.setItem(VOICE_KEY, e.target.value);
    testVoice();
  });
  document.getElementById('btn-voice-test').addEventListener('click', testVoice);

  // Toggle Voice Read-out
  const btnVoice = document.getElementById('btn-toggle-voice');
  btnVoice.addEventListener('click', () => {
    state.isVoiceOn = !state.isVoiceOn;
    if (state.isVoiceOn) {
      btnVoice.classList.remove('active');
      btnVoice.querySelector('.icon').innerText = "🗣️";
      btnVoice.querySelector('.btn-text').innerText = "声: ON";
      VoiceSpeech.speak("声をオンにしたよ！");
      showToast("🗣️ 読み上げが ON になったよ！");
    } else {
      btnVoice.classList.add('active');
      btnVoice.querySelector('.icon').innerText = "🔇";
      btnVoice.querySelector('.btn-text').innerText = "声: OFF";
      showToast("🔇 読み上げが OFF になったよ。");
    }
  });

  // Mark Learned Checkbox clicked
  const btnMarkLearned = document.getElementById('btn-mark-learned');
  btnMarkLearned.addEventListener('click', () => {
    if (!state.selectedCode) return;
    const code = state.selectedCode;
    const isCurrentlyLearned = !!state.learnedPrefectures[code];
    
    if (isCurrentlyLearned) {
      delete state.learnedPrefectures[code];
      btnMarkLearned.classList.remove('checked');
      btnMarkLearned.querySelector('.checkbox').innerText = "⬜";
      updateMascot('mascot-learn-hint', 'mascot-learn-text', 'normal', "もう一度覚え直そう！💪🐳");
    } else {
      state.learnedPrefectures[code] = true;
      btnMarkLearned.classList.add('checked');
      btnMarkLearned.querySelector('.checkbox').innerText = "✅";
      SoundSynth.playLearned();
      updateMascot('mascot-learn-hint', 'mascot-learn-text', 'success', "覚えたね！すごい！大変よくできました！🎉🐳");
    }
    
    saveState();
    renderMainMenuStats();
  });
}

// Display quick toast notification
function showToast(message) {
  const toast = document.getElementById('sound-toast');
  toast.innerHTML = getRubyHtml(message);
  toast.classList.add('active');
  setTimeout(() => {
    toast.classList.remove('active');
  }, 2200);
}

// -------------------------------------------------------------
// Main Navigation & Modes
// -------------------------------------------------------------
function selectMode(mode) {
  state.mode = mode;
  SoundSynth.init();
  
  // Switch visible screens
  document.getElementById('screen-mode').classList.remove('active');
  document.getElementById('screen-game').classList.add('active');
  
  // Reset region selector on screen change
  document.getElementById('select-region').value = 'all';
  state.region = 'all';

  // Configure sidebar panel based on mode
  document.getElementById('panel-info').classList.remove('active');
  document.getElementById('panel-quiz-choices').classList.remove('active');
  document.getElementById('panel-quiz-result').classList.remove('active');
  document.getElementById('quiz-status-bar').classList.remove('active');

  // Reset inspected class of prefectures
  document.querySelectorAll('.prefecture').forEach(el => el.classList.remove('inspected', 'region-hint'));

  if (mode === 'learn') {
    document.getElementById('panel-info').classList.add('active');
    // Hide specific learning states
    document.querySelector('.info-empty-state').style.display = 'block';
    document.querySelector('.info-content-state').style.display = 'none';
    state.selectedCode = null;
    applyRegionFiltering();
    updateMascot('mascot-learn-empty', null, 'normal', null);
    VoiceSpeech.speak("地図をクリックして、調べてみよう！");
  } else if (mode === 'quiz-a') {
    document.getElementById('quiz-status-bar').classList.add('active');
    updateMascot('mascot-status', null, 'normal', null);
    startQuiz();
  } else if (mode === 'quiz-b') {
    document.getElementById('quiz-status-bar').classList.add('active');
    document.getElementById('panel-quiz-choices').classList.add('active');
    updateMascot('mascot-status', null, 'normal', null);
    updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'normal', "光っている県の名前はなあに？下の4つから選んでね！🐶");
    startQuiz();
  } else if (mode === 'quiz-c') {
    document.getElementById('quiz-status-bar').classList.add('active');
    document.getElementById('panel-quiz-choices').classList.add('active');
    updateMascot('mascot-status', null, 'normal', null);
    updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'normal', "光っている県の[県庁所在地|けんちょうしょざいち]はなあに？下の4つから選んでね！🐳");
    startQuiz();
  }
}

function goBackToMenu() {
  // If we're leaving a quiz (even partway through), remember the score so far
  if (state.mode === 'quiz-a' || state.mode === 'quiz-b' || state.mode === 'quiz-c') {
    recordLastQuizResult();
  }

  state.mode = 'menu';

  // Switch visible screens
  document.getElementById('screen-game').classList.remove('active');
  document.getElementById('screen-capital-study').classList.remove('active');
  document.getElementById('screen-mode').classList.add('active');

  // Clean up any flashing target map animations
  document.querySelectorAll('.prefecture').forEach(el => {
    el.classList.remove('quiz-target', 'correct-blink', 'wrong-blink', 'dimmed', 'inspected', 'region-hint');
  });

  // Mascot reset
  updateMascot('mascot-menu', null, 'happy', null);

  renderMainMenuStats();
}

// -------------------------------------------------------------
// Capital Study page (review prefectures whose capital ≠ name)
// -------------------------------------------------------------
// A prefecture's capital "differs" when it isn't just the name minus its
// 都/道/府/県 suffix (e.g. 愛知県→名古屋, 北海道→札幌, 埼玉県→さいたま).
function stripPrefSuffix(name) {
  return name.replace(/[都道府県]$/, '');
}
function getDifferentCapitals() {
  return Object.keys(PREFECTURES)
    .map(Number).sort((a, b) => a - b).map(String)
    .map(code => Object.assign({ code }, PREFECTURES[code]))
    .filter(p => stripPrefSuffix(p.name) !== p.capital);
}

function renderCapitalStudy() {
  const grid = document.getElementById('capital-study-grid');
  grid.innerHTML = '';
  getDifferentCapitals().forEach(p => {
    const card = document.createElement('div');
    card.className = 'study-card';
    card.innerHTML =
      `<span class="study-pref">${getRubyHtml(p.name, p.kana)}</span>` +
      `<span class="study-arrow">➜</span>` +
      `<span class="study-capital">${getRubyHtml(p.capital, p.capitalKana)}</span>`;
    grid.appendChild(card);
  });
}

// Show the study page (entered from the 県庁所在地 quiz card)
function showCapitalStudy() {
  SoundSynth.init();
  document.getElementById('screen-mode').classList.remove('active');
  document.getElementById('screen-game').classList.remove('active');
  document.getElementById('screen-capital-study').classList.add('active');
  renderCapitalStudy();
  window.scrollTo(0, 0);
  VoiceSpeech.speak("県の名前とちがう、県庁所在地を覚えてね！");
}

// Proceed from the study page into the actual capital quiz
function startCapitalQuiz() {
  document.getElementById('screen-capital-study').classList.remove('active');
  selectMode('quiz-c');
}

// -------------------------------------------------------------
// Interactive SVG Map Configuration
// -------------------------------------------------------------
function initMapEvents() {
  // Remove all <title> tags from the SVG map to prevent browser tooltips (spoiling quizzes)
  document.querySelectorAll('#svg-map-container title').forEach(el => el.remove());

  const prefectures = document.querySelectorAll('.prefecture');
  
  prefectures.forEach((pref) => {
    pref.addEventListener('click', (e) => {
      const code = pref.getAttribute('data-code');
      handlePrefectureClick(code);
    });
  });
}

function handlePrefectureClick(code) {
  if (state.mode === 'learn') {
    inspectPrefecture(code);
  } else if (state.mode === 'quiz-a') {
    submitQuizAClick(code);
  }
}

// Filter which prefectures are clickable/colored based on region
function changeRegion(newRegion) {
  state.region = newRegion;
  
  if (state.mode === 'learn') {
    // Reset inspected state when switching regions
    document.querySelectorAll('.prefecture').forEach(el => el.classList.remove('inspected'));
    document.querySelector('.info-empty-state').style.display = 'block';
    document.querySelector('.info-content-state').style.display = 'none';
    state.selectedCode = null;
    applyRegionFiltering();
  } else {
    // Restart quiz with new region subset
    startQuiz();
  }
}

function applyRegionFiltering() {
  const prefectures = document.querySelectorAll('.prefecture');
  prefectures.forEach((el) => {
    const code = el.getAttribute('data-code');
    const prefInfo = PREFECTURES[code];

    if (state.region === 'all' || prefInfo.region === state.region) {
      el.classList.remove('dimmed');
    } else {
      el.classList.add('dimmed');
    }
  });

  // Zoom the map into the chosen region so it's big & easy to play (esp. on phones)
  setMapViewBox(state.region);
}

// -------------------------------------------------------------
// Map Zoom: focus the SVG viewBox on the selected region
// -------------------------------------------------------------
const FULL_VIEWBOX = '0 0 1000 1000';
const REGION_BBOX = {}; // region -> {minX,minY,maxX,maxY} in viewBox coordinates

// Precompute each region's bounding box (in the SVG's viewBox coordinate space)
// using the map's known transforms, so we can zoom without any layout timing issues.
// We frame each prefecture by its MAIN body (largest shape) only, so far-flung
// islands (Kagoshima's Amami, Tokyo's Izu, …) don't blow the zoom frame wide open.
function computeRegionBBoxes() {
  const A = 1.028807, E = -47.544239, F = -28.806583; // .svg-map outer matrix
  const PX = 6, PY = 18;                               // .prefectures group translate

  const parseTransform = (s) => {
    const mt = /matrix\(([^)]+)\)/.exec(s || '');
    if (mt) return mt[1].trim().split(/[ ,]+/).map(Number);
    const tr = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(s || '');
    const tx = tr ? parseFloat(tr[1]) : 0, ty = tr ? parseFloat(tr[2]) : 0;
    const sc = /scale\(([-\d.]+)\)/.exec(s || '');
    const k = sc ? parseFloat(sc[1]) : 1;
    return [k, 0, 0, k, tx, ty]; // [a,b,c,d,e,f]
  };
  const toViewBox = (x, y, t) => {
    const gx = t[0] * x + t[2] * y + t[4];
    const gy = t[1] * x + t[3] * y + t[5];
    return [A * (gx + PX) + E, A * (gy + PY) + F];
  };
  const toPairs = (nums) => {
    const p = [];
    for (let i = 0; i + 1 < nums.length; i += 2) p.push([parseFloat(nums[i]), parseFloat(nums[i + 1])]);
    return p;
  };
  const polyArea = (pts) => {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      a += pts[i][0] * pts[j][1] - pts[j][0] * pts[i][1];
    }
    return Math.abs(a) / 2;
  };

  document.querySelectorAll('.prefecture').forEach((el) => {
    const code = el.getAttribute('data-code');
    const pref = PREFECTURES[code];
    if (!pref) return;
    const t = parseTransform(el.getAttribute('transform'));

    // Gather candidate shapes: each polygon + each path subpath (split on Z)
    const shapes = [];
    el.querySelectorAll('polygon').forEach(p => {
      const pts = toPairs((p.getAttribute('points') || '').match(/-?\d+\.?\d*/g) || []);
      if (pts.length >= 3) shapes.push(pts);
    });
    el.querySelectorAll('path').forEach(p => {
      (p.getAttribute('d') || '').split(/[Zz]/).forEach(sub => {
        const pts = toPairs(sub.match(/-?\d+\.?\d*/g) || []);
        if (pts.length >= 3) shapes.push(pts);
      });
    });
    if (!shapes.length) return;

    // Keep only the largest shape (the prefecture's main body)
    let big = shapes[0], bigArea = polyArea(shapes[0]);
    for (const s of shapes) {
      const a = polyArea(s);
      if (a > bigArea) { bigArea = a; big = s; }
    }

    const box = REGION_BBOX[pref.region] ||
      (REGION_BBOX[pref.region] = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
    big.forEach(([x, y]) => {
      const [X, Y] = toViewBox(x, y, t);
      if (X < box.minX) box.minX = X;
      if (Y < box.minY) box.minY = Y;
      if (X > box.maxX) box.maxX = X;
      if (Y > box.maxY) box.maxY = Y;
    });
  });
}

// Set the map's viewBox to frame the given region (or the whole country for 'all')
function setMapViewBox(region) {
  const svg = document.querySelector('.geolonia-svg-map');
  if (!svg) return;

  const box = REGION_BBOX[region];
  if (region === 'all' || !box) {
    svg.setAttribute('viewBox', FULL_VIEWBOX);
    return;
  }

  const w = box.maxX - box.minX;
  const h = box.maxY - box.minY;
  const pad = Math.max(w, h) * 0.12 + 12; // breathing room around the region
  // Use a square viewBox so the region is centered & fills the (square-ish) map area
  const size = Math.max(w, h) + pad * 2;

  // Some regions are geographically spread out (Kyushu + far-away Okinawa) so a
  // "zoom" would actually be wider than the whole country — just show it all then.
  if (size >= 850) {
    svg.setAttribute('viewBox', FULL_VIEWBOX);
    return;
  }

  const x = box.minX - (size - w) / 2;
  const y = box.minY - (size - h) / 2;
  svg.setAttribute('viewBox', `${x} ${y} ${size} ${size}`);
}

// -------------------------------------------------------------
// Learn Mode Details Engine
// -------------------------------------------------------------
function inspectPrefecture(code) {
  state.selectedCode = code;

  // Count this prefecture toward "しらべた数" the first time its details are viewed
  if (!state.inspectedPrefectures[code]) {
    state.inspectedPrefectures[code] = true;
    saveState();
  }

  // Toggle inspected visual outline class on map SVG
  document.querySelectorAll('.prefecture').forEach(el => {
    if (el.getAttribute('data-code') === code) {
      el.classList.add('inspected');
    } else {
      el.classList.remove('inspected');
    }
  });

  // Switch display container inside learning sidebar
  document.querySelector('.info-empty-state').style.display = 'none';
  document.querySelector('.info-content-state').style.display = 'block';

  const pref = PREFECTURES[code];
  const regionName = REGIONS[pref.region];

  // Populate data using ruby HTML helper for child-friendly Furigana
  document.getElementById('info-prefecture-region').innerHTML = getRubyHtml(regionName);
  document.getElementById('info-prefecture-name').innerHTML = getRubyHtml(pref.name, pref.kana);
  document.getElementById('info-prefecture-capital').innerHTML = getRubyHtml(pref.capital, pref.capitalKana);
  document.getElementById('info-prefecture-desc').innerHTML = getRubyHtml(pref.info);

  // Configure Mark Learned button state
  const btnMark = document.getElementById('btn-mark-learned');
  if (state.learnedPrefectures[code]) {
    btnMark.classList.add('checked');
    btnMark.querySelector('.checkbox').innerText = "✅";
  } else {
    btnMark.classList.remove('checked');
    btnMark.querySelector('.checkbox').innerText = "⬜";
  }

  // Voice Speech: Read prefecture name & fun fact
  // Split fact to read nicely
  VoiceSpeech.speak(`${pref.name}。${pref.info}`);

  // Update learn mode mascot hint
  updateMascot('mascot-learn-hint', 'mascot-learn-text', 'normal', `「${pref.name}」について覚えよう！覚えたらボタンをおしてね！🐳`);
}

// 小学1〜4年生で習う漢字（2020年度からの学年別漢字配当表。都道府県名の漢字は4年生までにすべて習う）
const LEARNED_KANJI = new Set(
  '一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六' +
  '引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少' +
  '場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話' +
  '悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州' +
  '拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆' +
  '氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和' +
  '愛案以衣位茨印英栄媛塩岡億加果貨課芽賀改械害街各覚潟完官管関観願岐希季旗器機議求泣給挙漁共協鏡競極熊訓軍郡群径景芸欠結建健験固功好香候康佐差菜最埼材崎昨札刷察参' +
  '産散残氏司試児治滋辞鹿失借種周祝順初松笑唱焼照城縄臣信井成省清静席積折節説浅戦選然争倉巣束側続卒孫帯隊達単置仲沖兆低底的典伝徒努灯働特徳栃奈梨熱念敗梅博阪飯飛必' +
  '票標不夫付府阜富副兵別辺変便包法望牧末満未民無約勇要養浴利陸良料量輪類令冷例連老労録'
);

// 4年生までに習わない漢字がふくまれているか
function hasUnlearnedKanji(text) {
  return Array.from(text).some(c => /[一-龥]/.test(c) && !LEARNED_KANJI.has(c));
}

// ふりがなをつけた HTML を返す。
// ・よみ を渡したとき … 習わない漢字をふくむ語だけ、全体にふりがなをつける
// ・文だけ渡したとき … [漢字|よみ] と書いた語にふりがなをつける
function getRubyHtml(text, kana = null) {
  if (kana) {
    return hasUnlearnedKanji(text) ? `<ruby>${text}<rt>${kana}</rt></ruby>` : text;
  }
  return text.replace(/\[([^|\]]+)\|([^\]]+)\]/g, '<ruby>$1<rt>$2</rt></ruby>');
}

// Helper to update the mascot's bubble text.
// The mascot is a single picture (images/shachi2.png), so emotion does not change it.
function updateMascot(mascotId, bubbleId, emotion, text) {
  const bubbleEl = document.getElementById(bubbleId);
  if (bubbleEl && text) {
    bubbleEl.innerHTML = getRubyHtml(text);
  }
}

// -------------------------------------------------------------
// Quiz Engine (Common for A & B)
// -------------------------------------------------------------
function startQuiz() {
  // Collect prefecture codes belonging to current selected region
  let codes = [];
  Object.keys(PREFECTURES).forEach((code) => {
    if (state.region === 'all' || PREFECTURES[code].region === state.region) {
      codes.push(code);
    }
  });

  // Shuffle codes using Fisher-Yates shuffle algorithm
  for (let i = codes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [codes[i], codes[j]] = [codes[j], codes[i]];
  }

  state.quizQueue = codes;
  state.quizCurrentIndex = 0;
  state.quizCorrectCount = 0;

  // Render elements in sidebar
  document.getElementById('panel-quiz-result').classList.remove('active');
  if (state.mode === 'quiz-b') {
    document.getElementById('panel-quiz-choices').classList.add('active');
  }

  // De-highlight map
  document.querySelectorAll('.prefecture').forEach(el => {
    el.classList.remove('quiz-target', 'correct-blink', 'wrong-blink', 'dimmed', 'inspected', 'region-hint');
  });

  // Apply dimmed filter to non-participating prefectures
  applyRegionFiltering();

  nextQuizQuestion();
}

function nextQuizQuestion() {
  if (state.quizCurrentIndex >= state.quizQueue.length) {
    finishQuiz();
    return;
  }

  state.quizCurrentTarget = state.quizQueue[state.quizCurrentIndex];
  const targetPref = PREFECTURES[state.quizCurrentTarget];

  // Reset animations on map path groups
  document.querySelectorAll('.prefecture').forEach(el => {
    el.classList.remove('quiz-target', 'correct-blink', 'wrong-blink', 'region-hint');
  });

  // Update Status Bar info
  document.getElementById('quiz-score-correct').innerText = state.quizCorrectCount;
  document.getElementById('quiz-total-questions').innerText = state.quizQueue.length;
  
  const percentage = (state.quizCurrentIndex / state.quizQueue.length) * 100;
  document.getElementById('quiz-progress-fill').style.width = `${percentage}%`;

  if (state.mode === 'quiz-a') {
    // Mode A: Click target on Map
    const textHtml = `「${getRubyHtml(targetPref.name, targetPref.kana)}」はどこかな？地図の上をタップしてね！`;
    document.getElementById('quiz-question-text').innerHTML = textHtml;
    
    // Mascot update
    updateMascot('mascot-status', null, 'normal', null);
    
    // Voice prompt
    VoiceSpeech.speak(`${targetPref.name}はどこかな？クリックしてね！`);
  } 
  else if (state.mode === 'quiz-b') {
    // Mode B: Select 4 multiple choices
    const textHtml = "光っている県の名前はなあに？";
    document.getElementById('quiz-question-text').innerHTML = textHtml;

    // Highlight target on map
    const targetEl = document.querySelector(`.prefecture[data-code="${state.quizCurrentTarget}"]`);
    if (targetEl) {
      targetEl.classList.add('quiz-target');
    }

    generateChoices();
    renderChoices();
    
    // Mascot update
    updateMascot('mascot-status', null, 'normal', null);
    updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'normal', "光っている県の名前はなあに？<br>下の4つから選んでね！🐳");
    
    // Voice prompt
    VoiceSpeech.speak("光っている県はなんという名前かな？選んでね！");
  }
  else if (state.mode === 'quiz-c') {
    // Mode C: Select 4 multiple choices for capital city
    const textHtml = getRubyHtml("光っている県の[県庁所在地|けんちょうしょざいち]はなあに？");
    document.getElementById('quiz-question-text').innerHTML = textHtml;

    // Highlight target on map
    const targetEl = document.querySelector(`.prefecture[data-code="${state.quizCurrentTarget}"]`);
    if (targetEl) {
      targetEl.classList.add('quiz-target');
    }

    generateChoices();
    renderChoices();
    
    // Mascot update
    updateMascot('mascot-status', null, 'normal', null);
    updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'normal', "光っている県の[県庁所在地|けんちょうしょざいち]はなあに？<br>下の4つから選んでね！🐳");
    
    // Voice prompt
    VoiceSpeech.speak("光っている県の県庁所在地はなんという名前かな？選んでね！");
  }
}

// Generate multiple choices for Mode B
function generateChoices() {
  const correctCode = state.quizCurrentTarget;
  
  // Gather other dummy candidate codes in the same region, if not enough fallback to all Japan
  let regionPool = Object.keys(PREFECTURES).filter(code => 
    code !== correctCode && 
    (PREFECTURES[code].region === PREFECTURES[correctCode].region)
  );

  if (regionPool.length < 3) {
    regionPool = Object.keys(PREFECTURES).filter(code => code !== correctCode);
  }

  // Shuffle pool and slice 3
  for (let i = regionPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [regionPool[i], regionPool[j]] = [regionPool[j], regionPool[i]];
  }
  
  const dummies = regionPool.slice(0, 3);
  
  // Merge and shuffle correct code + dummies
  let choices = [correctCode, ...dummies];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }

  state.quizChoices = choices;
}

// Render choices in B Panel
function renderChoices() {
  const buttons = document.querySelectorAll('.choice-btn');
  buttons.forEach((btn, index) => {
    btn.className = "choice-btn"; // Reset status colors
    btn.disabled = false;
    
    const code = state.quizChoices[index];
    const pref = PREFECTURES[code];
    if (state.mode === 'quiz-c') {
      btn.innerHTML = getRubyHtml(pref.capital, pref.capitalKana);
    } else {
      btn.innerHTML = getRubyHtml(pref.name, pref.kana);
    }
  });
}

// -------------------------------------------------------------
// Quiz Action Submissions & Judgements
// -------------------------------------------------------------

// Mode A Click Judgement
function submitQuizAClick(clickedCode) {
  const targetCode = state.quizCurrentTarget;
  const targetEl = document.querySelector(`.prefecture[data-code="${clickedCode}"]`);
  
  if (clickedCode === targetCode) {
    // CORRECT!
    SoundSynth.playCorrect();
    state.quizCorrectCount++;

    // Mascot update
    updateMascot('mascot-status', null, 'success', null);

    // Clear any region hint that was shown after a previous wrong guess
    clearRegionHint();

    if (targetEl) {
      targetEl.classList.add('correct-blink');
    }

    // Announce the answer, then move on only once it has finished speaking
    const targetPref = PREFECTURES[targetCode];
    speakThenAdvance(`正解！ここが${targetPref.name}だよ！`, 900);
  } else {
    // WRONG!
    SoundSynth.playWrong();

    // Mascot update
    updateMascot('mascot-status', null, 'sad', null);

    if (targetEl) {
      targetEl.classList.add('wrong-blink');
      setTimeout(() => {
        targetEl.classList.remove('wrong-blink');
      }, 500);
    }

    // Tell the child which prefecture they actually clicked, then give a hint
    const targetPref = PREFECTURES[targetCode];
    const clickedPref = PREFECTURES[clickedCode];
    const hintRegion = REGIONS[targetPref.region];

    // Visual hint: outline & glow the whole region the answer belongs to
    highlightRegionHint(targetPref.region);

    // Also show the region hint in the question text for kids who can read
    const questionEl = document.getElementById('quiz-question-text');
    questionEl.innerHTML = `「${getRubyHtml(targetPref.name, targetPref.kana)}」はどこかな？` +
      `<br><span class="quiz-hint">💡 ヒント：<b>${hintRegion}</b>地方をさがしてね！</span>`;

    VoiceSpeech.speak(`ちがうよ！そこは${clickedPref.name}だよ。${targetPref.name}は、${hintRegion}地方にあるよ！さがしてみてね！`);
  }
}

// Outline every prefecture in the given region as a visual hint on the map
function highlightRegionHint(region) {
  document.querySelectorAll('.prefecture').forEach(el => {
    const code = el.getAttribute('data-code');
    const pref = PREFECTURES[code];
    if (pref && pref.region === region) {
      el.classList.add('region-hint');
    } else {
      el.classList.remove('region-hint');
    }
  });
}

// Remove the region hint outline from the whole map
function clearRegionHint() {
  document.querySelectorAll('.prefecture.region-hint').forEach(el => {
    el.classList.remove('region-hint');
  });
}

// Mode B/C Multiple Choice Judgement
function submitChoice(choiceIndex) {
  const selectedCode = state.quizChoices[choiceIndex];
  const targetCode = state.quizCurrentTarget;
  const targetPref = PREFECTURES[targetCode];
  
  const buttons = document.querySelectorAll('.choice-btn');
  buttons.forEach(btn => btn.disabled = true); // Disable after clicking

  if (selectedCode === targetCode) {
    // CORRECT!
    SoundSynth.playCorrect();
    state.quizCorrectCount++;
    
    // Mascot update
    updateMascot('mascot-status', null, 'success', null);
    let feedbackVoice;
    if (state.mode === 'quiz-c') {
      updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'success', `[正解|せいかい]！${targetPref.name}の[県庁所在地|けんちょうしょざいち]は「${getRubyHtml(targetPref.capital, targetPref.capitalKana)}」だよ！🎉`);
      feedbackVoice = `正解！${targetPref.name}の県庁所在地は${targetPref.capital}だよ！`;
    } else {
      updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'success', "[正解|せいかい]！やったね！[大正解|だいせいかい]だよ！🎉");
      feedbackVoice = `正解！やったね！ここは${targetPref.name}だよ！`;
    }

    buttons[choiceIndex].classList.add('correct');

    const targetEl = document.querySelector(`.prefecture[data-code="${targetCode}"]`);
    if (targetEl) {
      targetEl.classList.remove('quiz-target');
      targetEl.classList.add('correct-blink');
    }

    // Wait until the whole answer has been spoken before the next question
    speakThenAdvance(feedbackVoice, 1200);
  } else {
    // WRONG!
    SoundSynth.playWrong();
    
    // Mascot update
    updateMascot('mascot-status', null, 'sad', null);
    let feedbackVoice;
    if (state.mode === 'quiz-c') {
      updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'sad', `残念！[正解|せいかい]は「${getRubyHtml(targetPref.capital, targetPref.capitalKana)}」だよ。どんまい！🐳`);
      feedbackVoice = `残念！${targetPref.name}の県庁所在地は${targetPref.capital}だよ！`;
    } else {
      updateMascot('mascot-quiz-b', 'mascot-quiz-b-text', 'sad', `残念！[正解|せいかい]は「${targetPref.name}」だよ。どんまい！🐳`);
      feedbackVoice = `残念！正解は${targetPref.name}だよ！`;
    }

    buttons[choiceIndex].classList.add('wrong');
    // Highlight correct button so child learns
    const correctIndex = state.quizChoices.indexOf(targetCode);
    buttons[correctIndex].classList.add('correct');

    const targetEl = document.querySelector(`.prefecture[data-code="${targetCode}"]`);
    if (targetEl) {
      targetEl.classList.remove('quiz-target');
      targetEl.classList.add('wrong-blink');
    }

    // Give the child time to hear the full answer before moving on
    speakThenAdvance(feedbackVoice, 2200);
  }
}

// -------------------------------------------------------------
// Quiz Finish & Celebration Confetti
// -------------------------------------------------------------
function finishQuiz() {
  // Update progress bar to full 100%
  document.getElementById('quiz-progress-fill').style.width = `100%`;
  
  // Sound clear tune
  SoundSynth.playClear();

  // Hide sidebars and display result panel
  document.getElementById('panel-quiz-choices').classList.remove('active');
  document.getElementById('panel-quiz-result').classList.add('active');

  const scoreText = `${state.quizCorrectCount} / ${state.quizQueue.length}`;
  document.getElementById('quiz-result-score').innerText = scoreText;

  // Formulate success feedback message
  let title = "大変よくできました！";
  let message = "次は[全問正解|ぜんもんせいかい]を目指してがんばろう！";
  let showMedal = false;
  let medalEmoji = "⭐";

  const successRatio = state.quizCorrectCount / state.quizQueue.length;

  if (state.quizCorrectCount === state.quizQueue.length) {
    title = "🎉 パーフェクト！";
    message = "すごい！キミは完ぺきな地図マスターだ！";
    showMedal = true;
    
    // Unblock Medal Stamp rewards based on region
    const medalKey = `medal-${state.region}`;
    state.highScores[medalKey] = true;
    
    // Choose appropriate medal emoji
    const medalEmojis = {
      "all": "👑",
      "hokkaido-tohoku": "🌸",
      "kanto": "⭐",
      "chubu": "🌳",
      "kinki": "🏮",
      "chugoku-shikoku": "🍊",
      "kyushu-okinawa": "🌺"
    };
    medalEmoji = medalEmojis[state.region] || "🏅";
  } else if (successRatio >= 0.8) {
    title = "✨ おしい！あと少し！";
    message = "とってもすごいね！あとちょっとでパーフェクト！";
  } else if (successRatio >= 0.5) {
    title = "👍 がんばったね！";
    message = "ナイスファイト！たくさんくり返し遊んで覚えよう！";
  }

  document.getElementById('quiz-result-title').innerHTML = getRubyHtml(title);
  document.getElementById('quiz-result-message').innerHTML = getRubyHtml(message);

  // Mascot finish quiz update
  let mascotText = "おつかれさま！がんばったね！🐳✨";
  let mascotEmotion = 'happy';
  
  if (state.quizCorrectCount === state.quizQueue.length) {
    mascotText = "パーフェクト！すごい！キミは完ぺきな地図マスターだ！👑🐳✨";
    mascotEmotion = 'success';
  } else if (successRatio >= 0.8) {
    mascotText = "あと少しでパーフェクト！とってもおしかったね！次もがんばろう！🐳✨";
    mascotEmotion = 'success';
  } else if (successRatio >= 0.5) {
    mascotText = "半分[正解|せいかい]！がんばったね！何度も遊んで覚えよう！🐳👍";
    mascotEmotion = 'happy';
  } else {
    mascotText = "どんまい！ぼくといっしょに少しずつ覚えていこうね！🐳🌊";
    mascotEmotion = 'sad';
  }

  updateMascot('mascot-result', 'mascot-result-text', mascotEmotion, mascotText);

  // Render Gold Reward Stamp clear animation if perfect score achieved
  const rewardEl = document.getElementById('quiz-medal-reward');
  if (showMedal) {
    rewardEl.innerText = medalEmoji;
    rewardEl.style.display = 'flex';
    VoiceSpeech.speak("パーフェクト！すごいね！合格メダルをプレゼント！");
    triggerConfetti();
  } else {
    rewardEl.style.display = 'none';
    VoiceSpeech.speak(`${state.quizQueue.length}問中、${state.quizCorrectCount}問正解！がんばったね！`);
  }

  // Update HighScore metrics (used for unlocking region medals on a perfect run)
  const scoreKey = `${state.mode}-${state.region}`;
  const currentHighScore = state.highScores[scoreKey] || 0;
  if (state.quizCorrectCount > currentHighScore) {
    state.highScores[scoreKey] = state.quizCorrectCount;
  }

  // Remember this finished quiz for the menu's "せいかい数" meter
  state.lastQuizCorrect = state.quizCorrectCount;
  state.lastQuizTotal = state.quizQueue.length;

  saveState();
}

function restartQuiz() {
  startQuiz();
}

// -------------------------------------------------------------
// Main Screen Statistics & Medals Renderer
// -------------------------------------------------------------
function renderMainMenuStats() {
  // "しらべた数": prefectures whose details have been viewed at least once
  const inspectedCount = Object.keys(state.inspectedPrefectures).length;
  document.getElementById('stat-learned-count').innerText = `${inspectedCount} / 47`;

  // Show the result of the most recently played quiz (correct / questions)
  const lastEl = document.getElementById('stat-high-score');
  if (state.lastQuizTotal > 0) {
    lastEl.innerText = `${state.lastQuizCorrect} / ${state.lastQuizTotal}`;
  } else {
    lastEl.innerText = 'まだ';
  }

  // Render clear medal stamps cabinet
  const cabinet = document.getElementById('medal-cabinet');
  cabinet.innerHTML = ''; // Reset

  const medalConfigs = [
    { key: 'medal-all', name: '全国', emoji: '👑' },
    { key: 'medal-hokkaido-tohoku', name: '北海道・東北', label: '北海道・<br>東北', emoji: '🌸' },
    { key: 'medal-kanto', name: '関東', emoji: '⭐' },
    { key: 'medal-chubu', name: '中部', emoji: '🌳' },
    { key: 'medal-kinki', name: '関西', emoji: '🏯' },
    { key: 'medal-chugoku-shikoku', name: '中国・四国', label: '中国・<br>四国', emoji: '🍊' },
    { key: 'medal-kyushu-okinawa', name: '九州・沖縄', label: '九州・<br>沖縄', emoji: '🌺' }
  ];

  medalConfigs.forEach((cfg) => {
    const isUnlocked = !!state.highScores[cfg.key];

    // Each medal is a column: the circle on top, a readable name label below.
    const item = document.createElement('div');
    item.className = 'medal-item';
    // Full explanation on hover (kept accessible, no longer overlapping visually)
    item.title = isUnlocked ? `クリア！「${cfg.name}」` : `${cfg.name}のクイズで満点を取るともらえるよ！`;

    const medalEl = document.createElement('div');
    medalEl.className = `medal ${isUnlocked ? 'active' : ''}`;
    medalEl.innerText = isUnlocked ? cfg.emoji : '🔒';

    const label = document.createElement('span');
    label.className = `medal-label ${isUnlocked ? 'unlocked' : ''}`;
    label.innerHTML = cfg.label || cfg.name;

    item.appendChild(medalEl);
    item.appendChild(label);
    cabinet.appendChild(item);
  });
}

// -------------------------------------------------------------
// Celebration Confetti (Self-Contained Canvas Particles)
// -------------------------------------------------------------
let confettiInterval = null;
function triggerConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.style.display = 'block';

  // Make canvas cover viewport
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const colors = ['#f43f5e', '#3b82f6', '#10b981', '#fbbf24', '#a855f7', '#ec4899'];
  const particles = [];
  const particleCount = 100;

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * -height - 20,
      size: Math.random() * 8 + 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 5 + 4,
      rotation: Math.random() * 360,
      rotationSpeed: Math.random() * 4 - 2,
      oscillation: Math.random() * 3,
      oscillationSpeed: Math.random() * 0.05 + 0.02,
      angle: Math.random() * Math.PI
    });
  }

  let animationFrameId;
  const startTime = Date.now();

  function animate() {
    ctx.clearRect(0, 0, width, height);
    
    let activeParticles = 0;
    
    particles.forEach((p) => {
      p.y += p.speed;
      p.angle += p.oscillationSpeed;
      p.x += Math.sin(p.angle) * p.oscillation;
      p.rotation += p.rotationSpeed;

      // Draw particle as a cute rotated square or circle
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();

      if (p.y < height + 20) {
        activeParticles++;
      } else if (Date.now() - startTime < 4000) {
        // Recycle particles for 4 seconds
        p.y = -20;
        p.x = Math.random() * width;
        activeParticles++;
      }
    });

    if (activeParticles > 0) {
      animationFrameId = requestAnimationFrame(animate);
    } else {
      canvas.style.display = 'none';
      cancelAnimationFrame(animationFrameId);
    }
  }

  animate();
}


