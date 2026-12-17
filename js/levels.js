// 10 Wave-Tuned Levels + 5 Mountain Atlas Cards + First-Time Mechanic Cards + i18n
// Normalized X (0..1 of logical width 390), Y increases UPWARD from 0.

const ROPE_TIERS = [
  { id: 'short',  label: { zh: '短绳', en: 'Short' }, sub: { zh: '稳', en: 'Safe' }, maxLen: 180, baseWidth: 4.4, baseGreen: 0.50, barSpeedMult: 0.88 },
  { id: 'medium', label: { zh: '中绳', en: 'Mid' },   sub: { zh: '均', en: 'Mid' },  maxLen: 262, baseWidth: 2.7, baseGreen: 0.29, barSpeedMult: 1.06 },
  { id: 'long',   label: { zh: '长绳', en: 'Long' },  sub: { zh: '远', en: 'Far' },  maxLen: 362, baseWidth: 1.45, baseGreen: 0.14, barSpeedMult: 1.24 }
];

const ATLAS_PEAKS = [
  {
    id: 0,
    name: { zh: '青岚圣峰 · 珠穆朗玛', en: 'Mt. Everest · Jade Peak' },
    shortName: { zh: '青岚圣峰', en: 'Jade Peak' },
    unlockedByLevels: [1, 2, 3, 4, 5],
    available: true,
    palette: {
      sky: '#94D8B0', sky2: '#BCE8D4',
      ridge1: '#7BC4A3', ridge2: '#5EB096', ridge3: '#299184', ridge4: '#0D6E73',
      rockDark: '#08173D', rockMid: '#0D2354', rockLight: '#173775',
      ice: '#EAFBF2', iceMuted: '#BCE8D4', gold: '#F2D06B', danger: '#E86A5D',
      sun: '#E5FAEE', updraft: '#FFF3D1'
    }
  },
  {
    id: 1,
    name: { zh: '赤霞火山 · 乞力马扎罗', en: 'Kilimanjaro · Ember Peak' },
    shortName: { zh: '赤霞火山', en: 'Ember Peak' },
    unlockedByLevels: [6, 7, 8, 9, 10],
    available: true,
    palette: {
      sky: '#E8B89A', sky2: '#F5D6B8',
      ridge1: '#D49A83', ridge2: '#B57368', ridge3: '#844853', ridge4: '#52293D',
      rockDark: '#1E1124', rockMid: '#311B38', rockLight: '#492952',
      ice: '#FFF3E8', iceMuted: '#E8C8B8', gold: '#F7CE68', danger: '#FF6B5B',
      sun: '#FFF0D6', updraft: '#FFE0A3'
    }
  },
  {
    id: 2,
    name: { zh: '冰蓝雪巅 · 勃朗峰', en: 'Mont Blanc · Frost Peak' },
    shortName: { zh: '冰蓝雪巅', en: 'Frost Peak' },
    unlockedByLevels: [11, 12, 13, 14, 15],
    available: false,
    palette: {
      sky: '#A2CBE0', sky2: '#D0E8F2',
      ridge1: '#7EABC7', ridge2: '#5685A8', ridge3: '#2E5B82', ridge4: '#173859',
      rockDark: '#07152B', rockMid: '#0E2447', rockLight: '#1B3A69',
      ice: '#EDF8FF', iceMuted: '#C2DFF0', gold: '#F5D376', danger: '#E86A5D',
      sun: '#FFFFFF', updraft: '#D9F4FF'
    }
  },
  {
    id: 3,
    name: { zh: '极光寒崖 · 迪纳利峰', en: 'Denali · Aurora Cliff' },
    shortName: { zh: '极光寒崖', en: 'Aurora Cliff' },
    unlockedByLevels: [16, 17, 18, 19, 20],
    available: false,
    palette: {
      sky: '#5E8A94', sky2: '#89C4B8',
      ridge1: '#45707E', ridge2: '#2F5566', ridge3: '#1D3B4D', ridge4: '#102433',
      rockDark: '#07111C', rockMid: '#0F2033', rockLight: '#1A3450',
      ice: '#E5FCF8', iceMuted: '#AEDCD4', gold: '#F5D376', danger: '#E86A5D',
      sun: '#C7FFF0', updraft: '#C7FFF0'
    }
  },
  {
    id: 4,
    name: { zh: '暮樱云峰 · 阿空加瓜', en: 'Aconcagua · Dusk Peak' },
    shortName: { zh: '暮樱云峰', en: 'Dusk Peak' },
    unlockedByLevels: [21, 22, 23, 24, 25],
    available: false,
    palette: {
      sky: '#C9B3D6', sky2: '#E8D5E8',
      ridge1: '#A88EB8', ridge2: '#836796', ridge3: '#5B4370', ridge4: '#38254A',
      rockDark: '#160D24', rockMid: '#26173D', rockLight: '#3B255C',
      ice: '#FBF2FF', iceMuted: '#DCCAE8', gold: '#F7D479', danger: '#F06A6A',
      sun: '#FFF2F8', updraft: '#FFEAF7'
    }
  }
];

