// 20 Wave-Tuned Levels across 4 Iconic Peaks (China -> World -> Everest Finale!)
// Order by elevation:
//   Chapter 1 (Lv 1-5):   泰山 · 东岳晨岚 (1545m)  -> assets/atlas_0.jpg
//   Chapter 2 (Lv 6-10):  华山 · 西岳奇险 (2154m)  -> assets/atlas_1.jpg (Volcano/Valley Updrafts)
//   Chapter 3 (Lv 11-15): 马特洪峰 · 阿尔卑斯 (4478m) -> assets/atlas_2.jpg (Alpine Snowfall & Drift)
//   Chapter 4 (Lv 16-20): 珠穆朗玛 · 世界之巅 (8848m) -> assets/atlas_3.jpg (Alpenglow Finale)

const ROPE_TIERS = [
  { id: 'short',  label: { zh: '短绳', en: 'Short' }, sub: { zh: '稳', en: 'Safe' }, maxLen: 182, baseWidth: 4.4, baseGreen: 0.50, barSpeedMult: 0.88 },
  { id: 'medium', label: { zh: '中绳', en: 'Mid' },   sub: { zh: '均', en: 'Mid' },  maxLen: 264, baseWidth: 2.7, baseGreen: 0.29, barSpeedMult: 1.06 },
  { id: 'long',   label: { zh: '长绳', en: 'Long' },  sub: { zh: '远', en: 'Far' },  maxLen: 364, baseWidth: 1.45, baseGreen: 0.14, barSpeedMult: 1.24 }
];

const ATLAS_PEAKS = [
  {
    id: 0,
    elevation: 1545,
    region: { zh: '中国 · 东岳', en: 'China · East Peak' },
    name: { zh: '泰山 · 东岳晨岚', en: 'Mt. Tai · Morning Mist' },
    shortName: { zh: '泰山', en: 'Mt. Tai' },
    imageSrc: 'assets/atlas_0.jpg',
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
    elevation: 2154,
    region: { zh: '中国 · 西岳', en: 'China · West Peak' },
    name: { zh: '华山 · 西岳奇险', en: 'Mt. Hua · Sheer Dusk' },
    shortName: { zh: '华山', en: 'Mt. Hua' },
    imageSrc: 'assets/atlas_1.jpg',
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
    elevation: 4478,
    region: { zh: '欧洲 · 阿尔卑斯', en: 'Europe · Swiss Alps' },
    name: { zh: '马特洪峰 · 冰川尖顶', en: 'Matterhorn · Glacial Spire' },
    shortName: { zh: '马特洪峰', en: 'Matterhorn' },
    imageSrc: 'assets/atlas_2.jpg',
    unlockedByLevels: [11, 12, 13, 14, 15],
    available: true,
    palette: {
      sky: '#B8D8E8', sky2: '#DFEFF7',
      ridge1: '#8EB5CC', ridge2: '#6391B0', ridge3: '#36658A', ridge4: '#1B3E61',
      rockDark: '#091830', rockMid: '#12294D', rockLight: '#214273',
      ice: '#F2FAFF', iceMuted: '#C7E2F2', gold: '#F5D376', danger: '#F06A6A',
      sun: '#FFFFFF', updraft: '#D9F4FF'
    }
  },
  {
    id: 3,
    elevation: 8848,
    region: { zh: '喜马拉雅 · 世界之巅', en: 'Himalayas · Top of the World' },
    name: { zh: '珠穆朗玛 · 日照金山', en: 'Mt. Everest · Golden Summit' },
    shortName: { zh: '珠穆朗玛', en: 'Mt. Everest' },
    imageSrc: 'assets/atlas_3.jpg',
    unlockedByLevels: [16, 17, 18, 19, 20],
    available: true,
    palette: {
      sky: '#5E6C9C', sky2: '#C7A9BF',
      ridge1: '#7B7FA6', ridge2: '#4E567E', ridge3: '#2D3459', ridge4: '#161C38',
      rockDark: '#090F26', rockMid: '#141E42', rockLight: '#243366',
      ice: '#F7FAFF', iceMuted: '#CFD6EB', gold: '#F7D479', danger: '#FF6E6E',
      sun: '#FFE8A3', updraft: '#FFE29E'
    }
  }
];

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
    title: { zh: '华山助力 · 山谷热气流', en: 'Mt. Hua · Valley Updraft' },
    desc: {
      zh: '华山绝壁间升腾的温暖气流！\n向热气流内的岩块起跳时，绿色完美区会自动加宽！',
      en: 'Warm rising currents along sheer cliffs!\nLeaping to a rock inside an updraft widens your green zone!'
    },
    icon: 'updraft'
  },
  frost: {
    id: 'frost',
    title: { zh: '雪峰挑战 · 冰川风雪', en: 'Alps · Glacial Snowfall' },
    desc: {
      zh: '高海拔雪峰寒风凛冽，浮冰石块飘移更灵动。\n善用精准小岩补钉，稳步向马特洪尖顶进发！',
      en: 'High-altitude snowfall & agile drifting ice rocks.\nHit precision rocks for bonus pitons on your ascent!'
    },
    icon: 'frost'
  }
};

