// 一钉登顶：30关波浪难度配置（泰山 → 华山 → 马特洪峰 → 乞力马扎罗 → 德纳里峰 → 珠穆朗玛）

const ROPE_TIERS = [
  { id: 'short',  label: '短绳', sub: '稳', maxLen: 182, baseWidth: 4.4, baseGreen: 0.50, barSpeedMult: 0.88 },
  { id: 'medium', label: '中绳',   sub: '均',  maxLen: 264, baseWidth: 2.7, baseGreen: 0.29, barSpeedMult: 1.06 },
  { id: 'long',   label: '长绳',  sub: '远',  maxLen: 364, baseWidth: 1.45, baseGreen: 0.14, barSpeedMult: 1.24 }
];

const ATLAS_PEAKS = [
  {
    id: 0,
    audioTheme: 0,
    elevation: 1545,
    region: '中国 · 东岳',
    name: '泰山 · 东岳晨岚',
    shortName: '泰山',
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
    audioTheme: 1,
    elevation: 2154,
    region: '中国 · 西岳',
    name: '华山 · 西岳奇险',
    shortName: '华山',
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
    audioTheme: 2,
    elevation: 4478,
    region: '欧洲 · 阿尔卑斯',
    name: '马特洪峰 · 冰川尖顶',
    shortName: '马特洪峰',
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
    audioTheme: 1,
    elevation: 5895,
    region: '非洲 · 赤道',
    name: '乞力马扎罗 · 赤道雪冠',
    shortName: '乞力马扎罗',
    imageSrc: 'assets/atlas_3.jpg',
    unlockedByLevels: [16, 17, 18, 19, 20],
    available: true,
    palette: {
      sky: '#E89B6C', sky2: '#F6CCA4',
      ridge1: '#C97B58', ridge2: '#9E5443', ridge3: '#68333B', ridge4: '#361B2E',
      rockDark: '#1A0F24', rockMid: '#2B1838', rockLight: '#442654',
      ice: '#FFF4E6', iceMuted: '#EAD0BC', gold: '#F9D66B', danger: '#FF6359',
      sun: '#FFF2C6', updraft: '#FFE2A6'
    }
  },
  {
    id: 4,
    audioTheme: 2,
    elevation: 6190,
    region: '北美 · 阿拉斯加',
    name: '德纳里峰 · 极光冰原',
    shortName: '德纳里峰',
    imageSrc: 'assets/atlas_4.jpg',
    unlockedByLevels: [21, 22, 23, 24, 25],
    available: true,
    palette: {
      sky: '#2B5B78', sky2: '#62B8A6',
      ridge1: '#3F8C8C', ridge2: '#256173', ridge3: '#153A57', ridge4: '#0B1E3B',
      rockDark: '#061229', rockMid: '#0D2145', rockLight: '#1A3B6E',
      ice: '#E8FFF9', iceMuted: '#B2E6DC', gold: '#F2D675', danger: '#FF6B78',
      sun: '#D4FFF4', updraft: '#B8FFF0'
    }
  },
  {
    id: 5,
    audioTheme: 3,
    elevation: 8848,
    region: '喜马拉雅',
    name: '珠穆朗玛 · 日照金山',
    shortName: '珠穆朗玛',
    imageSrc: 'assets/atlas_5.jpg',
    unlockedByLevels: [26, 27, 28, 29, 30],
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
    title: '两步轻松登顶',
    desc: '① 瞄准线扫到岩块时轻点屏幕甩出岩钉\n② 游标进入绿色完美区时再轻点即可飞跃',
    icon: 'basic'
  },
  long_rope: {
    id: 'long_rope',
    title: '新技巧 · 切换长绳',
    desc: '短绳够不到远处断崖时，点底部切换【中绳/长绳】\n绳子越长越细、完美区越窄，但能一步跨越险峰！',
    icon: 'long_rope'
  },
  crack: {
    id: 'crack',
    title: '新障碍 · 裂缝脆岩',
    desc: '轻裂岩打1次不会碎；重裂岩站上去才开始倒计时；\n深红极脆岩打中即倒计时，请果断起跳！',
    icon: 'crack'
  },
  moving: {
    id: 'moving',
    title: '新障碍 · 移动浮岩',
    desc: '带有两侧箭头的浮岩会左右飘移。\n等它飘到瞄准线前方时提前轻点甩钉，稳稳借力！',
    icon: 'moving'
  },
  updraft: {
    id: 'updraft',
    title: '华山助力 · 山谷热气流',
    desc: '华山绝壁间升腾的温暖气流！\n向热气流内的岩块起跳时，绿色完美区会自动加宽！',
    icon: 'updraft'
  },
  frost: {
    id: 'frost',
    title: '雪峰挑战 · 冰川风雪',
    desc: '高海拔雪峰寒风凛冽，浮冰石块飘移更灵动。\n善用精准小岩补钉，稳步向马特洪尖顶进发！',
    icon: 'frost'
  }
};