// First-time mechanic explanation cards (shown once per mechanic!)
const MECHANIC_CARDS = {
  basic: {
    id: 'basic',
    title: { zh: '两步轻松登顶', en: 'Climb in Two Taps' },
    desc: {
      zh: '① 瞄准线扫到岩块时轻点屏幕甩出岩钉\n② 游标进入绿色完美区时再轻点即可飞跃',
      en: '1. Tap when the sweep line hits a rock to anchor.\n2. Tap inside the green timing zone to leap!'
    },
    icon: 'basic'
  },
  long_rope: {
    id: 'long_rope',
    title: { zh: '新技巧 · 切换长绳', en: 'New · Long Rope' },
    desc: {
      zh: '短绳够不到远处断崖时，点底部切换【中绳/长绳】\n绳子越长越细、完美区越窄，但能一步跨越险峰！',
      en: 'Switch to Mid or Long Rope at the bottom to clear wide gaps.\nLonger ropes stretch thinner with a tighter green zone!'
    },
    icon: 'long_rope'
  },
  crack: {
    id: 'crack',
    title: { zh: '新障碍 · 裂缝脆岩', en: 'Hazard · Cracked Rock' },
    desc: {
      zh: '轻裂岩打1次不会碎；重裂岩站上去才开始倒计时；\n深红极脆岩打中即倒计时，请果断起跳！',
      en: 'Light cracks survive 1 pin; Heavy cracks crumble once stood on;\nCrimson cracks tick the moment your piton hits!'
    },
    icon: 'crack'
  },
  moving: {
    id: 'moving',
    title: { zh: '新障碍 · 移动浮岩', en: 'Hazard · Moving Rock' },
    desc: {
      zh: '带有两侧箭头的浮岩会左右飘移。\n等它飘到瞄准线前方时提前轻点甩钉，稳稳借力！',
      en: 'Floating rocks with side chevrons drift horizontally.\nTime your anchor as it glides into your sweep path!'
    },
    icon: 'moving'
  },
  updraft: {
    id: 'updraft',
    title: { zh: '火山助力 · 上升热气流', en: 'Volcano · Rising Updraft' },
    desc: {
      zh: '赤霞火山特有的温暖上升气流！\n向热气流内的岩块起跳时，绿色完美区会自动加宽！',
      en: 'Warm rising currents of Kilimanjaro!\nLeaping to a rock inside an updraft widens your green timing zone!'
    },
    icon: 'updraft'
  }
};

const PAL_CH1 = ATLAS_PEAKS[0].palette;
const PAL_CH2 = ATLAS_PEAKS[1].palette;