const P0 = ATLAS_PEAKS[0].palette;
const P1 = ATLAS_PEAKS[1].palette;
const P2 = ATLAS_PEAKS[2].palette;
const P3 = ATLAS_PEAKS[3].palette;

const LEVELS = [
  // ================= 第 1 章：泰山 · 东岳晨岚（1545米） =================
  {
    id: 1, atlasId: 0, fragIdx: 0, isBoss: false, introCard: 'basic', waveRole: 'intro',
    name: { zh: '山麓初阶', en: 'Foothill Steps' }, displayMeters: 320, worldHeight: 1180,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.15, barSpeed: 0.96, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '红门起点', en: 'Red Gate' } },
      { x: 0.34, y: 255, w: 100, h: 48, type: 'rock' },
      { x: 0.62, y: 385, w: 100, h: 48, type: 'rock' },
      { x: 0.50, y: 525, w: 130, h: 48, type: 'camp', label: { zh: '中天门营地', en: 'Mid Camp' } },
      { x: 0.32, y: 665, w: 98, h: 48, type: 'rock' },
      { x: 0.64, y: 805, w: 98, h: 48, type: 'rock' },
      { x: 0.50, y: 955, w: 144, h: 52, type: 'summit', label: { zh: '青松石台', en: 'Pine Terrace' } }
    ]
  },
  {
    id: 2, atlasId: 0, fragIdx: 1, isBoss: false, introCard: 'long_rope', waveRole: 'challenge',
    name: { zh: '十八盘断崖', en: 'Eighteen Bends' }, displayMeters: 620, worldHeight: 1740,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.26, barSpeed: 1.06, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '云步桥', en: 'Cloud Bridge' } },
      { x: 0.28, y: 265, w: 94, h: 46, type: 'rock' },
      { x: 0.68, y: 405, w: 94, h: 46, type: 'rock' },
      { x: 0.34, y: 550, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 705, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.26, y: 860, w: 92, h: 46, type: 'rock' },
      { x: 0.74, y: 1000, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 1245, w: 98, h: 48, type: 'rock' },
      { x: 0.62, y: 1405, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1580, w: 140, h: 52, type: 'summit', label: { zh: '升仙坊', en: 'Immortal Arch' } }
    ]
  },
  {
    id: 3, atlasId: 0, fragIdx: 2, isBoss: false, introCard: 'crack', waveRole: 'peak',
    name: { zh: '裂石青崖', en: 'Cracked Pine Cliff' }, displayMeters: 960, worldHeight: 1940,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.30, barSpeed: 1.10, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '松风谷', en: 'Pine Valley' } },
      { x: 0.70, y: 265, w: 92, h: 46, type: 'rock' },
      { x: 0.32, y: 415, w: 94, h: 46, type: 'crack1' },
      { x: 0.68, y: 575, w: 92, h: 46, type: 'rock' },
      { x: 0.32, y: 730, w: 94, h: 46, type: 'crack1' },
      { x: 0.50, y: 890, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.74, y: 1055, w: 94, h: 46, type: 'crack1' },
      { x: 0.28, y: 1265, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 1445, w: 94, h: 46, type: 'crack2' },
      { x: 0.34, y: 1615, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1785, w: 140, h: 52, type: 'summit', label: { zh: '南天石门', en: 'South Gate' } }
    ]
  },
  {
    id: 4, atlasId: 0, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'breather',
    name: { zh: '迎客松道', en: 'Pine Bounty' }, displayMeters: 1240, worldHeight: 1860,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.24, barSpeed: 1.04, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '天街起点', en: 'Sky Street' } },
      { x: 0.30, y: 265, w: 72, h: 40, type: 'small' },
      { x: 0.68, y: 410, w: 94, h: 46, type: 'rock' },
      { x: 0.32, y: 555, w: 72, h: 40, type: 'small' },
      { x: 0.66, y: 705, w: 94, h: 46, type: 'rock' },
      { x: 0.50, y: 865, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.28, y: 1020, w: 72, h: 40, type: 'small' },
      { x: 0.72, y: 1185, w: 94, h: 46, type: 'rock' },
      { x: 0.34, y: 1350, w: 72, h: 40, type: 'small' },
      { x: 0.64, y: 1525, w: 94, h: 46, type: 'rock' },
      { x: 0.50, y: 1700, w: 140, h: 52, type: 'summit', label: { zh: '观日峰台', en: 'Sunrise Ridge' } }
    ]
  },
  {
    id: 5, atlasId: 0, fragIdx: 4, isBoss: true, introCard: 'moving', waveRole: 'boss',
    name: { zh: '巅峰 · 玉皇顶', en: 'BOSS · Jade Summit' }, displayMeters: 1545, worldHeight: 2560,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.36, barSpeed: 1.16, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '东岳大本营', en: 'Base Camp' } },
      { x: 0.28, y: 275, w: 92, h: 46, type: 'rock' },
      { x: 0.68, y: 435, w: 92, h: 46, type: 'crack1' },
      { x: 0.50, y: 610, w: 90, h: 44, type: 'moving', moveAmp: 78, moveSpeed: 1.28 },
      { x: 0.28, y: 780, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 950, w: 128, h: 48, type: 'camp', label: { zh: '一号营地', en: 'Camp I' } },
      { x: 0.74, y: 1125, w: 92, h: 46, type: 'crack2' },
      { x: 0.28, y: 1365, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1550, w: 88, h: 44, type: 'moving', moveAmp: 84, moveSpeed: 1.40 },
      { x: 0.50, y: 1735, w: 128, h: 48, type: 'camp', label: { zh: '冲顶营地', en: 'Summit Camp' } },
      { x: 0.26, y: 1920, w: 90, h: 44, type: 'crack2' },
      { x: 0.72, y: 2155, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 2390, w: 150, h: 56, type: 'summit', label: { zh: '泰山玉皇顶', en: 'Mt. Tai Summit' } }
    ]
  },

  // ================= 第 2 章：华山 · 西岳奇险（2154米 · 山谷热气流） =================
  {
    id: 6, atlasId: 1, fragIdx: 0, isBoss: false, introCard: 'updraft', waveRole: 'breather',
    name: { zh: '千尺幢道', en: 'Thermal Gorge' }, displayMeters: 1680, worldHeight: 1840,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.28, barSpeed: 1.10, palette: P1, snow: false,
    updrafts: [{ yMin: 360, yMax: 760 }, { yMin: 1120, yMax: 1520 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '玉泉院', en: 'Jade Spring' } },
      { x: 0.70, y: 265, w: 94, h: 46, type: 'rock' },
      { x: 0.30, y: 440, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 635, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 830, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.28, y: 1005, w: 92, h: 46, type: 'rock' },
      { x: 0.72, y: 1225, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 1455, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1675, w: 140, h: 52, type: 'summit', label: { zh: '北峰孤亭', en: 'North Pavilion' } }
    ]
  },
  {
    id: 7, atlasId: 1, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: { zh: '苍龙岭险', en: 'Dragon Spine' }, displayMeters: 1820, worldHeight: 2060,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.36, barSpeed: 1.18, palette: P1, snow: false,
    updrafts: [{ yMin: 1200, yMax: 1620 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '擦耳崖', en: 'Cliff Base' } },
      { x: 0.28, y: 270, w: 92, h: 44, type: 'crack1' },
      { x: 0.72, y: 435, w: 92, h: 44, type: 'crack2' },
      { x: 0.50, y: 610, w: 88, h: 44, type: 'moving', moveAmp: 82, moveSpeed: 1.35 },
      { x: 0.28, y: 785, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 960, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.74, y: 1140, w: 92, h: 44, type: 'crack2' },
      { x: 0.26, y: 1385, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 1605, w: 92, h: 44, type: 'crack2' },
      { x: 0.50, y: 1885, w: 140, h: 52, type: 'summit', label: { zh: '金锁关', en: 'Golden Lock' } }
    ]
  },
  {
    id: 8, atlasId: 1, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: { zh: '长空栈影', en: 'Plank Drift' }, displayMeters: 1940, worldHeight: 2040,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.34, barSpeed: 1.14, palette: P1, snow: false,
    updrafts: [{ yMin: 500, yMax: 900 }, { yMin: 1300, yMax: 1680 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '栈道入口', en: 'Plank Gate' } },
      { x: 0.50, y: 285, w: 92, h: 44, type: 'moving', moveAmp: 84, moveSpeed: 1.36 },
      { x: 0.28, y: 460, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 640, w: 92, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.42 },
      { x: 0.72, y: 815, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 990, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.28, y: 1170, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 1365, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.46 },
      { x: 0.72, y: 1560, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1865, w: 140, h: 52, type: 'summit', label: { zh: '下棋亭', en: 'Chess Pavilion' } }
    ]
  },
  {
    id: 9, atlasId: 1, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: { zh: '鹞子翻身', en: 'Hawk Cliff' }, displayMeters: 2050, worldHeight: 2260,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.44, barSpeed: 1.22, palette: P1, snow: false,
    updrafts: [{ yMin: 1400, yMax: 1800 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '绝壁起点', en: 'Cliff Gate' } },
      { x: 0.72, y: 275, w: 68, h: 38, type: 'small' },
      { x: 0.28, y: 455, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 645, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 840, w: 86, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.48 },
      { x: 0.50, y: 1030, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.26, y: 1225, w: 88, h: 44, type: 'crack2' },
      { x: 0.74, y: 1465, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1680, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.54 },
      { x: 0.28, y: 1895, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2100, w: 140, h: 52, type: 'summit', label: { zh: '东峰云台', en: 'East Terrace' } }
    ]
  },
  {
    id: 10, atlasId: 1, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: { zh: '巅峰 · 华山南峰', en: 'BOSS · Mt. Hua Peak' }, displayMeters: 2154, worldHeight: 2760,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.48, barSpeed: 1.28, palette: P1, snow: false,
    updrafts: [{ yMin: 560, yMax: 920 }, { yMin: 2100, yMax: 2520 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '西岳大本营', en: 'Base Camp' } },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack1' },
      { x: 0.50, y: 460, w: 86, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.45 },
      { x: 0.74, y: 650, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 860, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1050, w: 128, h: 48, type: 'camp', label: { zh: '一号营地', en: 'Camp I' } },
      { x: 0.74, y: 1255, w: 88, h: 44, type: 'crack2' },
      { x: 0.26, y: 1500, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1705, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.56 },
      { x: 0.50, y: 1900, w: 128, h: 48, type: 'camp', label: { zh: '冲顶营地', en: 'Summit Camp' } },
      { x: 0.26, y: 2095, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2335, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2580, w: 152, h: 56, type: 'summit', label: { zh: '华山落雁峰', en: 'Mt. Hua Summit' } }
    ]
  },

  // ================= 第 3 章：马特洪峰 · 阿尔卑斯尖峰（4478米 · 冰川风雪） =================
  {
    id: 11, atlasId: 2, fragIdx: 0, isBoss: false, introCard: 'frost', waveRole: 'breather',
    name: { zh: '冰谷雪坡', en: 'Glacier Approach' }, displayMeters: 2800, worldHeight: 1860,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.32, barSpeed: 1.12, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '策马特雪村', en: 'Zermatt Base' } },
      { x: 0.30, y: 265, w: 92, h: 46, type: 'rock' },
      { x: 0.68, y: 420, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 590, w: 90, h: 44, type: 'moving', moveAmp: 82, moveSpeed: 1.32 },
      { x: 0.30, y: 760, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 930, w: 128, h: 48, type: 'camp', label: { zh: '冰川营地', en: 'Glacier Camp' } },
      { x: 0.72, y: 1105, w: 72, h: 40, type: 'small' },
      { x: 0.30, y: 1295, w: 92, h: 46, type: 'crack1' },
      { x: 0.68, y: 1495, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1690, w: 140, h: 52, type: 'summit', label: { zh: '冰脊木屋', en: 'Hornli Hut' } }
    ]
  },
  {
    id: 12, atlasId: 2, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: { zh: '寒刃冰壁', en: 'Frost Blade' }, displayMeters: 3250, worldHeight: 2100,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.44, barSpeed: 1.22, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '冰壁起点', en: 'Ice Base' } },
      { x: 0.72, y: 275, w: 90, h: 44, type: 'crack2' },
      { x: 0.28, y: 455, w: 90, h: 44, type: 'crack1' },
      { x: 0.50, y: 635, w: 88, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.48 },
      { x: 0.72, y: 815, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 995, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.26, y: 1185, w: 90, h: 44, type: 'crack2' },
      { x: 0.74, y: 1445, w: 90, h: 44, type: 'rock' },
      { x: 0.30, y: 1675, w: 90, h: 44, type: 'crack2' },
      { x: 0.50, y: 1925, w: 140, h: 52, type: 'summit', label: { zh: '索尔维石屋', en: 'Solvay Shelter' } }
    ]
  },
  {
    id: 13, atlasId: 2, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: { zh: '星月冰桥', en: 'Starlit Drift' }, displayMeters: 3680, worldHeight: 2040,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.36, barSpeed: 1.15, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '月光冰台', en: 'Moon Ledge' } },
      { x: 0.50, y: 285, w: 92, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.38 },
      { x: 0.28, y: 460, w: 72, h: 40, type: 'small' },
      { x: 0.72, y: 635, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 815, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.44 },
      { x: 0.50, y: 995, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.28, y: 1175, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1365, w: 92, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.48 },
      { x: 0.72, y: 1560, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1865, w: 140, h: 52, type: 'summit', label: { zh: '星月雪台', en: 'Star Terrace' } }
    ]
  },
  {
    id: 14, atlasId: 2, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: { zh: '雪檐绝壁', en: 'Cornice Wall' }, displayMeters: 4100, worldHeight: 2300,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.48, barSpeed: 1.26, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '雪檐山门', en: 'Cornice Gate' } },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 465, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 655, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.54 },
      { x: 0.28, y: 855, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1050, w: 128, h: 48, type: 'camp', label: { zh: '半山营地', en: 'Mid Camp' } },
      { x: 0.74, y: 1250, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1510, w: 88, h: 44, type: 'rock' },
      { x: 0.50, y: 1715, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.60 },
      { x: 0.72, y: 1930, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 2135, w: 140, h: 52, type: 'summit', label: { zh: '尖峰肩脊', en: 'Shoulder Ridge' } }
    ]
  },
  {
    id: 15, atlasId: 2, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: { zh: '巅峰 · 马特洪尖顶', en: 'BOSS · Matterhorn' }, displayMeters: 4478, worldHeight: 2800,
    maxHearts: 3, startPitons: 13, sweepSpeed: 1.52, barSpeed: 1.32, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '雪峰大本营', en: 'Alpine Base' } },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack1' },
      { x: 0.50, y: 460, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.50 },
      { x: 0.74, y: 650, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 860, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1055, w: 128, h: 48, type: 'camp', label: { zh: '一号营地', en: 'Camp I' } },
      { x: 0.74, y: 1265, w: 88, h: 44, type: 'crack2' },
      { x: 0.26, y: 1525, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1735, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.62 },
      { x: 0.50, y: 1935, w: 128, h: 48, type: 'camp', label: { zh: '冲顶营地', en: 'Summit Camp' } },
      { x: 0.26, y: 2135, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2380, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2620, w: 152, h: 56, type: 'summit', label: { zh: '马特洪峰之巅', en: 'Matterhorn Peak' } }
    ]
  },

  // ================= 第 4 章：珠穆朗玛 · 世界之巅（8848米 · 终极压轴！） =================
  {
    id: 16, atlasId: 3, fragIdx: 0, isBoss: false, introCard: null, waveRole: 'breather',
    name: { zh: '昆布冰瀑', en: 'Khumbu Icefall' }, displayMeters: 5400, worldHeight: 1920,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.38, barSpeed: 1.16, palette: P3, snow: true,
    updrafts: [{ yMin: 420, yMax: 840 }, { yMin: 1220, yMax: 1620 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '珠峰大本营', en: 'Everest Base' } },
      { x: 0.70, y: 270, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 455, w: 90, h: 46, type: 'crack1' },
      { x: 0.70, y: 655, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 860, w: 128, h: 48, type: 'camp', label: { zh: '一号营地', en: 'Camp I' } },
      { x: 0.28, y: 1045, w: 90, h: 46, type: 'rock' },
      { x: 0.72, y: 1275, w: 90, h: 46, type: 'crack1' },
      { x: 0.30, y: 1505, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1750, w: 144, h: 52, type: 'summit', label: { zh: '西库姆冰谷', en: 'Western Cwm' } }
    ]
  },
  {
    id: 17, atlasId: 3, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: { zh: '洛子冰壁', en: 'Lhotse Face' }, displayMeters: 6500, worldHeight: 2220,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.50, barSpeed: 1.28, palette: P3, snow: true,
    updrafts: [{ yMin: 1320, yMax: 1720 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '二号营地', en: 'Camp II' } },
      { x: 0.28, y: 280, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 465, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 655, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.54 },
      { x: 0.28, y: 845, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1035, w: 128, h: 48, type: 'camp', label: { zh: '三号营地', en: 'Camp III' } },
      { x: 0.74, y: 1230, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1495, w: 90, h: 46, type: 'rock' },
      { x: 0.70, y: 1745, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 2040, w: 144, h: 52, type: 'summit', label: { zh: '黄带岩壁', en: 'Yellow Band' } }
    ]
  },
  {
    id: 18, atlasId: 3, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: { zh: '风马云海', en: 'Prayer Flag Sea' }, displayMeters: 7400, worldHeight: 2120,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.40, barSpeed: 1.18, palette: P3, snow: true,
    updrafts: [{ yMin: 520, yMax: 960 }, { yMin: 1380, yMax: 1800 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '云海平台', en: 'Cloud Ledge' } },
      { x: 0.50, y: 290, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.42 },
      { x: 0.28, y: 470, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 660, w: 92, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.48 },
      { x: 0.72, y: 845, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1030, w: 128, h: 48, type: 'camp', label: { zh: '南坳营地', en: 'South Col' } },
      { x: 0.28, y: 1215, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 1420, w: 92, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.52 },
      { x: 0.72, y: 1625, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1935, w: 144, h: 52, type: 'summit', label: { zh: '阳台哨所', en: 'The Balcony' } }
    ]
  },
  {
    id: 19, atlasId: 3, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: { zh: '希拉里台阶', en: 'Hillary Step' }, displayMeters: 8400, worldHeight: 2380,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.54, barSpeed: 1.32, palette: P3, snow: true,
    updrafts: [{ yMin: 1450, yMax: 1860 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: { zh: '四号营地', en: 'Camp IV' } },
      { x: 0.72, y: 280, w: 68, h: 38, type: 'small' },
      { x: 0.28, y: 465, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 665, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 865, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.60 },
      { x: 0.50, y: 1065, w: 128, h: 48, type: 'camp', label: { zh: '南峰营地', en: 'South Summit' } },
      { x: 0.26, y: 1265, w: 88, h: 44, type: 'crack2' },
      { x: 0.74, y: 1525, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1745, w: 86, h: 44, type: 'moving', moveAmp: 96, moveSpeed: 1.66 },
      { x: 0.28, y: 1975, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2210, w: 144, h: 52, type: 'summit', label: { zh: '台阶之巅', en: 'Step Crest' } }
    ]
  },
  {
    id: 20, atlasId: 3, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: { zh: '终极巅峰 · 珠穆朗玛', en: 'FINAL BOSS · Everest' }, displayMeters: 8848, worldHeight: 2920,
    maxHearts: 3, startPitons: 13, sweepSpeed: 1.58, barSpeed: 1.36, palette: P3, snow: true,
    updrafts: [{ yMin: 580, yMax: 960 }, { yMin: 2150, yMax: 2620 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: { zh: '冲顶大本营', en: 'Summit Base' } },
      { x: 0.26, y: 285, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 470, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.56 },
      { x: 0.74, y: 665, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 880, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1085, w: 128, h: 48, type: 'camp', label: { zh: '一号冲顶营', en: 'Ridge Camp I' } },
      { x: 0.74, y: 1295, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1560, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1775, w: 86, h: 44, type: 'moving', moveAmp: 96, moveSpeed: 1.68 },
      { x: 0.50, y: 1985, w: 128, h: 48, type: 'camp', label: { zh: '日照金顶营', en: 'Golden Camp' } },
      { x: 0.26, y: 2190, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2445, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2740, w: 156, h: 58, type: 'summit', label: { zh: '世界之巅 · 珠穆朗玛', en: 'Top of the World' } }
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
