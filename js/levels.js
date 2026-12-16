// 10 Levels (2 Five-Stage Mountain Chapters + Boss Peaks) & 5 Mountain Atlas Cards
// Normalized X (0..1 of logical width 390), Y increases UPWARD from 0.

const ROPE_TIERS = [
  { id: 'short',  label: '短绳', sub: '稳', maxLen: 178, baseWidth: 4.4, baseGreen: 0.48, barSpeedMult: 0.90 },
  { id: 'medium', label: '中绳', sub: '均', maxLen: 258, baseWidth: 2.7, baseGreen: 0.28, barSpeedMult: 1.08 },
  { id: 'long',   label: '长绳', sub: '远', maxLen: 358, baseWidth: 1.45, baseGreen: 0.13, barSpeedMult: 1.26 }
];

// 5 Iconic World-Peak Atlas Cards (Each assembled from 5 fragments: stages 1-4 + stage 5 Boss)
const ATLAS_PEAKS = [
  {
    id: 0,
    name: '青岚圣峰 · 珠穆朗玛',
    subtitle: '第 1–5 关 · 亚洲之巅',
    unlockedByLevels: [1, 2, 3, 4, 5],
    available: true,
    palette: {
      sky: '#94D8B0', sky2: '#BCE8D4',
      ridge1: '#7BC4A3', ridge2: '#5EB096', ridge3: '#299184', ridge4: '#0D6E73',
      rockDark: '#08173D', rockMid: '#0D2354', rockLight: '#173775',
      ice: '#EAFBF2', iceMuted: '#BCE8D4', gold: '#F2D06B', danger: '#E86A5D',
      sun: '#E5FAEE'
    }
  },
  {
    id: 1,
    name: '赤霞火山 · 乞力马扎罗',
    subtitle: '第 6–10 关 · 赤道雪顶',
    unlockedByLevels: [6, 7, 8, 9, 10],
    available: true,
    palette: {
      sky: '#E8B89A', sky2: '#F5D6B8',
      ridge1: '#D49A83', ridge2: '#B57368', ridge3: '#844853', ridge4: '#52293D',
      rockDark: '#1E1124', rockMid: '#311B38', rockLight: '#492952',
      ice: '#FFF3E8', iceMuted: '#E8C8B8', gold: '#F7CE68', danger: '#FF6B5B',
      sun: '#FFF0D6'
    }
  },
  {
    id: 2,
    name: '冰蓝雪巅 · 勃朗峰',
    subtitle: '第 11–15 关 · 敬请期待',
    unlockedByLevels: [11, 12, 13, 14, 15],
    available: false,
    palette: {
      sky: '#A2CBE0', sky2: '#D0E8F2',
      ridge1: '#7EABC7', ridge2: '#5685A8', ridge3: '#2E5B82', ridge4: '#173859',
      rockDark: '#07152B', rockMid: '#0E2447', rockLight: '#1B3A69',
      ice: '#EDF8FF', iceMuted: '#C2DFF0', gold: '#F5D376', danger: '#E86A5D',
      sun: '#FFFFFF'
    }
  },
  {
    id: 3,
    name: '极光寒崖 · 迪纳利峰',
    subtitle: '第 16–20 关 · 敬请期待',
    unlockedByLevels: [16, 17, 18, 19, 20],
    available: false,
    palette: {
      sky: '#5E8A94', sky2: '#89C4B8',
      ridge1: '#45707E', ridge2: '#2F5566', ridge3: '#1D3B4D', ridge4: '#102433',
      rockDark: '#07111C', rockMid: '#0F2033', rockLight: '#1A3450',
      ice: '#E5FCF8', iceMuted: '#AEDCD4', gold: '#F5D376', danger: '#E86A5D',
      sun: '#C7FFF0'
    }
  },
  {
    id: 4,
    name: '暮樱云峰 · 阿空加瓜',
    subtitle: '第 21–25 关 · 敬请期待',
    unlockedByLevels: [21, 22, 23, 24, 25],
    available: false,
    palette: {
      sky: '#C9B3D6', sky2: '#E8D5E8',
      ridge1: '#A88EB8', ridge2: '#836796', ridge3: '#5B4370', ridge4: '#38254A',
      rockDark: '#160D24', rockMid: '#26173D', rockLight: '#3B255C',
      ice: '#FBF2FF', iceMuted: '#DCCAE8', gold: '#F7D479', danger: '#F06A6A',
      sun: '#FFF2F8'
    }
  }
];

const PAL_CH1 = ATLAS_PEAKS[0].palette;
const PAL_CH2 = ATLAS_PEAKS[1].palette;

