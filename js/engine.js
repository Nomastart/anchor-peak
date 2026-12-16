// Core engine for "一钉登顶" — 10 Levels, 5 Mountain Atlas Cards, Dynamic Rocks & Cover-Style Climber
// Core Loop:
// 1) Auto-sweep 150° aim + Short/Medium/Long solid tapered tension rope -> tap to fire rope+piton.
// 2) Timing bar jump (distance/length controls green zone width) -> tap to leap along rope.
// 3) Rock variety: solid, small (+1 piton), crack (crumbling countdown!), moving (oscillating), camp (3-choice), summit.
// 4) Clear stages 1-4 for Atlas fragments, clear stage 5 Boss to assemble the complete Mountain Atlas Card!

const LOGICAL_W = 390;
const SWEEP_MAX_ANGLE = 1.28;
const ROPE_SHOOT_SPEED = 1180;
const CRACK_LIMIT = 2.9; // seconds before a cracked rock shatters after being hit/stood on

class ClimbingGame {
  constructor(canvas, levels, ropeTiers, campUpgrades, atlasPeaks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.levels = levels;
    this.ropeTiers = ropeTiers;
    this.campUpgrades = campUpgrades;
    this.atlasPeaks = atlasPeaks || [];

    const sys = wx.getSystemInfoSync();
    this.dpr = Math.min(sys.pixelRatio || 2, 3);
    this.screenW = sys.windowWidth;
    this.screenH = sys.windowHeight;
    this.canvas.width = Math.floor(this.screenW * this.dpr);
    this.canvas.height = Math.floor(this.screenH * this.dpr);

    this.scale = this.screenW / LOGICAL_W;
    this.logicalH = this.screenH / this.scale;

    // 'title' | 'level_select' | 'atlas' | 'atlas_detail' | 'playing' | 'camp_upgrade' | 'paused_fail' | 'victory'
    this.state = 'title';
    this.currentLevelIdx = 0;
    this.atlasDetailIdx = 0;

    // Persistent cleared level IDs (Set of 1..10)
    this.clearedLevels = this.loadProgress();

    this.coverImg = wx.createImage();
    this.coverLoaded = false;
    this.coverImg.onload = () => { this.coverLoaded = true; };
    this.coverImg.src = 'assets/cover.jpg';

    this.time = 0;
    this.particles = [];
    this.toasts = [];
    this.uiRects = {};

    this.initLevel(0);
    this.bindInput();

    this.lastTs = Date.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  loadProgress() {
    try {
      const raw = wx.getStorageSync && wx.getStorageSync('cliff_climber_cleared_v1');
      if (raw) {
        const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch (e) {}
    return new Set();
  }

  saveProgress() {
    try {
      if (wx.setStorageSync) {
        wx.setStorageSync('cliff_climber_cleared_v1', JSON.stringify(Array.from(this.clearedLevels)));
      }
    } catch (e) {}
  }

  getAtlasFragmentCount(atlas) {
    let count = 0;
    for (const lvId of atlas.unlockedByLevels) {
      if (this.clearedLevels.has(lvId)) count++;
    }
    return count;
  }

  getCompletedAtlasCount() {
    let n = 0;
    for (const a of this.atlasPeaks) {
      if (this.getAtlasFragmentCount(a) >= 5) n++;
    }
    return n;
  }

  initLevel(idx) {
    this.currentLevelIdx = idx;
    const lv = this.levels[idx];
    this.level = lv;

    this.rocks = lv.rocks.map((r, i) => ({
      id: i,
      baseX: r.x * LOGICAL_W,
      x: r.x * LOGICAL_W,
      y: r.y,
      w: r.w,
      h: r.h,
      type: r.type,
      label: r.label || '',
      campUsed: i === 0,
      bonusUsed: false,
      moveAmp: r.moveAmp || 0,
      moveSpeed: r.moveSpeed || 0,
      movePhase: i * 1.3,
      crackTimer: 0,
      cracking: false,
      broken: false,
      respawnTimer: 0
    }));

    this.placedPitons = [];
    const startRock = this.rocks[0];
    this.lastCamp = startRock;
    this.currentRock = startRock;

    this.maxHearts = lv.maxHearts;
    this.hearts = lv.maxHearts;
    this.pitonsLeft = lv.startPitons;
    this.mods = { ropeThickness: 0, greenBonus: 1.0 };
    this.chosenUpgrades = [];
    this.failReason = '';
    this.combo = 0;
    this.totalJumps = 0;
    this.justCompletedAtlas = false;

    this.ropeTierIdx = 0;
    this.sweepAngle = -0.45;
    this.sweepDir = 1;

    // phase: 'aim_sweep' | 'rope_shoot' | 'rope_retract' | 'timing_bar' | 'leaping' | 'miss_recoil'
    this.phase = 'aim_sweep';
    this.player = {
      x: startRock.x,
      y: startRock.y + startRock.h * 0.48,
      offsetX: 0, // offset relative to currentRock.x so player rides moving rocks!
      facing: 1,
      scarfPhase: 0
    };

    this.activeRope = null;
    this.bar = {
      pos: 0.1, dir: 1, speed: lv.barSpeed,
      greenCenter: 0.5, greenWidth: 0.4, perfectWidth: 0.1,
      frozen: false, result: null
    };
    this.leap = null;
    this.cameraY = Math.max(0, this.player.y - this.logicalH * 0.24);
    this.particles = [];
    this.toasts = [];
  }

  getCurrentTier() {
    return this.ropeTiers[this.ropeTierIdx];
  }

  // Solid tapered trapezoid rope widths (near hand = thinner, far end = wider)
  getDynamicRopeWidths(currentLen, tier) {
    const ratio = Math.max(0, Math.min(1, currentLen / 358));
    const upgradeAdd = this.mods.ropeThickness;
    let nearW, farW;
    if (tier.id === 'short') {
      nearW = 3.8 + upgradeAdd * 1.4;
      farW = 5.4 + upgradeAdd * 1.5;
    } else if (tier.id === 'medium') {
      nearW = Math.max(1.5, 2.3 - ratio * 0.4) + upgradeAdd * 1.3;
      farW = Math.max(2.6, 3.8 - ratio * 0.4) + upgradeAdd * 1.4;
    } else {
      nearW = Math.max(0.75, 1.35 - ratio * 0.55) + upgradeAdd * 1.1;
      farW = Math.max(2.2, 3.1 - ratio * 0.35) + upgradeAdd * 1.2;
    }
    return { nearW, farW };
  }

  drawTaperedRope(ctx, x0, y0, x1, y1, nearW, farW, vibAmp, color, alpha, dangerGlow) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / dist;
    const ny = dx / dist;

    const mx = (x0 + x1) / 2 + nx * vibAmp;
    const my = (y0 + y1) / 2 + ny * vibAmp;

    const r0 = nearW / 2;
    const r1 = farW / 2;
    const rm = (r0 + r1) * 0.46;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (dangerGlow > 0) {
      ctx.shadowColor = '#F28C6F';
      ctx.shadowBlur = 8 * dangerGlow;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
    ctx.quadraticCurveTo(mx + nx * rm, my + ny * rm, x1 + nx * r1, y1 + ny * r1);
    ctx.lineTo(x1 - nx * r1, y1 - ny * r1);
    ctx.quadraticCurveTo(mx - nx * rm, my - ny * rm, x0 - nx * r0, y0 - ny * r0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  toLogical(clientX, clientY) {
    return { x: clientX / this.scale, y: clientY / this.scale };
  }

  worldToScreenY(wy) {
    return this.logicalH - (wy - this.cameraY);
  }

  hitRect(pt, rect) {
    if (!rect) return false;
    return pt.x >= rect.x && pt.x <= rect.x + rect.w && pt.y >= rect.y && pt.y <= rect.y + rect.h;
  }

  bindInput() {
    wx.onTouchStart((res) => {
      const t = res.touches[0] || res.changedTouches[0];
      if (!t) return;
      const pt = this.toLogical(t.clientX, t.clientY);

      if (this.state === 'title') {
        if (this.hitRect(pt, this.uiRects.startBtn)) {
          this.initLevel(this.currentLevelIdx);
          this.state = 'playing';
          const lv = this.level;
          this.addToast(
            lv.isBoss ? `BOSS 峰：${lv.name}！登顶可拼合完整图鉴` : `第 ${lv.id} 关 · ${lv.name}`,
            LOGICAL_W / 2, this.logicalH * 0.22
          );
          return;
        }
        if (this.hitRect(pt, this.uiRects.prevLvlBtn)) {
          this.currentLevelIdx = (this.currentLevelIdx - 1 + this.levels.length) % this.levels.length;
          return;
        }
        if (this.hitRect(pt, this.uiRects.nextLvlBtn)) {
          this.currentLevelIdx = (this.currentLevelIdx + 1) % this.levels.length;
          return;
        }
        if (this.hitRect(pt, this.uiRects.selectLvlBtn)) {
          this.state = 'level_select';
          return;
        }
        if (this.hitRect(pt, this.uiRects.atlasBtn)) {
          this.state = 'atlas';
          return;
        }
        return;
      }

      if (this.state === 'level_select') {
        if (this.hitRect(pt, this.uiRects.closeSubBtn)) {
          this.state = 'title';
          return;
        }
        for (let i = 0; i < this.levels.length; i++) {
          if (this.hitRect(pt, this.uiRects['grid_lvl_' + i])) {
            this.initLevel(i);
            this.state = 'playing';
            return;
          }
        }
        return;
      }

      if (this.state === 'atlas') {
        if (this.hitRect(pt, this.uiRects.closeSubBtn)) {
          this.state = 'title';
          return;
        }
        for (let i = 0; i < this.atlasPeaks.length; i++) {
          if (this.hitRect(pt, this.uiRects['atlas_card_' + i])) {
            this.atlasDetailIdx = i;
            this.state = 'atlas_detail';
            return;
          }
        }
        return;
      }

      if (this.state === 'atlas_detail') {
        this.state = 'atlas';
        return;
      }

      if (this.state === 'camp_upgrade') {
        for (let i = 0; i < this.campUpgrades.length; i++) {
          if (this.hitRect(pt, this.uiRects['upg_' + i])) {
            const upg = this.campUpgrades[i];
            upg.apply(this);
            this.chosenUpgrades.push(upg.badge);
            this.state = 'playing';
            this.phase = 'aim_sweep';
            this.addToast(`获得强化：${upg.title}`, LOGICAL_W / 2, this.logicalH * 0.26);
            return;
          }
        }
        return;
      }

      if (this.state === 'victory') {
        if (this.hitRect(pt, this.uiRects.nextBtn)) {
          const next = (this.currentLevelIdx + 1) % this.levels.length;
          this.initLevel(next);
          this.state = 'playing';
          return;
        }
        if (this.hitRect(pt, this.uiRects.viewAtlasBtn)) {
          this.atlasDetailIdx = this.level.atlasId;
          this.state = 'atlas_detail';
          return;
        }
        if (this.hitRect(pt, this.uiRects.homeBtn)) {
          this.state = 'title';
          return;
        }
        return;
      }

      if (this.state === 'paused_fail') {
        if (this.hitRect(pt, this.uiRects.rescueBtn)) {
          this.hearts = this.maxHearts;
          this.pitonsLeft = Math.max(this.pitonsLeft, 5);
          if (this.currentRock && this.currentRock.broken) {
            this.currentRock.broken = false;
            this.currentRock.cracking = false;
            this.currentRock.crackTimer = 0;
          }
          this.phase = 'aim_sweep';
          this.activeRope = null;
          this.state = 'playing';
          this.addToast('已补充体力与 5 颗岩钉', LOGICAL_W / 2, this.logicalH * 0.28);
          return;
        }
        if (this.hitRect(pt, this.uiRects.campBtn)) {
          this.respawnAtCamp();
          this.state = 'playing';
          return;
        }
        return;
      }

      // Playing top bar buttons
      if (this.hitRect(pt, this.uiRects.backBtn)) {
        this.state = 'title';
        return;
      }
      if (this.hitRect(pt, this.uiRects.resetBtn)) {
        this.initLevel(this.currentLevelIdx);
        return;
      }

      if (this.phase === 'aim_sweep') {
        for (let i = 0; i < this.ropeTiers.length; i++) {
          if (this.hitRect(pt, this.uiRects['rope_' + i])) {
            this.ropeTierIdx = i;
            return;
          }
        }
        this.shootRope();
        return;
      }

      if (this.phase === 'timing_bar' && !this.bar.frozen) {
        this.lockTimingJump();
        return;
      }
    });
  }

  raycastRock(originX, originY, angle, maxLen) {
    const dx = Math.sin(angle);
    const dy = Math.cos(angle);
    const steps = 28;
    for (let i = 3; i <= steps; i++) {
      const d = (i / steps) * maxLen;
      const rx = originX + dx * d;
      const ry = originY + dy * d;
      const hit = this.checkRockHit(rx, ry);
      if (hit) return { rock: hit, dist: d, x: rx, y: ry };
    }
    return null;
  }

  checkRockHit(x, y) {
    for (const r of this.rocks) {
      if (r === this.currentRock || r.broken) continue;
      const nx = Math.abs(x - r.x) / (r.w * 0.58);
      const ny = Math.abs(y - r.y) / (r.h * 0.64);
      if (nx * nx + ny * ny <= 1.0) {
        return r;
      }
    }
    return null;
  }

  shootRope() {
    if (this.pitonsLeft <= 0) {
      this.triggerFail('岩钉已用完');
      return;
    }
    this.pitonsLeft--;
    const tier = this.getCurrentTier();
    const p = this.player;
    this.phase = 'rope_shoot';
    this.activeRope = {
      tier,
      angle: this.sweepAngle,
      dx: Math.sin(this.sweepAngle),
      dy: Math.cos(this.sweepAngle),
      originX: p.x,
      originY: p.y + 14,
      len: 12,
      maxLen: tier.maxLen,
      x: p.x,
      y: p.y + 14,
      offsetX: 0,
      embedded: false,
      hitRock: null,
      twang: 0
    };
    this.player.facing = this.sweepAngle >= 0 ? 1 : -1;
  }

  embedRopeInRock(rock) {
    const rp = this.activeRope;
    rp.embedded = true;
    rp.hitRock = rock;
    rp.twang = 1.0;

    rp.offsetX = Math.max(-rock.w * 0.34, Math.min(rock.w * 0.34, rp.x - rock.x));
    rp.x = rock.x + rp.offsetX;
    rp.landX = rp.x;
    rp.landY = rock.y + rock.h * 0.48;

    // If it's a cracked rock, embedding a piton starts the crack countdown!
    if (rock.type === 'crack') {
      rock.cracking = true;
      rock.crackTimer = Math.max(rock.crackTimer, 0.05);
    }

    const distRatio = Math.max(0, Math.min(1, (rp.len - 95) / 255));
    const distGreen = 0.48 - distRatio * 0.36;
    const combinedGreen = (rp.tier.baseGreen * 0.55 + distGreen * 0.45) * this.mods.greenBonus;
    rp.greenWidth = Math.max(0.09, Math.min(0.62, combinedGreen));

    this.spawnSparks(rp.x, rp.y, 14);
    this.startTimingBar(rp);
  }

  startTimingBar(rp) {
    this.phase = 'timing_bar';
    const center = 0.35 + Math.random() * 0.30;
    const speed = this.level.barSpeed * rp.tier.barSpeedMult;
    this.bar = {
      pos: Math.random() < 0.5 ? 0.04 : 0.96,
      dir: 1,
      speed,
      greenCenter: center,
      greenWidth: rp.greenWidth,
      perfectWidth: Math.max(0.045, rp.greenWidth * 0.28),
      frozen: false,
      result: null
    };
    if (this.bar.pos > 0.5) this.bar.dir = -1;
  }

  lockTimingJump() {
    const b = this.bar;
    b.frozen = true;
    const delta = Math.abs(b.pos - b.greenCenter);
    const halfGreen = b.greenWidth / 2;
    const halfPerfect = b.perfectWidth / 2;

    const p = this.player;
    const rp = this.activeRope;

    if (delta <= halfGreen) {
      const isPerfect = delta <= halfPerfect;
      b.result = isPerfect ? 'perfect' : 'good';
      this.combo++;
      this.totalJumps++;
      this.phase = 'leaping';
      this.leap = {
        fromX: p.x,
        fromY: p.y,
        targetRock: rp.hitRock,
        targetOffsetX: rp.offsetX,
        toY: rp.hitRock.y + rp.hitRock.h * 0.48,
        t: 0,
        duration: 0.24 + (rp.len / 358) * 0.16,
        isPerfect
      };
      this.spawnSparks(p.x, p.y, 6);
      if (isPerfect) {
        this.addToast(`完美一跃 · 连击 ×${this.combo}`, LOGICAL_W / 2, this.logicalH * 0.26);
      }
    } else {
      b.result = 'miss';
      this.combo = 0;
      this.phase = 'miss_recoil';
      this.spawnSparks((p.x + rp.x) / 2, (p.y + rp.y) / 2, 12);
      this.leap = {
        fromX: p.x,
        fromY: p.y,
        toX: p.x + (rp.x - p.x) * 0.26,
        toY: p.y + (rp.y - p.y) * 0.26,
        t: 0,
        duration: 0.40
      };
      this.addToast('绳索脱扣！滑回原位，扣 1 滴血', LOGICAL_W / 2, this.logicalH * 0.28);
    }
  }

  handleCrackedRockBreak(rock) {
    rock.broken = true;
    rock.cracking = false;
    rock.crackTimer = 0;
    rock.respawnTimer = 3.5;
    this.spawnRockShatter(rock.x, rock.y, 16);

    // Case 1: Rope was embedded in this cracked rock while player hesitated on timing bar
    if (this.activeRope && this.activeRope.hitRock === rock && this.phase === 'timing_bar') {
      this.activeRope = null;
      this.addToast('裂缝岩碎裂！岩钉脱落', LOGICAL_W / 2, this.logicalH * 0.28);
      if (this.pitonsLeft <= 0) this.triggerFail('岩钉已用完');
      else this.phase = 'aim_sweep';
      return;
    }

    // Case 2: Player was standing on this cracked rock too long!
    if (this.currentRock === rock && (this.phase === 'aim_sweep' || this.phase === 'rope_shoot' || this.phase === 'timing_bar')) {
      this.hearts--;
      this.activeRope = null;
      if (this.hearts <= 0) {
        this.triggerFail('裂缝岩崩塌，体力耗尽');
      } else {
        // Safely drop back to last camp so player is never stranded in mid-air
        this.currentRock = this.lastCamp;
        this.player.offsetX = 0;
        this.player.x = this.lastCamp.x;
        this.player.y = this.lastCamp.y + this.lastCamp.h * 0.48;
        this.phase = 'aim_sweep';
        this.addToast('裂缝岩崩塌！滑回营地并扣 1 滴血', LOGICAL_W / 2, this.logicalH * 0.28);
      }
    }
  }

  triggerFail(reason) {
    this.failReason = reason;
    this.state = 'paused_fail';
    this.activeRope = null;
  }

  respawnAtCamp() {
    const c = this.lastCamp;
    this.currentRock = c;
    this.player.offsetX = 0;
    this.player.x = c.x;
    this.player.y = c.y + c.h * 0.48;
    this.hearts = this.maxHearts;
    this.pitonsLeft = Math.max(this.pitonsLeft, Math.ceil(this.level.startPitons * 0.7));
    this.combo = 0;
    this.phase = 'aim_sweep';
    this.activeRope = null;
  }

  spawnSparks(x, y, count) {
    const pal = this.level.palette;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 55 + Math.random() * 145;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: 1.8 + Math.random() * 2.4,
        life: 0.32 + Math.random() * 0.24, maxLife: 0.56,
        color: i % 3 === 0 ? pal.gold : pal.ice
      });
    }
  }

  spawnRockShatter(x, y, count) {
    const pal = this.level.palette;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 130;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp + 40,
        r: 3 + Math.random() * 4,
        life: 0.55 + Math.random() * 0.35, maxLife: 0.9,
        color: i % 2 === 0 ? pal.rockDark : pal.rockLight
      });
    }
  }

  addToast(text, x, y) {
    this.toasts.push({ text, x, y, life: 2.1, maxLife: 2.1 });
  }

  update(dt) {
    this.time += dt;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy -= 160 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const ts = this.toasts[i];
      ts.y -= 14 * dt;
      ts.life -= dt;
      if (ts.life <= 0) this.toasts.splice(i, 1);
    }

    if (this.state !== 'playing') return;

    // Update moving & cracked rocks
    for (const r of this.rocks) {
      if (r.type === 'moving') {
        r.x = Math.max(54, Math.min(LOGICAL_W - 54, r.baseX + Math.sin(this.time * r.moveSpeed + r.movePhase) * r.moveAmp));
      }
      if (r.broken) {
        r.respawnTimer -= dt;
        if (r.respawnTimer <= 0) {
          r.broken = false;
          r.cracking = false;
          r.crackTimer = 0;
        }
      } else if (r.cracking) {
        r.crackTimer += dt;
        if (r.crackTimer >= CRACK_LIMIT) {
          this.handleCrackedRockBreak(r);
        }
      }
    }

    const p = this.player;
    p.scarfPhase += dt * (this.phase === 'leaping' ? 12 : 4);

    // Keep player riding moving currentRock when grounded
    if (this.currentRock && this.phase !== 'leaping' && this.phase !== 'miss_recoil') {
      p.x = this.currentRock.x + p.offsetX;
      p.y = this.currentRock.y + this.currentRock.h * 0.48;
    }

    // Keep embedded rope attached to moving target rock!
    if (this.activeRope && this.activeRope.embedded && this.activeRope.hitRock) {
      const hr = this.activeRope.hitRock;
      this.activeRope.x = hr.x + this.activeRope.offsetX;
      this.activeRope.landX = this.activeRope.x;
    }

    // 1. Auto-sweep aim angle
    if (this.phase === 'aim_sweep') {
      this.sweepAngle += this.sweepDir * this.level.sweepSpeed * dt;
      if (this.sweepAngle >= SWEEP_MAX_ANGLE) {
        this.sweepAngle = SWEEP_MAX_ANGLE;
        this.sweepDir = -1;
      } else if (this.sweepAngle <= -SWEEP_MAX_ANGLE) {
        this.sweepAngle = -SWEEP_MAX_ANGLE;
        this.sweepDir = 1;
      }
      if (Math.abs(this.sweepAngle) > 0.08) {
        p.facing = this.sweepAngle >= 0 ? 1 : -1;
      }
    }

    // 2. Rope shooting outward
    if (this.phase === 'rope_shoot' && this.activeRope) {
      const rp = this.activeRope;
      const subSteps = 4;
      const stepDist = (ROPE_SHOOT_SPEED * dt) / subSteps;
      let hit = null;

      for (let s = 0; s < subSteps; s++) {
        rp.len += stepDist;
        rp.x = rp.originX + rp.dx * rp.len;
        rp.y = rp.originY + rp.dy * rp.len;
        if (rp.len > 36) {
          hit = this.checkRockHit(rp.x, rp.y);
          if (hit) break;
        }
        if (rp.len >= rp.maxLen) break;
      }

      if (hit) {
        this.embedRopeInRock(hit);
      } else if (rp.len >= rp.maxLen || rp.x < -10 || rp.x > LOGICAL_W + 10) {
        this.phase = 'rope_retract';
        this.addToast('未钩中岩块，消耗 1 颗岩钉', LOGICAL_W / 2, this.logicalH * 0.28);
      }
    }

    // 2b. Retract missed rope
    if (this.phase === 'rope_retract' && this.activeRope) {
      const rp = this.activeRope;
      rp.len -= ROPE_SHOOT_SPEED * 1.25 * dt;
      if (rp.len <= 10) {
        this.activeRope = null;
        if (this.pitonsLeft <= 0) this.triggerFail('岩钉已用完');
        else this.phase = 'aim_sweep';
      } else {
        rp.x = rp.originX + rp.dx * rp.len;
        rp.y = rp.originY + rp.dy * rp.len;
      }
    }

    // Rope twang & strained long-rope stress sparks
    if (this.activeRope) {
      if (this.activeRope.twang > 0) {
        this.activeRope.twang = Math.max(0, this.activeRope.twang - dt * 3.2);
      }
      if (this.activeRope.embedded && this.activeRope.tier.id === 'long' && this.mods.ropeThickness < 0.8 && Math.random() < dt * 7) {
        const frac = 0.15 + Math.random() * 0.45;
        this.particles.push({
          x: p.x + (this.activeRope.x - p.x) * frac,
          y: p.y + (this.activeRope.y - p.y) * frac,
          vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 70,
          r: 1.5, life: 0.22, maxLife: 0.22, color: '#F5B884'
        });
      }
    }

    // 3. Timing bar sweeping
    if (this.phase === 'timing_bar' && !this.bar.frozen) {
      this.bar.pos += this.bar.dir * this.bar.speed * dt;
      if (this.bar.pos >= 1) { this.bar.pos = 1; this.bar.dir = -1; }
      else if (this.bar.pos <= 0) { this.bar.pos = 0; this.bar.dir = 1; }
    }

    // 4. Successful leap
    if (this.phase === 'leaping' && this.leap) {
      const lp = this.leap;
      lp.t += dt / lp.duration;
      const targetX = lp.targetRock.x + lp.targetOffsetX;
      if (lp.t >= 1) {
        const landedRock = lp.targetRock;
        p.offsetX = lp.targetOffsetX;
        p.x = targetX;
        p.y = lp.toY;
        this.currentRock = landedRock;
        if (landedRock.type !== 'moving') {
          this.placedPitons.push({ x: targetX, y: landedRock.y + landedRock.h * 0.2 });
        }
        this.spawnSparks(p.x, p.y, lp.isPerfect ? 18 : 8);

        this.activeRope = null;
        this.leap = null;

        // Cracked rock continues ticking when stood on!
        if (landedRock.type === 'crack') {
          landedRock.cracking = true;
          this.addToast('裂缝岩正在碎裂，快甩下一绳！', LOGICAL_W / 2, this.logicalH * 0.28);
        }
        // Small precision rock bonus (+1 piton!)
        if (landedRock.type === 'small' && !landedRock.bonusUsed) {
          landedRock.bonusUsed = true;
          this.pitonsLeft += 1;
          this.addToast('精准落岩！奖励 +1 颗岩钉', LOGICAL_W / 2, this.logicalH * 0.24);
        }

        if (landedRock.type === 'summit') {
          const atlas = this.atlasPeaks[this.level.atlasId];
          const prevCount = atlas ? this.getAtlasFragmentCount(atlas) : 0;
          this.clearedLevels.add(this.level.id);
          this.saveProgress();
          const newCount = atlas ? this.getAtlasFragmentCount(atlas) : 0;
          this.justCompletedAtlas = (newCount >= 5 && prevCount < 5);
          this.state = 'victory';
          this.spawnSparks(landedRock.x, landedRock.y + 45, 36);
        } else if (landedRock.type === 'camp' && !landedRock.campUsed) {
          landedRock.campUsed = true;
          this.lastCamp = landedRock;
          this.state = 'camp_upgrade';
        } else if (this.pitonsLeft <= 0) {
          this.triggerFail('岩钉已用完');
        } else {
          this.phase = 'aim_sweep';
        }
      } else {
        const u = lp.t;
        const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const arc = Math.sin(u * Math.PI) * 24;
        p.x = lp.fromX + (targetX - lp.fromX) * ease;
        p.y = lp.fromY + (lp.toY - lp.fromY) * ease + arc * 0.4;
      }
    }

    // 5. Missed jump recoil
    if (this.phase === 'miss_recoil' && this.leap) {
      const lp = this.leap;
      lp.t += dt / lp.duration;
      if (lp.t >= 1) {
        p.x = this.currentRock.x + p.offsetX;
        p.y = this.currentRock.y + this.currentRock.h * 0.48;
        this.hearts--;
        this.activeRope = null;
        this.leap = null;
        if (this.hearts <= 0) this.triggerFail('体力耗尽');
        else if (this.pitonsLeft <= 0) this.triggerFail('岩钉已用完');
        else this.phase = 'aim_sweep';
      } else {
        const bump = Math.sin(lp.t * Math.PI);
        p.x = lp.fromX + (lp.toX - lp.fromX) * bump;
        p.y = lp.fromY + (lp.toY - lp.fromY) * bump;
      }
    }

    const targetCamY = Math.max(
      0,
      Math.min(this.level.worldHeight - this.logicalH + 140, p.y - this.logicalH * 0.25)
    );
    this.cameraY += (targetCamY - this.cameraY) * Math.min(1, dt * 6);
  }

  // ==================== RENDERERS ====================

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr * this.scale, this.dpr * this.scale);

    if (this.state === 'title') {
      this.renderTitle(ctx);
    } else if (this.state === 'level_select') {
      this.renderTitle(ctx);
      this.renderLevelSelectModal(ctx);
    } else if (this.state === 'atlas') {
      this.renderAtlasGallery(ctx);
    } else if (this.state === 'atlas_detail') {
      this.renderAtlasDetail(ctx);
    } else {
      this.renderWorld(ctx);
      this.renderHUD(ctx);
      if (this.phase === 'aim_sweep') {
        this.renderRopeSelector(ctx);
      } else if (this.phase === 'timing_bar' || this.phase === 'leaping' || this.phase === 'miss_recoil') {
        if (this.activeRope) this.renderTimingBar(ctx);
      }
      if (this.state === 'camp_upgrade') this.renderCampUpgradeModal(ctx);
      if (this.state === 'paused_fail') this.renderFailModal(ctx);
      if (this.state === 'victory') this.renderVictoryModal(ctx);
    }

    ctx.restore();
  }

  // Redesigned Clean Minimalist Homepage
  renderTitle(ctx) {
    const W = LOGICAL_W;
    const H = this.logicalH;

    if (this.coverLoaded) {
      const imgRatio = this.coverImg.width / this.coverImg.height;
      const scrRatio = W / H;
      let dw = W, dh = H, dx = 0, dy = 0;
      if (scrRatio > imgRatio) {
        dh = W / imgRatio;
        dy = (H - dh) * 0.45;
      } else {
        dw = H * imgRatio;
        dx = (W - dw) * 0.5;
      }
      ctx.drawImage(this.coverImg, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = '#94D8B0';
      ctx.fillRect(0, 0, W, H);
    }

    // Minimalist Title in upper mint sky
    const titleY = H * 0.14;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#08173D';
    ctx.font = '300 40px "PingFang SC", "Helvetica Neue", sans-serif';
    ctx.fillText('一 钉 登 顶', W / 2, titleY);
    ctx.fillRect(W / 2 - 20, titleY + 16, 40, 2);

    ctx.fillStyle = 'rgba(8, 23, 61, 0.72)';
    ctx.font = '12.5px "PingFang SC", sans-serif';
    ctx.fillText('世界名峰 · 极简绳索攀登', W / 2, titleY + 40);

    // Sleek Stage Selector Card (bottom)
    const lv = this.levels[this.currentLevelIdx];
    const cardW = 316, cardH = 66;
    const cardX = (W - cardW) / 2;
    const cardY = H - 238;
    this.drawRoundRect(ctx, cardX, cardY, cardW, cardH, 14, 'rgba(8, 23, 61, 0.78)', 'rgba(234, 251, 242, 0.4)', 1.2);

    // Left / Right stage arrows
    this.uiRects.prevLvlBtn = { x: cardX, y: cardY, w: 48, h: cardH };
    this.uiRects.nextLvlBtn = { x: cardX + cardW - 48, y: cardY, w: 48, h: cardH };
    this.uiRects.selectLvlBtn = { x: cardX + 48, y: cardY, w: cardW - 96, h: cardH };

    ctx.fillStyle = '#EAFBF2';
    ctx.font = '18px sans-serif';
    ctx.fillText('‹', cardX + 24, cardY + 39);
    ctx.fillText('›', cardX + cardW - 24, cardY + 39);

    const isCleared = this.clearedLevels.has(lv.id);
    ctx.fillStyle = lv.isBoss ? '#F2D06B' : '#EAFBF2';
    ctx.font = 'bold 16px "PingFang SC", sans-serif';
    ctx.fillText(`第 ${lv.id} 关 · ${lv.name}`, W / 2, cardY + 29);

    ctx.fillStyle = isCleared ? '#94D8B0' : '#BCE8D4';
    ctx.font = '11.5px "PingFang SC", sans-serif';
    const atlas = this.atlasPeaks[lv.atlasId];
    const fragStatus = isCleared ? '✓ 已获碎片' : (lv.isBoss ? '◆ 终极拼图碎片' : `碎片 ${lv.fragIdx + 1}/5`);
    ctx.fillText(`${atlas.name.split(' · ')[0]} · ${fragStatus}（点击选关）`, W / 2, cardY + 50);

    // Primary CTA: 开始攀登
    const btnW = 248, btnH = 52;
    const btnX = (W - btnW) / 2;
    const btnY = H - 154;
    this.uiRects.startBtn = { x: btnX, y: btnY, w: btnW, h: btnH };
    this.drawRoundRect(ctx, btnX, btnY, btnW, btnH, 14, '#08173D', '#EAFBF2', 1.8);
    ctx.fillStyle = '#EAFBF2';
    ctx.font = '500 18px "PingFang SC", sans-serif';
    ctx.fillText('开 始 攀 登', W / 2, btnY + 32);

    // Secondary CTA: 山峰图鉴
    const atlW = 248, atlH = 42;
    const atlX = (W - atlW) / 2;
    const atlY = H - 90;
    this.uiRects.atlasBtn = { x: atlX, y: atlY, w: atlW, h: atlH };
    this.drawRoundRect(ctx, atlX, atlY, atlW, atlH, 12, 'rgba(8, 23, 61, 0.56)', 'rgba(234, 251, 242, 0.45)', 1.2);
    ctx.fillStyle = '#F2D06B';
    ctx.font = '500 14px "PingFang SC", sans-serif';
    ctx.fillText(`◆ 山峰图鉴（已拼成 ${this.getCompletedAtlasCount()} / ${this.atlasPeaks.length}）`, W / 2, atlY + 26);
  }

  renderLevelSelectModal(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    ctx.fillStyle = 'rgba(6, 16, 40, 0.78)';
    ctx.fillRect(0, 0, W, H);

    const mw = 342, mh = 420;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 18, 'rgba(8, 23, 61, 0.96)', '#EAFBF2', 1.6);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = 'bold 19px "PingFang SC", sans-serif';
    ctx.fillText('选择关卡（共 10 关 · 2 座 Boss 峰）', W / 2, my + 40);

    // 2 chapters × 5 levels
    const cols = 5, cellW = 54, cellH = 62, gapX = 9;
    const startX = mx + (mw - (cols * cellW + (cols - 1) * gapX)) / 2;

    for (let ch = 0; ch < 2; ch++) {
      const chY = my + 74 + ch * 138;
      const atlas = this.atlasPeaks[ch];
      ctx.textAlign = 'left';
      ctx.fillStyle = ch === 0 ? '#94D8B0' : '#E8B89A';
      ctx.font = 'bold 13px "PingFang SC", sans-serif';
      ctx.fillText(`${atlas.name}（碎片 ${this.getAtlasFragmentCount(atlas)}/5）`, startX, chY);

      for (let k = 0; k < 5; k++) {
        const idx = ch * 5 + k;
        const lv = this.levels[idx];
        const rx = startX + k * (cellW + gapX);
        const ry = chY + 14;
        this.uiRects['grid_lvl_' + idx] = { x: rx, y: ry, w: cellW, h: cellH };

        const cleared = this.clearedLevels.has(lv.id);
        const bg = lv.isBoss
          ? (cleared ? '#F2D06B' : 'rgba(242, 208, 107, 0.22)')
          : (cleared ? '#5EB096' : 'rgba(234, 251, 242, 0.12)');
        this.drawRoundRect(ctx, rx, ry, cellW, cellH, 10, bg, lv.isBoss ? '#F2D06B' : 'rgba(234,251,242,0.4)', lv.isBoss ? 1.6 : 1);

        ctx.textAlign = 'center';
        ctx.fillStyle = cleared ? '#08173D' : '#EAFBF2';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(`${lv.id}`, rx + cellW / 2, ry + 28);

        ctx.font = '10px "PingFang SC", sans-serif';
        ctx.fillText(lv.isBoss ? 'BOSS' : (cleared ? '已通' : '碎片'), rx + cellW / 2, ry + 48);
      }
    }

    // Close button
    this.uiRects.closeSubBtn = { x: W / 2 - 64, y: my + mh - 56, w: 128, h: 38 };
    this.drawRoundRect(ctx, W / 2 - 64, my + mh - 56, 128, 38, 10, 'rgba(234,251,242,0.14)', '#EAFBF2', 1.2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = '14px "PingFang SC", sans-serif';
    ctx.fillText('返回主页', W / 2, my + mh - 32);
  }

  // Reusable Yume Scenic Mountain Painting (for both gameplay backgrounds & Atlas Cards!)
  drawScenicMountainArt(ctx, x, y, w, h, pal, cameraOffset, isBoss) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Two-tone serene sky gradient
    const skyGrad = ctx.createLinearGradient(x, y, x, y + h);
    skyGrad.addColorStop(0, pal.sky);
    skyGrad.addColorStop(1, pal.sky2 || pal.sky);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(x, y, w, h);

    // Minimalist glowing sun/moon disc
    ctx.fillStyle = pal.sun || pal.ice;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(x + w * 0.76, y + h * 0.22, Math.min(w, h) * (isBoss ? 0.14 : 0.10), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 4 stepped polygonal mountain layers with thin luminous ridgelines
    const layers = [
      { color: pal.ridge1, parallax: 0.06, base: 0.42, pts: [[0, 0.14], [0.22, -0.14], [0.46, 0.05], [0.74, -0.18], [1, 0.04]], lineAlpha: 0.62 },
      { color: pal.ridge2, parallax: 0.12, base: 0.57, pts: [[0, 0.04], [0.18, -0.10], [0.50, 0.09], [0.84, -0.13], [1, 0.06]], lineAlpha: 0.50 },
      { color: pal.ridge3, parallax: 0.18, base: 0.74, pts: [[0, 0.08], [0.30, -0.13], [0.62, 0.06], [0.90, -0.09], [1, 0.02]], lineAlpha: 0.38 },
      { color: pal.ridge4, parallax: 0.24, base: 0.89, pts: [[0, 0.05], [0.36, -0.09], [0.70, 0.06], [1, -0.05]], lineAlpha: 0.28 }
    ];

    for (const l of layers) {
      const shift = ((cameraOffset || 0) * l.parallax) % (h * 0.28);
      const yOff = y + h * l.base + shift * 0.55;
      ctx.beginPath();
      ctx.moveTo(x - 2, y + h + 20);
      for (let i = 0; i < l.pts.length; i++) {
        ctx.lineTo(x + l.pts[i][0] * w, yOff + l.pts[i][1] * h);
      }
      ctx.lineTo(x + w + 2, y + h + 20);
      ctx.closePath();
      ctx.fillStyle = l.color;
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < l.pts.length; i++) {
        const px = x + l.pts[i][0] * w;
        const py = yOff + l.pts[i][1] * h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = pal.ice;
      ctx.globalAlpha = l.lineAlpha;
      ctx.lineWidth = Math.max(1, w / 320);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Iconic foreground monolith peak silhouette on Boss or Atlas cards
    if (isBoss) {
      ctx.fillStyle = pal.rockDark;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.58, y + h);
      ctx.lineTo(x + w * 0.74, y + h * 0.34);
      ctx.lineTo(x + w * 0.92, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // Mountain Atlas Gallery (5 World Peaks, 5 Fragments each!)
  renderAtlasGallery(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    ctx.fillStyle = '#071430';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText('世界名峰图鉴', W / 2, 58);

    ctx.fillStyle = '#94D8B0';
    ctx.font = '12px "PingFang SC", sans-serif';
    ctx.fillText('每 5 关（含 Boss 峰）集齐 5 块碎片，拼成完整高清图鉴', W / 2, 82);

    const cardW = 344, cardH = 112, gap = 14, startY = 104;
    for (let i = 0; i < this.atlasPeaks.length; i++) {
      const a = this.atlasPeaks[i];
      const cx = (W - cardW) / 2;
      const cy = startY + i * (cardH + gap);
      this.uiRects['atlas_card_' + i] = { x: cx, y: cy, w: cardW, h: cardH };

      const frags = this.getAtlasFragmentCount(a);
      const isComplete = frags >= 5;

      // Render miniature scenic artwork inside rounded card
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 12);
      ctx.clip();

      this.drawScenicMountainArt(ctx, cx, cy, cardW, cardH, a.palette, 0, true);

      // 5 vertical puzzle fragment overlays! Unlocked fragments shine clearly; locked ones stay frosted
      const fragW = cardW / 5;
      for (let f = 0; f < 5; f++) {
        const hasFrag = this.clearedLevels.has(a.unlockedByLevels[f]);
        if (!hasFrag) {
          ctx.fillStyle = 'rgba(6, 14, 38, 0.78)';
          ctx.fillRect(cx + f * fragW, cy, fragW + 0.5, cardH);
        }
        if (!isComplete && f > 0) {
          ctx.strokeStyle = 'rgba(234, 251, 242, 0.25)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx + f * fragW, cy);
          ctx.lineTo(cx + f * fragW, cy + cardH);
          ctx.stroke();
        }
      }

      // Bottom subtle dark strip for crisp text
      ctx.fillStyle = 'rgba(6, 14, 38, 0.68)';
      ctx.fillRect(cx, cy + cardH - 36, cardW, 36);
      ctx.restore();

      // Card border
      this.drawRoundRect(
        ctx, cx, cy, cardW, cardH, 12, 'transparent',
        isComplete ? '#F2D06B' : 'rgba(234, 251, 242, 0.35)',
        isComplete ? 2.2 : 1.2
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = isComplete ? '#F2D06B' : '#EAFBF2';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(a.name, cx + 14, cy + cardH - 13);

      ctx.textAlign = 'right';
      ctx.fillStyle = isComplete ? '#F2D06B' : (a.available ? '#94D8B0' : '#8BA4B5');
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.fillText(
        isComplete ? '◆ 已拼成 · 点击赏析' : (a.available ? `碎片 ${frags}/5` : '敬请期待'),
        cx + cardW - 14, cy + cardH - 13
      );
    }

    // Back button at bottom
    this.uiRects.closeSubBtn = { x: W / 2 - 70, y: H - 64, w: 140, h: 40 };
    this.drawRoundRect(ctx, W / 2 - 70, H - 64, 140, 40, 12, 'rgba(234, 251, 242, 0.14)', '#EAFBF2', 1.4);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = '14px "PingFang SC", sans-serif';
    ctx.fillText('返回主页', W / 2, H - 39);
  }

  // Full-Screen Scenic Atlas Card Viewer
  renderAtlasDetail(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const a = this.atlasPeaks[this.atlasDetailIdx] || this.atlasPeaks[0];
    const frags = this.getAtlasFragmentCount(a);
    const isComplete = frags >= 5;

    this.drawScenicMountainArt(ctx, 0, 0, W, H, a.palette, 0, true);

    // Show locked fragment blinds if not yet complete
    if (!isComplete) {
      const fw = W / 5;
      for (let f = 0; f < 5; f++) {
        if (!this.clearedLevels.has(a.unlockedByLevels[f])) {
          ctx.fillStyle = 'rgba(6, 14, 38, 0.72)';
          ctx.fillRect(f * fw, 0, fw + 0.5, H);
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(234, 251, 242, 0.45)';
          ctx.font = '12px "PingFang SC", sans-serif';
          ctx.fillText(`第${a.unlockedByLevels[f]}关`, f * fw + fw / 2, H * 0.5);
        }
      }
    }

    // Bottom floating caption
    this.drawRoundRect(ctx, 24, H - 126, W - 48, 86, 14, 'rgba(6, 14, 38, 0.82)', isComplete ? '#F2D06B' : '#EAFBF2', 1.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = isComplete ? '#F2D06B' : '#EAFBF2';
    ctx.font = 'bold 18px "PingFang SC", sans-serif';
    ctx.fillText(a.name, W / 2, H - 90);
    ctx.fillStyle = '#BCE8D4';
    ctx.font = '12.5px "PingFang SC", sans-serif';
    ctx.fillText(
      isComplete ? '◆ 已集齐 5/5 碎片拼成完整图鉴 · 轻点任意处返回' : `已收集 ${frags}/5 碎片（通关第 ${a.unlockedByLevels[4]} 关 Boss 拼合）· 轻点返回`,
      W / 2, H - 60
    );
  }

  renderWorld(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;

    // 1. Rich multi-layer Yume scenic mountain background!
    this.drawScenicMountainArt(ctx, 0, 0, W, H, pal, this.cameraY, this.level.isBoss);

    // 2. Summit minimalist spire marker
    const summit = this.rocks[this.rocks.length - 1];
    const sumY = this.worldToScreenY(summit.y);
    if (sumY > -220 && sumY < H + 200) {
      this.drawSummitMarker(ctx, summit.x, sumY - summit.h * 0.48, pal);
    }

    // 3. Highlight rock intersecting auto-sweep aim
    const p = this.player;
    const py = this.worldToScreenY(p.y);
    let highlightedRock = null;
    if (this.phase === 'aim_sweep') {
      const hitInfo = this.raycastRock(p.x, p.y + 14, this.sweepAngle, this.getCurrentTier().maxLen);
      if (hitInfo) highlightedRock = hitInfo.rock;
    }

    // 4. Rocks (solid, small, crack, moving, camp, summit)
    for (const r of this.rocks) {
      if (r.broken) continue;
      const sy = this.worldToScreenY(r.y);
      if (sy < -140 || sy > H + 160) continue;
      this.drawYumeRock(ctx, r, sy, r === highlightedRock, pal);
    }

    // 5. Placed diamond pitons trail
    for (const pt of this.placedPitons) {
      const sy = this.worldToScreenY(pt.y);
      if (sy < -40 || sy > H + 40) continue;
      this.drawDiamondPiton(ctx, pt.x, sy, 4, pal.iceMuted);
    }

    // 6. Auto-sweep solid tapered rope preview
    if (this.phase === 'aim_sweep') {
      this.drawAutoSweepGuide(ctx, p.x, py - 14, pal);
    }

    // 7. Active solid tapered rope
    if (this.activeRope && this.phase !== 'miss_recoil') {
      this.drawActiveRope(ctx, p.x, py - 14, this.activeRope, pal);
    }

    // 8. Cover-inspired stylish athletic climber!
    this.drawAthleticClimber(ctx, p.x, py, p, pal);

    // 9. Geometric diamond sparks & rock shards
    for (const pt of this.particles) {
      const sy = this.worldToScreenY(pt.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(pt.x, sy - pt.r);
      ctx.lineTo(pt.x + pt.r, sy);
      ctx.lineTo(pt.x, sy + pt.r);
      ctx.lineTo(pt.x - pt.r, sy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  drawYumeRock(ctx, r, sy, isHighlighted, pal) {
    ctx.save();
    // Tremor if cracked rock is counting down!
    const shake = r.cracking ? Math.sin(this.time * 65) * (1.5 + (r.crackTimer / CRACK_LIMIT) * 3.5) : 0;
    const x = r.x + shake;
    const hw = r.w / 2;
    const hh = r.h / 2;

    // Vertical Yume mist trail underneath
    const trailH = r.type === 'camp' || r.type === 'summit' ? 115 : 80;
    const trailGrad = ctx.createLinearGradient(x, sy + hh * 0.2, x, sy + hh + trailH);
    trailGrad.addColorStop(0, 'rgba(8, 23, 61, 0.34)');
    trailGrad.addColorStop(1, 'rgba(16, 100, 104, 0)');
    ctx.fillStyle = trailGrad;
    ctx.beginPath();
    ctx.moveTo(x - hw * 0.70, sy + hh * 0.2);
    ctx.lineTo(x + hw * 0.70, sy + hh * 0.2);
    ctx.lineTo(x + hw * 0.42, sy + hh + trailH);
    ctx.lineTo(x - hw * 0.42, sy + hh + trailH);
    ctx.closePath();
    ctx.fill();

    // Top landing facet
    ctx.fillStyle = pal.rockLight;
    ctx.beginPath();
    ctx.moveTo(x - hw, sy - hh * 0.35);
    ctx.lineTo(x - hw * 0.55, sy - hh * 0.58);
    ctx.lineTo(x + hw * 0.58, sy - hh * 0.54);
    ctx.lineTo(x + hw, sy - hh * 0.30);
    ctx.lineTo(x + hw * 0.25, sy - hh * 0.08);
    ctx.lineTo(x - hw * 0.35, sy - hh * 0.12);
    ctx.closePath();
    ctx.fill();

    // Left dark facet
    ctx.fillStyle = pal.rockDark;
    ctx.beginPath();
    ctx.moveTo(x - hw, sy - hh * 0.35);
    ctx.lineTo(x - hw * 0.35, sy - hh * 0.12);
    ctx.lineTo(x - hw * 0.05, sy + hh * 0.95);
    ctx.lineTo(x - hw * 0.68, sy + hh * 0.45);
    ctx.closePath();
    ctx.fill();

    // Right mid facet
    ctx.fillStyle = pal.rockMid;
    ctx.beginPath();
    ctx.moveTo(x - hw * 0.35, sy - hh * 0.12);
    ctx.lineTo(x + hw * 0.25, sy - hh * 0.08);
    ctx.lineTo(x + hw, sy - hh * 0.30);
    ctx.lineTo(x + hw * 0.62, sy + hh * 0.48);
    ctx.lineTo(x - hw * 0.05, sy + hh * 0.95);
    ctx.closePath();
    ctx.fill();

    // Special visual cues for rock types!
    if (r.type === 'crack') {
      // Glowing amber/danger fissure cracks
      const urgency = r.cracking ? 0.55 + 0.45 * Math.sin(this.time * 24) : 0.85;
      ctx.strokeStyle = r.cracking ? pal.danger : pal.gold;
      ctx.globalAlpha = urgency;
      ctx.lineWidth = r.cracking ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x - hw * 0.25, sy - hh * 0.48);
      ctx.lineTo(x + hw * 0.04, sy - hh * 0.02);
      ctx.lineTo(x - hw * 0.14, sy + hh * 0.36);
      ctx.lineTo(x + hw * 0.16, sy + hh * 0.68);
      ctx.moveTo(x + hw * 0.04, sy - hh * 0.02);
      ctx.lineTo(x + hw * 0.36, sy + hh * 0.18);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Countdown bar above cracking rock!
      if (r.cracking) {
        const rem = Math.max(0, 1 - r.crackTimer / CRACK_LIMIT);
        ctx.fillStyle = 'rgba(8,23,61,0.7)';
        ctx.fillRect(x - 24, sy - hh - 14, 48, 5);
        ctx.fillStyle = pal.danger;
        ctx.fillRect(x - 24, sy - hh - 14, 48 * rem, 5);
      }
    } else if (r.type === 'moving') {
      // Subtle horizontal glide chevrons indicating moving rock
      ctx.strokeStyle = 'rgba(234, 251, 242, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - hw - 8, sy - 4);
      ctx.lineTo(x - hw - 13, sy);
      ctx.lineTo(x - hw - 8, sy + 4);
      ctx.moveTo(x + hw + 8, sy - 4);
      ctx.lineTo(x + hw + 13, sy);
      ctx.lineTo(x + hw + 8, sy + 4);
      ctx.stroke();
    } else if (r.type === 'small' && !r.bonusUsed) {
      // Golden precision glint (+1 piton reward)
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - hw * 0.55, sy - hh * 0.58);
      ctx.lineTo(x + hw * 0.58, sy - hh * 0.54);
      ctx.stroke();
      ctx.fillStyle = pal.gold;
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+1钉', x, sy - hh * 0.68);
    }

    if (isHighlighted) {
      ctx.strokeStyle = pal.ice;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - hw, sy - hh * 0.35);
      ctx.lineTo(x - hw * 0.55, sy - hh * 0.58);
      ctx.lineTo(x + hw * 0.58, sy - hh * 0.54);
      ctx.lineTo(x + hw, sy - hh * 0.30);
      ctx.stroke();
    }

    if (r.type === 'camp') {
      const fx = x + hw * 0.56, fy = sy - hh * 0.54;
      ctx.strokeStyle = pal.ice;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx, fy - 24);
      ctx.stroke();
      ctx.fillStyle = r.campUsed ? pal.iceMuted : pal.gold;
      ctx.beginPath();
      ctx.moveTo(fx, fy - 24);
      ctx.lineTo(fx + 14, fy - 19);
      ctx.lineTo(fx, fy - 14);
      ctx.closePath();
      ctx.fill();
      if (!r.campUsed) {
        ctx.fillStyle = pal.gold;
        ctx.font = 'bold 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('◆ 半山休息 · 三选一', x - 6, fy - 10);
      }
    }

    if (r.label) {
      ctx.fillStyle = 'rgba(234, 251, 242, 0.88)';
      ctx.font = '11px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(r.label, x, sy + hh + 16);
    }
    ctx.restore();
  }

  drawSummitMarker(ctx, x, sy, pal) {
    ctx.save();
    const bob = Math.sin(this.time * 2.5) * 5;
    ctx.strokeStyle = pal.ice;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, sy);
    ctx.lineTo(x, sy - 64 + bob);
    ctx.stroke();

    ctx.fillStyle = pal.gold;
    ctx.beginPath();
    ctx.moveTo(x, sy - 80 + bob);
    ctx.lineTo(x + 12, sy - 65 + bob);
    ctx.lineTo(x, sy - 50 + bob);
    ctx.lineTo(x - 12, sy - 65 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawAutoSweepGuide(ctx, ox, oy, pal) {
    const tier = this.getCurrentTier();
    const len = tier.maxLen;
    const dx = Math.sin(this.sweepAngle);
    const dy = -Math.cos(this.sweepAngle);
    const ex = ox + dx * len;
    const ey = oy + dy * len;

    ctx.save();
    ctx.strokeStyle = 'rgba(234, 251, 242, 0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ox, oy, len, -Math.PI / 2 - SWEEP_MAX_ANGLE, -Math.PI / 2 + SWEEP_MAX_ANGLE);
    ctx.stroke();

    const { nearW, farW } = this.getDynamicRopeWidths(len, tier);
    const isStrainedLong = tier.id === 'long' && this.mods.ropeThickness < 0.8;
    const vibAmp = tier.id === 'long'
      ? Math.sin(this.time * 48) * (isStrainedLong ? 2.8 : 1.3)
      : (tier.id === 'medium' ? Math.sin(this.time * 26) * 0.6 : 0);
    const ropeColor = isStrainedLong ? '#F7D3B5' : pal.ice;

    this.drawTaperedRope(ctx, ox, oy, ex, ey, nearW, farW, vibAmp, ropeColor, 0.86, isStrainedLong ? 0.75 : 0);
    this.drawDiamondPiton(ctx, ex, ey, tier.id === 'long' ? 5 : 6.2, isStrainedLong ? '#F5B884' : pal.ice);
    ctx.restore();
  }

  drawActiveRope(ctx, ox, oy, rp, pal) {
    const tx = rp.x;
    const ty = this.worldToScreenY(rp.y);
    const { nearW, farW } = this.getDynamicRopeWidths(rp.len, rp.tier);

    const isStrainedLong = rp.tier.id === 'long' && this.mods.ropeThickness < 0.8;
    let vib = 0;
    if (rp.twang > 0) vib += Math.sin(this.time * 58) * rp.twang * 7.5;
    if (rp.embedded && rp.len > 200) {
      const strainFactor = Math.min(1, (rp.len - 200) / 145);
      vib += Math.sin(this.time * 54) * strainFactor * (isStrainedLong ? 3.0 : 1.2);
    }

    const ropeColor = isStrainedLong && rp.embedded ? '#F7C6A3' : pal.ice;
    this.drawTaperedRope(ctx, ox, oy, tx, ty, nearW, farW, vib, ropeColor, 1.0, isStrainedLong && rp.embedded ? 1.0 : 0);
    this.drawDiamondPiton(ctx, tx, ty, rp.embedded ? 6.8 : 5.2, rp.embedded ? pal.gold : pal.ice);
  }

  drawDiamondPiton(ctx, x, y, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size * 0.78, y);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x - size * 0.78, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Stylish Athletic Silhouette Climber (inspired directly by assets/cover.jpg!)
  // Purposeful arm & body poses for: aim_sweep, rope_shoot, timing_bar, leaping!
  drawAthleticClimber(ctx, x, sy, p, pal) {
    ctx.save();
    ctx.translate(x, sy);

    // Compute exact aim/rope direction in local space for expressive arm pointing!
    let targetAngle = this.sweepAngle;
    if (this.activeRope) {
      targetAngle = Math.atan2(this.activeRope.x - p.x, this.activeRope.y - p.y);
    }

    const face = p.facing;
    ctx.scale(face, 1);
    const localAngle = targetAngle * face; // angle relative to straight up in facing space

    // Subtle body lean based on state
    const crouch = this.phase === 'timing_bar' ? 3 : 0;
    const lean = this.phase === 'rope_shoot' ? 0.18 : (this.phase === 'leaping' ? 0.24 : 0.04);
    ctx.rotate(lean);

    // 1. Sleek flowing scarf/cape (matches cover silhouette!)
    const wave = Math.sin(p.scarfPhase) * 3.5;
    ctx.fillStyle = pal.iceMuted;
    ctx.beginPath();
    ctx.moveTo(-2, -25 + crouch);
    ctx.quadraticCurveTo(-14, -23 + crouch + wave * 0.7, -23, -15 + crouch + wave);
    ctx.lineTo(-18, -11 + crouch + wave);
    ctx.quadraticCurveTo(-10, -17 + crouch, -2, -20 + crouch);
    ctx.closePath();
    ctx.fill();

    // 2. Compact climbing backpack silhouette
    ctx.fillStyle = pal.iceMuted;
    ctx.beginPath();
    ctx.roundRect(-9, -24 + crouch, 6, 11, 2);
    ctx.fill();

    // 3. Athletic Legs (solid tapered geometric polygons, dynamic stride!)
    ctx.fillStyle = pal.ice;
    ctx.strokeStyle = pal.ice;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (this.phase === 'leaping') {
      // Heroic mid-air tucked stride
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-1, -12);
      ctx.lineTo(-8, -5);
      ctx.lineTo(-12, 2);
      ctx.moveTo(1, -12);
      ctx.lineTo(8, -7);
      ctx.lineTo(5, 0);
      ctx.stroke();
    } else {
      // Braced athletic climber stance
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-2, -12 + crouch);
      ctx.lineTo(-6, -5 + crouch * 0.5);
      ctx.lineTo(-7, 1);
      ctx.moveTo(2, -12 + crouch);
      ctx.lineTo(6, -5 + crouch * 0.5);
      ctx.lineTo(8, 1);
      ctx.stroke();
    }

    // 4. Sculpted Athletic Torso (broad shoulders tapering to waist)
    ctx.beginPath();
    ctx.moveTo(-5, -25 + crouch);
    ctx.lineTo(5, -25 + crouch);
    ctx.lineTo(3, -11 + crouch);
    ctx.lineTo(-3, -11 + crouch);
    ctx.closePath();
    ctx.fill();

    // 5. Sleek Head (slightly turned toward action)
    ctx.beginPath();
    ctx.arc(1, -31 + crouch, 4.6, 0, Math.PI * 2);
    ctx.fill();

    // 6. Expressive Purposeful Arms!
    ctx.lineWidth = 3.0;
    const shX = 3, shY = -23 + crouch;
    const dirX = Math.sin(localAngle);
    const dirY = -Math.cos(localAngle);

    if (this.phase === 'timing_bar' || this.phase === 'leaping') {
      // Both hands gripping taut rope firmly upward toward anchor!
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.lineTo(shX + dirX * 14, shY + dirY * 14);
      ctx.moveTo(-3, shY);
      ctx.lineTo(shX + dirX * 10, shY + dirY * 10);
      ctx.stroke();
    } else if (this.phase === 'rope_shoot') {
      // Dynamic forward throw follow-through!
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.lineTo(shX + dirX * 16, shY + dirY * 16);
      ctx.moveTo(-3, shY);
      ctx.lineTo(-10, shY + 6);
      ctx.stroke();
    } else {
      // aim_sweep: front throwing hand cleanly points along aim direction; back hand steadies balance
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.lineTo(shX + dirX * 13, shY + dirY * 13);
      ctx.moveTo(-3, shY);
      ctx.lineTo(-8, shY + 8);
      ctx.stroke();
    }

    ctx.restore();
  }

  renderRopeSelector(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;

    const btnW = 104, btnH = 54, gap = 12;
    const totalW = btnW * 3 + gap * 2;
    const startX = (W - totalW) / 2;
    const y = H - 84;

    for (let i = 0; i < this.ropeTiers.length; i++) {
      const tier = this.ropeTiers[i];
      const rx = startX + i * (btnW + gap);
      const selected = i === this.ropeTierIdx;
      this.uiRects['rope_' + i] = { x: rx, y, w: btnW, h: btnH };

      this.drawRoundRect(
        ctx, rx, y, btnW, btnH, 12,
        selected ? 'rgba(8, 23, 61, 0.94)' : 'rgba(8, 23, 61, 0.52)',
        selected ? pal.ice : 'rgba(234, 251, 242, 0.28)',
        selected ? 2 : 1
      );

      const { nearW, farW } = this.getDynamicRopeWidths(tier.maxLen, tier);
      this.drawTaperedRope(
        ctx, rx + 26, y + 16, rx + btnW - 26, y + 16,
        Math.min(5.5, nearW), Math.min(6.8, farW),
        0, selected ? pal.gold : pal.iceMuted, 1.0, 0
      );

      ctx.textAlign = 'center';
      ctx.fillStyle = selected ? pal.ice : pal.iceMuted;
      ctx.font = (selected ? 'bold ' : '') + '13px "PingFang SC", sans-serif';
      ctx.fillText(`${tier.label} · ${tier.sub}`, rx + btnW / 2, y + 40);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(234, 251, 242, 0.85)';
    ctx.font = '11.5px "PingFang SC", sans-serif';
    ctx.fillText('瞄准线扫到岩块时，轻点上方屏幕甩出岩钉', W / 2, y - 12);
  }

  renderTimingBar(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;
    const b = this.bar;
    const rp = this.activeRope;

    const panelW = 336, panelH = 96;
    const px = (W - panelW) / 2, py = H - panelH - 30;

    this.drawRoundRect(ctx, px, py, panelW, panelH, 14, 'rgba(8, 23, 61, 0.90)', pal.ice, 1.6);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ice;
    ctx.font = '500 13.5px "PingFang SC", sans-serif';
    const pct = Math.round(b.greenWidth * 100);
    let label = `${rp.tier.label}已固定 · 完美区 ${pct}% · 轻点屏幕起跳`;
    if (b.frozen) {
      label = b.result === 'perfect' ? '◆ 完美一跃！' : (b.result === 'good' ? '稳稳落岩！' : '绳索脱扣！');
    }
    ctx.fillText(label, W / 2, py + 28);

    const trackX = px + 22, trackY = py + 46, trackW = panelW - 44, trackH = 24;
    this.drawRoundRect(ctx, trackX, trackY, trackW, trackH, 12, 'rgba(234, 251, 242, 0.14)', 'rgba(234, 251, 242, 0.4)', 1.2);

    const gStart = Math.max(0, b.greenCenter - b.greenWidth / 2);
    const gEnd = Math.min(1, b.greenCenter + b.greenWidth / 2);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(trackX + 1, trackY + 1, trackW - 2, trackH - 2, 11);
    ctx.clip();
    ctx.fillStyle = '#5EB096';
    ctx.fillRect(trackX + gStart * trackW, trackY, (gEnd - gStart) * trackW, trackH);
    const pStart = b.greenCenter - b.perfectWidth / 2;
    ctx.fillStyle = pal.gold;
    ctx.fillRect(trackX + pStart * trackW, trackY, b.perfectWidth * trackW, trackH);
    ctx.restore();

    const mx = trackX + b.pos * trackW;
    ctx.save();
    ctx.fillStyle = b.frozen && b.result === 'miss' ? pal.danger : pal.ice;
    ctx.beginPath();
    ctx.roundRect(mx - 3, trackY - 6, 6, trackH + 12, 3);
    ctx.fill();
    ctx.restore();
  }

  renderCampUpgradeModal(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;
    ctx.fillStyle = 'rgba(6, 16, 40, 0.66)';
    ctx.fillRect(0, 0, W, H);

    const mw = 330, mh = 382;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 16, 'rgba(8, 23, 61, 0.96)', pal.ice, 1.8);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.gold;
    ctx.font = 'bold 21px "PingFang SC", sans-serif';
    ctx.fillText('半山营地 · 休息强化', W / 2, my + 42);

    ctx.fillStyle = pal.iceMuted;
    ctx.font = '12.5px "PingFang SC", sans-serif';
    ctx.fillText('已自动存档，请选择 1 项强化继续登顶：', W / 2, my + 66);

    const cardW = mw - 36, cardH = 82, gap = 14, startY = my + 88;
    for (let i = 0; i < this.campUpgrades.length; i++) {
      const upg = this.campUpgrades[i];
      const cx = mx + 18, cy = startY + i * (cardH + gap);
      this.uiRects['upg_' + i] = { x: cx, y: cy, w: cardW, h: cardH };

      this.drawRoundRect(ctx, cx, cy, cardW, cardH, 12, 'rgba(23, 55, 117, 0.72)', 'rgba(234, 251, 242, 0.45)', 1.4);
      this.drawRoundRect(ctx, cx + cardW - 76, cy + 14, 62, 24, 8, pal.gold, 'transparent', 0);
      ctx.fillStyle = '#08173D';
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(upg.badge, cx + cardW - 45, cy + 30);

      ctx.textAlign = 'left';
      ctx.fillStyle = pal.ice;
      ctx.font = 'bold 16px "PingFang SC", sans-serif';
      ctx.fillText(upg.title, cx + 16, cy + 32);

      ctx.fillStyle = pal.iceMuted;
      ctx.font = '12px "PingFang SC", sans-serif';
      ctx.fillText(upg.desc, cx + 16, cy + 58);
    }
  }

  renderHUD(ctx) {
    const W = LOGICAL_W;
    const pal = this.level.palette;

    const topY = 46;
    this.uiRects.backBtn = { x: 14, y: topY, w: 36, h: 32 };
    this.drawRoundRect(ctx, 14, topY, 36, 32, 8, 'rgba(8, 23, 61, 0.65)', 'rgba(234, 251, 242, 0.35)', 1.2);
    ctx.fillStyle = pal.ice;
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('←', 32, topY + 21);

    this.uiRects.resetBtn = { x: W - 50, y: topY, w: 36, h: 32 };
    this.drawRoundRect(ctx, W - 50, topY, 36, 32, 8, 'rgba(8, 23, 61, 0.65)', 'rgba(234, 251, 242, 0.35)', 1.2);
    ctx.fillText('↻', W - 32, topY + 21);

    const pct = Math.max(0, Math.min(1, (this.player.y - 120) / (this.level.worldHeight - 260)));
    const curM = Math.round(pct * this.level.displayMeters);
    const pillW = 216, pillX = (W - pillW) / 2;
    this.drawRoundRect(ctx, pillX, topY, pillW, 32, 16, 'rgba(8, 23, 61, 0.68)', this.level.isBoss ? pal.gold : 'rgba(234, 251, 242, 0.35)', 1.2);
    ctx.fillStyle = this.level.isBoss ? pal.gold : pal.ice;
    ctx.font = '500 12.5px "PingFang SC", sans-serif';
    ctx.fillText(`第${this.level.id}关 ${this.level.name}  ${curM}m`, W / 2, topY + 21);

    const row2Y = topY + 42;
    const heartsStr = '♥'.repeat(this.hearts) + '♡'.repeat(Math.max(0, this.maxHearts - this.hearts));
    const heartBoxW = Math.max(72, 18 + this.maxHearts * 15);
    this.drawRoundRect(ctx, 14, row2Y, heartBoxW, 25, 12, 'rgba(8, 23, 61, 0.62)', 'rgba(234, 251, 242, 0.25)', 1);
    ctx.fillStyle = pal.danger;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(heartsStr, 14 + heartBoxW / 2, row2Y + 17);

    const pitonX = 14 + heartBoxW + 8;
    this.drawRoundRect(ctx, pitonX, row2Y, 88, 25, 12, 'rgba(8, 23, 61, 0.62)', 'rgba(234, 251, 242, 0.25)', 1);
    ctx.fillStyle = this.pitonsLeft <= 2 ? pal.danger : pal.ice;
    ctx.font = '500 12.5px "PingFang SC", sans-serif';
    ctx.fillText(`岩钉 ×${this.pitonsLeft}`, pitonX + 44, row2Y + 17);

    if (this.chosenUpgrades.length > 0) {
      const badgeText = this.chosenUpgrades.join(' · ');
      ctx.font = 'bold 11px "PingFang SC", sans-serif';
      const bw = ctx.measureText(badgeText).width + 18;
      this.drawRoundRect(ctx, W - bw - 14, row2Y, bw, 25, 12, pal.gold, 'transparent', 0);
      ctx.fillStyle = '#08173D';
      ctx.fillText(badgeText, W - bw / 2 - 14, row2Y + 16);
    }

    ctx.textAlign = 'center';
    for (const ts of this.toasts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ts.life / 0.5);
      ctx.font = '500 12.5px "PingFang SC", sans-serif';
      const tw = ctx.measureText(ts.text).width + 24;
      this.drawRoundRect(ctx, ts.x - tw / 2, ts.y - 17, tw, 26, 13, 'rgba(8, 23, 61, 0.88)', 'rgba(234, 251, 242, 0.4)', 1);
      ctx.fillStyle = pal.ice;
      ctx.fillText(ts.text, ts.x, ts.y);
      ctx.restore();
    }
  }

  renderFailModal(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;
    ctx.fillStyle = 'rgba(6, 16, 40, 0.62)';
    ctx.fillRect(0, 0, W, H);

    const mw = 286, mh = 212;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 16, 'rgba(8, 23, 61, 0.96)', pal.ice, 1.8);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ice;
    ctx.font = 'bold 21px "PingFang SC", sans-serif';
    ctx.fillText(this.failReason || '攀登中断', W / 2, my + 46);

    ctx.fillStyle = pal.iceMuted;
    ctx.font = '12.5px "PingFang SC", sans-serif';
    ctx.fillText('短绳更稳，长绳适合跨越极限断层', W / 2, my + 74);

    this.uiRects.rescueBtn = { x: mx + 24, y: my + 100, w: mw - 48, h: 42 };
    this.drawRoundRect(ctx, mx + 24, my + 100, mw - 48, 42, 10, '#5EB096', pal.ice, 1.4);
    ctx.fillStyle = '#08173D';
    ctx.font = 'bold 14.5px "PingFang SC", sans-serif';
    ctx.fillText('原地补满血 +5 岩钉继续', W / 2, my + 126);

    this.uiRects.campBtn = { x: mx + 24, y: my + 152, w: mw - 48, h: 38 };
    this.drawRoundRect(ctx, mx + 24, my + 152, mw - 48, 38, 10, 'rgba(234, 251, 242, 0.12)', 'rgba(234, 251, 242, 0.35)', 1.2);
    ctx.fillStyle = pal.ice;
    ctx.font = '13.5px "PingFang SC", sans-serif';
    ctx.fillText('回到最近营地', W / 2, my + 176);
  }

  renderVictoryModal(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;
    const atlas = this.atlasPeaks[this.level.atlasId];
    const frags = atlas ? this.getAtlasFragmentCount(atlas) : 0;

    ctx.fillStyle = 'rgba(6, 16, 40, 0.62)';
    ctx.fillRect(0, 0, W, H);

    const mw = 312, mh = 316;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 16, 'rgba(8, 23, 61, 0.96)', this.justCompletedAtlas ? pal.gold : pal.ice, 2);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.gold;
    ctx.font = 'bold 22px "PingFang SC", sans-serif';
    ctx.fillText(this.justCompletedAtlas ? '◆ 完整山峰图鉴已拼成！◆' : '◆ 登顶成功 ◆', W / 2, my + 42);

    ctx.fillStyle = pal.ice;
    ctx.font = '13px "PingFang SC", sans-serif';
    ctx.fillText(
      `征服第 ${this.level.id} 关 · ${this.level.name}（获得图鉴碎片 ${frags}/5）`,
      W / 2, my + 68
    );

    // Mini preview of the unlocked Atlas fragment / full card!
    const artX = mx + 24, artY = my + 84, artW = mw - 48, artH = 74;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(artX, artY, artW, artH, 10);
    ctx.clip();
    this.drawScenicMountainArt(ctx, artX, artY, artW, artH, atlas.palette, 0, true);
    const fw = artW / 5;
    for (let f = 0; f < 5; f++) {
      if (!this.clearedLevels.has(atlas.unlockedByLevels[f])) {
        ctx.fillStyle = 'rgba(6, 14, 38, 0.78)';
        ctx.fillRect(artX + f * fw, artY, fw + 0.5, artH);
      }
    }
    ctx.restore();
    this.drawRoundRect(ctx, artX, artY, artW, artH, 10, 'transparent', pal.gold, 1.4);

    // Buttons
    this.uiRects.nextBtn = { x: mx + 24, y: my + 174, w: mw - 48, h: 42 };
    this.drawRoundRect(ctx, mx + 24, my + 174, mw - 48, 42, 10, '#5EB096', pal.ice, 1.4);
    ctx.fillStyle = '#08173D';
    ctx.font = 'bold 15px "PingFang SC", sans-serif';
    const isLast = this.currentLevelIdx >= this.levels.length - 1;
    ctx.fillText(isLast ? '重新挑战第 1 关' : `前往第 ${this.level.id + 1} 关`, W / 2, my + 200);

    this.uiRects.viewAtlasBtn = { x: mx + 24, y: my + 224, w: mw - 48, h: 36 };
    this.drawRoundRect(ctx, mx + 24, my + 224, mw - 48, 36, 10, 'rgba(242, 208, 107, 0.18)', pal.gold, 1.2);
    ctx.fillStyle = pal.gold;
    ctx.font = '13.5px "PingFang SC", sans-serif';
    ctx.fillText('查看山峰图鉴', W / 2, my + 247);

    this.uiRects.homeBtn = { x: mx + 24, y: my + 268, w: mw - 48, h: 34 };
    this.drawRoundRect(ctx, mx + 24, my + 268, mw - 48, 34, 10, 'rgba(234, 251, 242, 0.10)', 'rgba(234, 251, 242, 0.3)', 1);
    ctx.fillStyle = pal.ice;
    ctx.font = '13px "PingFang SC", sans-serif';
    ctx.fillText('返回主页', W / 2, my + 290);
  }

  drawRoundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill && fill !== 'transparent') {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke && stroke !== 'transparent' && lineWidth > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    ctx.restore();
  }

  loop() {
    const now = Date.now();
    const dt = Math.min(0.04, (now - this.lastTs) / 1000);
    this.lastTs = now;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.loop);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ClimbingGame };
} else if (typeof window !== 'undefined') {
  window.ClimbingGame = ClimbingGame;
}
