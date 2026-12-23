// 一钉登顶：40关临界点波浪难度配置（泰山 → 华山 → 富士山 → 马特洪峰 → 乞力马扎罗 → 德纳里峰 → 阿空加瓜 → 珠穆朗玛）

const ROPE_TIERS = [
  { id: 'short',  label: '短绳', sub: '稳', maxLen: 182, baseWidth: 4.4, baseGreen: 0.48, barSpeedMult: 0.88 },
  { id: 'medium', label: '中绳', sub: '均', maxLen: 264, baseWidth: 2.7, baseGreen: 0.27, barSpeedMult: 1.08 },
  { id: 'long',   label: '长绳', sub: '远', maxLen: 364, baseWidth: 1.45, baseGreen: 0.13, barSpeedMult: 1.26 }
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
    audioTheme: 0,
    elevation: 3776,
    region: '东亚 · 绯雪',
    name: '富士山 · 暮雪绯云',
    shortName: '富士山',
    imageSrc: 'assets/atlas_2.jpg',
    unlockedByLevels: [11, 12, 13, 14, 15],
    available: true,
    palette: {
      sky: '#B89AB8', sky2: '#F2CFCB',
      ridge1: '#9C82A6', ridge2: '#6F5F8E', ridge3: '#443E6B', ridge4: '#23244A',
      rockDark: '#101533', rockMid: '#1C244D', rockLight: '#2E3970',
      ice: '#FFF5F2', iceMuted: '#E6D2DC', gold: '#F7D47A', danger: '#F26B74',
      sun: '#FFF6EE', updraft: '#FFE2DC'
    }
  },
  {
    id: 3,
    audioTheme: 2,
    elevation: 4478,
    region: '欧洲 · 阿尔卑斯',
    name: '马特洪峰 · 冰川尖顶',
    shortName: '马特洪峰',
    imageSrc: 'assets/atlas_3.jpg',
    unlockedByLevels: [16, 17, 18, 19, 20],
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
    id: 4,
    audioTheme: 1,
    elevation: 5895,
    region: '非洲 · 赤道',
    name: '乞力马扎罗 · 赤道雪冠',
    shortName: '乞力马扎罗',
    imageSrc: 'assets/atlas_4.jpg',
    unlockedByLevels: [21, 22, 23, 24, 25],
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
    id: 5,
    audioTheme: 2,
    elevation: 6190,
    region: '北美 · 阿拉斯加',
    name: '德纳里峰 · 极光冰原',
    shortName: '德纳里峰',
    imageSrc: 'assets/atlas_5.jpg',
    unlockedByLevels: [26, 27, 28, 29, 30],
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
    id: 6,
    audioTheme: 1,
    elevation: 6961,
    region: '南美 · 安第斯',
    name: '阿空加瓜 · 安第斯烈风',
    shortName: '阿空加瓜',
    imageSrc: 'assets/atlas_6.jpg',
    unlockedByLevels: [31, 32, 33, 34, 35],
    available: true,
    palette: {
      sky: '#8A3B48', sky2: '#E38259',
      ridge1: '#9E4246', ridge2: '#6B2C3E', ridge3: '#421B32', ridge4: '#210D22',
      rockDark: '#14081A', rockMid: '#26102E', rockLight: '#3D1B47',
      ice: '#FFF2E6', iceMuted: '#E8C5B8', gold: '#F7CF6E', danger: '#FF5E62',
      sun: '#FFECC2', updraft: '#FFD99E'
    }
  },
  {
    id: 7,
    audioTheme: 3,
    elevation: 8848,
    region: '喜马拉雅',
    name: '珠穆朗玛 · 日照金山',
    shortName: '珠穆朗玛',
    imageSrc: 'assets/atlas_7.jpg',
    unlockedByLevels: [36, 37, 38, 39, 40],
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
    title: '山谷助力 · 上升热气流',
    desc: '绝壁间升腾的温暖气流！\n向热气流内的岩块起跳时，绿色完美区会自动加宽！',
    icon: 'updraft'
  },
  frost: {
    id: 'frost',
    title: '雪峰挑战 · 冰川风雪',
    desc: '高海拔雪峰寒风凛冽，浮冰石块飘移更灵动。\n善用精准小岩补钉，找准临界点一步登顶！',
    icon: 'frost'
  }
};