// Wave-tuned 10 Levels (every level has explicit ahaMoment, wave role, and verified reachability!)
const LEVELS = [
  // ================= 第 1 章：青岚圣峰 =================
  {
    id: 1, atlasId: 0, fragIdx: 0, isBoss: false, introCard: 'basic',
    waveRole: 'intro',
    ahaMoment: '瞄准甩钉 + 踩中绿条就能帅气登顶，短绳超稳！',
    name: { zh: '山麓初阶', en: 'Foothill Trail' },
    displayMeters: 220, worldHeight: 1180,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.15, barSpeed: 0.96, palette: PAL_CH1,
    updrafts: [],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '山麓起点', en: 'Base Camp' } },
      { x: 0.34, y: 255, w: 100, h: 48, type: 'rock' },
      { x: 0.62, y: 385, w: 100, h: 48, type: 'rock' },
      { x: 0.50, y: 525, w: 130, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.32, y: 665, w: 98, h: 48, type: 'rock' },
      { x: 0.64, y: 805, w: 98, h: 48, type: 'rock' },
      { x: 0.50, y: 955, w: 144, h: 52, type: 'summit', label: { zh: '青岚哨台', en: 'Jade Outlook' } }
    ]
  },
  {
    id: 2, atlasId: 0, fragIdx: 1, isBoss: false, introCard: 'long_rope',
    waveRole: 'challenge',
    ahaMoment: '短绳够不到断崖！切长绳虽然绿条窄，但能一步跨越！',
    name: { zh: '长绳试炼', en: 'Long Rope Gap' },
    displayMeters: 320, worldHeight: 1740,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.28, barSpeed: 1.08, palette: PAL_CH1,
    updrafts: [],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '起点营地', en: 'Start Camp' } },
      { x: 0.28, y: 265, w: 94, h: 46, type: 'rock' },
      { x: 0.68, y: 405, w: 94, h: 46, type: 'rock' },
      { x: 0.34, y: 550, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 705, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.26, y: 860, w: 92, h: 46, type: 'rock' },
      { x: 0.74, y: 1000, w: 92, h: 46, type: 'rock' },
      // Requires Long Rope (~288px gap)
      { x: 0.30, y: 1245, w: 98, h: 48, type: 'rock' },
      { x: 0.62, y: 1405, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1580, w: 140, h: 52, type: 'summit', label: { zh: '断崖石门', en: 'Cliff Gate' } }
    ]
  },
  {
    id: 3, atlasId: 0, fragIdx: 2, isBoss: false, introCard: 'crack',
    waveRole: 'peak',
    ahaMoment: '轻裂岩打一次不会碎，但同一块打两次或重裂岩站稳后就要果断起跳！',
    name: { zh: '裂石危崖', en: 'Cracked Crags' },
    displayMeters: 380, worldHeight: 1940,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.30, barSpeed: 1.10, palette: PAL_CH1,
    updrafts: [],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '裂谷起点', en: 'Rift Base' } },
      { x: 0.70, y: 265, w: 92, h: 46, type: 'rock' },
      { x: 0.32, y: 415, w: 94, h: 46, type: 'crack1' },
      { x: 0.68, y: 575, w: 92, h: 46, type: 'rock' },
      { x: 0.32, y: 730, w: 94, h: 46, type: 'crack1' },
      { x: 0.50, y: 890, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.74, y: 1055, w: 94, h: 46, type: 'crack1' },
      { x: 0.28, y: 1265, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 1445, w: 94, h: 46, type: 'crack2' },
      { x: 0.34, y: 1615, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1785, w: 140, h: 52, type: 'summit', label: { zh: '碎石尖顶', en: 'Shatter Spire' } }
    ]
  },
  {
    id: 4, atlasId: 0, fragIdx: 3, isBoss: false, introCard: null,
    waveRole: 'breather', // Intentionally easier & super rewarding after Level 3!
    ahaMoment: '专门瞄准发光小石块能白嫖岩钉，长绳跳级真解压！',
    name: { zh: '星石奖励道', en: 'Piton Bounty' },
    displayMeters: 420, worldHeight: 1860,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.24, barSpeed: 1.04, palette: PAL_CH1,
    updrafts: [],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '星石山脚', en: 'Star Base' } },
      { x: 0.30, y: 265, w: 72, h: 40, type: 'small' },
      { x: 0.68, y: 410, w: 94, h: 46, type: 'rock' },
      { x: 0.32, y: 555, w: 72, h: 40, type: 'small' },
      { x: 0.66, y: 705, w: 94, h: 46, type: 'rock' },
      { x: 0.50, y: 865, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.28, y: 1020, w: 72, h: 40, type: 'small' },
      { x: 0.72, y: 1185, w: 94, h: 46, type: 'rock' },
      { x: 0.34, y: 1350, w: 72, h: 40, type: 'small' },
      { x: 0.64, y: 1525, w: 94, h: 46, type: 'rock' },
      { x: 0.50, y: 1700, w: 140, h: 52, type: 'summit', label: { zh: '云桥古台', en: 'Cloud Terrace' } }
    ]
  },
  {
    id: 5, atlasId: 0, fragIdx: 4, isBoss: true, introCard: 'moving',
    waveRole: 'boss',
    ahaMoment: '在半山营地选「加粗绳索」后，后半段长绳冲顶稳多了！',
    name: { zh: '巅峰 · 珠穆朗玛', en: 'BOSS · Mt. Everest' },
    displayMeters: 8848, worldHeight: 2560,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.38, barSpeed: 1.18, palette: PAL_CH1,
    updrafts: [],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '珠峰大本营', en: 'Base Camp' } },
      { x: 0.28, y: 275, w: 92, h: 46, type: 'rock' },
      { x: 0.68, y: 435, w: 92, h: 46, type: 'crack1' },
      { x: 0.50, y: 610, w: 90, h: 44, type: 'moving', moveAmp: 80, moveSpeed: 1.30 },
      { x: 0.28, y: 780, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 950, w: 128, h: 48, type: 'camp', label: { zh: '一号营地', en: 'Camp I' } },
      { x: 0.74, y: 1125, w: 92, h: 46, type: 'crack2' },
      { x: 0.28, y: 1365, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1550, w: 88, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.42 },
      { x: 0.50, y: 1735, w: 128, h: 48, type: 'camp', label: { zh: '冲顶营地', en: 'Summit Camp' } },
      { x: 0.26, y: 1920, w: 90, h: 44, type: 'crack2' },
      { x: 0.72, y: 2155, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 2390, w: 150, h: 56, type: 'summit', label: { zh: '珠穆朗玛之巅', en: 'Everest Summit' } }
    ]
  },

  // ================= 第 2 章：赤霞火山（专属助力：上升热气流！） =================
  {
    id: 6, atlasId: 1, fragIdx: 0, isBoss: false, introCard: 'updraft',
    waveRole: 'breather', // Fresh chapter dip + helpful updrafts!
    ahaMoment: '火山热气流能帮我加宽绿区，借它飞跃远岩真舒服！',
    name: { zh: '热浪山道', en: 'Thermal Ridge' },
    displayMeters: 360, worldHeight: 1840,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.30, barSpeed: 1.12, palette: PAL_CH2,
    updrafts: [
      { yMin: 360, yMax: 760 },
      { yMin: 1120, yMax: 1520 }
    ],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '赤霞山脚', en: 'Ember Base' } },
      { x: 0.70, y: 265, w: 94, h: 46, type: 'rock' },
      { x: 0.30, y: 440, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 635, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 830, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.28, y: 1005, w: 92, h: 46, type: 'rock' },
      { x: 0.72, y: 1225, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 1455, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1675, w: 140, h: 52, type: 'summit', label: { zh: '赤岩烽台', en: 'Ember Beacon' } }
    ]
  },
  {
    id: 7, atlasId: 1, fragIdx: 1, isBoss: false, introCard: null,
    waveRole: 'peak',
    ahaMoment: '先借热气流稳过第一段，再一鼓作气冲过重裂岩！',
    name: { zh: '灼热裂谷', en: 'Scorched Rift' },
    displayMeters: 420, worldHeight: 2060,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.36, barSpeed: 1.18, palette: PAL_CH2,
    updrafts: [
      { yMin: 1200, yMax: 1620 }
    ],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '裂谷营地', en: 'Rift Camp' } },
      { x: 0.28, y: 270, w: 92, h: 44, type: 'crack1' },
      { x: 0.72, y: 435, w: 92, h: 44, type: 'crack2' },
      { x: 0.50, y: 610, w: 88, h: 44, type: 'moving', moveAmp: 82, moveSpeed: 1.35 },
      { x: 0.28, y: 785, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 960, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.74, y: 1140, w: 92, h: 44, type: 'crack2' },
      { x: 0.26, y: 1385, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 1605, w: 92, h: 44, type: 'crack2' },
      { x: 0.50, y: 1885, w: 140, h: 52, type: 'summit', label: { zh: '熔岩断崖', en: 'Lava Ledge' } }
    ]
  },
  {
    id: 8, atlasId: 1, fragIdx: 2, isBoss: false, introCard: null,
    waveRole: 'breather', // Fun rhythm dip after Level 7!
    ahaMoment: '等移动石头飘到正上方再点，比追着它打稳多了！',
    name: { zh: '玄武浮桥', en: 'Basalt Drift' },
    displayMeters: 480, worldHeight: 2040,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.36, barSpeed: 1.15, palette: PAL_CH2,
    updrafts: [
      { yMin: 500, yMax: 900 },
      { yMin: 1300, yMax: 1680 }
    ],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '玄武起点', en: 'Basalt Base' } },
      { x: 0.50, y: 285, w: 92, h: 44, type: 'moving', moveAmp: 84, moveSpeed: 1.38 },
      { x: 0.28, y: 460, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 640, w: 92, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.45 },
      { x: 0.72, y: 815, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 990, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.28, y: 1170, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 1365, w: 92, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.50 },
      { x: 0.72, y: 1560, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1865, w: 140, h: 52, type: 'summit', label: { zh: '玄武石冠', en: 'Basalt Crown' } }
    ]
  },
  {
    id: 9, atlasId: 1, fragIdx: 3, isBoss: false, introCard: null,
    waveRole: 'peak',
    ahaMoment: '面对深红极脆岩，打上钉子就要毫不犹豫完成起跳！',
    name: { zh: '绝命窄石', en: 'Razor Spire' },
    displayMeters: 540, worldHeight: 2260,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.46, barSpeed: 1.24, palette: PAL_CH2,
    updrafts: [
      { yMin: 1400, yMax: 1800 }
    ],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '火山山门', en: 'Crater Gate' } },
      { x: 0.72, y: 275, w: 68, h: 38, type: 'small' },
      { x: 0.28, y: 455, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 645, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 840, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.50 },
      { x: 0.50, y: 1030, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.26, y: 1225, w: 88, h: 44, type: 'crack2' },
      { x: 0.74, y: 1465, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1680, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.58 },
      { x: 0.28, y: 1895, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2100, w: 140, h: 52, type: 'summit', label: { zh: '赤霞前哨', en: 'Ember Outpost' } }
    ]
  },
  {
    id: 10, atlasId: 1, fragIdx: 4, isBoss: true, introCard: null,
    waveRole: 'boss',
    ahaMoment: '合理选营地强化 + 借热气流，终于拼齐第二张完整名峰图鉴！',
    name: { zh: '巅峰 · 乞力马扎罗', en: 'BOSS · Kilimanjaro' },
    displayMeters: 5895, worldHeight: 2760,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.52, barSpeed: 1.32, palette: PAL_CH2,
    updrafts: [
      { yMin: 560, yMax: 920 },
      { yMin: 2100, yMax: 2520 }
    ],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '火山大本营', en: 'Base Camp' } },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack1' },
      { x: 0.50, y: 460, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.48 },
      { x: 0.74, y: 650, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 860, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1050, w: 128, h: 48, type: 'camp', label: { zh: '一号营地', en: 'Camp I' } },
      { x: 0.74, y: 1255, w: 88, h: 44, type: 'crack2' },
      { x: 0.26, y: 1500, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1705, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.60 },
      { x: 0.50, y: 1900, w: 128, h: 48, type: 'camp', label: { zh: '火山口营地', en: 'Crater Camp' } },
      { x: 0.26, y: 2095, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2335, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2580, w: 152, h: 56, type: 'summit', label: { zh: '乞力马扎罗之巅', en: 'Kilimanjaro Peak' } }
    ]
  }
];