// Rock types:
// - 'camp': checkpoint (mid-mountain camp triggers 3-choose-1 upgrade)
// - 'summit': level goal
// - 'rock': standard solid crag
// - 'small': tiny precision rock (hitting & landing grants +1 piton!)
// - 'crack': fissured rock (starts crumbling ~2.6s after piton embeds or landing!)
// - 'moving': gently oscillating rock (moveAmp, moveSpeed)

const LEVELS = [
  // ================= CHAPTER 1: 青岚圣峰 (Atlas #0) =================
  {
    id: 1, atlasId: 0, fragIdx: 0, isBoss: false,
    name: '山麓初阶', subtitle: '第 1 关 · 260m', displayMeters: 260, worldHeight: 1620,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.22, barSpeed: 1.05, palette: PAL_CH1,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '山麓起点' },
      { x: 0.30, y: 260, w: 96, h: 48, type: 'rock' },
      { x: 0.64, y: 390, w: 96, h: 48, type: 'rock' },
      { x: 0.34, y: 525, w: 94, h: 46, type: 'rock' },
      { x: 0.64, y: 660, w: 94, h: 46, type: 'rock' },
      { x: 0.50, y: 805, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.28, y: 950, w: 92, h: 46, type: 'rock' },
      { x: 0.70, y: 1110, w: 92, h: 46, type: 'rock' },
      { x: 0.36, y: 1290, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 1470, w: 140, h: 52, type: 'summit', label: '青岚哨台' }
    ]
  },
  {
    id: 2, atlasId: 0, fragIdx: 1, isBoss: false,
    name: '长绳试炼', subtitle: '第 2 关 · 320m', displayMeters: 320, worldHeight: 1920,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.32, barSpeed: 1.12, palette: PAL_CH1,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '起点营地' },
      { x: 0.28, y: 265, w: 92, h: 46, type: 'rock' },
      { x: 0.68, y: 405, w: 92, h: 46, type: 'rock' },
      { x: 0.32, y: 550, w: 66, h: 38, type: 'small' },
      { x: 0.66, y: 700, w: 92, h: 46, type: 'rock' },
      { x: 0.50, y: 855, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.26, y: 1010, w: 90, h: 46, type: 'rock' },
      { x: 0.74, y: 1150, w: 92, h: 46, type: 'rock' },
      // Long rope gap!
      { x: 0.28, y: 1400, w: 96, h: 48, type: 'rock' },
      { x: 0.66, y: 1565, w: 66, h: 38, type: 'small' },
      { x: 0.50, y: 1760, w: 140, h: 52, type: 'summit', label: '断崖石门' }
    ]
  },
  {
    id: 3, atlasId: 0, fragIdx: 2, isBoss: false,
    name: '裂石危崖', subtitle: '第 3 关 · 380m', displayMeters: 380, worldHeight: 2080,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.38, barSpeed: 1.18, palette: PAL_CH1,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '裂谷起点' },
      { x: 0.70, y: 265, w: 90, h: 46, type: 'rock' },
      { x: 0.32, y: 415, w: 90, h: 46, type: 'crack' },
      { x: 0.68, y: 575, w: 90, h: 46, type: 'rock' },
      { x: 0.30, y: 735, w: 90, h: 46, type: 'crack' },
      { x: 0.50, y: 900, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.74, y: 1060, w: 90, h: 46, type: 'crack' },
      { x: 0.28, y: 1265, w: 90, h: 46, type: 'rock' },
      { x: 0.70, y: 1470, w: 66, h: 38, type: 'small' },
      { x: 0.30, y: 1695, w: 92, h: 46, type: 'crack' },
      { x: 0.50, y: 1920, w: 140, h: 52, type: 'summit', label: '碎石尖顶' }
    ]
  },
  {
    id: 4, atlasId: 0, fragIdx: 3, isBoss: false,
    name: '浮云漂石', subtitle: '第 4 关 · 440m', displayMeters: 440, worldHeight: 2240,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.44, barSpeed: 1.24, palette: PAL_CH1,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '云谷起点' },
      { x: 0.28, y: 270, w: 90, h: 46, type: 'rock' },
      { x: 0.52, y: 430, w: 88, h: 44, type: 'moving', moveAmp: 78, moveSpeed: 1.25 },
      { x: 0.72, y: 600, w: 90, h: 46, type: 'crack' },
      { x: 0.30, y: 775, w: 66, h: 38, type: 'small' },
      { x: 0.50, y: 960, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.50, y: 1140, w: 88, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.45 },
      { x: 0.74, y: 1330, w: 90, h: 46, type: 'crack' },
      { x: 0.26, y: 1580, w: 92, h: 46, type: 'rock' },
      { x: 0.52, y: 1790, w: 88, h: 44, type: 'moving', moveAmp: 82, moveSpeed: 1.5 },
      { x: 0.50, y: 2060, w: 140, h: 52, type: 'summit', label: '云桥古台' }
    ]
  },
  {
    id: 5, atlasId: 0, fragIdx: 4, isBoss: true,
    name: 'BOSS · 珠峰绝顶', subtitle: '第 5 关 · 8848m 圣峰决战', displayMeters: 8848, worldHeight: 2720,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.54, barSpeed: 1.34, palette: PAL_CH1,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '大本营' },
      { x: 0.26, y: 280, w: 88, h: 44, type: 'rock' },
      { x: 0.68, y: 445, w: 88, h: 44, type: 'crack' },
      { x: 0.50, y: 625, w: 86, h: 44, type: 'moving', moveAmp: 86, moveSpeed: 1.45 },
      { x: 0.28, y: 805, w: 64, h: 36, type: 'small' },
      { x: 0.50, y: 990, w: 128, h: 48, type: 'camp', label: '一号营地' },
      { x: 0.74, y: 1170, w: 88, h: 44, type: 'crack' },
      { x: 0.26, y: 1425, w: 90, h: 46, type: 'rock' },
      { x: 0.50, y: 1620, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.65 },
      { x: 0.50, y: 1825, w: 128, h: 48, type: 'camp', label: '冲顶营地' },
      { x: 0.24, y: 2015, w: 86, h: 44, type: 'crack' },
      { x: 0.74, y: 2265, w: 86, h: 44, type: 'crack' },
      { x: 0.50, y: 2540, w: 150, h: 56, type: 'summit', label: '珠穆朗玛之巅' }
    ]
  },

  // ================= CHAPTER 2: 赤霞火山 (Atlas #1) =================
  {
    id: 6, atlasId: 1, fragIdx: 0, isBoss: false,
    name: '赤岩山道', subtitle: '第 6 关 · 360m', displayMeters: 360, worldHeight: 1960,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.42, barSpeed: 1.22, palette: PAL_CH2,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '赤霞山脚' },
      { x: 0.72, y: 270, w: 90, h: 46, type: 'rock' },
      { x: 0.32, y: 425, w: 88, h: 46, type: 'crack' },
      { x: 0.68, y: 590, w: 66, h: 38, type: 'small' },
      { x: 0.30, y: 760, w: 88, h: 46, type: 'rock' },
      { x: 0.50, y: 930, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.74, y: 1105, w: 88, h: 46, type: 'crack' },
      { x: 0.28, y: 1320, w: 88, h: 46, type: 'rock' },
      { x: 0.66, y: 1545, w: 88, h: 46, type: 'crack' },
      { x: 0.50, y: 1790, w: 140, h: 52, type: 'summit', label: '赤岩烽台' }
    ]
  },
  {
    id: 7, atlasId: 1, fragIdx: 1, isBoss: false,
    name: '灼热裂谷', subtitle: '第 7 关 · 420m', displayMeters: 420, worldHeight: 2140,
    maxHearts: 3, startPitons: 10, sweepSpeed: 1.48, barSpeed: 1.28, palette: PAL_CH2,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '裂谷营地' },
      { x: 0.28, y: 275, w: 88, h: 44, type: 'crack' },
      { x: 0.72, y: 445, w: 88, h: 44, type: 'crack' },
      { x: 0.50, y: 625, w: 86, h: 44, type: 'moving', moveAmp: 82, moveSpeed: 1.45 },
      { x: 0.26, y: 810, w: 64, h: 36, type: 'small' },
      { x: 0.50, y: 990, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.76, y: 1185, w: 88, h: 44, type: 'crack' },
      { x: 0.26, y: 1445, w: 88, h: 44, type: 'rock' },
      { x: 0.68, y: 1680, w: 64, h: 36, type: 'small' },
      { x: 0.50, y: 1960, w: 140, h: 52, type: 'summit', label: '熔岩断崖' }
    ]
  },
  {
    id: 8, atlasId: 1, fragIdx: 2, isBoss: false,
    name: '玄武浮桥', subtitle: '第 8 关 · 480m', displayMeters: 480, worldHeight: 2300,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.54, barSpeed: 1.32, palette: PAL_CH2,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '玄武起点' },
      { x: 0.50, y: 290, w: 86, h: 44, type: 'moving', moveAmp: 88, moveSpeed: 1.55 },
      { x: 0.26, y: 470, w: 86, h: 44, type: 'crack' },
      { x: 0.50, y: 660, w: 86, h: 44, type: 'moving', moveAmp: 92, moveSpeed: 1.65 },
      { x: 0.74, y: 855, w: 64, h: 36, type: 'small' },
      { x: 0.50, y: 1050, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.26, y: 1245, w: 86, h: 44, type: 'crack' },
      { x: 0.50, y: 1465, w: 86, h: 44, type: 'moving', moveAmp: 96, moveSpeed: 1.75 },
      { x: 0.74, y: 1715, w: 86, h: 44, type: 'crack' },
      { x: 0.32, y: 1920, w: 64, h: 36, type: 'small' },
      { x: 0.50, y: 2130, w: 140, h: 52, type: 'summit', label: '玄武石冠' }
    ]
  },
  {
    id: 9, atlasId: 1, fragIdx: 3, isBoss: false,
    name: '绝命窄石', subtitle: '第 9 关 · 540m', displayMeters: 540, worldHeight: 2480,
    maxHearts: 3, startPitons: 11, sweepSpeed: 1.60, barSpeed: 1.38, palette: PAL_CH2,
    rocks: [
      { x: 0.50, y: 120, w: 120, h: 46, type: 'camp', label: '火山山门' },
      { x: 0.74, y: 280, w: 64, h: 36, type: 'small' },
      { x: 0.28, y: 465, w: 84, h: 42, type: 'crack' },
      { x: 0.72, y: 665, w: 64, h: 36, type: 'small' },
      { x: 0.50, y: 870, w: 84, h: 42, type: 'moving', moveAmp: 94, moveSpeed: 1.7 },
      { x: 0.50, y: 1080, w: 128, h: 48, type: 'camp', label: '半山营地' },
      { x: 0.24, y: 1285, w: 84, h: 42, type: 'crack' },
      { x: 0.74, y: 1545, w: 64, h: 36, type: 'small' },
      { x: 0.50, y: 1770, w: 84, h: 42, type: 'moving', moveAmp: 98, moveSpeed: 1.8 },
      { x: 0.26, y: 2025, w: 84, h: 42, type: 'crack' },
      { x: 0.50, y: 2300, w: 140, h: 52, type: 'summit', label: '赤霞前哨' }
    ]
  },
  {
    id: 10, atlasId: 1, fragIdx: 4, isBoss: true,
    name: 'BOSS · 乞力马扎罗', subtitle: '第 10 关 · 5895m 赤霞之巅', displayMeters: 5895, worldHeight: 2900,
    maxHearts: 3, startPitons: 12, sweepSpeed: 1.68, barSpeed: 1.46, palette: PAL_CH2,
    rocks: [
      { x: 0.50, y: 120, w: 124, h: 46, type: 'camp', label: '火山大本营' },
      { x: 0.26, y: 285, w: 84, h: 42, type: 'crack' },
      { x: 0.50, y: 470, w: 84, h: 42, type: 'moving', moveAmp: 92, moveSpeed: 1.65 },
      { x: 0.74, y: 660, w: 64, h: 36, type: 'small' },
      { x: 0.26, y: 880, w: 84, h: 42, type: 'crack' },
      { x: 0.50, y: 1080, w: 128, h: 48, type: 'camp', label: '一号营地' },
      { x: 0.74, y: 1290, w: 84, h: 42, type: 'crack' },
      { x: 0.26, y: 1550, w: 84, h: 42, type: 'rock' },
      { x: 0.50, y: 1765, w: 84, h: 42, type: 'moving', moveAmp: 98, moveSpeed: 1.85 },
      { x: 0.50, y: 1975, w: 128, h: 48, type: 'camp', label: '火山口营地' },
      { x: 0.24, y: 2180, w: 64, h: 36, type: 'small' },
      { x: 0.74, y: 2440, w: 84, h: 42, type: 'crack' },
      { x: 0.50, y: 2720, w: 152, h: 56, type: 'summit', label: '乞力马扎罗之巅' }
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
  module.exports = { LEVELS, ROPE_TIERS, CAMP_UPGRADES, ATLAS_PEAKS };
} else if (typeof window !== 'undefined') {
  window.LEVELS = LEVELS;
  window.ROPE_TIERS = ROPE_TIERS;
  window.CAMP_UPGRADES = CAMP_UPGRADES;
  window.ATLAS_PEAKS = ATLAS_PEAKS;
}