// Build 5 wave-tuned stages for chapters 2..8 with crisp +18%..24% "临界点" challenge
function buildChapterStages(cfg) {
  const {
    ch, startId, palette, snow, updraftMode,
    stages // [{ name, meters, startLabel, camp1, camp2, summit, role, introCard }]
  } = cfg;
  const tier = ch - 1; // 1..7 for chapters 2..8
  const baseSweep = (1.44 + tier * 0.042) * 1.30;
  const baseBar = 1.24 + tier * 0.038;
  const moveSpd = 1.48 + tier * 0.055;
  const amp = Math.min(98, 86 + tier * 2);

  return stages.map((st, idx) => {
    const id = startId + idx;
    const isBoss = idx === 4;
    const isPeak = idx === 1 || idx === 3;
    const isBreather = idx === 0 || idx === 2;

    if (idx === 0) {
      // Stage 1 of chapter: Breather with 1 crisp mid-rope threshold before summit
      return {
        id, atlasId: ch, fragIdx: 0, isBoss: false, introCard: st.introCard || null, waveRole: 'breather',
        name: st.name, displayMeters: st.meters, worldHeight: 1960,
        maxHearts: 3, startPitons: 10,
        sweepSpeed: +(baseSweep - 0.04).toFixed(2),
        barSpeed: +(baseBar - 0.05).toFixed(2),
        palette, snow,
        updrafts: updraftMode ? [{ yMin: 420, yMax: 840 }, { yMin: 1240, yMax: 1640 }] : [],
        rocks: [
          { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: st.startLabel },
          { x: 0.72, y: 275, w: 90, h: 46, type: 'rock' },
          { x: 0.28, y: 455, w: 88, h: 44, type: 'crack1' },
          { x: 0.70, y: 650, w: 68, h: 38, type: 'small' },
          { x: 0.50, y: 850, w: 124, h: 48, type: 'camp', label: st.camp1 },
          { x: 0.26, y: 1045, w: 88, h: 44, type: 'rock' },
          { x: 0.50, y: 1255, w: 86, h: 44, type: 'moving', moveAmp: amp - 4, moveSpeed: +(moveSpd - 0.08).toFixed(2) },
          { x: 0.74, y: 1510, w: 88, h: 44, type: 'crack2' }, // signature medium/long threshold!
          { x: 0.50, y: 1765, w: 140, h: 52, type: 'summit', label: st.summit }
        ]
      };
    }

    if (idx === 1) {
      // Stage 2 of chapter: Peak 1 — tight crack2 + moving + long-rope chasm threshold
      return {
        id, atlasId: ch, fragIdx: 1, isBoss: false, introCard: st.introCard || null, waveRole: 'peak',
        name: st.name, displayMeters: st.meters, worldHeight: 2240,
        maxHearts: 3, startPitons: 10,
        sweepSpeed: +(baseSweep + 0.08).toFixed(2),
        barSpeed: +(baseBar + 0.08).toFixed(2),
        palette, snow,
        updrafts: updraftMode ? [{ yMin: 1320, yMax: 1740 }] : [],
        rocks: [
          { x: 0.50, y: 120, w: 118, h: 46, type: 'camp', label: st.startLabel },
          { x: 0.26, y: 285, w: 86, h: 44, type: 'crack2' },
          { x: 0.74, y: 475, w: 86, h: 44, type: 'crack2' },
          { x: 0.50, y: 675, w: 84, h: 42, type: 'moving', moveAmp: amp, moveSpeed: +(moveSpd + 0.06).toFixed(2) },
          { x: 0.28, y: 865, w: 66, h: 38, type: 'small' },
          { x: 0.50, y: 1055, w: 124, h: 48, type: 'camp', label: st.camp1 },
          { x: 0.76, y: 1260, w: 86, h: 44, type: 'crack3' },
          { x: 0.24, y: 1525, w: 88, h: 44, type: 'rock' }, // long-rope diagonal threshold!
          { x: 0.72, y: 1775, w: 86, h: 44, type: 'crack2' },
          { x: 0.50, y: 2050, w: 140, h: 52, type: 'summit', label: st.summit }
        ]
      };
    }

    if (idx === 2) {
      // Stage 3 of chapter: Breather 2 — rhythmic moving + small rock piton chain with 1 final threshold
      return {
        id, atlasId: ch, fragIdx: 2, isBoss: false, introCard: st.introCard || null, waveRole: 'breather',
        name: st.name, displayMeters: st.meters, worldHeight: 2120,
        maxHearts: 3, startPitons: 10,
        sweepSpeed: +(baseSweep - 0.01).toFixed(2),
        barSpeed: +(baseBar - 0.02).toFixed(2),
        palette, snow,
        updrafts: updraftMode ? [{ yMin: 520, yMax: 940 }, { yMin: 1360, yMax: 1780 }] : [],
        rocks: [
          { x: 0.50, y: 120, w: 118, h: 46, type: 'camp', label: st.startLabel },
          { x: 0.50, y: 290, w: 88, h: 44, type: 'moving', moveAmp: amp - 2, moveSpeed: +(moveSpd - 0.04).toFixed(2) },
          { x: 0.26, y: 470, w: 68, h: 38, type: 'small' },
          { x: 0.74, y: 660, w: 68, h: 38, type: 'small' },
          { x: 0.50, y: 850, w: 88, h: 44, type: 'moving', moveAmp: amp, moveSpeed: +(moveSpd + 0.02).toFixed(2) },
          { x: 0.50, y: 1035, w: 124, h: 48, type: 'camp', label: st.camp1 },
          { x: 0.26, y: 1225, w: 88, h: 44, type: 'crack1' },
          { x: 0.50, y: 1430, w: 88, h: 44, type: 'moving', moveAmp: amp, moveSpeed: +(moveSpd + 0.05).toFixed(2) },
          { x: 0.74, y: 1650, w: 68, h: 38, type: 'small' }, // threshold leap to summit
          { x: 0.50, y: 1940, w: 140, h: 52, type: 'summit', label: st.summit }
        ]
      };
    }

    if (idx === 3) {
      // Stage 4 of chapter: Peak 2 — high-tension pre-Boss gauntlet (crack3 + moving + small rock)
      return {
        id, atlasId: ch, fragIdx: 3, isBoss: false, introCard: st.introCard || null, waveRole: 'peak',
        name: st.name, displayMeters: st.meters, worldHeight: 2420,
        maxHearts: 3, startPitons: 10,
        sweepSpeed: +(baseSweep + 0.12).toFixed(2),
        barSpeed: +(baseBar + 0.11).toFixed(2),
        palette, snow,
        updrafts: updraftMode ? [{ yMin: 1440, yMax: 1880 }] : [],
        rocks: [
          { x: 0.50, y: 120, w: 118, h: 46, type: 'camp', label: st.startLabel },
          { x: 0.74, y: 285, w: 66, h: 38, type: 'small' },
          { x: 0.26, y: 475, w: 84, h: 42, type: 'crack2' },
          { x: 0.74, y: 680, w: 84, h: 42, type: 'crack3' },
          { x: 0.50, y: 885, w: 82, h: 42, type: 'moving', moveAmp: amp + 2, moveSpeed: +(moveSpd + 0.10).toFixed(2) },
          { x: 0.50, y: 1085, w: 124, h: 48, type: 'camp', label: st.camp1 },
          { x: 0.24, y: 1295, w: 84, h: 42, type: 'crack3' },
          { x: 0.76, y: 1555, w: 66, h: 38, type: 'small' }, // big threshold jump!
          { x: 0.50, y: 1780, w: 82, h: 42, type: 'moving', moveAmp: amp + 4, moveSpeed: +(moveSpd + 0.14).toFixed(2) },
          { x: 0.26, y: 2010, w: 84, h: 42, type: 'crack3' },
          { x: 0.50, y: 2245, w: 142, h: 52, type: 'summit', label: st.summit }
        ]
      };
    }

    // Stage 5 of chapter: BOSS — 2 camps + 3 major climax thresholds!
    return {
      id, atlasId: ch, fragIdx: 4, isBoss: true, introCard: st.introCard || null, waveRole: 'boss',
      name: st.name, displayMeters: st.meters, worldHeight: 2980,
      maxHearts: 3, startPitons: 11,
      sweepSpeed: +(baseSweep + 0.14).toFixed(2),
      barSpeed: +(baseBar + 0.14).toFixed(2),
      palette, snow,
      updrafts: updraftMode ? [{ yMin: 580, yMax: 960 }, { yMin: 2180, yMax: 2660 }] : [],
      rocks: [
        { x: 0.50, y: 120, w: 122, h: 46, type: 'camp', label: st.startLabel },
        { x: 0.24, y: 290, w: 84, h: 42, type: 'crack2' },
        { x: 0.50, y: 480, w: 82, h: 42, type: 'moving', moveAmp: amp, moveSpeed: +(moveSpd + 0.08).toFixed(2) },
        { x: 0.76, y: 680, w: 66, h: 38, type: 'small' },
        { x: 0.24, y: 900, w: 84, h: 42, type: 'crack3' }, // Boss threshold #1
        { x: 0.50, y: 1105, w: 126, h: 48, type: 'camp', label: st.camp1 },
        { x: 0.76, y: 1320, w: 84, h: 42, type: 'crack3' },
        { x: 0.24, y: 1590, w: 86, h: 44, type: 'rock' }, // Boss threshold #2: wide diagonal chasm
        { x: 0.50, y: 1810, w: 82, h: 42, type: 'moving', moveAmp: amp + 4, moveSpeed: +(moveSpd + 0.15).toFixed(2) },
        { x: 0.50, y: 2020, w: 126, h: 48, type: 'camp', label: st.camp2 },
        { x: 0.24, y: 2230, w: 66, h: 38, type: 'small' },
        { x: 0.76, y: 2495, w: 84, h: 42, type: 'crack3' }, // Boss threshold #3: final summit push!
        { x: 0.50, y: 2790, w: 154, h: 56, type: 'summit', label: st.summit }
      ]
    };
  });
}