const CAMP_UPGRADES = [
  {
    id: 'thicker_rope',
    title: { zh: '加粗绳索', en: 'Thicker Rope' },
    desc: { zh: '绳索变粗更稳固，跳跃完美绿区 +30%', en: 'Reinforces rope and widens green zone +30%' },
    badge: { zh: '绿区+', en: 'Zone+' },
    apply(game) {
      game.mods.ropeThickness += 0.9;
      game.mods.greenBonus *= 1.30;
    }
  },
  {
    id: 'add_pitons',
    title: { zh: '补充岩钉', en: 'Extra Pitons' },
    desc: { zh: '行囊立即增加 +5 颗岩钉，放心挑战远距', en: 'Adds +5 pitons to your climbing pack' },
    badge: { zh: '钉子+5', en: '+5 Pins' },
    apply(game) {
      game.pitonsLeft += 5;
    }
  },
  {
    id: 'heal_hearts',
    title: { zh: '山泉回血', en: 'Spring Heal' },
    desc: { zh: '立即回满血量（若已满血则上限 +1 心）', en: 'Restores full HP (or +1 Max HP if full)' },
    badge: { zh: '回血', en: 'Heal' },
    apply(game) {
      if (game.hearts >= game.maxHearts) {
        game.maxHearts += 1;
      }
      game.hearts = game.maxHearts;
    }
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LEVELS, ROPE_TIERS, CAMP_UPGRADES, ATLAS_PEAKS, MECHANIC_CARDS };
} else if (typeof window !== 'undefined') {
  window.LEVELS = LEVELS;
  window.ROPE_TIERS = ROPE_TIERS;
  window.CAMP_UPGRADES = CAMP_UPGRADES;
  window.ATLAS_PEAKS = ATLAS_PEAKS;
  window.MECHANIC_CARDS = MECHANIC_CARDS;
}
