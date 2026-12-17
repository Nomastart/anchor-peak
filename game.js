// WeChat Mini Game entry point
const { LEVELS, ROPE_TIERS, CAMP_UPGRADES, ATLAS_PEAKS, MECHANIC_CARDS } = require('./js/levels.js');
const { ClimbingGame } = require('./js/engine.js');

const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');

// Polyfill CanvasRenderingContext2D.roundRect for older WeChat runtimes
if (ctx && typeof ctx.roundRect !== 'function') {
  const proto = Object.getPrototypeOf(ctx);
  proto.roundRect = function (x, y, w, h, r) {
    const rad = Math.min(typeof r === 'number' ? r : (r && r[0]) || 0, w / 2, h / 2);
    this.moveTo(x + rad, y);
    this.arcTo(x + w, y, x + w, y + h, rad);
    this.arcTo(x + w, y + h, x, y + h, rad);
    this.arcTo(x, y + h, x, y, rad);
    this.arcTo(x, y, x + w, y, rad);
    this.closePath();
    return this;
  };
}

// WeChat build strictly uses pure Chinese UI ('zh') for review compliance
new ClimbingGame(canvas, LEVELS, ROPE_TIERS, CAMP_UPGRADES, ATLAS_PEAKS, MECHANIC_CARDS, { lang: 'zh' });