const P0 = ATLAS_PEAKS[0].palette;

const CHAPTER_1_LEVELS = [
  // ================= 第 1 章：泰山 · 东岳晨岚（1545米 · 第1关温柔引导，第2关起引入临界点） =================
  {
    id: 1, atlasId: 0, fragIdx: 0, isBoss: false, introCard: 'basic', waveRole: 'intro',
    name: '山麓初阶', displayMeters: 320, worldHeight: 1180,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.50, barSpeed: 0.96, palette: P0, updrafts: [], snow: false,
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
    name: '十八盘断崖', displayMeters: 620, worldHeight: 1790,
    maxHearts: 3, startPitons: 9, sweepSpeed: 1.87, barSpeed: 1.24, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '云步桥' },
      { x: 0.26, y: 270, w: 90, h: 44, type: 'rock' },
      { x: 0.70, y: 420, w: 90, h: 44, type: 'rock' },
      { x: 0.32, y: 570, w: 66, h: 38, type: 'small' },
      { x: 0.50, y: 730, w: 124, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.24, y: 895, w: 88, h: 44, type: 'rock' },
      { x: 0.76, y: 1045, w: 88, h: 44, type: 'rock' },
      { x: 0.26, y: 1305, w: 90, h: 44, type: 'rock' }, // 临界点：必须切长绳斜跨断崖！
      { x: 0.66, y: 1465, w: 88, h: 44, type: 'rock' },
      { x: 0.50, y: 1630, w: 140, h: 52, type: 'summit', label: '升仙坊' }
    ]
  },
  {
    id: 3, atlasId: 0, fragIdx: 2, isBoss: false, introCard: 'crack', waveRole: 'peak',
    name: '裂石青崖', displayMeters: 960, worldHeight: 2000,
    maxHearts: 3, startPitons: 9, sweepSpeed: 1.95, barSpeed: 1.30, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 118, h: 46, type: 'camp', label: '松风谷' },
      { x: 0.72, y: 275, w: 88, h: 44, type: 'rock' },
      { x: 0.28, y: 435, w: 88, h: 44, type: 'crack1' },
      { x: 0.70, y: 600, w: 88, h: 44, type: 'crack2' },
      { x: 0.30, y: 765, w: 88, h: 44, type: 'crack1' },
      { x: 0.50, y: 930, w: 124, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.76, y: 1100, w: 88, h: 44, type: 'crack2' },
      { x: 0.24, y: 1330, w: 88, h: 44, type: 'rock' }, // 临界点：重裂岩上起跳切长绳
      { x: 0.72, y: 1515, w: 88, h: 44, type: 'crack2' },
      { x: 0.32, y: 1685, w: 88, h: 44, type: 'rock' },
      { x: 0.50, y: 1850, w: 140, h: 52, type: 'summit', label: '南天石门' }
    ]
  },
  {
    id: 4, atlasId: 0, fragIdx: 3, isBoss: false, introCard: null, waveRole: 'breather',
    name: '迎客松道', displayMeters: 1240, worldHeight: 1920,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.82, barSpeed: 1.20, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '天街起点' },
      { x: 0.28, y: 270, w: 70, h: 38, type: 'small' },
      { x: 0.70, y: 425, w: 90, h: 44, type: 'rock' },
      { x: 0.30, y: 580, w: 70, h: 38, type: 'small' },
      { x: 0.68, y: 740, w: 90, h: 44, type: 'rock' },
      { x: 0.50, y: 900, w: 124, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.26, y: 1065, w: 70, h: 38, type: 'small' },
      { x: 0.74, y: 1245, w: 90, h: 44, type: 'crack1' },
      { x: 0.30, y: 1435, w: 70, h: 38, type: 'small' },
      { x: 0.68, y: 1605, w: 90, h: 44, type: 'rock' },
      { x: 0.50, y: 1775, w: 140, h: 52, type: 'summit', label: '观日峰台' }
    ]
  },
  {
    id: 5, atlasId: 0, fragIdx: 4, isBoss: true, introCard: 'moving', waveRole: 'boss',
    name: '巅峰 · 玉皇顶', displayMeters: 1545, worldHeight: 2640,
    maxHearts: 3, startPitons: 11, sweepSpeed: 2.00, barSpeed: 1.34, palette: P0, updrafts: [], snow: false,
    rocks: [
      { x: 0.50, y: 120, w: 122, h: 46, type: 'camp', label: '东岳大本营' },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'rock' },
      { x: 0.72, y: 450, w: 88, h: 44, type: 'crack2' },
      { x: 0.50, y: 635, w: 86, h: 42, type: 'moving', moveAmp: 82, moveSpeed: 1.44 },
      { x: 0.26, y: 810, w: 66, h: 38, type: 'small' },
      { x: 0.50, y: 985, w: 124, h: 48, type: 'camp', label: '一号营地' },
      { x: 0.76, y: 1170, w: 88, h: 44, type: 'crack2' },
      { x: 0.24, y: 1425, w: 88, h: 44, type: 'rock' }, // Boss 临界点 #1
      { x: 0.50, y: 1620, w: 84, h: 42, type: 'moving', moveAmp: 88, moveSpeed: 1.54 },
      { x: 0.50, y: 1810, w: 124, h: 48, type: 'camp', label: '冲顶营地' },
      { x: 0.24, y: 2005, w: 86, h: 42, type: 'crack3' }, // Boss 临界点 #2
      { x: 0.74, y: 2250, w: 88, h: 44, type: 'rock' },
      { x: 0.50, y: 2480, w: 150, h: 56, type: 'summit', label: '泰山玉皇顶' }
    ]
  }
];

