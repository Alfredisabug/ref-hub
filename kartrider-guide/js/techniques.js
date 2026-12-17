// Classic PC KartRider (SR / Z7 / HT / 9代 / X代) Technique Database
// All timings are in milliseconds for a standard right-hand turn unless noted.

export const TECHNIQUES = [
  {
    id: 'boost-start',
    name: '完美起步',
    englishName: 'Boost Start',
    category: 'basic',
    categoryLabel: '入門基礎',
    stars: 1,
    shortDesc: '倒數 GO! 亮起瞬間精準加速，搶佔開局領先位置。',
    subtitle: '開局第一秒的勝負關鍵：抓準倒數結束點火，觸發起步小噴。',
    durationMs: 1400,
    pathType: 'straight',
    steps: [
      {
        startMs: 0,
        endMs: 550,
        keys: '等待 3 · 2 · 1',
        title: '放開所有按鍵準備',
        desc: '倒數期間手指懸停在 ↑ 上方，切勿提前按死，否則會失去起步加速判定。'
      },
      {
        startMs: 550,
        endMs: 1400,
        keys: '↑ (精準點按並按住)',
        title: 'GO! 亮起瞬間踩下油門',
        desc: '在倒數最後一拍轉為 GO! 的瞬間按下 ↑ 並持續按住，車尾會噴出起步火焰。'
      }
    ],
    timeline: [
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 550, endMs: 1350 }
    ],
    tips: [
      '把注意力放在倒數音效的第三聲後一拍，節奏比純看畫面更穩。',
      '太早按不會觸發失敗懲罰，但只會以一般慢速起步。'
    ],
    mistakes: [
      '倒數「1」還沒消失就先按住 ↑，導致錯失起步加速。',
      '太晚按下，被後方車流擠到或撞成一團。'
    ]
  },
  {
    id: 'optimal-drift',
    name: '最佳化飄移',
    englishName: 'Optimal Drift',
    category: 'basic',
    categoryLabel: '核心基本功',
    stars: 2,
    shortDesc: '最小掉速、高效率集氣，所有高階連噴與拖飄的母體技術。',
    subtitle: '以右彎為例：短按 Shift 起飄 → 及時反打 ← 拉正 → 鬆開 ↑ 再點 ↑ 觸發小噴。',
    durationMs: 1600,
    pathType: 'optimal',
    steps: [
      {
        startMs: 0,
        endMs: 280,
        keys: '↑ + →',
        title: '入彎前微切路線',
        desc: '維持按住 ↑ 加速，入彎前先輕壓 → 讓車頭稍微朝向彎心。'
      },
      {
        startMs: 280,
        endMs: 460,
        keys: '↑ + → + Shift (輕點)',
        title: '短促點按 Shift 起飄',
        desc: '同時按下 → 與 Shift 約 150~180ms 即放開 Shift，切忌長按死抓。'
      },
      {
        startMs: 460,
        endMs: 820,
        keys: '↑ + ← (反打拉正)',
        title: '反打方向斷開側滑',
        desc: '車頭角度足夠後立刻反打 ←，把車身拉回出彎方向，減少橫向掉速。'
      },
      {
        startMs: 820,
        endMs: 1600,
        keys: '放開 ↑ → 快點 ↑ (小噴)',
        title: '回正瞬間觸發小噴',
        desc: '胎痕結束時迅速放開 ↑ 再按下 ↑，觸發小噴把速度瞬間拉回頂峰。'
      }
    ],
    timeline: [
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 0, endMs: 820 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 920, endMs: 1550 },
      { key: 'ArrowRight', label: '→ 右轉', type: 'dir', startMs: 120, endMs: 460 },
      { key: 'ArrowLeft', label: '← 反打', type: 'dir', startMs: 500, endMs: 840 },
      { key: 'Shift', label: 'Shift 甩尾', type: 'shift', startMs: 280, endMs: 450 }
    ],
    tips: [
      '觀察地面胎痕：最佳化的胎痕是「細長且平滑的圓弧」，不會出現兩條又黑又粗的重煞痕。',
      'Shift 按越短，掉速越少；靠車頭慣性滑過彎心最順。'
    ],
    mistakes: [
      'Shift 按太久（超過 0.4 秒），車速掉到 120 以下且集氣反而變慢。',
      '忘記反打 ← 或反打太晚，車頭直接轉過頭撞內牆。'
    ]
  },
  {
    id: 'cutting-double',
    name: '斷位雙噴',
    englishName: 'Cutting / Double Drift',
    category: 'advanced',
    categoryLabel: '進階噴射',
    stars: 3,
    shortDesc: '用第二次輕點 Shift 強行切斷甩尾，直線也能快速補氣接兩次小噴。',
    subtitle: '經典 PC 版最具代表性的節奏技：兩下 Shift 切角＋「嗒-嗒」雙擊 ↑ 雙噴。',
    durationMs: 1850,
    pathType: 'cutting',
    steps: [
      {
        startMs: 0,
        endMs: 360,
        keys: '↑ + → + Shift',
        title: '第一飄起手',
        desc: '按住 ↑，同時按下 → 與第一下 Shift 帶出約 25°~30° 側滑角。'
      },
      {
        startMs: 360,
        endMs: 740,
        keys: '↑ + ← + Shift (輕點)',
        title: '反打並點第二下 Shift 斷位',
        desc: '反打 ← 拉回車頭的同時，極短促地點一下 Shift 切斷第一次飄移軌跡。'
      },
      {
        startMs: 740,
        endMs: 1080,
        keys: '放開 ↑ → 點 ↑ (第一噴)',
        title: '第一下小噴出火',
        desc: '放開所有方向與 Shift，迅速放開並按下 ↑ 觸發第一段小噴。'
      },
      {
        startMs: 1080,
        endMs: 1850,
        keys: '放開 ↑ → 再按 ↑ (第二噴)',
        title: '緊接第二下小噴',
        desc: '間隔約 180~250ms 再次點按 ↑ 並按住，完成經典「斷位雙噴」加速。'
      }
    ],
    timeline: [
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 0, endMs: 740 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 830, endMs: 1050 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 1160, endMs: 1800 },
      { key: 'ArrowRight', label: '→ 右轉', type: 'dir', startMs: 150, endMs: 420 },
      { key: 'ArrowLeft', label: '← 反打', type: 'dir', startMs: 460, endMs: 760 },
      { key: 'Shift', label: 'Shift 甩尾', type: 'shift', startMs: 200, endMs: 380 },
      { key: 'Shift', label: 'Shift 甩尾', type: 'shift', startMs: 520, endMs: 650 }
    ],
    tips: [
      '雙噴的關鍵在「第一個 Shift 放開後、第二個 Shift 與反打 ← 幾乎同步」，不能拖泥帶水。',
      '最後兩下 ↑ 的節奏像敲門「嗒、嗒」，按住第二下繼續前進。'
    ],
    mistakes: [
      '第二下 Shift 按太重，變成往反方向大甩尾。',
      '兩下 ↑ 間隔太短（連點成一次）或太長（超過小噴判定窗），導致只噴出一火。'
    ]
  },
  {
    id: 'chain-drift',
    name: '連噴（連續噴射）',
    englishName: 'Chain Drift',
    category: 'advanced',
    categoryLabel: '進階噴射',
    stars: 3,
    shortDesc: '在 U 型彎或長圓弧彎中不中斷節奏地「噴射＋起飄」無限循環。',
    subtitle: '口訣：「甩 → 拉 → 噴+甩 → 拉 → 噴+甩」，兼顧高速過急彎與大量集氣。',
    durationMs: 2200,
    pathType: 'chain',
    steps: [
      {
        startMs: 0,
        endMs: 450,
        keys: '↑ + → + Shift',
        title: '第一飄起手',
        desc: '入彎按住 ↑，同時 → + Shift 輕甩進入第一段滑行。'
      },
      {
        startMs: 450,
        endMs: 820,
        keys: '↑ + ← (反打)',
        title: '反打準備銜接噴射',
        desc: '反打 ← 收束車身角度，準備放開 ↑。'
      },
      {
        startMs: 820,
        endMs: 1320,
        keys: '點 ↑ + → + Shift (噴同時甩)',
        title: '噴火瞬間同步第二飄',
        desc: '重新按下 ↑ 觸發第一噴的同時，立刻 → + Shift 進入第二飄，接著再反打 ←。'
      },
      {
        startMs: 1320,
        endMs: 2200,
        keys: '點 ↑ + → + Shift → 收尾小噴',
        title: '第三循環並出彎',
        desc: '重複「噴+甩 → 反打」節奏，最後出彎補上一次乾淨小噴加速離開。'
      }
    ],
    timeline: [
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 0, endMs: 740 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 840, endMs: 1380 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 1480, endMs: 2150 },
      { key: 'ArrowRight', label: '→ 右轉', type: 'dir', startMs: 120, endMs: 440 },
      { key: 'ArrowRight', label: '→ 右轉', type: 'dir', startMs: 840, endMs: 1120 },
      { key: 'ArrowLeft', label: '← 反打', type: 'dir', startMs: 480, endMs: 760 },
      { key: 'ArrowLeft', label: '← 反打', type: 'dir', startMs: 1160, endMs: 1420 },
      { key: 'Shift', label: 'Shift 甩尾', type: 'shift', startMs: 180, endMs: 400 },
      { key: 'Shift', label: 'Shift 甩尾', type: 'shift', startMs: 860, endMs: 1060 }
    ],
    tips: [
      '「噴」跟「下一飄」是同時發生的：手指按下 ↑ 的瞬間，另一隻手同時點下 → + Shift。',
      '節奏穩比手速快更重要，剛開始可用 0.5x 或 0.75x 練習器抓拍子。'
    ],
    mistakes: [
      '反打還沒拉正就急著按下一飄，導致角度越疊越大最後撞內牆。',
      '放開 ↑ 的空檔太長，速度掉太多變成「假連噴」。'
    ]
  },
  {
    id: 'tap-drift',
    name: '點飄 / 輕飄補氣',
    englishName: 'Tap Drift',
    category: 'pro',
    categoryLabel: '實戰控氣',
    stars: 2,
    shortDesc: '集氣條差一點點滿時，以極短輕飄補滿氮氣且幾乎不掉速。',
    subtitle: '實戰中「差 5% 滿氣」的救星，用 80ms 極短甩尾換一張 N2O。',
    durationMs: 1200,
    pathType: 'tap',
    steps: [
      {
        startMs: 0,
        endMs: 300,
        keys: '↑ + → + Shift (極短)',
        title: '極短促輕點 Shift',
        desc: '按住 ↑ 的同時，輕點 → + Shift 約 70~100ms 立刻放開，車身只微微側滑。'
      },
      {
        startMs: 300,
        endMs: 650,
        keys: '↑ + ← (微反打)',
        title: '瞬間回正車頭',
        desc: '極短反打 ← 抵銷微幅偏角，保持貼近直線前進。'
      },
      {
        startMs: 650,
        endMs: 1200,
        keys: '放開 ↑ → 點 ↑',
        title: '補滿氣條並接小噴',
        desc: '補滿最後一點集氣拿到 N2O，順手接一個小噴維持高速。'
      }
    ],
    timeline: [
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 0, endMs: 600 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 700, endMs: 1150 },
      { key: 'ArrowRight', label: '→ 右轉', type: 'dir', startMs: 180, endMs: 300 },
      { key: 'ArrowLeft', label: '← 反打', type: 'dir', startMs: 330, endMs: 520 },
      { key: 'Shift', label: 'Shift 甩尾', type: 'shift', startMs: 180, endMs: 280 }
    ],
    tips: [
      '點飄常用於直線尾端或緩彎前，湊滿一格氣後馬上開氮氣進下一彎。',
      'Shift 真的只是「輕敲一下」，感覺像彈鋼琴。'
    ],
    mistakes: [
      '輕點變成重按，反而多掉 30 km/h 速度得不償失。'
    ]
  },
  {
    id: 'drag-drift',
    name: '拖飄（開氣大彎）',
    englishName: 'Drag Drift',
    category: 'pro',
    categoryLabel: '實戰高速',
    stars: 3,
    shortDesc: '先開 N2O 氮氣再用高速慣性滑過長彎，一次集滿大半管氣！',
    subtitle: '九代/X代後的高速核心：氮氣推進＋長距離平滑側滑，出彎直接多一張氣。',
    durationMs: 1900,
    pathType: 'drag',
    steps: [
      {
        startMs: 0,
        endMs: 320,
        keys: '↑ + Ctrl (開 N2O)',
        title: '入彎前先噴氮氣',
        desc: '按 Ctrl 啟動 N2O 進入最高速狀態，準備用高速慣性過彎。'
      },
      {
        startMs: 320,
        endMs: 540,
        keys: '↑ + → + Shift (輕點帶角)',
        title: '輕點起飄帶出側滑角',
        desc: '輕點 → + Shift 讓車尾滑出約 30° 後就放開 Shift，靠高速慣性維持滑行。'
      },
      {
        startMs: 540,
        endMs: 1350,
        keys: '↑ + → / ← (微調角度)',
        title: '方向鍵控車頭滑過全彎',
        desc: '不按 Shift，僅用 → 與 ← 微調車頭指向彎心，看著集氣條飛速上漲。'
      },
      {
        startMs: 1350,
        endMs: 1900,
        keys: '← 拉正 → 點 ↑ 小噴',
        title: '出彎拉正接小噴',
        desc: '出彎時反打 ← 拉直車身，視情況接小噴維持尾速。'
      }
    ],
    timeline: [
      { key: 'Control', label: 'Ctrl 氮氣', type: 'ctrl', startMs: 60, endMs: 240 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 0, endMs: 1350 },
      { key: 'ArrowUp', label: '↑ 油門', type: 'up', startMs: 1450, endMs: 1850 },
      { key: 'ArrowRight', label: '→ 右轉', type: 'dir', startMs: 320, endMs: 880 },
      { key: 'ArrowLeft', label: '← 反打', type: 'dir', startMs: 1120, endMs: 1400 },
      { key: 'Shift', label: 'Shift 甩尾', type: 'shift', startMs: 320, endMs: 490 }
    ],
    tips: [
      '拖飄的精髓是「放開 Shift 之後還在滑」，利用氮氣推力把過彎時間壓到最短。',
      '如果發現車頭太往內切，輕點 ← 就能把弧度放大避免撞內牆。'
    ],
    mistakes: [
      '氮氣還沒開就先甩尾，速度不夠導致拖不動、半途停下來。',
      '全程死按著 Shift 拖飄，會嚴重吃掉氮氣的加速效果。'
    ]
  }
];