const P0 = ATLAS_PEAKS[0].palette;
const P1 = ATLAS_PEAKS[1].palette;
const P2 = ATLAS_PEAKS[2].palette;
const P3 = ATLAS_PEAKS[3].palette;
const P4 = ATLAS_PEAKS[4].palette;
const P5 = ATLAS_PEAKS[5].palette;

const LEVELS = [
  // ================= 第 1 章：泰山 · 东岳晨岚（1545米） =================
  {
    id: 1, atlasId: 0, fragIdx: 0, isBoss: false, introCard: 'basic', waveRole: 'intro',
    name: '山麓初阶', displayMeters: 320, worldHeight: 1180,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.15, barSpeed: 0.96, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '红门起点' },
      { x: 0.34, y: 255, w: 100, h: 48, type: 'rock' },
      { x: 0.62, y: 385, w: 100, h: 48, type: 'rock' },
      { x: 0.50, y: 525, w: 130, h: 48, type: 'camp', label: '中天门营地' },
      { x: 0.32, y: 665, w: 98, h: 48, type: 'rock' },
      { x: 0.64, y: 805, w: 98, h: 48, type: 'rock' },
      { x: 0.50, y: 955, w: 144, h: 52, type: 'summit', label: '青松石台' }
    ]
  },
  {
    id: 2, atlasId: 0, fragIdx: 1, isBoss: false, introCard: 'long_rope', waveRole: 'challenge',
    name: '十八盘断崖', displayMeters: 620, worldHeight: 1740,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.26, barSpeed: 1.06, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '云步桥' },
      { x: 0.28, y: 265, w: 94, h: 46, type: 'rock' },
      { x: 0.68, y: 405, w: 94, h: 46, type: 'rock' },
      { x: 0.34, y: 550, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 705, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.26, y: 860, w: 92, h: 46, type: 'rock' },
      { x: 0.74, y: 1000, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 1245, w: 98, h: 48, type: 'rock' },
      { x: 0.62, y: 1405, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1580, w: 140, h: 52, type: 'summit', label: '升仙坊' }
    ]
  },
  {
    id: 3, atlasId: 0, fragIdx: 2, isBoss: false, introCard: 'crack', waveRole: 'peak',
    name: '裂石青崖', displayMeters: 960, worldHeight: 1940,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.30, barSpeed: 1.10, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '松风谷' },
      { x: 0.70, y: 265, w: 92, h: 46, type: 'rock' },
      { x: 0.32, y: 415, w: 94, h: 46, type: 'crack1' },
      { x: 0.68, y: 575, w: 92, h: 46, type: 'rock' },
      { x: 0.32, y: 730, w: 94, h: 46, type: 'crack1' },
      { x: 0.50, y: 890, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.74, y: 1055, w: 94, h: 46, type: 'crack1' },
      { x: 0.28, y: 1265, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 1445, w: 94, h: 46, type: 'crack2' },
      { x: 0.34, y: 1615, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1785, w: 140, h: 52, type: 'summit', label: '南天石门' }
    ]
  },
  {
    id: 4, atlasId: 0, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'breather',
    name: '迎客松道', displayMeters: 1240, worldHeight: 1860,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.24, barSpeed: 1.04, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '天街起点' },
      { x: 0.30, y: 265, w: 72, h: 40, type: 'small' },
      { x: 0.68, y: 410, w: 94, h: 46, type: 'rock' },
      { x: 0.32, y: 555, w: 72, h: 40, type: 'small' },
      { x: 0.66, y: 705, w: 94, h: 46, type: 'rock' },
      { x: 0.50, y: 865, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.28, y: 1020, w: 72, h: 40, type: 'small' },
      { x: 0.72, y: 1185, w: 94, h: 46, type: 'rock' },
      { x: 0.34, y: 1350, w: 72, h: 40, type: 'small' },
      { x: 0.64, y: 1525, w: 94, h: 46, type: 'rock' },
      { x: 0.50, y: 1700, w: 140, h: 52, type: 'summit', label: '观日峰台' }
    ]
  },
  {
    id: 5, atlasId: 0, fragIdx: 4, isBoss: true, introCard: 'moving', waveRole: 'boss',
    name: '巅峰 · 玉皇顶', displayMeters: 1545, worldHeight: 2560,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.36, barSpeed: 1.16, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '东岳大本营' },
      { x: 0.28, y: 275, w: 92, h: 46, type: 'rock' },
      { x: 0.68, y: 435, w: 92, h: 46, type: 'crack1' },
      { x: 0.50, y: 610, w: 90, h: 44, type: 'moving', moveAmp: 78, moveSpeed: 1.28 },
      { x: 0.28, y: 780, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 950, w: 128, h: 48, type: 'camp', label: '一号营地' },
      { x: 0.74, y: 1125, w: 92, h: 46, type: 'crack2' },
      { x: 0.28, y: 1365, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1550, w: 88, h: 44, type: 'moving', moveAmp: 84, moveSpeed: 1.40 },
      { x: 0.50, y: 1735, w: 128, h: 48, type: 'camp', label: '冲顶营地' },
      { x: 0.26, y: 1920, w: 90, h: 44, type: 'crack2' },
      { x: 0.72, y: 2155, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 2390, w: 150, h: 56, type: 'summit', label: '泰山玉皇顶' }
    ]
  },

  // ================= 第 2 章：华山 · 西岳奇险（2154米 · 山谷热气流） =================
  {
    id: 6, atlasId: 1, fragIdx: 0, isBoss: false, introCard: 'updraft', waveRole: 'breather',
    name: '千尺幢道', displayMeters: 1680, worldHeight: 1840,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.28, barSpeed: 1.10, palette: P1, snow: false,
    updrafts: [{ yMin: 360, yMax: 760 }, { yMin: 1120, yMax: 1520 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '玉泉院' },
      { x: 0.70, y: 265, w: 94, h: 46, type: 'rock' },
      { x: 0.30, y: 440, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 635, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 830, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.28, y: 1005, w: 92, h: 46, type: 'rock' },
      { x: 0.72, y: 1225, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 1455, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1675, w: 140, h: 52, type: 'summit', label: '北峰孤亭' }
    ]
  },
  {
    id: 7, atlasId: 1, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: '苍龙岭险', displayMeters: 1820, worldHeight: 2060,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.36, barSpeed: 1.18, palette: P1, snow: false,
    updrafts: [{ yMin: 1200, yMax: 1620 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '擦耳崖' },
      { x: 0.28, y: 270, w: 92, h: 44, type: 'crack1' },
      { x: 0.72, y: 435, w: 92, h: 44, type: 'crack2' },
      { x: 0.50, y: 610, w: 88, h: 44, type: 'moving', moveAmp: 82, moveSpeed: 1.35 },
      { x: 0.28, y: 785, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 960, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.74, y: 1140, w: 92, h: 44, type: 'crack2' },
      { x: 0.26, y: 1385, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 1605, w: 92, h: 44, type: 'crack2' },
      { x: 0.50, y: 1885, w: 140, h: 52, type: 'summit', label: '金锁关' }
    ]
  },
  {
    id: 8, atlasId: 1, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: '长空栈影', displayMeters: 1940, worldHeight: 2040,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.34, barSpeed: 1.14, palette: P1, snow: false,
    updrafts: [{ yMin: 500, yMax: 900 }, { yMin: 1300, yMax: 1680 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '栈道入口' },
      { x: 0.50, y: 285, w: 92, h: 44, type: 'moving', moveAmp: 84, moveSpeed: 1.36 },
      { x: 0.28, y: 460, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 640, w: 92, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.42 },
      { x: 0.72, y: 815, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 990, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.28, y: 1170, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 1365, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.46 },
      { x: 0.72, y: 1560, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1865, w: 140, h: 52, type: 'summit', label: '下棋亭' }
    ]
  },
  {
    id: 9, atlasId: 1, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: '鹞子翻身', displayMeters: 2050, worldHeight: 2260,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.44, barSpeed: 1.22, palette: P1, snow: false,
    updrafts: [{ yMin: 1400, yMax: 1800 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '绝壁起点' },
      { x: 0.72, y: 275, w: 68, h: 38, type: 'small' },
      { x: 0.28, y: 455, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 645, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 840, w: 86, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.48 },
      { x: 0.50, y: 1030, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.26, y: 1225, w: 88, h: 44, type: 'crack2' },
      { x: 0.74, y: 1465, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1680, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.54 },
      { x: 0.28, y: 1895, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2100, w: 140, h: 52, type: 'summit', label: '东峰云台' }
    ]
  },
  {
    id: 10, atlasId: 1, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: '巅峰 · 华山南峰', displayMeters: 2154, worldHeight: 2760,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.48, barSpeed: 1.28, palette: P1, snow: false,
    updrafts: [{ yMin: 560, yMax: 920 }, { yMin: 2100, yMax: 2520 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '西岳大本营' },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack1' },
      { x: 0.50, y: 460, w: 86, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.45 },
      { x: 0.74, y: 650, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 860, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1050, w: 128, h: 48, type: 'camp', label: '一号营地' },
      { x: 0.74, y: 1255, w: 88, h: 44, type: 'crack2' },
      { x: 0.26, y: 1500, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1705, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.56 },
      { x: 0.50, y: 1900, w: 128, h: 48, type: 'camp', label: '冲顶营地' },
      { x: 0.26, y: 2095, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2335, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2580, w: 152, h: 56, type: 'summit', label: '华山落雁峰' }
    ]
  },

  // ================= 第 3 章：马特洪峰 · 阿尔卑斯尖峰（4478米 · 冰川风雪） =================
  {
    id: 11, atlasId: 2, fragIdx: 0, isBoss: false, introCard: 'frost', waveRole: 'breather',
    name: '冰谷雪坡', displayMeters: 2800, worldHeight: 1860,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.32, barSpeed: 1.12, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '策马特雪村' },
      { x: 0.30, y: 265, w: 92, h: 46, type: 'rock' },
      { x: 0.68, y: 420, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 590, w: 90, h: 44, type: 'moving', moveAmp: 82, moveSpeed: 1.32 },
      { x: 0.30, y: 760, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 930, w: 128, h: 48, type: 'camp', label: '冰川营地' },
      { x: 0.72, y: 1105, w: 72, h: 40, type: 'small' },
      { x: 0.30, y: 1295, w: 92, h: 46, type: 'crack1' },
      { x: 0.68, y: 1495, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1690, w: 140, h: 52, type: 'summit', label: '冰脊木屋' }
    ]
  },
  {
    id: 12, atlasId: 2, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: '寒刃冰壁', displayMeters: 3250, worldHeight: 2100,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.44, barSpeed: 1.22, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '冰壁起点' },
      { x: 0.72, y: 275, w: 90, h: 44, type: 'crack2' },
      { x: 0.28, y: 455, w: 90, h: 44, type: 'crack1' },
      { x: 0.50, y: 635, w: 88, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.48 },
      { x: 0.72, y: 815, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 995, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.26, y: 1185, w: 90, h: 44, type: 'crack2' },
      { x: 0.74, y: 1445, w: 90, h: 44, type: 'rock' },
      { x: 0.30, y: 1675, w: 90, h: 44, type: 'crack2' },
      { x: 0.50, y: 1925, w: 140, h: 52, type: 'summit', label: '索尔维石屋' }
    ]
  },
  {
    id: 13, atlasId: 2, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: '星月冰桥', displayMeters: 3680, worldHeight: 2040,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.36, barSpeed: 1.15, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '月光冰台' },
      { x: 0.50, y: 285, w: 92, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.38 },
      { x: 0.28, y: 460, w: 72, h: 40, type: 'small' },
      { x: 0.72, y: 635, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 815, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.44 },
      { x: 0.50, y: 995, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.28, y: 1175, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1365, w: 92, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.48 },
      { x: 0.72, y: 1560, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1865, w: 140, h: 52, type: 'summit', label: '星月雪台' }
    ]
  },
  {
    id: 14, atlasId: 2, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: '雪檐绝壁', displayMeters: 4100, worldHeight: 2300,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.48, barSpeed: 1.26, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '雪檐山门' },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 465, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 655, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.54 },
      { x: 0.28, y: 855, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1050, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.74, y: 1250, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1510, w: 88, h: 44, type: 'rock' },
      { x: 0.50, y: 1715, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.60 },
      { x: 0.72, y: 1930, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 2135, w: 140, h: 52, type: 'summit', label: '尖峰肩脊' }
    ]
  },
  {
    id: 15, atlasId: 2, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: '巅峰 · 马特洪尖顶', displayMeters: 4478, worldHeight: 2800,
    maxHearts: 3, startPitons: 13, sweepSpeed: 1.52, barSpeed: 1.32, palette: P2, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '雪峰大本营' },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack1' },
      { x: 0.50, y: 460, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.50 },
      { x: 0.74, y: 650, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 860, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1055, w: 128, h: 48, type: 'camp', label: '一号营地' },
      { x: 0.74, y: 1265, w: 88, h: 44, type: 'crack2' },
      { x: 0.26, y: 1525, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1735, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.62 },
      { x: 0.50, y: 1935, w: 128, h: 48, type: 'camp', label: '冲顶营地' },
      { x: 0.26, y: 2135, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2380, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2620, w: 152, h: 56, type: 'summit', label: '马特洪峰之巅' }
    ]
  },

  // ================= 第 4 章：乞力马扎罗 · 赤道雪冠（5895米 · 赤道热气流） =================
  {
    id: 16, atlasId: 3, fragIdx: 0, isBoss: false, introCard: null, waveRole: 'breather',
    name: '雨林雾阶', displayMeters: 4850, worldHeight: 1900,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.36, barSpeed: 1.15, palette: P3, snow: false,
    updrafts: [{ yMin: 400, yMax: 820 }, { yMin: 1180, yMax: 1600 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '马兰古营门' },
      { x: 0.70, y: 270, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 450, w: 90, h: 46, type: 'crack1' },
      { x: 0.70, y: 645, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 845, w: 128, h: 48, type: 'camp', label: '霍伦博营地' },
      { x: 0.28, y: 1030, w: 90, h: 46, type: 'rock' },
      { x: 0.72, y: 1255, w: 90, h: 46, type: 'crack1' },
      { x: 0.30, y: 1480, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1720, w: 142, h: 52, type: 'summit', label: '荒原石台' }
    ]
  },
  {
    id: 17, atlasId: 3, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: '赤岩熔壁', displayMeters: 5120, worldHeight: 2180,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.48, barSpeed: 1.26, palette: P3, snow: false,
    updrafts: [{ yMin: 1280, yMax: 1680 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '熔岩塔营地' },
      { x: 0.28, y: 280, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 460, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 645, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.52 },
      { x: 0.28, y: 835, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1020, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.74, y: 1215, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1475, w: 90, h: 46, type: 'rock' },
      { x: 0.70, y: 1720, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 2005, w: 142, h: 52, type: 'summit', label: '黑曜熔崖' }
    ]
  },
  {
    id: 18, atlasId: 3, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: '巴兰科墙', displayMeters: 5380, worldHeight: 2080,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.38, barSpeed: 1.16, palette: P3, snow: false,
    updrafts: [{ yMin: 500, yMax: 940 }, { yMin: 1340, yMax: 1760 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '峡谷起点' },
      { x: 0.50, y: 285, w: 92, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.40 },
      { x: 0.28, y: 465, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 650, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.46 },
      { x: 0.72, y: 835, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1015, w: 128, h: 48, type: 'camp', label: '卡兰加营地' },
      { x: 0.28, y: 1200, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 1400, w: 92, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.50 },
      { x: 0.72, y: 1600, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1900, w: 142, h: 52, type: 'summit', label: '火山鞍部' }
    ]
  },
  {
    id: 19, atlasId: 3, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: '赤道冰崖', displayMeters: 5640, worldHeight: 2340,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.52, barSpeed: 1.30, palette: P3, snow: true,
    updrafts: [{ yMin: 1420, yMax: 1840 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '巴拉夫营地' },
      { x: 0.72, y: 280, w: 68, h: 38, type: 'small' },
      { x: 0.28, y: 460, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 655, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 855, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.58 },
      { x: 0.50, y: 1055, w: 128, h: 48, type: 'camp', label: '雪线营地' },
      { x: 0.26, y: 1255, w: 88, h: 44, type: 'crack2' },
      { x: 0.74, y: 1510, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1730, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.62 },
      { x: 0.28, y: 1955, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2175, w: 142, h: 52, type: 'summit', label: '斯特拉峰口' }
    ]
  },
  {
    id: 20, atlasId: 3, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: '巅峰 · 乌呼鲁峰', displayMeters: 5895, worldHeight: 2860,
    maxHearts: 3, startPitons: 13, sweepSpeed: 1.54, barSpeed: 1.33, palette: P3, snow: true,
    updrafts: [{ yMin: 560, yMax: 940 }, { yMin: 2120, yMax: 2560 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '赤道大本营' },
      { x: 0.26, y: 285, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 465, w: 86, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.54 },
      { x: 0.74, y: 660, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 870, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1070, w: 128, h: 48, type: 'camp', label: '火山口营地' },
      { x: 0.74, y: 1280, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1540, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1755, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.64 },
      { x: 0.50, y: 1960, w: 128, h: 48, type: 'camp', label: '雪冠冲顶营' },
      { x: 0.26, y: 2160, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2410, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2680, w: 154, h: 56, type: 'summit', label: '非洲之巅 · 乌呼鲁' }
    ]
  },

  // ================= 第 5 章：德纳里峰 · 极光冰原（6190米 · 极夜暴雪） =================
  {
    id: 21, atlasId: 4, fragIdx: 0, isBoss: false, introCard: null, waveRole: 'breather',
    name: '卡希尔冰川', displayMeters: 5940, worldHeight: 1920,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.38, barSpeed: 1.16, palette: P4, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '极光冰营' },
      { x: 0.30, y: 270, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 450, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 635, w: 90, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.40 },
      { x: 0.30, y: 825, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1005, w: 128, h: 48, type: 'camp', label: '冰隙营地' },
      { x: 0.72, y: 1185, w: 72, h: 40, type: 'small' },
      { x: 0.30, y: 1380, w: 90, h: 46, type: 'crack1' },
      { x: 0.68, y: 1575, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1765, w: 142, h: 52, type: 'summit', label: '冰原哨站' }
    ]
  },
  {
    id: 22, atlasId: 4, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: '极光断刃', displayMeters: 6010, worldHeight: 2200,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.50, barSpeed: 1.28, palette: P4, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '北风起点' },
      { x: 0.72, y: 280, w: 88, h: 44, type: 'crack2' },
      { x: 0.28, y: 465, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 655, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.54 },
      { x: 0.72, y: 845, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1035, w: 128, h: 48, type: 'camp', label: '极夜营地' },
      { x: 0.26, y: 1230, w: 88, h: 44, type: 'crack3' },
      { x: 0.74, y: 1490, w: 90, h: 46, type: 'rock' },
      { x: 0.30, y: 1735, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 2025, w: 142, h: 52, type: 'summit', label: '极光雪脊' }
    ]
  },
  {
    id: 23, atlasId: 4, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: '风雪脊桥', displayMeters: 6070, worldHeight: 2100,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.40, barSpeed: 1.18, palette: P4, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '冰桥营地' },
      { x: 0.50, y: 290, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.44 },
      { x: 0.28, y: 470, w: 72, h: 40, type: 'small' },
      { x: 0.72, y: 650, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 835, w: 92, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.48 },
      { x: 0.50, y: 1020, w: 128, h: 48, type: 'camp', label: '高寒营地' },
      { x: 0.28, y: 1205, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1405, w: 92, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.52 },
      { x: 0.72, y: 1610, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1920, w: 142, h: 52, type: 'summit', label: '风雪垭口' }
    ]
  },
  {
    id: 24, atlasId: 4, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: '寒夜绝壁', displayMeters: 6130, worldHeight: 2360,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.54, barSpeed: 1.32, palette: P4, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '冰崖营门' },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 465, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 660, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.60 },
      { x: 0.28, y: 860, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 1060, w: 128, h: 48, type: 'camp', label: '风暴营地' },
      { x: 0.74, y: 1265, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1525, w: 88, h: 44, type: 'rock' },
      { x: 0.50, y: 1740, w: 86, h: 44, type: 'moving', moveAmp: 96, moveSpeed: 1.66 },
      { x: 0.72, y: 1965, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 2195, w: 144, h: 52, type: 'summit', label: '西脊绝巅' }
    ]
  },
  {
    id: 25, atlasId: 4, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: '巅峰 · 德纳里北顶', displayMeters: 6190, worldHeight: 2890,
    maxHearts: 3, startPitons: 13, sweepSpeed: 1.56, barSpeed: 1.35, palette: P4, updrafts: [], snow: true,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '极地大本营' },
      { x: 0.26, y: 285, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 470, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.56 },
      { x: 0.74, y: 665, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 875, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1080, w: 128, h: 48, type: 'camp', label: '极光一号营' },
      { x: 0.74, y: 1290, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1550, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1765, w: 86, h: 44, type: 'moving', moveAmp: 96, moveSpeed: 1.66 },
      { x: 0.50, y: 1975, w: 128, h: 48, type: 'camp', label: '寒极冲顶营' },
      { x: 0.26, y: 2180, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2430, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2710, w: 154, h: 56, type: 'summit', label: '北美之巅 · 德纳里' }
    ]
  },

  // ================= 第 6 章：珠穆朗玛 · 世界之巅（8848米 · 终极压轴！） =================
  {
    id: 26, atlasId: 5, fragIdx: 0, isBoss: false, introCard: null, waveRole: 'breather',
    name: '昆布冰瀑', displayMeters: 6800, worldHeight: 1920,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.40, barSpeed: 1.18, palette: P5, snow: true,
    updrafts: [{ yMin: 420, yMax: 840 }, { yMin: 1220, yMax: 1620 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '珠峰大本营' },
      { x: 0.70, y: 270, w: 92, h: 46, type: 'rock' },
      { x: 0.30, y: 455, w: 90, h: 46, type: 'crack1' },
      { x: 0.70, y: 655, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 860, w: 128, h: 48, type: 'camp', label: '一号营地' },
      { x: 0.28, y: 1045, w: 90, h: 46, type: 'rock' },
      { x: 0.72, y: 1275, w: 90, h: 46, type: 'crack1' },
      { x: 0.30, y: 1505, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1750, w: 144, h: 52, type: 'summit', label: '西库姆冰谷' }
    ]
  },
  {
    id: 27, atlasId: 5, fragIdx: 1, isBoss: false, introCard: null, waveRole: 'peak',
    name: '洛子冰壁', displayMeters: 7400, worldHeight: 2220,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.52, barSpeed: 1.30, palette: P5, snow: true,
    updrafts: [{ yMin: 1320, yMax: 1720 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '二号营地' },
      { x: 0.28, y: 280, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 465, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 655, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.56 },
      { x: 0.28, y: 845, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1035, w: 128, h: 48, type: 'camp', label: '三号营地' },
      { x: 0.74, y: 1230, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1495, w: 90, h: 46, type: 'rock' },
      { x: 0.70, y: 1745, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 2040, w: 144, h: 52, type: 'summit', label: '黄带岩壁' }
    ]
  },
  {
    id: 28, atlasId: 5, fragIdx: 2, isBoss: false, introCard: null, waveRole: 'breather',
    name: '风马云海', displayMeters: 7950, worldHeight: 2120,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.42, barSpeed: 1.20, palette: P5, snow: true,
    updrafts: [{ yMin: 520, yMax: 960 }, { yMin: 1380, yMax: 1800 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '云海平台' },
      { x: 0.50, y: 290, w: 92, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.44 },
      { x: 0.28, y: 470, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 660, w: 92, h: 44, type: 'moving', moveAmp: 90, moveSpeed: 1.50 },
      { x: 0.72, y: 845, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1030, w: 128, h: 48, type: 'camp', label: '南坳营地' },
      { x: 0.28, y: 1215, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 1420, w: 92, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.54 },
      { x: 0.72, y: 1625, w: 72, h: 40, type: 'small' },
      { x: 0.50, y: 1935, w: 144, h: 52, type: 'summit', label: '阳台哨所' }
    ]
  },
  {
    id: 29, atlasId: 5, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'peak',
    name: '希拉里台阶', displayMeters: 8480, worldHeight: 2380,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.56, barSpeed: 1.34, palette: P5, snow: true,
    updrafts: [{ yMin: 1450, yMax: 1860 }],
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '四号营地' },
      { x: 0.72, y: 280, w: 68, h: 38, type: 'small' },
      { x: 0.28, y: 465, w: 88, h: 44, type: 'crack2' },
      { x: 0.72, y: 665, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 865, w: 86, h: 44, type: 'moving', moveAmp: 94, moveSpeed: 1.62 },
      { x: 0.50, y: 1065, w: 128, h: 48, type: 'camp', label: '南峰营地' },
      { x: 0.26, y: 1265, w: 88, h: 44, type: 'crack2' },
      { x: 0.74, y: 1525, w: 68, h: 38, type: 'small' },
      { x: 0.50, y: 1745, w: 86, h: 44, type: 'moving', moveAmp: 96, moveSpeed: 1.68 },
      { x: 0.28, y: 1975, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2210, w: 144, h: 52, type: 'summit', label: '台阶之巅' }
    ]
  },
  {
    id: 30, atlasId: 5, fragIdx: 4, isBoss: true, introCard: null, waveRole: 'boss',
    name: '终极巅峰 · 珠穆朗玛', displayMeters: 8848, worldHeight: 2920,
    maxHearts: 3, startPitons: 13, sweepSpeed: 1.60, barSpeed: 1.38, palette: P5, snow: true,
    updrafts: [{ yMin: 580, yMax: 960 }, { yMin: 2150, yMax: 2620 }],
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '冲顶大本营' },
      { x: 0.26, y: 285, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 470, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.58 },
      { x: 0.74, y: 665, w: 68, h: 38, type: 'small' },
      { x: 0.26, y: 880, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 1085, w: 128, h: 48, type: 'camp', label: '一号冲顶营' },
      { x: 0.74, y: 1295, w: 88, h: 44, type: 'crack3' },
      { x: 0.26, y: 1560, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 1775, w: 86, h: 44, type: 'moving', moveAmp: 96, moveSpeed: 1.70 },
      { x: 0.50, y: 1985, w: 128, h: 48, type: 'camp', label: '日照金顶营' },
      { x: 0.26, y: 2190, w: 68, h: 38, type: 'small' },
      { x: 0.74, y: 2445, w: 88, h: 44, type: 'crack3' },
      { x: 0.50, y: 2740, w: 156, h: 58, type: 'summit', label: '世界之巅 · 珠穆朗玛' }
    ]
  }
];

const CAMP_UPGRADES = [
  {
    id: 'thicker_rope',
    title: '加粗绳索',
    desc: '绳索变粗更稳固，跳跃完美绿区 +30%',
    badge: '绿区+',
    apply(game) {
      game.mods.ropeThickness += 0.9;
      game.mods.greenBonus *= 1.30;
    }
  },
  {
    id: 'add_pitons',
    title: '补充岩钉',
    desc: '行囊立即增加 +5 颗岩钉，放心挑战远距',
    badge: '钉子+5',
    apply(game) {
      game.pitonsLeft += 5;
    }
  },
  {
    id: 'heal_hearts',
    title: '山泉回血',
    desc: '立即回满血量（若已满血则上限 +1 心）',
    badge: '回血',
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