const LEVELS = [
  ...CHAPTER_1_LEVELS,
  // ================= 第 2 章：华山 · 西岳奇险（2154米 · 山谷热气流） =================
  ...buildChapterStages({
    ch: 1, startId: 6, palette: ATLAS_PEAKS[1].palette, snow: false, updraftMode: true,
    stages: [
      { name: '千尺幢道', meters: 1680, startLabel: '玉泉院', camp1: '半山营地', summit: '北峰孤亭', introCard: 'updraft' },
      { name: '苍龙岭险', meters: 1820, startLabel: '擦耳崖', camp1: '半山营地', summit: '金锁关' },
      { name: '长空栈影', meters: 1940, startLabel: '栈道入口', camp1: '半山营地', summit: '下棋亭' },
      { name: '鹞子翻身', meters: 2050, startLabel: '绝壁起点', camp1: '半山营地', summit: '东峰云台' },
      { name: '巅峰 · 华山南峰', meters: 2154, startLabel: '西岳大本营', camp1: '一号营地', camp2: '冲顶营地', summit: '华山落雁峰' }
    ]
  }),
  // ================= 第 3 章：富士山 · 暮雪绯云（3776米 · 绯雪孤峰） =================
  ...buildChapterStages({
    ch: 2, startId: 11, palette: ATLAS_PEAKS[2].palette, snow: true, updraftMode: false,
    stages: [
      { name: '五合目道', meters: 2450, startLabel: '湖畔起点', camp1: '六合营地', summit: '云雾石台', introCard: 'frost' },
      { name: '绯云熔脊', meters: 2820, startLabel: '七合山门', camp1: '半山营地', summit: '赤岩断崖' },
      { name: '樱雪星坡', meters: 3150, startLabel: '八合起点', camp1: '雪线营地', summit: '暮霞观台' },
      { name: '火山绝壁', meters: 3480, startLabel: '九合绝壁', camp1: '冰脊营地', summit: '火山口沿' },
      { name: '巅峰 · 剑峰雪冠', meters: 3776, startLabel: '绯雪大本营', camp1: '一号营地', camp2: '雪冠冲顶营', summit: '富士剑峰之巅' }
    ]
  }),
  // ================= 第 4 章：马特洪峰 · 冰川尖顶（4478米 · 阿尔卑斯风雪） =================
  ...buildChapterStages({
    ch: 3, startId: 16, palette: ATLAS_PEAKS[3].palette, snow: true, updraftMode: false,
    stages: [
      { name: '冰谷雪坡', meters: 3920, startLabel: '策马特雪村', camp1: '冰川营地', summit: '冰脊木屋' },
      { name: '寒刃冰壁', meters: 4080, startLabel: '冰壁起点', camp1: '半山营地', summit: '索尔维石屋' },
      { name: '星月冰桥', meters: 4210, startLabel: '月光冰台', camp1: '半山营地', summit: '星月雪台' },
      { name: '雪檐绝壁', meters: 4350, startLabel: '雪檐山门', camp1: '半山营地', summit: '尖峰肩脊' },
      { name: '巅峰 · 马特洪尖顶', meters: 4478, startLabel: '雪峰大本营', camp1: '一号营地', camp2: '冲顶营地', summit: '马特洪峰之巅' }
    ]
  }),
  // ================= 第 5 章：乞力马扎罗 · 赤道雪冠（5895米 · 赤道热气流） =================
  ...buildChapterStages({
    ch: 4, startId: 21, palette: ATLAS_PEAKS[4].palette, snow: false, updraftMode: true,
    stages: [
      { name: '雨林雾阶', meters: 4850, startLabel: '马兰古营门', camp1: '霍伦博营地', summit: '荒原石台' },
      { name: '赤岩熔壁', meters: 5120, startLabel: '熔岩塔营地', camp1: '半山营地', summit: '黑曜熔崖' },
      { name: '巴兰科墙', meters: 5380, startLabel: '峡谷起点', camp1: '卡兰加营地', summit: '火山鞍部' },
      { name: '赤道冰崖', meters: 5640, startLabel: '巴拉夫营地', camp1: '雪线营地', summit: '斯特拉峰口' },
      { name: '巅峰 · 乌呼鲁峰', meters: 5895, startLabel: '赤道大本营', camp1: '火山口营地', camp2: '雪冠冲顶营', summit: '非洲之巅 · 乌呼鲁' }
    ]
  }),
  // ================= 第 6 章：德纳里峰 · 极光冰原（6190米 · 极夜暴雪） =================
  ...buildChapterStages({
    ch: 5, startId: 26, palette: ATLAS_PEAKS[5].palette, snow: true, updraftMode: false,
    stages: [
      { name: '卡希尔冰川', meters: 5940, startLabel: '极光冰营', camp1: '冰隙营地', summit: '冰原哨站' },
      { name: '极光断刃', meters: 6010, startLabel: '北风起点', camp1: '极夜营地', summit: '极光雪脊' },
      { name: '风雪脊桥', meters: 6070, startLabel: '冰桥营地', camp1: '高寒营地', summit: '风雪垭口' },
      { name: '寒夜绝壁', meters: 6130, startLabel: '冰崖营门', camp1: '风暴营地', summit: '西脊绝巅' },
      { name: '巅峰 · 德纳里北顶', meters: 6190, startLabel: '极地大本营', camp1: '极光一号营', camp2: '寒极冲顶营', summit: '北美之巅 · 德纳里' }
    ]
  }),
  // ================= 第 7 章：阿空加瓜 · 安第斯烈风（6961米 · 烈风热气流） =================
  ...buildChapterStages({
    ch: 6, startId: 31, palette: ATLAS_PEAKS[6].palette, snow: true, updraftMode: true,
    stages: [
      { name: '红岩峡道', meters: 6350, startLabel: '骡队大本营', camp1: '加拿大营地', summit: '红岩台地' },
      { name: '烈风碎脊', meters: 6520, startLabel: '秃鹰巢营', camp1: '柏林营地', summit: '风蚀刃脊' },
      { name: '铜霞云栈', meters: 6680, startLabel: '云栈起点', camp1: '高风营地', summit: '暮光冰坡' },
      { name: '白风绝道', meters: 6820, startLabel: '独立营门', camp1: '碎石冲顶营', summit: '洞穴之口' },
      { name: '巅峰 · 安第斯之巅', meters: 6961, startLabel: '南美大本营', camp1: '烈风一号营', camp2: '冲顶营地', summit: '南美之巅 · 阿空加瓜' }
    ]
  }),
  // ================= 第 8 章：珠穆朗玛 · 日照金山（8848米 · 喜马拉雅终极压轴！） =================
  ...buildChapterStages({
    ch: 7, startId: 36, palette: ATLAS_PEAKS[7].palette, snow: true, updraftMode: true,
    stages: [
      { name: '昆布冰瀑', meters: 7200, startLabel: '珠峰大本营', camp1: '一号营地', summit: '西库姆冰谷' },
      { name: '洛子冰壁', meters: 7650, startLabel: '二号营地', camp1: '三号营地', summit: '黄带岩壁' },
      { name: '风马云海', meters: 8050, startLabel: '云海平台', camp1: '南坳营地', summit: '阳台哨所' },
      { name: '希拉里台阶', meters: 8520, startLabel: '四号营地', camp1: '南峰营地', summit: '台阶之巅' },
      { name: '终极巅峰 · 珠穆朗玛', meters: 8848, startLabel: '冲顶大本营', camp1: '一号冲顶营', camp2: '日照金顶营', summit: '世界之巅 · 珠穆朗玛' }
    ]
  })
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
