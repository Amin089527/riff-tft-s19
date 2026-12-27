const CHAMPS = [
  {
    "name": "伊莉絲",
    "cost": 1,
    "traits": [
      "Ionic Spark",
      "主唱"
    ],
    "role": "魔攻坦克",
    "mana": "60/120",
    "hp": "700",
    "range": 1,
    "unlock": "",
    "en": "Elise",
    "skill": "變身後會增加血量，並朝本回合傷害最高的敵人吐網，暈住第一個碰到的目標。後續施放也會回血。",
    "minLevel": 1,
    "key": "DA_Elise19",
    "spell": "Cocoon"
  },
  {
    "name": "吶兒",
    "cost": 1,
    "traits": [
      "殺五社",
      "炫技射手"
    ],
    "role": "混傷專家",
    "mana": "0/3",
    "hp": "500",
    "range": 4,
    "unlock": "",
    "en": "Gnar",
    "skill": "每三下普攻就投出一塊岩石，造成物理傷害並疊加攻速，適合放後排持續輸出。",
    "minLevel": 1,
    "key": "DA_Gnar19",
    "spell": "Hard Rock"
  },
  {
    "name": "卡特蓮娜",
    "cost": 1,
    "traits": [
      "古典樂",
      "殺戮者"
    ],
    "role": "魔攻鬥士",
    "mana": "0/40",
    "hp": "650",
    "range": 1,
    "unlock": "",
    "en": "Katarina",
    "skill": "先旋斬身旁敵人，再補一刀集中攻擊當前目標。命中的敵人會被迷倒 8 秒。",
    "minLevel": 1,
    "key": "DA_Katarina19",
    "spell": "Blade Sonata"
  },
  {
    "name": "慨影",
    "cost": 1,
    "traits": [
      "心鋼之聲",
      "殺戮者"
    ],
    "role": "物攻鬥士",
    "mana": "0/30",
    "hp": "650",
    "range": 1,
    "unlock": "",
    "en": "Kayn",
    "skill": "向前衝刺，劈砍直線兩格內敵人。心鋼強化後，血量降到 70% 時短暫消失，再以額外魔傷切入。",
    "minLevel": 1,
    "key": "DA_Kayn19",
    "spell": "Shadow of the Night"
  },
  {
    "name": "凱能",
    "cost": 1,
    "traits": [
      "True Damage",
      "保鑣"
    ],
    "role": "魔攻坦克",
    "mana": "—",
    "hp": "700",
    "range": 1,
    "unlock": "",
    "en": "Kennen",
    "skill": "每次受擊都有固定減傷，並持續電擊身邊的敵人。面對高頻率的小額傷害尤其有效。",
    "minLevel": 1,
    "key": "DA_Kennen19",
    "spell": "Electric Shock"
  },
  {
    "name": "柯布柯",
    "cost": 1,
    "traits": [
      "超流行",
      "主唱"
    ],
    "role": "魔攻坦克",
    "mana": "40/90",
    "hp": "700",
    "range": 1,
    "unlock": "裝備1件道具的2星希格斯",
    "en": "Kobuko",
    "skill": "把超流行累積的熱潮轉成額外生命，開技後連續 8 秒回血，適合當長時間扛傷的主坦。",
    "minLevel": 1,
    "key": "DA_Kobuko19",
    "spell": "Pump It Up!"
  },
  {
    "name": "莉莉亞",
    "cost": 1,
    "traits": [
      "K/DA",
      "保鑣"
    ],
    "role": "魔攻坦克",
    "mana": "40/100",
    "hp": "700",
    "range": 1,
    "unlock": "",
    "en": "Lillia",
    "skill": "邊回血邊打擊目標周圍，讓附近敵人虛弱 5 秒，降低他們的傷害增幅。",
    "minLevel": 1,
    "key": "DA_Lillia19",
    "spell": "We Love You K/DA"
  },
  {
    "name": "妮可",
    "cost": 1,
    "traits": [
      "K/DA",
      "要不要來首安可曲",
      "不世之才"
    ],
    "role": "魔攻法師",
    "mana": "0/40",
    "hp": "500",
    "range": 4,
    "unlock": "",
    "en": "Neeko",
    "skill": "一次射出三道彩帶，親手擊殺敵人可永久增加魔攻。早期上場能提早累積。",
    "minLevel": 1,
    "key": "DA_Neeko19",
    "spell": "K/DA Fan Club"
  },
  {
    "name": "歐拉夫",
    "cost": 1,
    "traits": [
      "殺五社",
      "搖滾樂",
      "重裝戰士"
    ],
    "role": "物攻坦克",
    "mana": "—",
    "hp": "650",
    "range": 1,
    "unlock": "",
    "en": "Olaf",
    "skill": "攻擊可以回血，首次受到致命傷時回滿血並大幅加速，之後會快速消耗生命。",
    "minLevel": 1,
    "key": "DA_Olaf19",
    "spell": "Ragnarok 'n' Roll"
  },
  {
    "name": "賽特",
    "cost": 1,
    "traits": [
      "心鋼之聲",
      "主唱"
    ],
    "role": "物攻坦克",
    "mana": "30/90",
    "hp": "700",
    "range": 1,
    "unlock": "",
    "en": "Sett",
    "skill": "從各種來源得到更多生命，開技回血並連打兩拳。心鋼強化後會依失血量持續回復。",
    "minLevel": 1,
    "key": "DA_Sett19",
    "spell": "Live My Life"
  },
  {
    "name": "塔里克",
    "cost": 1,
    "traits": [
      "海灘流行樂",
      "重裝戰士"
    ],
    "role": "魔攻坦克",
    "mana": "30/90",
    "hp": "700",
    "range": 1,
    "unlock": "",
    "en": "Taric",
    "skill": "為自己和附近一名受傷隊友套上 4 秒護盾，適合與另一位前排一起承傷。",
    "minLevel": 1,
    "key": "DA_Taric19",
    "spell": "Good Reverberations"
  },
  {
    "name": "法洛士",
    "cost": 1,
    "traits": [
      "搖滾樂",
      "要不要來首安可曲"
    ],
    "role": "物攻法師",
    "mana": "30/65",
    "hp": "500",
    "range": 4,
    "unlock": "",
    "en": "Varus",
    "skill": "箭雨集中轟擊目標並波及鄰格，讓命中的敵軍降低攻速。",
    "minLevel": 1,
    "key": "DA_Varus19",
    "spell": "One Thousand Arrows"
  },
  {
    "name": "尤娜拉",
    "cost": 1,
    "traits": [
      "Ionic Spark",
      "迅捷先鋒"
    ],
    "role": "物攻射手",
    "mana": "50/80",
    "hp": "500",
    "range": 4,
    "unlock": "",
    "en": "Yunara",
    "skill": "施放後，每次普攻多帶一顆法球，強化效果能延續到戰鬥結束。",
    "minLevel": 1,
    "key": "DA_Yunara19",
    "spell": "Cultivation of Teen Spirit"
  },
  {
    "name": "希格斯",
    "cost": 1,
    "traits": [
      "超流行",
      "奧術大師",
      "迅捷先鋒"
    ],
    "role": "魔攻射手",
    "mana": "0/50",
    "hp": "500",
    "range": 4,
    "unlock": "",
    "en": "Ziggs",
    "skill": "普攻附帶魔傷，丟出的炸彈還會波及鄰格。早期可以搭配奧術或迅捷先鋒。",
    "minLevel": 1,
    "key": "DA_Ziggs19",
    "spell": "GlitterBOM3S"
  },
  {
    "name": "柔依",
    "cost": 1,
    "traits": [
      "海灘流行樂",
      "奧術大師"
    ],
    "role": "魔攻法師",
    "mana": "15/90",
    "hp": "500",
    "range": 4,
    "unlock": "",
    "en": "Zoe",
    "skill": "朝最遠敵人引導彈力球，命中沿途第一人。若成功擊殺，多出的傷害會彈向下一個目標。",
    "minLevel": 1,
    "key": "DA_Zoe19",
    "spell": "Paddle Ball"
  },
  {
    "name": "安妮",
    "cost": 2,
    "traits": [
      "Ionic Spark",
      "奧術大師",
      "重裝戰士"
    ],
    "role": "魔攻坦克",
    "mana": "20/80",
    "hp": "900",
    "range": 1,
    "unlock": "",
    "en": "Annie",
    "skill": "開盾後往前方噴火，讓扇形範圍內的敵人燃燒並降低治療量。",
    "minLevel": 1,
    "key": "DA_Annie19",
    "spell": "We DID Start the Fire"
  },
  {
    "name": "艾希",
    "cost": 2,
    "traits": [
      "海灘流行樂",
      "迅捷先鋒"
    ],
    "role": "物攻射手",
    "mana": "20/60",
    "hp": "550",
    "range": 5,
    "unlock": "裝備2件道具的 海灘流行樂英雄。",
    "en": "Ashe",
    "skill": "提升接下來六次普攻的速度，每次連射三箭。保護她持續射擊能放大輸出。",
    "minLevel": 1,
    "key": "DA_Ashe19",
    "spell": "Feelin' Shot Shot Shot"
  },
  {
    "name": "卡蜜兒",
    "cost": 2,
    "traits": [
      "搖滾樂",
      "殺戮者"
    ],
    "role": "物攻鬥士",
    "mana": "0/40",
    "hp": "750",
    "range": 1,
    "unlock": "",
    "en": "Camille",
    "skill": "掃踢前方扇形區域，當目標陣亡時會用鉤索追擊下一人。",
    "minLevel": 1,
    "key": "DA_Camille19",
    "spell": "Hookshot Through the Heart"
  },
  {
    "name": "伊澤瑞爾",
    "cost": 2,
    "traits": [
      "心鋼之聲",
      "要不要來首安可曲"
    ],
    "role": "物攻法師",
    "mana": "0/35",
    "hp": "550",
    "range": 4,
    "unlock": "",
    "en": "Ezreal",
    "skill": "先標記再引爆，對主目標和附近敵軍造成物理傷害。心鋼強化後每三次施放會打兩人。",
    "minLevel": 1,
    "key": "DA_Ezreal19",
    "spell": "Bite the Bullet"
  },
  {
    "name": "古拉格斯",
    "cost": 2,
    "traits": [
      "K/DA",
      "重裝戰士"
    ],
    "role": "魔攻坦克",
    "mana": "30/80",
    "hp": "950",
    "range": 1,
    "unlock": "",
    "en": "Gragas",
    "skill": "短時間持續回血並強化普攻。場上的三星 K/DA 隊友愈多，兩種效果愈強。",
    "minLevel": 1,
    "key": "DA_Gragas19",
    "spell": "Fan Clubbing"
  },
  {
    "name": "伊羅旖",
    "cost": 2,
    "traits": [
      "IllBeats",
      "主唱"
    ],
    "role": "魔攻坦克",
    "mana": "30/90",
    "hp": "950",
    "range": 1,
    "unlock": "",
    "en": "Illaoi",
    "skill": "回血並攻擊前方兩格。在玩家戰鬥中施放可累積聲望，持有的金錢也會加速累積。",
    "minLevel": 1,
    "key": "DA_Illaoi19",
    "spell": "Smash-Hit Royalties"
  },
  {
    "name": "賈克斯",
    "cost": 2,
    "traits": [
      "電子舞曲",
      "保鑣",
      "迅捷先鋒"
    ],
    "role": "魔攻鬥士",
    "mana": "0/30",
    "hp": "750",
    "range": 1,
    "unlock": "",
    "en": "Jax",
    "skill": "盾擊造成魔傷並按傷害回血，每次施放都累積攻速。電子舞曲啟動後能補上穿透光束。",
    "minLevel": 1,
    "key": "DA_Jax19",
    "spell": "Instant Crush"
  },
  {
    "name": "卡爾瑟斯",
    "cost": 2,
    "traits": [
      "殺五社",
      "奧術大師"
    ],
    "role": "魔攻法師",
    "mana": "10/50",
    "hp": "550",
    "range": 4,
    "unlock": "",
    "en": "Karthus",
    "skill": "延遲一小段時間後轟擊單一敵人，擊殺成功會以七成威力再次施放。",
    "minLevel": 1,
    "key": "DA_Karthus19",
    "spell": "Requiem"
  },
  {
    "name": "路西恩",
    "cost": 2,
    "traits": [
      "爵士樂",
      "金曲製造機",
      "要不要來首安可曲"
    ],
    "role": "物攻法師",
    "mana": "0/20",
    "hp": "550",
    "range": 4,
    "unlock": "",
    "en": "Lucian",
    "skill": "位移到鄰近空格再連開兩槍，可透過安可增加射彈。",
    "minLevel": 1,
    "key": "DA_Lucian19",
    "spell": "Relentless Pursuit"
  },
  {
    "name": "露璐",
    "cost": 2,
    "traits": [
      "超流行",
      "編舞者"
    ],
    "role": "魔攻法師",
    "mana": "0/40",
    "hp": "550",
    "range": 4,
    "unlock": "讓你的 超流行英雄在特性啟動時施放10次技能。",
    "en": "Lulu",
    "skill": "輪流替友軍增加攻速和普攻魔傷，或提高生命並灼傷身邊的敵人。",
    "minLevel": 1,
    "key": "DA_Lulu19",
    "spell": "Hype Girl"
  },
  {
    "name": "拉克絲",
    "cost": 2,
    "traits": [
      "Ionic Spark",
      "不世之才"
    ],
    "role": "魔攻法師",
    "mana": "0/40",
    "hp": "550",
    "range": 4,
    "unlock": "",
    "en": "Lux",
    "skill": "光束穿過稜鏡後分裂攻擊兩人，擊殺能回復魔力，加快下一次施放。",
    "minLevel": 1,
    "key": "DA_Lux19",
    "spell": "Lux Lux Beam!"
  },
  {
    "name": "納瑟斯",
    "cost": 2,
    "traits": [
      "古典樂",
      "保鑣"
    ],
    "role": "魔攻坦克",
    "mana": "25/75",
    "hp": "950",
    "range": 1,
    "unlock": "",
    "en": "Nasus",
    "skill": "展開兩格範圍的治療領域，傷害並迷倒最大生命低於自己的敵人。",
    "minLevel": 1,
    "key": "DA_Nasus19",
    "spell": "Patron of the Arts"
  },
  {
    "name": "姬亞娜",
    "cost": 2,
    "traits": [
      "True Damage",
      "叛徒"
    ],
    "role": "物攻鬥士",
    "mana": "0/40",
    "hp": "750",
    "range": 1,
    "unlock": "",
    "en": "Qiyana",
    "skill": "直線衝刺斬擊，依環刃顏色得到增傷、治療、回魔或金錢等不同效果。",
    "minLevel": 1,
    "key": "DA_Qiyana19",
    "spell": "Shuffled Playlist"
  },
  {
    "name": "睿娜妲．格萊斯克",
    "cost": 2,
    "traits": [
      "古典樂",
      "編舞者"
    ],
    "role": "魔攻法師",
    "mana": "0/45",
    "hp": "550",
    "range": 4,
    "unlock": "",
    "en": "Renata Glasc",
    "skill": "給主目標兩層毒、附近兩人各一層，並使他們迷倒。敵人星等較低時控制更久。",
    "minLevel": 1,
    "key": "DA_RenataGlasc19",
    "spell": "Hostile Measures"
  },
  {
    "name": "雷尼克頓",
    "cost": 2,
    "traits": [
      "海灘流行樂",
      "主唱"
    ],
    "role": "物攻坦克",
    "mana": "60/110",
    "hp": "950",
    "range": 1,
    "unlock": "",
    "en": "Renekton",
    "skill": "變大並提高最大生命直到戰鬥結束，再旋轉攻擊貼身敵人。",
    "minLevel": 1,
    "key": "DA_Renekton19",
    "spell": "Crocodile Rock"
  },
  {
    "name": "煞蜜拉",
    "cost": 2,
    "traits": [
      "古典樂",
      "叛徒",
      "炫技射手"
    ],
    "role": "物攻法師",
    "mana": "0/55",
    "hp": "550",
    "range": 4,
    "unlock": "為 古典樂、 叛徒或 炫技射手英雄裝備2件道具。",
    "en": "Samira",
    "skill": "對同一目標連射十發，暴擊時還能讓敵人陷入迷倒狀態。",
    "minLevel": 1,
    "key": "DA_Samira19",
    "spell": "Bullets N' Roses"
  },
  {
    "name": "瑟菈紛",
    "cost": 2,
    "traits": [
      "硬地音樂"
    ],
    "role": "魔攻法師",
    "mana": "0/50",
    "hp": "700",
    "range": 4,
    "unlock": "在第 2 階段聯合徵召前，重抽商店 4 次。",
    "en": "Seraphine",
    "skill": "連發音符進行魔法攻擊，隨著隊伍追出三星而升級，逐步增加額外音符與打擊目標。",
    "minLevel": 1,
    "key": "DA_Seraphine19_Indie",
    "spell": "Livestream of Note"
  },
  {
    "name": "崔絲塔娜",
    "cost": 2,
    "traits": [
      "超流行",
      "金曲製造機"
    ],
    "role": "物攻法師",
    "mana": "0/55",
    "hp": "550",
    "range": 4,
    "unlock": "啟動 超流行特性並取得5次擊殺。",
    "en": "Tristana",
    "skill": "同時向鄰近三名敵人扔炸彈，並以更重的一擊收尾。",
    "minLevel": 1,
    "key": "DA_Tristana19",
    "spell": "Head Banger"
  },
  {
    "name": "阿姆姆",
    "cost": 3,
    "traits": [
      "情緒搖滾"
    ],
    "role": "魔攻坦克",
    "mana": "60/120",
    "hp": "1200",
    "range": 1,
    "unlock": "",
    "en": "Amumu",
    "skill": "回復自身生命，用繃帶同時綁住並暈眩附近最多四人。獨自站位能觸發額外防禦。",
    "minLevel": 1,
    "key": "DA_Amumu19",
    "spell": "So Sad and Lorn"
  },
  {
    "name": "巴德",
    "cost": 3,
    "traits": [
      "爵士樂",
      "迅捷先鋒"
    ],
    "role": "魔攻射手",
    "mana": "20/80",
    "hp": "650",
    "range": 4,
    "unlock": "",
    "en": "Bard",
    "skill": "召喚會穿透敵人的米普，後續命中傷害遞減。帶著號角時還能靠施法取得經驗。",
    "minLevel": 1,
    "key": "DA_Bard19",
    "spell": "Come Chime With Me"
  },
  {
    "name": "布郎姆",
    "cost": 3,
    "traits": [
      "IllBeats",
      "重裝戰士"
    ],
    "role": "魔攻坦克",
    "mana": "75/135",
    "hp": "1100",
    "range": 1,
    "unlock": "",
    "en": "Braum",
    "skill": "給自己護盾，再震地暈住一圈敵人。貼著對方前排能打到更多人。",
    "minLevel": 1,
    "key": "DA_Braum19",
    "spell": "Percussive Slam"
  },
  {
    "name": "布蕾爾",
    "cost": 3,
    "traits": [
      "Ionic Spark",
      "殺戮者"
    ],
    "role": "物攻刺客",
    "mana": "0/30",
    "hp": "850",
    "range": 1,
    "unlock": "",
    "en": "Briar",
    "skill": "先回血並衝向三格內較遠的敵人，造成範圍傷害後快速揮砍三次。",
    "minLevel": 1,
    "key": "DA_Briar19",
    "spell": "Snack Attack"
  },
  {
    "name": "達瑞文",
    "cost": 3,
    "traits": [
      "IllBeats",
      "炫技射手"
    ],
    "role": "物攻法師",
    "mana": "0/60",
    "hp": "650",
    "range": 4,
    "unlock": "",
    "en": "Draven",
    "skill": "擲出大型唱片，命中後留下一個持續 3 秒的漩渦，由範圍內敵人分攤傷害。",
    "minLevel": 1,
    "key": "DA_Draven19",
    "spell": "You Spin Me Round (Like An Axe)"
  },
  {
    "name": "艾克",
    "cost": 3,
    "traits": [
      "True Damage",
      "重裝戰士",
      "不世之才"
    ],
    "role": "魔攻坦克",
    "mana": "30/120",
    "hp": "1100",
    "range": 1,
    "unlock": "",
    "en": "Ekko",
    "skill": "將近期承受的部分傷害倒轉。施放時立刻取回這些血量，額外治療自己再反擊。",
    "minLevel": 1,
    "key": "DA_Ekko19",
    "spell": "Turn Back Time"
  },
  {
    "name": "伊芙琳",
    "cost": 3,
    "traits": [
      "K/DA",
      "叛徒"
    ],
    "role": "魔攻鬥士",
    "mana": "0/40",
    "hp": "850",
    "range": 1,
    "unlock": "3名不同的 K/DA或 叛徒英雄。",
    "en": "Evelynn",
    "skill": "開場繞到目標背後，隊友充足時以迷霧躲避普攻。開技對主目標和半圓內敵人造成魔傷。",
    "minLevel": 1,
    "key": "DA_Evelynn19",
    "spell": "Villainous"
  },
  {
    "name": "加里歐",
    "cost": 3,
    "traits": [
      "爵士樂",
      "主唱"
    ],
    "role": "魔攻坦克",
    "mana": "50/120",
    "hp": "1100",
    "range": 1,
    "unlock": "",
    "en": "Galio",
    "skill": "獲得護盾，並鎖定本回合輸出最高的敵人，對其造成魔傷及短暫暈眩。",
    "minLevel": 1,
    "key": "DA_Galio19",
    "spell": "Blow Up a Storm"
  },
  {
    "name": "卡桑帝",
    "cost": 3,
    "traits": [
      "心鋼之聲",
      "保鑣"
    ],
    "role": "物攻坦克",
    "mana": "70/140",
    "hp": "1100",
    "range": 1,
    "unlock": "",
    "en": "K'Sante",
    "skill": "套盾突進並擊退、暈眩沿途敵人，重擊後嘲諷附近目標，讓後排有更多輸出時間。",
    "minLevel": 1,
    "key": "DA_KSante19",
    "spell": "In Your House!"
  },
  {
    "name": "凱莎",
    "cost": 3,
    "traits": [
      "K/DA",
      "炫技射手"
    ],
    "role": "物攻射手",
    "mana": "0/30",
    "hp": "650",
    "range": 5,
    "unlock": "",
    "en": "Kai'Sa",
    "skill": "每三下普攻補射三枚飛彈，每次施放都能永久提高本回合攻速。",
    "minLevel": 1,
    "key": "DA_Kaisa19",
    "spell": "Make it Rain"
  },
  {
    "name": "馬爾札哈",
    "cost": 3,
    "traits": [
      "作曲",
      "不世之才"
    ],
    "role": "魔攻法師",
    "mana": "0/55",
    "hp": "800",
    "range": 4,
    "unlock": "",
    "en": "Malzahar",
    "skill": "持續引導光束並引發四次爆炸，降低目標周圍的魔防，幫其他法師提高傷害。",
    "minLevel": 1,
    "key": "DA_Malzahar19",
    "spell": "Forbidden Cacophony"
  },
  {
    "name": "姍娜",
    "cost": 3,
    "traits": [
      "True Damage",
      "金曲製造機"
    ],
    "role": "物攻法師",
    "mana": "0/20",
    "hp": "650",
    "range": 4,
    "unlock": "",
    "en": "Senna",
    "skill": "射擊並留下標記，再次命中可引爆。引爆或擊殺標記目標能累積本回合增傷。",
    "minLevel": 1,
    "key": "DA_Senna19",
    "spell": "Reverberation Devastation"
  },
  {
    "name": "斯溫",
    "cost": 3,
    "traits": [
      "搖滾樂",
      "奧術大師",
      "主唱"
    ],
    "role": "魔攻坦克",
    "mana": "70/120",
    "hp": "1100",
    "range": 1,
    "unlock": "",
    "en": "Swain",
    "skill": "變身後提高生命並持續灼燒身旁敵人，後續施放會回血並加強灼燒。",
    "minLevel": 1,
    "key": "DA_Swain19",
    "spell": "A Cruel Devil's Thesis"
  },
  {
    "name": "星朵拉",
    "cost": 3,
    "traits": [
      "海灘流行樂",
      "編舞者"
    ],
    "role": "魔攻法師",
    "mana": "0/30",
    "hp": "650",
    "range": 4,
    "unlock": "",
    "en": "Syndra",
    "skill": "用排球重擊主目標，再彈向後方裝備最少的敵人，能威脅對方後排。",
    "minLevel": 1,
    "key": "DA_Syndra19",
    "spell": "Serve's Up"
  },
  {
    "name": "泰貝爾",
    "cost": 3,
    "traits": [
      "Ionic Spark",
      "保鑣"
    ],
    "role": "物攻坦克",
    "mana": "40/100",
    "hp": "1000",
    "range": 1,
    "unlock": "持有1件道具的2星安妮",
    "en": "Tibbers",
    "skill": "開技能獲得護盾，殘血或主力安妮陣亡時會暴怒，增加生命、攻擊與爆發攻速。",
    "minLevel": 1,
    "key": "DA_Tibbers19",
    "spell": "Girl's Best Friend"
  },
  {
    "name": "維爾戈",
    "cost": 3,
    "traits": [
      "殺五社",
      "編舞者",
      "殺戮者"
    ],
    "role": "物攻鬥士",
    "mana": "0/40",
    "hp": "850",
    "range": 1,
    "unlock": "",
    "en": "Viego",
    "skill": "召出多把劍同時刺穿目標。每參與八次擊殺，之後的技能就永久多一把劍。",
    "minLevel": 1,
    "key": "DA_Viego19",
    "spell": "Singled Out"
  },
  {
    "name": "阿璃",
    "cost": 4,
    "traits": [
      "K/DA",
      "編舞者"
    ],
    "role": "魔攻法師",
    "mana": "0/30",
    "hp": "850",
    "range": 4,
    "unlock": "",
    "en": "Ahri",
    "skill": "開場帶六道魅火，持續施放會累積更多。進入心流後，以愛心打主目標並將魅火分給附近敵人。",
    "minLevel": 1,
    "key": "DA_19_Ahri",
    "spell": "Burn it Down"
  },
  {
    "name": "亞歷斯塔",
    "cost": 4,
    "traits": [
      "鄉村音樂"
    ],
    "role": "魔攻坦克",
    "mana": "70/155",
    "hp": "1400",
    "range": 1,
    "unlock": "等級 7+ 且 裝備鎖子甲給法師或射手。",
    "en": "Alistar",
    "skill": "失血愈多，回血量愈高。接著重擊地面，將目標周圍大範圍的敵人擊飛。",
    "minLevel": 7,
    "key": "DA_Alistar19",
    "spell": "Blue Cow Crying in the Rain"
  },
  {
    "name": "亞盧妮",
    "cost": 4,
    "traits": [
      "心鋼之聲",
      "經紀人",
      "不世之才"
    ],
    "role": "魔攻法師",
    "mana": "20/65",
    "hp": "800",
    "range": 4,
    "unlock": "等級 7+ 且 4名不同的 心鋼之聲或 不世之才英雄。",
    "en": "Alune",
    "skill": "聚光燈照射目標，附近敵人分攤另一段魔傷。若擊殺，剩餘傷害會轉給最近兩人。",
    "minLevel": 7,
    "key": "DA_Alune19",
    "spell": "Spotlight"
  },
  {
    "name": "歐羅拉",
    "cost": 4,
    "traits": [
      "Ionic Spark",
      "叛徒"
    ],
    "role": "魔攻法師",
    "mana": "0/60",
    "hp": "850",
    "range": 4,
    "unlock": "",
    "en": "Aurora",
    "skill": "瞬移後選擇路徑發射衝擊波，對血量最高的兩人造成重擊，最後返回原位。",
    "minLevel": 1,
    "key": "DA_Aurora19",
    "spell": "Between Worlds Apart"
  },
  {
    "name": "蓋倫",
    "cost": 4,
    "traits": [
      "合成波",
      "編舞者"
    ],
    "role": "物攻坦克",
    "mana": "30/100",
    "hp": "1300",
    "range": 1,
    "unlock": "",
    "en": "Garen",
    "skill": "自我治療並朝前方打出能量波，讓命中的敵人短暫降低輸出。",
    "minLevel": 1,
    "key": "DA_Garen19",
    "spell": "Sword of Truth"
  },
  {
    "name": "葛雷夫",
    "cost": 4,
    "traits": [
      "海灘流行樂",
      "叛徒"
    ],
    "role": "物攻鬥士",
    "mana": "0/30",
    "hp": "1100",
    "range": 2,
    "unlock": "",
    "en": "Graves",
    "skill": "向敵人身邊衝刺，快速打出兩輪扇形霰彈。成功擊殺可以延長強化攻擊。",
    "minLevel": 1,
    "key": "DA_Graves19",
    "spell": "Left Hand Free"
  },
  {
    "name": "燼",
    "cost": 4,
    "traits": [
      "古典樂",
      "要不要來首安可曲"
    ],
    "role": "物攻專家",
    "mana": "4/4",
    "hp": "804",
    "range": 5,
    "unlock": "",
    "en": "Jhin",
    "skill": "將額外攻速轉為物攻，召出小提琴協同攻擊並迷倒敵人。每第四下普攻特別強。",
    "minLevel": 1,
    "key": "DA_Jhin19",
    "spell": "String Quartet"
  },
  {
    "name": "吉茵珂絲",
    "cost": 4,
    "traits": [
      "Ionic Spark",
      "金曲製造機"
    ],
    "role": "物攻射手",
    "mana": "30/90",
    "hp": "850",
    "range": 4,
    "unlock": "等級 7+ 且 Ionic Spark或 金曲製造機英雄裝備3件道具。",
    "en": "Jinx",
    "skill": "快速向附近敵人傾瀉飛彈，額外攻速愈高，這輪射出的數量愈多。",
    "minLevel": 7,
    "key": "DA_Jinx19",
    "spell": "Boom Boom POW POW"
  },
  {
    "name": "凱爾",
    "cost": 4,
    "traits": [
      "殺五社",
      "迅捷先鋒"
    ],
    "role": "魔攻射手",
    "mana": "0/50",
    "hp": "850",
    "range": 4,
    "unlock": "等級 7+ 且 4名不同的 殺五社或 迅捷先鋒英雄。",
    "en": "Kayle",
    "skill": "短時間獲得高速與無限射程，普攻累積刀劍，接著降下劍雨並集中追擊主目標。",
    "minLevel": 7,
    "key": "DA_Kayle19",
    "spell": "Stairway to Hell"
  },
  {
    "name": "雷歐娜",
    "cost": 4,
    "traits": [
      "K/DA",
      "保鑣",
      "經紀人"
    ],
    "role": "魔攻坦克",
    "mana": "60/115",
    "hp": "1300",
    "range": 1,
    "unlock": "",
    "en": "Leona",
    "skill": "給自己護盾，用數道光束轟擊附近敵人。每道都能降低魔防，適合搭配法系主力。",
    "minLevel": 1,
    "key": "DA_Leona19",
    "spell": "Coordinated Light Show"
  },
  {
    "name": "洛克",
    "cost": 4,
    "traits": [
      "搖滾樂",
      "迅捷先鋒"
    ],
    "role": "魔攻刺客",
    "mana": "0/25",
    "hp": "1000",
    "range": 1,
    "unlock": "",
    "en": "Locke",
    "skill": "朝射程內較遠的敵人投出咒釘，沿途施加標記。洛克對有多層標記的目標打得更痛。",
    "minLevel": 1,
    "key": "DA_Locke19",
    "spell": "Pursue Sin (The Soul Nail Song)"
  },
  {
    "name": "梅爾",
    "cost": 4,
    "traits": [
      "R&B",
      "奧術大師"
    ],
    "role": "魔攻法師",
    "mana": "0/40",
    "hp": "850",
    "range": 4,
    "unlock": "",
    "en": "Mel",
    "skill": "將射彈分給最近三名敵人並疊加藍調，每三層提高後續技能傷害。",
    "minLevel": 1,
    "key": "DA_Mel19",
    "spell": "Chain of Blues"
  },
  {
    "name": "希瓦娜",
    "cost": 4,
    "traits": [
      "Ionic Spark",
      "主唱"
    ],
    "role": "魔攻坦克",
    "mana": "40/100",
    "hp": "1000",
    "range": 1,
    "unlock": "",
    "en": "Shyvana",
    "skill": "開技套盾，血量降至門檻時化龍，提升生命和攻速，每第三下普攻額外波及鄰近敵人。",
    "minLevel": 1,
    "key": "DA_Shyvana19",
    "spell": "Dragon Force"
  },
  {
    "name": "瑟雷西",
    "cost": 4,
    "traits": [
      "古典樂",
      "主唱"
    ],
    "role": "魔攻坦克",
    "mana": "40/100",
    "hp": "1200",
    "range": 1,
    "unlock": "敵軍被古典樂 迷倒275秒。",
    "en": "Thresh",
    "skill": "定期迷倒遠處敵人。開技回血並從附近最多三人吸取生命，吸取期間也會減傷。",
    "minLevel": 1,
    "key": "DA_Thresh19",
    "spell": "Dark Passage (Reprise)"
  },
  {
    "name": "汎",
    "cost": 4,
    "traits": [
      "搖滾樂",
      "炫技射手"
    ],
    "role": "物攻射手",
    "mana": "0/50",
    "hp": "850",
    "range": 5,
    "unlock": "等級 7+ 且 5個不重複星等的 搖滾樂或 炫技射手。",
    "en": "Vayne",
    "skill": "受擊或施放時翻滾減傷，並讓下三次普攻附帶目標最大生命比例的真傷。",
    "minLevel": 7,
    "key": "DA_Vayne19",
    "spell": "Darkest Hour"
  },
  {
    "name": "悟空",
    "cost": 4,
    "traits": [
      "古風"
    ],
    "role": "物攻坦克",
    "mana": "40/100",
    "hp": "1350",
    "range": 1,
    "unlock": "在場上派出剎雅時，友軍會造成25,000傷害。",
    "en": "Wukong",
    "skill": "治療後放出六個分身，分身穿過敵人時偷取雙防，再將防禦帶回本體。",
    "minLevel": 1,
    "key": "DA_Wukong19",
    "spell": "The Tricks of the Many Mythical Tricksters"
  },
  {
    "name": "剎雅",
    "cost": 4,
    "traits": [
      "古風",
      "金曲製造機"
    ],
    "role": "物攻法師",
    "mana": "0/60",
    "hp": "850",
    "range": 4,
    "unlock": "",
    "en": "Xayah",
    "skill": "用多根羽毛集中攻擊，每根都能削減物防，幫助物理隊伍突破前排。",
    "minLevel": 1,
    "key": "DA_Xayah19",
    "spell": "Feathers Flying Like Leaves on the Wind"
  },
  {
    "name": "犽宿",
    "cost": 4,
    "traits": [
      "True Damage",
      "殺戮者"
    ],
    "role": "物攻鬥士",
    "mana": "0/30",
    "hp": "1100",
    "range": 1,
    "unlock": "等級 7+ 且 6位不重複星等的 True Damage或 殺戮者英雄。",
    "en": "Yasuo",
    "skill": "向前衝刺連刺，每三次施放會將目標挑飛再砸向地面，打出範圍傷害。",
    "minLevel": 7,
    "key": "DA_Yasuo19",
    "spell": "Last Breath"
  },
  {
    "name": "犽凝",
    "cost": 4,
    "traits": [
      "心鋼之聲",
      "殺戮者"
    ],
    "role": "物攻鬥士",
    "mana": "0/50",
    "hp": "1150",
    "range": 1,
    "unlock": "",
    "en": "Yone",
    "skill": "依物攻與魔攻之中較高的一項調整技能，快速連斬多名敵人後再重擊目標。",
    "minLevel": 1,
    "key": "DA_Yone19",
    "spell": "Two Sides"
  },
  {
    "name": "約瑞科",
    "cost": 4,
    "traits": [
      "殺五社",
      "重裝戰士"
    ],
    "role": "魔攻坦克",
    "mana": "50/100",
    "hp": "1300",
    "range": 1,
    "unlock": "",
    "en": "Yorick",
    "skill": "彈奏時回復生命並對周圍持續造成傷害，最後一個音符還會降低敵人攻速。",
    "minLevel": 1,
    "key": "DA_Yorick19",
    "spell": "Danse Macabre"
  },
  {
    "name": "悠咪",
    "cost": 4,
    "traits": [
      "IllBeats",
      "要不要來首安可曲"
    ],
    "role": "魔攻法師",
    "mana": "0/20",
    "hp": "850",
    "range": 4,
    "unlock": "",
    "en": "Yuumi",
    "skill": "把唱片疊在敵人頭上，逐秒削減魔防。疊滿五張後倒塌，對周圍造成額外傷害。",
    "minLevel": 1,
    "key": "DA_Yuumi19",
    "spell": "Girl, Put Your Records On (Your Head)"
  },
  {
    "name": "札克",
    "cost": 4,
    "traits": [
      "海灘流行樂",
      "重裝戰士"
    ],
    "role": "魔攻坦克",
    "mana": "60/110",
    "hp": "1300",
    "range": 1,
    "unlock": "等級 7+ 且 5名不同的 海灘流行樂或 重裝戰士英雄。",
    "en": "Zac",
    "skill": "蓄力時減傷並回復生命，接著跳向目標，造成範圍魔傷和短暫擊飛。",
    "minLevel": 7,
    "key": "DA_Zac19",
    "spell": "Cannonball!"
  },
  {
    "name": "阿卡莉K/DA",
    "cost": 5,
    "traits": [
      "K/DA"
    ],
    "role": "物攻刺客",
    "mana": "0/45",
    "hp": "1200",
    "range": 1,
    "unlock": "12個不重複星等的 K/DA，且尚未解鎖 True Damage 阿卡莉。",
    "en": "Akali (K/DA)",
    "skill": "沿敵人密集的路線滑行並潑漆，讓染色目標更容易受傷。第三次施放會引爆油漆。",
    "minLevel": 1,
    "key": "DA_AkaliKDA19",
    "spell": "Sk8er Gurl"
  },
  {
    "name": "阿卡莉True Damage",
    "cost": 5,
    "traits": [
      "True Damage",
      "自由發揮"
    ],
    "role": "魔攻鬥士",
    "mana": "0/50",
    "hp": "1200",
    "range": 1,
    "unlock": "尚未解鎖 K/DA阿卡莉時，獲得320 True Damage閃光。",
    "en": "Akali (True Damage)",
    "skill": "突襲斬擊對坦克特別有效，施放時避開普攻。可依唱片面取得金錢或回復棋手生命。",
    "minLevel": 1,
    "key": "DA_Akali_TrueDamage19",
    "spell": "Killin' Like Domino"
  },
  {
    "name": "亞菲利歐",
    "cost": 5,
    "traits": [
      "心鋼之聲"
    ],
    "role": "物攻射手",
    "mana": "50/180",
    "hp": "900",
    "range": 5,
    "unlock": "2星亞盧妮或犽凝。",
    "en": "Aphelios",
    "skill": "普攻逐步收集環刃，集滿後提高物攻並取得無限射程。開技能同時射擊三人。",
    "minLevel": 1,
    "key": "DA_Aphelios19",
    "spell": "BANG BANG BANGERS"
  },
  {
    "name": "蒙多醫生",
    "cost": 5,
    "traits": [
      "音樂界巨頭",
      "經紀人"
    ],
    "role": "魔攻坦克",
    "mana": "20/80",
    "hp": "1300",
    "range": 1,
    "unlock": "",
    "en": "Dr. Mundo",
    "skill": "高血量時會進入強化狀態，普攻附帶魔傷。開技持續回血並傷害鄰近敵人。",
    "minLevel": 1,
    "key": "DA_DrMundo19",
    "spell": "Big Business"
  },
  {
    "name": "關",
    "cost": 5,
    "traits": [
      "Ionic Spark",
      "旋律之心"
    ],
    "role": "魔攻鬥士",
    "mana": "0/100",
    "hp": "1200",
    "range": 2,
    "unlock": "Ionic Spark粉絲應援250次。",
    "en": "Gwen",
    "skill": "普攻附帶扇形魔傷，轉火時會衝向下一個目標。巨型剪刀能橫切多名敵人。",
    "minLevel": 1,
    "key": "DA_Gwen19",
    "spell": "Glimmer in the Night"
  },
  {
    "name": "珍娜",
    "cost": 5,
    "traits": [
      "風之女神",
      "古風",
      "不世之才"
    ],
    "role": "魔攻法師",
    "mana": "0/45",
    "hp": "900",
    "range": 4,
    "unlock": "部署剎雅時獲得25利息。",
    "en": "Janna",
    "skill": "召喚天龍攻擊附近三人，施放達到指定次數後會形成席捲全場的長時間風暴。",
    "minLevel": 1,
    "key": "DA_Janna19",
    "spell": "Hymn of the Heaven's Gale"
  },
  {
    "name": "李星",
    "cost": 5,
    "traits": [
      "古風"
    ],
    "role": "物攻鬥士",
    "mana": "0/50",
    "hp": "1300",
    "range": 1,
    "unlock": "在場上派出剎雅時，對玩家造成40傷害。",
    "en": "Lee Sin",
    "skill": "從重拳開始打出連招，每次再施放都會延長招式，能同時打擊主目標與周遭敵人。",
    "minLevel": 1,
    "key": "DA_LeeSin19",
    "spell": "Celestial Combo To Impress The Heavens"
  },
  {
    "name": "好運姐",
    "cost": 5,
    "traits": [
      "8-Bit",
      "金曲製造機"
    ],
    "role": "物攻法師",
    "mana": "0/50",
    "hp": "900",
    "range": 4,
    "unlock": "",
    "en": "Miss Fortune",
    "skill": "打出能在敵陣來回彈跳的彈珠，最多命中十二次，每次彈跳後傷害遞減。",
    "minLevel": 1,
    "key": "DA_MissFortune19",
    "spell": "Pinball Wizard"
  },
  {
    "name": "魔鬥凱薩",
    "cost": 5,
    "traits": [
      "殺五社"
    ],
    "role": "魔攻鬥士",
    "mana": "0/60",
    "hp": "1250",
    "range": 1,
    "unlock": "9個不重複星等的 殺五社單位。",
    "en": "Mordekaiser",
    "skill": "伸出巨爪將近處敵人拉到面前，再強化普攻、攻擊距離與吸血，能扛也能打。",
    "minLevel": 1,
    "key": "DA_Mordekaiser19",
    "spell": "Hand of Doom"
  },
  {
    "name": "奈德麗",
    "cost": 5,
    "traits": [
      "流浪樂手",
      "編舞者"
    ],
    "role": "魔攻鬥士",
    "mana": "20/45",
    "hp": "1200",
    "range": 6,
    "unlock": "",
    "en": "Nidalee",
    "skill": "隨血量切換形態，美洲獅連續撲擊，人類則回血、擲矛並使花朵引爆。",
    "minLevel": 1,
    "key": "DA_Nidalee19",
    "spell": "Pounce Party/Dance of Life"
  },
  {
    "name": "努努和威朗普",
    "cost": 5,
    "traits": [
      "迪斯可",
      "主唱"
    ],
    "role": "魔攻專家",
    "mana": "20/75",
    "hp": "1200",
    "range": 1,
    "unlock": "",
    "en": "Nunu & Willump",
    "skill": "帶著迪斯可球持續移動，撞傷路徑上的敵人。每次施放都會增加球體大小與威力。",
    "minLevel": 1,
    "key": "DA_Nunu19",
    "spell": "It's the Time to Disco!"
  },
  {
    "name": "派克",
    "cost": 5,
    "traits": [
      "搖滾樂",
      "叛徒"
    ],
    "role": "物攻鬥士",
    "mana": "0/30",
    "hp": "1200",
    "range": 1,
    "unlock": "等級 7+ 且 戰鬥結束時擁有85或更多金錢。",
    "en": "Pyke",
    "skill": "追擊殘血敵人，用交叉斬造成範圍傷害，直接處決生命降到門檻以下的目標。",
    "minLevel": 7,
    "key": "DA_Pyke19",
    "spell": "Execute Gon' Give it to Ya"
  },
  {
    "name": "銳兒",
    "cost": 5,
    "traits": [
      "R&B",
      "節奏大師"
    ],
    "role": "魔攻坦克",
    "mana": "40/100",
    "hp": "1400",
    "range": 1,
    "unlock": "",
    "en": "Rell",
    "skill": "步行時套盾並召喚喇叭持續攻擊，騎乘後改為衝撞敵群。雙防能強化傷害。",
    "minLevel": 1,
    "key": "DA_Rell19",
    "spell": "Rhythm Blaster / Metal Pony Club"
  },
  {
    "name": "塔莉雅",
    "cost": 5,
    "traits": [
      "海灘流行樂",
      "要不要來首安可曲"
    ],
    "role": "魔攻法師",
    "mana": "0/40",
    "hp": "950",
    "range": 4,
    "unlock": "戰鬥開始時，讓海灘流行樂的強化格上各有一名不同費用的英雄。",
    "en": "Taliyah",
    "skill": "平時連擲三塊岩石，定期沿直線滑行，擊飛敵人並造成最大生命比例的魔傷。",
    "minLevel": 1,
    "key": "DA_Taliyah19",
    "spell": "Crowd Surfing"
  },
  {
    "name": "提摩",
    "cost": 5,
    "traits": [
      "超流行",
      "熱潮製造者"
    ],
    "role": "魔攻法師",
    "mana": "0/100",
    "hp": "900",
    "range": 4,
    "unlock": "收集900 超流行熱度。",
    "en": "Teemo",
    "skill": "普攻傳染病毒，受感染者陣亡後會追擊其他敵人並爆炸。開技能用蘑菇擴大感染範圍。",
    "minLevel": 1,
    "key": "DA_Teemo19",
    "spell": "Going Viral"
  },
  {
    "name": "逆命",
    "cost": 5,
    "traits": [
      "探戈",
      "炫技射手"
    ],
    "role": "魔攻射手",
    "mana": "0/50",
    "hp": "900",
    "range": 4,
    "unlock": "",
    "en": "Twisted Fate",
    "skill": "依商店中的棋子抽牌，刷新過商店就有機會拿戰利品。開技讓五下普攻化為高速多目標飛牌。",
    "minLevel": 1,
    "key": "DA_TwistedFate19",
    "spell": "Wildcard Cortado"
  },
  {
    "name": "菲艾",
    "cost": 5,
    "traits": [
      "電子舞曲",
      "重裝戰士"
    ],
    "role": "物攻鬥士",
    "mana": "0/50",
    "hp": "1200",
    "range": 1,
    "unlock": "",
    "en": "Vi",
    "skill": "為自己與附近友軍套盾，用全像巨拳重擊目標及其周圍。電子舞曲會增加打擊次數並回血。",
    "minLevel": 1,
    "key": "DA_Vi19",
    "spell": "Drop the Beatdown"
  },
  {
    "name": "弗拉迪米爾",
    "cost": 5,
    "traits": [
      "古典樂",
      "奧術大師"
    ],
    "role": "魔攻鬥士",
    "mana": "0/40",
    "hp": "1150",
    "range": 2,
    "unlock": "等級 8+ 且 戰場前2排只部署1位英雄。",
    "en": "Vladimir",
    "skill": "施法迷倒最近三人，定期讓吊燈墜落打擊全場，距離落點愈近傷害愈高。",
    "minLevel": 8,
    "key": "DA_Vladimir19",
    "spell": "The Opera Phantom"
  },
  {
    "name": "婕莉",
    "cost": 5,
    "traits": [
      "哥特",
      "迅捷先鋒"
    ],
    "role": "物攻法師",
    "mana": "0/150",
    "hp": "900",
    "range": 4,
    "unlock": "",
    "en": "Zeri",
    "skill": "在棋盤間高速位移，連射六道能忽略部分物防的雷射，對高物防目標仍有威脅。",
    "minLevel": 1,
    "key": "DA_Zeri19",
    "spell": "Lasers After Midnight"
  },
  {
    "name": "巴龍納什",
    "cost": 7,
    "traits": [
      "一怪樂團"
    ],
    "role": "物攻鬥士",
    "mana": "80/120",
    "hp": "2500",
    "range": 2,
    "unlock": "收集巴龍樂團全部5名成員。 且 用我方最強大的馬爾札哈造成60,000傷害。",
    "en": "Baron Nashor",
    "skill": "召喚樂團和預示者擊飛全場，讓敵人分攤物理與魔法傷害。上場需要兩個人口。",
    "minLevel": 1,
    "key": "DA_BaronNashor19",
    "spell": "Assemble the Ensemble"
  },
  {
    "name": "銳空",
    "cost": 7,
    "traits": [
      "男團",
      "編舞者"
    ],
    "role": "魔攻刺客",
    "mana": "0/55",
    "hp": "1450",
    "range": 2,
    "unlock": "在等級8以上時連贏4場戰鬥 且 在等級8以上時連輸3場戰鬥",
    "en": "Rakan",
    "skill": "衝入敵群散射羽毛並短暫擊飛附近敵人。可部署分身分散火力。",
    "minLevel": 8,
    "key": "DA_Rakan19",
    "spell": "Fly like a Peacock"
  },
  {
    "name": "斯米奇",
    "cost": 7,
    "traits": [
      "爵士樂",
      "殺戮者"
    ],
    "role": "物攻專家",
    "mana": "0/4",
    "hp": "1300",
    "range": 1,
    "unlock": "等級 9+ 且 啟動9項以上非唯一特性。",
    "en": "Smeech",
    "skill": "普攻累積節奏，每四秒開盾並連打四下。累積足夠節奏會產出尚未啟動的特性徽章。",
    "minLevel": 9,
    "key": "DA_Smeech19",
    "spell": "Upswing"
  },
  {
    "name": "索娜",
    "cost": 7,
    "traits": [
      "製作人",
      "合作"
    ],
    "role": "魔攻專家",
    "mana": "0/240",
    "hp": "1000",
    "range": 10,
    "unlock": "等級 10+ 且 合作英雄會在玩家戰鬥期間受到20次鼓舞。",
    "en": "Sona",
    "skill": "以週期性的魔法攻擊與隊友護盾取代普攻。蓄滿魔力後釋放全場音波，分攤傷害並暈眩敵人。",
    "minLevel": 10,
    "key": "DA_Sona19",
    "spell": "feat. Sona"
  }
];
const TRAITS = [
  {
    "id": "Hyperpop",
    "name": "超流行",
    "steps": [
      2,
      3,
      4,
      5
    ],
    "desc": "參戰成員提升生命與攻速。玩家戰鬥後依星等和參與擊殺累積熱潮，達標領獎。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "EDM",
    "name": "電子舞曲",
    "steps": [
      2
    ],
    "desc": "賈克斯和菲艾同時上場能強化各自技能，分別追加穿透光束與額外重拳。",
    "kind": "起源",
    "unique": false,
    "emblem": false
  },
  {
    "id": "Classical",
    "name": "古典樂",
    "steps": [
      2,
      4,
      6
    ],
    "desc": "成員能迷倒敵人、削弱敵方輸出。迷倒時間愈長，團員的增傷愈高。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "GuFeng",
    "name": "古風",
    "steps": [
      2,
      3,
      4
    ],
    "desc": "戰力跟著玩家等級成長，升人口也會提高成員的雙攻與防禦效益。",
    "kind": "起源",
    "unique": false,
    "emblem": false
  },
  {
    "id": "BeachPop",
    "name": "海灘流行樂",
    "steps": [
      3,
      5,
      7
    ],
    "desc": "放置樂器讓鄰近隊友回血，海灘流行樂成員額外得到攻速與回魔。五人可放第二件樂器。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Jazz",
    "name": "爵士樂",
    "steps": [
      2,
      3,
      4
    ],
    "desc": "每開一種非唯一特性，全隊就多一份生命與傷害增幅，適合特性階梯轉陣。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Pentakill",
    "name": "殺五社",
    "steps": [
      3,
      5,
      7
    ],
    "desc": "成員提高雙攻，處決最先進入低血量的幾名敵人並把他們變成己方屍鬼。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Heartsteel",
    "name": "心鋼之聲",
    "steps": [
      1,
      3,
      5,
      7
    ],
    "desc": "一人就能替全隊提供專屬加成。三人和五人時可以選擇本命英雄強化技能。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Rock",
    "name": "搖滾樂",
    "steps": [
      3,
      4,
      5,
      7
    ],
    "desc": "召喚煉獄偶像，團員星等決定它的強度。升階會解鎖回血、衝擊波與閃電。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Illbeats",
    "name": "IllBeats",
    "steps": [
      2,
      3,
      4
    ],
    "desc": "在混音器分配分貝，自訂成員的能力加成。其他隊友也能分到一半效果。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "IonicSpark",
    "name": "Ionic Spark",
    "steps": [
      3,
      5,
      7,
      10
    ],
    "desc": "粉絲定時送上禮物，支援團員續戰和輸出。提高特性等級可強化應援。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "KDA",
    "name": "K/DA",
    "steps": [
      3,
      5,
      7,
      10,
      13,
      15,
      21
    ],
    "desc": "依所有不同成員的總星等解鎖歌曲。開場和第八秒觸發歌曲效果。二星加一星就能開第一階。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "RB",
    "name": "R&B",
    "steps": [
      1,
      2
    ],
    "desc": "只上一人就能替全隊減少技能傷害。梅爾與銳兒同場時會連結，分擔傷害與治療。",
    "kind": "起源",
    "unique": false,
    "emblem": false
  },
  {
    "id": "TrueDamage",
    "name": "True Damage",
    "steps": [
      3,
      5
    ],
    "desc": "唱片 A 面靠獲勝累積閃光，B 面靠落敗。每四回合可決定要兌獎或續存。",
    "kind": "起源",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Arcanist",
    "name": "奧術大師",
    "steps": [
      2,
      4,
      6
    ],
    "desc": "讓全隊獲得魔攻，奧術大師自身得到更高加成，適合搭配多名法系輸出。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Bodyguard",
    "name": "保鑣",
    "steps": [
      2,
      4,
      6
    ],
    "desc": "只要有保鑣存活，全隊就多 15 雙防。保鑣本身依階級取得 22、55、105 雙防。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Choreographer",
    "name": "編舞者",
    "steps": [
      2,
      3,
      4,
      5
    ],
    "desc": "開場前兩排拿護盾，後兩排拿傷害增幅。編舞者獲得的效果加倍。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Prodigy",
    "name": "不世之才",
    "steps": [
      2,
      3,
      4,
      5
    ],
    "desc": "全隊增加魔力回復，成員獲得更多，讓需要多次施放的英雄更快啟動。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Collab",
    "name": "合作",
    "steps": [
      3,
      5
    ],
    "desc": "每局成員都會變動。造成或受到傷害可累積鼓舞、提升雙攻，並取得參演英雄的複製體。",
    "kind": "職業",
    "unique": false,
    "emblem": false
  },
  {
    "id": "Hitmaker",
    "name": "金曲製造機",
    "steps": [
      2,
      4
    ],
    "desc": "全員增加物攻，裝備最多的成員能升為大人物。四人時可同時強化兩位主力。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Manager",
    "name": "經紀人",
    "steps": [
      2,
      3,
      4
    ],
    "desc": "放置聚光燈，讓燈下英雄在戰鬥開始及其後每五秒獲得加成。升階還能回魔與產金。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Renegade",
    "name": "叛徒",
    "steps": [
      2,
      3,
      4,
      5
    ],
    "desc": "提高精準、暴擊率與暴擊傷害，適合集中資源給高爆發英雄。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Slayer",
    "name": "殺戮者",
    "steps": [
      2,
      4,
      6
    ],
    "desc": "成員同時獲得攻速和全能吸血，損失血量時加成會升高，最高能翻倍。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Trickshot",
    "name": "炫技射手",
    "steps": [
      2,
      3,
      4
    ],
    "desc": "普攻與技能能彈射到其他目標，四名時可多彈一次。",
    "kind": "職業",
    "unique": false,
    "emblem": false
  },
  {
    "id": "Swiftstriker",
    "name": "迅捷先鋒",
    "steps": [
      2,
      3,
      4,
      5
    ],
    "desc": "全隊提升 10% 攻速。成員每兩秒額外疊一層攻速，最多五層。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Encore",
    "name": "要不要來首安可曲",
    "steps": [
      2,
      4
    ],
    "desc": "技能發出射彈時再補一發，額外射彈在兩人與四人時分別有 25% 和 50% 效果。",
    "kind": "職業",
    "unique": false,
    "emblem": false
  },
  {
    "id": "Juggernaut",
    "name": "重裝戰士",
    "steps": [
      2,
      4,
      6
    ],
    "desc": "成員受到的傷害降低，血量愈低效果愈好。兩人時為 18% 至 25%，六人時達 35% 至 48%。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "Frontman",
    "name": "主唱",
    "steps": [
      2,
      4,
      6
    ],
    "desc": "全隊增加 100 生命。主唱額外提高最大生命，首次施法後再提升一次。",
    "kind": "職業",
    "unique": false,
    "emblem": true
  },
  {
    "id": "8Bit",
    "name": "8-Bit",
    "steps": [
      1
    ],
    "desc": "團隊累計傷害超過紀錄就能領獎，好運姐的傷害會以三倍計分。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Disco",
    "name": "迪斯可",
    "steps": [
      1
    ],
    "desc": "全隊持續回血。努努和威朗普施放五次技能後，全隊額外獲得大量攻速。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Windblessed",
    "name": "風之女神",
    "steps": [
      1
    ],
    "desc": "開戰時珍娜會召喚龍捲風，先手擊飛路徑上的敵人。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Goth",
    "name": "哥特",
    "steps": [
      1
    ],
    "desc": "婕莉首次打中不同敵人時，吸血蝙蝠會偷取對方物攻並帶回給她。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Synthwave",
    "name": "合成波",
    "steps": [
      1
    ],
    "desc": "蓋倫血量降到 35% 以下時，會將本回合已獲治療與護盾的一部分轉成新護盾。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "BeatMaster",
    "name": "節奏大師",
    "steps": [
      1
    ],
    "desc": "銳兒半血時騎上坐騎並快速補滿血，隨後降低魔力上限並強化普攻。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Mariachi",
    "name": "流浪樂手",
    "steps": [
      1
    ],
    "desc": "奈德麗高血量施放時化身美洲獅，低於半血會拉開距離，切回人類形態。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "BoyBand",
    "name": "男團",
    "steps": [
      1
    ],
    "desc": "銳空可放置分身。分身繼承部分生命與傷害，也會複製本體的完整道具與徽章。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Emo",
    "name": "情緒搖滾",
    "steps": [
      1
    ],
    "desc": "阿姆姆開戰時若身邊沒有隊友，會獲得額外雙防。可以獨自頂在第一排。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "HypeMan",
    "name": "熱潮製造者",
    "steps": [
      1
    ],
    "desc": "超流行英雄每累積一定量的輸出或承傷，就能額外累積熱潮。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Tango",
    "name": "探戈",
    "steps": [
      1
    ],
    "desc": "離逆命最近的隊友成為舞伴，提升攻速，並讓傷害附帶燃燒與重創。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Country",
    "name": "鄉村音樂",
    "steps": [
      1
    ],
    "desc": "亞歷斯塔的額外生命超過 450 時，開場會再獲得 15% 續戰力。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "MelodicHeart",
    "name": "旋律之心",
    "steps": [
      1
    ],
    "desc": "關在開戰前 12 秒籠罩於黯霧，能避開普攻，身在霧中的友軍也會減傷。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "OneMonsterBand",
    "name": "一怪樂團",
    "steps": [
      1
    ],
    "desc": "巴龍納什占兩格人口，具備控場免疫。首度施放後會吸取敵方多種能力值。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "RecordMogul",
    "name": "音樂界巨頭",
    "steps": [
      1
    ],
    "desc": "定期取得唱片合約。簽約者獲得增傷，擊殺還能永久提高蒙多醫生的生命。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Indie",
    "name": "硬地音樂",
    "steps": [
      1
    ],
    "desc": "瑟菈紛在戰後帶回隨機英雄，隊伍追出一名和四名三星時，會分別升為閃耀新星及超級巨星。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Producer",
    "name": "製作人",
    "steps": [
      1
    ],
    "desc": "索娜可挑選一個樂團共同演出並加入其特性，額外物攻與攻速會轉成魔攻。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Freestyle",
    "name": "自由發揮",
    "steps": [
      1
    ],
    "desc": "True Damage 版阿卡莉依唱片面切換收益，A 面產金、B 面回復棋手生命。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  },
  {
    "id": "Composer",
    "name": "作曲",
    "steps": [
      1
    ],
    "desc": "收集商店的神祕樂器提高全隊魔攻。集齊五種且馬爾札哈傷害達標後可解鎖巴龍納什。",
    "kind": "唯一",
    "unique": true,
    "emblem": false
  }
];
