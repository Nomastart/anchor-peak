// Core engine for "一钉登顶" / "Anchor Peak"
// Features:
// - WeChat-compliant pure-Chinese UI in 'zh' mode (ZERO English letters, exact registered title!)
// - Bilingual 'en' mode (via options.lang = 'en' or preview.html?lang=en) for YouTube Playables
// - First-time Mechanic Explanation Cards (with mini vector diagrams)
// - Chapter 2 Volcano Rising Updrafts (widens timing green zone!)
// - Rewarded Video Ad hook (Camp "Take All 3" & Rescue) + WeChat WeAnalysis trackEvent hook

const LOGICAL_W = 390;
const SWEEP_MAX_ANGLE = 1.28;
const ROPE_SHOOT_SPEED = 1180;
const CRACK_LIMIT = 4.0; // generous 4.0s countdown once a rock starts crumbling!
const ENABLE_REWARDED_ADS = false; // 开通流量主并接入广告单元 ID 后改为 true 即可一键恢复激励按钮
const RECOMMEND_OPENLINK = 'TWFRCqV5WeM2AkMXhKwJ03MhfPOieJfAsvXKUbWvQFQtLyyA5etMPabBehga950uzfZcH3Vi3QeEh41xRGEVFw';

const STRINGS = {
    appTitle: '一钉登顶',
    startBtn: '开始攀登',
    atlasBtn: (done, total) => `◆ 山峰图鉴（已拼成 ${done}/${total}）`,
    levelTitle: (id, name) => `第${id}关 · ${name}`,
    fragCleared: '✓ 已获碎片',
    fragBoss: '◆ 终极拼图碎片',
    fragProgress: (n) => `碎片 ${n}/5`,
    tapSelect: '攀登地图',
    selectHeader: '世界名峰攀登路线图',
    fragCount: (n) => `碎片 ${n}/5`,
    bossTag: '巅峰',
    clearedTag: '已通',
    fragTag: '碎片',
    backHome: '返回主页',
    atlasHeader: '世界名峰图鉴',
    atlasSub: '每5关集齐5块碎片，拼成完整高清图鉴',
    atlasComplete: '◆ 已拼成 · 点击赏析',
    comingSoon: '敬请期待',
    detailDone: '◆ 已集齐全部碎片拼成完整图鉴 · 轻点返回',
    detailLock: (frags, bossLv) => `已收集 ${frags}/5 碎片（通关第${bossLv}关巅峰拼合）· 轻点返回`,
    stageNum: (lv) => `第${lv}关`,
    meterUnit: '米',
    pitonsLabel: (n) => `岩钉 ×${n}`,
    aimHint: '瞄准线扫到岩块时，轻点上方屏幕甩出岩钉',
    timingPrompt: (tier, pct, boosted) => `${tier}已固定 · 完美区 ${pct}%${boosted ? '（热气流助力）' : ''} · 轻点起跳`,
    resPerfect: '◆ 完美一跃！',
    resGood: '稳稳落岩！',
    resMiss: '绳索脱扣！',
    campTitle: '半山营地 · 休息强化',
    campSub: '已自动存档，可免费任选 1 项强化：',
    campAllBtn: '激励助力 · 三项强化全都要',
    campTag: '◆ 半山休息 · 三选一',
    smallTag: '+1钉',
    failDefault: '攀登中断',
    failTip: '短绳更稳，长绳适合跨越极限断层',
    rescueBtn: '激励救回 · 满血并补充5颗岩钉',
    backCampBtn: '回到最近营地',
    winAtlas: '◆ 完整山峰图鉴已拼成！◆',
    winNormal: '◆ 登顶成功 ◆',
    winSub: (id, name, frags) => `征服第${id}关 · ${name}（图鉴碎片 ${frags}/5）`,
    nextStageBtn: (id) => `前往第${id}关`,
    replayFirstBtn: '重新挑战第1关',
    viewAtlasBtn: '查看山峰图鉴',
    shareBtn: '分享给好友',
    sharePosterBtn: '分享战绩海报',
    posterTopTag: '一钉登顶 · 登顶战绩',
    posterBadge: '已征服',
    posterHeadline: (shortName) => `我已登顶${shortName}！`,
    posterSub: (name, cleared, total) => `${name} · 已闯过 ${cleared}/${total} 关`,
    posterScanTip: '长按识别小程序码 · 挑战我的战绩',
    backAtlasBtn: '返回图鉴',
    hiddenPeaksHint: (n) => `· 尚有 ${n} 座神秘高峰待通关解锁 ·`,
    toastSharePreview: '请在微信客户端内转发给好友',
    toastPosterFail: '请在微信客户端内分享图鉴海报',
    recommendBtn: '推荐',
    mapPage1: '前篇 · 1-20关',
    mapPage2: '后篇 · 21-40关',
    atlasPage1: '前四峰',
    atlasPage2: '后四峰',
    toastRecommendUnsupported: '当前微信版本暂不支持推荐组件',
    toastRecommendThanks: '感谢你的推荐与支持！',
    gotItBtn: '我知道了，开始攀登',
    toastMissRope: '未钩中岩块，消耗 1 颗岩钉',
    toastPerfect: (c) => `完美一跃 · 连击 ×${c}`,
    toastSlip: '绳索脱扣！滑回原位，扣 1 滴血',
    toastCrackBreak: '裂缝岩碎裂！岩钉脱落',
    toastCrackFall: '裂缝岩崩塌！滑回营地并扣 1 滴血',
    toastCrackWarn: '裂缝岩正在碎裂，快甩下一绳！',
    toastSmallBonus: '精准落岩！奖励 +1 颗岩钉',
    toastUpdraft: '热气流助力！完美区加宽',
    toastUpgrade: (t) => `获得强化：${t}`,
    toastAllUpgrades: '三项强化全部生效！冲顶吧！',
    toastRescued: '已补充体力与 5 颗岩钉',
    failNoPitons: '岩钉已用完',
    failNoHearts: '体力耗尽',
    failCrackHearts: '裂缝岩崩塌，体力耗尽'
  };

class ClimbingGame {
  constructor(canvas, levels, ropeTiers, campUpgrades, atlasPeaks, mechanicCards, sfx) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.levels = levels;
    this.ropeTiers = ropeTiers;
    this.campUpgrades = campUpgrades;
    this.atlasPeaks = atlasPeaks || [];
    this.mechanicCards = mechanicCards || {};
    this.sfx = sfx || { setPeakTheme() {}, toggleMute() { return false; }, muted: false, playShoot() {}, playEmbed() {}, playLeap() {}, playLand() {}, playMiss() {}, playCrackBreak() {}, playUpgrade() {}, playVictory() {} };
    this.t = STRINGS;

    const sys = wx.getSystemInfoSync();
    this.dpr = Math.min(sys.pixelRatio || 2, 3);
    this.screenW = sys.windowWidth;
    this.screenH = sys.windowHeight;
    this.canvas.width = Math.floor(this.screenW * this.dpr);
    this.canvas.height = Math.floor(this.screenH * this.dpr);

    this.scale = this.screenW / LOGICAL_W;
    this.logicalH = this.screenH / this.scale;

    // Auto-adapt top safe area below WeChat's top-right capsule button!
    this.safeTopY = 48;
    try {
      if (typeof wx !== 'undefined' && typeof wx.getMenuButtonBoundingClientRect === 'function') {
        const rect = wx.getMenuButtonBoundingClientRect();
        if (rect && rect.bottom > 0) {
          this.safeTopY = Math.max(48, Math.ceil(rect.bottom / this.scale) + 10);
        }
      }
    } catch (e) {}

    // 'title' | 'level_select' | 'atlas' | 'atlas_detail' | 'mechanic_tip' | 'playing' | 'camp_upgrade' | 'paused_fail' | 'victory'
    this.state = 'title';
    this.currentLevelIdx = 0;
    this.atlasDetailIdx = 0;
    this.mapPage = 0;
    this.atlasPage = 0;
    this.activeTipCard = null;

    this.clearedLevels = this.loadSet('cliff_climber_cleared_v1');
    this.seenTips = this.loadSet('cliff_climber_seen_tips_v1');

    this.coverImg = wx.createImage();
    this.coverLoaded = false;
    this.coverImg.onload = () => { this.coverLoaded = true; };
    this.coverImg.src = 'assets/cover_title.jpg';

    this.qrImg = wx.createImage();
    this.qrLoaded = false;
    this.qrImg.onload = () => { this.qrLoaded = true; };
    this.qrImg.src = 'assets/wx_qrcode.jpg';

    // Preload the 4 real illustrated Mountain Atlas images!
    this.atlasImages = this.atlasPeaks.map((a) => {
      const entry = { img: wx.createImage(), loaded: false };
      if (a.imageSrc) {
        entry.img.onload = () => { entry.loaded = true; };
        entry.img.src = a.imageSrc;
      }
      return entry;
    });

    // Ambient snow particles for Alpine / Himalayan stages
    this.snowflakes = [];
    for (let i = 0; i < 36; i++) {
      this.snowflakes.push({
        x: (i * 53) % LOGICAL_W,
        y: (i * 79) % 860,
        r: 1.2 + (i % 3) * 0.9,
        vy: 26 + (i % 5) * 11,
        vx: -14 - (i % 4) * 6
      });
    }

    this.time = 0;
    this.particles = [];
    this.toasts = [];
    this.uiRects = {};

    this.initLevel(0);
    this.bindInput();
    this.setupWeChatShare();
    this.setupGameClubButton();
    this.setupRecommendComponent();

    this.lastTs = Date.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  getAudioPeakId(atlasId) {
    const a = this.atlasPeaks[atlasId];
    if (a && typeof a.audioTheme === 'number') return a.audioTheme;
    return (atlasId || 0) % 4;
  }

  // Initially display first 4 peaks in Atlas; progressively reveal Peaks 5..8 as player climbs
  getVisibleAtlasIndices() {
    const total = this.atlasPeaks.length;
    const baseCount = Math.min(4, total);
    const list = [];
    for (let i = 0; i < baseCount; i++) list.push(i);
    for (let p = 4; p < total; p++) {
      const prevBossId = p * 5 - 5; // p=4 -> Lv15, p=5 -> Lv20, p=6 -> Lv25, p=7 -> Lv30
      const curLvIds = this.atlasPeaks[p].unlockedByLevels || [];
      const unlocked = this.clearedLevels.has(prevBossId) ||
        this.clearedLevels.has(prevBossId + 5) ||
        curLvIds.some((id) => this.clearedLevels.has(id));
      if (unlocked) list.push(p);
    }
    return list;
  }

  getSharePayload() {
    const clearedCount = this.clearedLevels ? this.clearedLevels.size : 0;
    const lv = this.level;
    let title = '一钉登顶：甩钉定绳，挑战世界名峰！';
    if (this.state === 'victory' && lv) {
      title = `我刚在《一钉登顶》登顶第${lv.id}关「${lv.name}」，快来挑战！`;
    } else if (this.state === 'playing' && lv) {
      title = `我正在挑战《一钉登顶》第${lv.id}关「${lv.name}」，来比比谁先登顶！`;
    } else if (clearedCount > 0) {
      title = `我已在《一钉登顶》征服 ${clearedCount} 座险峰，敢来挑战吗？`;
    }
    return {
      title,
      query: lv ? `level=${lv.id}` : 'level=1',
      imageUrl: 'assets/share_card.jpg'
    };
  }

  // Enable official WeChat sharing:
  // 1. Forward to friend (wx.showShareMenu + wx.onShareAppMessage + wx.shareAppMessage)
  // 2. Share to Moments (wx.onShareTimeline, Android beta + scene 1155 preview mode check)
  // 3. Poster / Image Share (wx.showShareImageMenu + wx.onUserCaptureScreen)
  setupWeChatShare() {
    try {
      if (typeof wx === 'undefined') return;
      if (typeof wx.getLaunchOptionsSync === 'function') {
        const launch = wx.getLaunchOptionsSync() || {};
        this.isTimelinePreview = (launch.scene === 1155);
      }
      if (typeof wx.showShareMenu === 'function') {
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline']
        });
      }
      if (typeof wx.onShareAppMessage === 'function') {
        wx.onShareAppMessage(() => {
          this.trackEvent('share_app_message', { level: this.level ? this.level.id : 0 });
          return this.getSharePayload();
        });
      }
      if (typeof wx.onShareTimeline === 'function') {
        wx.onShareTimeline(() => {
          this.trackEvent('share_timeline', { level: this.level ? this.level.id : 0 });
          return this.getSharePayload();
        });
      }
      if (typeof wx.onUserCaptureScreen === 'function') {
        wx.onUserCaptureScreen(() => {
          this.trackEvent('user_capture_screen', { state: this.state });
        });
      }
    } catch (e) {}
  }

  // Official WeChat built-in Game Club button (wx.createGameClubButton) — required for Traffic Master Condition 2
  setupGameClubButton() {
    this.gameClubBtn = null;
    this.gameClubVisible = false;
    try {
      if (typeof wx === 'undefined' || typeof wx.createGameClubButton !== 'function') return;
      const left = Math.round(60 * this.scale);
      const top = Math.round(this.safeTopY * this.scale);
      const width = Math.round(74 * this.scale);
      const height = Math.round(32 * this.scale);
      this.gameClubBtn = wx.createGameClubButton({
        type: 'text',
        text: '游戏圈',
        style: {
          left,
          top,
          width,
          height,
          lineHeight: height,
          backgroundColor: '#08173D',
          borderColor: '#F2D06B',
          borderWidth: 1,
          borderRadius: Math.round(9 * this.scale),
          color: '#F2D06B',
          fontSize: Math.max(11, Math.round(12.5 * this.scale)),
          textAlign: 'center'
        }
      });
      if (this.gameClubBtn && typeof this.gameClubBtn.onTap === 'function') {
        this.gameClubBtn.onTap(() => {
          this.trackEvent('game_club_tap', { level: this.level ? this.level.id : 0 });
        });
      }
      this.syncGameClubButton();
    } catch (e) {
      this.gameClubBtn = null;
    }
  }

  syncGameClubButton() {
    if (!this.gameClubBtn) return;
    const shouldShow = (this.state === 'title');
    if (shouldShow === this.gameClubVisible) return;
    this.gameClubVisible = shouldShow;
    try {
      if (shouldShow) this.gameClubBtn.show();
      else this.gameClubBtn.hide();
    } catch (e) {}
  }

  // Official WeChat Game Recommend component (wx.createPageManager) — preload on startup & trigger at highlight moments
  setupRecommendComponent() {
    this.recommendPageManager = null;
    this.recommendLoaded = false;
    this.recommendPromptedThisSession = false;
    this.hasRecommended = false;
    try {
      const saved = wx.getStorageSync && wx.getStorageSync('cliff_climber_recommended_v1');
      if (saved === true || saved === '1' || saved === 'true') this.hasRecommended = true;
    } catch (e) {}

    this.loadRecommend();
  }

  async loadRecommend() {
    try {
      if (typeof wx === 'undefined' || typeof wx.createPageManager !== 'function') return false;
      this.recommendPageManager = wx.createPageManager();
      if (typeof this.recommendPageManager.on === 'function') {
        this.recommendPageManager.on('show', () => {
          this.trackEvent('recommend_show', { level: this.level ? this.level.id : 0 });
        });
        this.recommendPageManager.on('destroy', (res) => {
          const ok = !!(res && res.isRecommended);
          this.trackEvent('recommend_destroy', { recommended: ok ? 1 : 0 });
          if (ok) {
            this.hasRecommended = true;
            try { if (wx.setStorageSync) wx.setStorageSync('cliff_climber_recommended_v1', '1'); } catch (e) {}
            this.addToast(this.t.toastRecommendThanks, LOGICAL_W / 2, this.logicalH * 0.24);
          }
          this.recommendPageManager = null;
          this.recommendLoaded = false;
        });
        this.recommendPageManager.on('error', () => {
          this.recommendLoaded = false;
        });
      }
      await this.recommendPageManager.load({ openlink: RECOMMEND_OPENLINK });
      this.recommendLoaded = true;
      return true;
    } catch (e) {
      this.recommendLoaded = false;
      return false;
    }
  }

  async showRecommend(isManual) {
    try {
      if (typeof wx === 'undefined' || typeof wx.createPageManager !== 'function') {
        if (isManual) this.addToast(this.t.toastRecommendUnsupported, LOGICAL_W / 2, this.logicalH * 0.24);
        return;
      }
      if (!this.recommendPageManager || !this.recommendLoaded) {
        const ready = await this.loadRecommend();
        if (!ready || !this.recommendPageManager) {
          if (isManual) this.addToast(this.t.toastRecommendUnsupported, LOGICAL_W / 2, this.logicalH * 0.24);
          return;
        }
      }
      await this.recommendPageManager.show({ openlink: RECOMMEND_OPENLINK });
    } catch (e) {
      if (isManual) this.addToast(this.t.toastRecommendUnsupported, LOGICAL_W / 2, this.logicalH * 0.24);
    }
  }

  // Active in-game share button ("分享给好友")
  shareToFriend() {
    this.trackEvent('share_button_click', { level: this.level ? this.level.id : 0 });
    try {
      if (typeof wx !== 'undefined' && typeof wx.shareAppMessage === 'function') {
        wx.shareAppMessage(this.getSharePayload());
        return;
      }
    } catch (e) {}
    this.addToast(this.t.toastSharePreview, LOGICAL_W / 2, this.logicalH * 0.24);
  }

  // Draw the clean 720x1280 Achievement Share Poster onto any target 2D context (no action buttons)
  renderAchievementPosterToCtx(pCtx, PW, PH, atlasIdx) {
    const a = this.atlasPeaks[atlasIdx] || this.atlasPeaks[0];
    const clearedCount = this.clearedLevels ? this.clearedLevels.size : 0;

    // 1. Full-bleed Mountain Atlas artwork
    this.drawAtlasArtwork(pCtx, atlasIdx, 0, 0, PW, PH);

    // 2. Smooth dark bottom gradient for high-contrast achievement card
    const grad = pCtx.createLinearGradient(0, PH - 480, 0, PH);
    grad.addColorStop(0, 'rgba(8, 23, 61, 0)');
    grad.addColorStop(0.45, 'rgba(8, 23, 61, 0.72)');
    grad.addColorStop(1, 'rgba(8, 23, 61, 0.96)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, PH - 480, PW, 480);

    // 3. Top golden pill badge
    const pillW = 360, pillH = 54, pillX = (PW - pillW) / 2, pillY = 56;
    this.drawRoundRect(pCtx, pillX, pillY, pillW, pillH, 27, 'rgba(8, 23, 61, 0.78)', 'rgba(242, 208, 107, 0.85)', 2);
    pCtx.textAlign = 'center';
    pCtx.fillStyle = '#F2D06B';
    pCtx.font = 'bold 24px "PingFang SC", sans-serif';
    pCtx.fillText(`◆ ${this.t.posterTopTag} ◆`, PW / 2, pillY + 36);

    // 4. Bottom achievement + QR card
    const cardX = 36, cardW = PW - 72, cardH = 248, cardY = PH - cardH - 44;
    this.drawRoundRect(pCtx, cardX, cardY, cardW, cardH, 24, 'rgba(10, 28, 68, 0.90)', 'rgba(242, 208, 107, 0.65)', 2.2);

    // Left side: Badge + Elevation + "我已登顶某某峰！" + progress + scan tip
    const lx = cardX + 28;
    this.drawRoundRect(pCtx, lx, cardY + 28, 92, 34, 8, '#F2D06B', 'transparent', 0);
    pCtx.textAlign = 'center';
    pCtx.fillStyle = '#08173D';
    pCtx.font = 'bold 19px "PingFang SC", sans-serif';
    pCtx.fillText(this.t.posterBadge, lx + 46, cardY + 52);

    pCtx.textAlign = 'left';
    pCtx.fillStyle = '#94D8B0';
    pCtx.font = 'bold 20px "PingFang SC", sans-serif';
    pCtx.fillText(`${a.elevation}${this.t.meterUnit} · ${this.L(a.region)}`, lx + 106, cardY + 52);

    pCtx.fillStyle = '#EAFBF2';
    pCtx.font = 'bold 38px "PingFang SC", sans-serif';
    pCtx.fillText(this.t.posterHeadline(this.L(a.shortName)), lx, cardY + 114);

    pCtx.fillStyle = '#BCE8D4';
    pCtx.font = '20px "PingFang SC", sans-serif';
    pCtx.fillText(this.t.posterSub(this.L(a.name), clearedCount, this.levels.length), lx, cardY + 158);

    pCtx.fillStyle = 'rgba(234, 251, 242, 0.72)';
    pCtx.font = '18px "PingFang SC", sans-serif';
    pCtx.fillText(this.t.posterScanTip, lx, cardY + 210);

    // Right side: Crisp white rounded card + WeChat Mini Program QR code
    const qrBoxSize = 188;
    const qrBoxX = cardX + cardW - qrBoxSize - 24;
    const qrBoxY = cardY + (cardH - qrBoxSize) / 2;
    this.drawRoundRect(pCtx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 18, '#FFFFFF', 'transparent', 0);
    if (this.qrLoaded && this.qrImg) {
      pCtx.drawImage(this.qrImg, qrBoxX + 10, qrBoxY + 10, qrBoxSize - 20, qrBoxSize - 20);
    }
  }

  // Pre-build offscreen poster canvas so GPU is flushed before user taps Share
  prepareAtlasPosterCanvas(atlasIdx) {
    try {
      if (typeof wx === 'undefined' || typeof wx.createCanvas !== 'function') return null;
      if (!this.posterCanvas) {
        this.posterCanvas = wx.createCanvas();
      }
      const PW = 720, PH = 1280;
      this.posterCanvas.width = PW;
      this.posterCanvas.height = PH;
      const pCtx = this.posterCanvas.getContext('2d');
      if (!pCtx) return null;
      this.renderAchievementPosterToCtx(pCtx, PW, PH, atlasIdx);
      this.posterPreparedIdx = atlasIdx;
      return this.posterCanvas;
    } catch (e) {
      return null;
    }
  }

  // Official WeChat Poster Share (wx.showShareImageMenu): exports clean 720x1280 achievement poster with QR code
  shareAtlasPoster() {
    this.trackEvent('share_atlas_poster', { atlasId: this.atlasDetailIdx });
    const openShareWithPath = (tempPath) => {
      if (!tempPath) {
        this.addToast(this.t.toastPosterFail, LOGICAL_W / 2, this.logicalH * 0.24);
        return;
      }
      if (typeof wx !== 'undefined' && typeof wx.showShareImageMenu === 'function') {
        wx.showShareImageMenu({
          path: tempPath,
          fail: () => {
            if (typeof wx.previewImage === 'function') {
              wx.previewImage({ urls: [tempPath] });
            }
          }
        });
      } else if (typeof wx !== 'undefined' && typeof wx.previewImage === 'function') {
        wx.previewImage({ urls: [tempPath] });
      } else {
        this.addToast(this.t.toastPosterFail, LOGICAL_W / 2, this.logicalH * 0.24);
      }
    };

    try {
      if (typeof wx === 'undefined') {
        this.addToast(this.t.toastPosterFail, LOGICAL_W / 2, this.logicalH * 0.24);
        return;
      }
      const PW = 720, PH = 1280;
      const offCanvas = this.prepareAtlasPosterCanvas(this.atlasDetailIdx);
      if (!offCanvas) {
        this.addToast(this.t.toastPosterFail, LOGICAL_W / 2, this.logicalH * 0.24);
        return;
      }
      if (typeof offCanvas.toTempFilePathSync === 'function') {
        const tempPath = offCanvas.toTempFilePathSync({
          x: 0, y: 0, width: PW, height: PH,
          destWidth: PW, destHeight: PH,
          fileType: 'jpg', quality: 0.92
        });
        if (tempPath) {
          openShareWithPath(tempPath);
          return;
        }
      }
      if (typeof offCanvas.toTempFilePath === 'function') {
        offCanvas.toTempFilePath({
          x: 0, y: 0, width: PW, height: PH,
          destWidth: PW, destHeight: PH,
          fileType: 'jpg', quality: 0.92,
          success: (res) => openShareWithPath(res && res.tempFilePath),
          fail: () => this.addToast(this.t.toastPosterFail, LOGICAL_W / 2, this.logicalH * 0.24)
        });
        return;
      }
    } catch (e) {}
    this.addToast(this.t.toastPosterFail, LOGICAL_W / 2, this.logicalH * 0.24);
  }

  // Helper to resolve localized field { zh, en } or plain string
  L(val) {
    return typeof val === 'string' ? val : '';
  }

  // Lightweight analytics hook (connects to WeChat WeAnalysis wx.reportEvent automatically)
  trackEvent(eventName, payload) {
    try {
      if (typeof wx !== 'undefined' && typeof wx.reportEvent === 'function') {
        wx.reportEvent(eventName, payload || {});
      }
    } catch (e) {}
  }

  // Rewarded Video Ad adapter (plug in adUnitId once Traffic Master is enabled)
  showRewardedAd(scene, onReward) {
    this.trackEvent('ad_trigger', { scene, level: this.level ? this.level.id : 0 });
    // In production WeChat Mini Game with Traffic Master enabled, replace with wx.createRewardedVideoAd(...)
    if (onReward) onReward();
  }

  loadSet(key) {
    try {
      const raw = wx.getStorageSync && wx.getStorageSync(key);
      if (raw) {
        const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch (e) {}
    return new Set();
  }

  saveSet(key, setObj) {
    try {
      if (wx.setStorageSync) {
        wx.setStorageSync(key, JSON.stringify(Array.from(setObj)));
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

  startStage(idx) {
    this.initLevel(idx);
    const lv = this.level;
    this.sfx.setPeakTheme(this.getAudioPeakId(lv.atlasId));
    this.trackEvent('level_start', { level_id: lv.id });

    // Show first-time mechanic explanation card if unseen!
    if (lv.introCard && this.mechanicCards[lv.introCard] && !this.seenTips.has(lv.introCard)) {
      this.activeTipCard = this.mechanicCards[lv.introCard];
      this.state = 'mechanic_tip';
    } else {
      this.state = 'playing';
    }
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
      label: r.label || null,
      campUsed: i === 0,
      bonusUsed: false,
      moveAmp: r.moveAmp || 0,
      moveSpeed: r.moveSpeed || 0,
      movePhase: i * 1.3,
      crackTimer: 0,
      cracking: false,
      pitonHits: 0,
      landBounce: 0, // visual downward spring dip when player lands on this rock!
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

    this.phase = 'aim_sweep';
    this.player = {
      x: startRock.x,
      y: startRock.y + startRock.h * 0.48,
      offsetX: 0,
      facing: 1,
      scarfPhase: 0,
      landSquash: 0 // brief knee-bend absorption on landing!
    };
    this.impactRings = []; // expanding subtle ice-white shockwave rings on landing & piton strike

    this.activeRope = null;
    this.bar = {
      pos: 0.1, dir: 1, speed: lv.barSpeed,
      greenCenter: 0.5, greenWidth: 0.4, perfectWidth: 0.1,
      frozen: false, result: null, updraftBoosted: false
    };
    this.leap = null;
    this.cameraY = Math.max(0, this.player.y - this.logicalH * 0.24);
    this.particles = [];
    this.toasts = [];
  }

  isInUpdraft(y) {
    if (!this.level.updrafts) return false;
    for (const u of this.level.updrafts) {
      if (y >= u.yMin && y <= u.yMax) return true;
    }
    return false;
  }

  // Draw real illustrated Mountain Atlas image (cover-fit inside x,y,w,h), with procedural fallback while loading
  drawAtlasArtwork(ctx, atlasIdx, x, y, w, h) {
    const entry = this.atlasImages && this.atlasImages[atlasIdx];
    const atlas = this.atlasPeaks[atlasIdx] || this.atlasPeaks[0];
    if (entry && entry.loaded && entry.img.width > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      const imgRatio = entry.img.width / entry.img.height;
      const boxRatio = w / h;
      let dw = w, dh = h, dx = x, dy = y;
      if (boxRatio > imgRatio) {
        dh = w / imgRatio;
        dy = y + (h - dh) * 0.42;
      } else {
        dw = h * imgRatio;
        dx = x + (w - dw) * 0.5;
      }
      ctx.drawImage(entry.img, dx, dy, dw, dh);
      ctx.restore();
    } else {
      this.drawScenicMountainArt(ctx, x, y, w, h, atlas.palette, 0, true);
    }
  }

  getCurrentTier() {
    return this.ropeTiers[this.ropeTierIdx];
  }

  getDynamicRopeWidths(currentLen, tier) {
    const ratio = Math.max(0, Math.min(1, currentLen / 362));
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
        // Ensure active peak theme starts immediately on first user touch!
        const curLv = this.levels[this.currentLevelIdx];
        if (this.hitRect(pt, this.uiRects.muteBtn)) {
          this.sfx.toggleMute();
          return;
        }
        if (this.hitRect(pt, this.uiRects.recommendBtn)) {
          this.showRecommend(true);
          return;
        }
        if (this.hitRect(pt, this.uiRects.startBtn)) {
          this.startStage(this.currentLevelIdx);
          return;
        }
        if (this.hitRect(pt, this.uiRects.prevLvlBtn)) {
          this.currentLevelIdx = (this.currentLevelIdx - 1 + this.levels.length) % this.levels.length;
          this.sfx.setPeakTheme(this.getAudioPeakId(this.levels[this.currentLevelIdx].atlasId));
          return;
        }
        if (this.hitRect(pt, this.uiRects.nextLvlBtn)) {
          this.currentLevelIdx = (this.currentLevelIdx + 1) % this.levels.length;
          this.sfx.setPeakTheme(this.getAudioPeakId(this.levels[this.currentLevelIdx].atlasId));
          return;
        }
        if (this.hitRect(pt, this.uiRects.selectLvlBtn)) {
          this.sfx.setPeakTheme(this.getAudioPeakId(curLv.atlasId));
          this.mapPage = this.currentLevelIdx >= 20 ? 1 : 0;
          this.state = 'level_select';
          return;
        }
        if (this.hitRect(pt, this.uiRects.atlasBtn)) {
          this.sfx.setPeakTheme(this.getAudioPeakId(curLv.atlasId));
          this.atlasPage = 0;
          this.state = 'atlas';
          return;
        }
        this.sfx.setPeakTheme(this.getAudioPeakId(curLv.atlasId));
        return;
      }

      if (this.state === 'mechanic_tip') {
        if (this.activeTipCard) {
          this.seenTips.add(this.activeTipCard.id);
          this.saveSet('cliff_climber_seen_tips_v1', this.seenTips);
        }
        this.activeTipCard = null;
        this.state = 'playing';
        return;
      }

      if (this.state === 'level_select') {
        if (this.hitRect(pt, this.uiRects.closeSubBtn)) {
          this.state = 'title';
          return;
        }
        if (this.uiRects.mapPage0Btn && this.hitRect(pt, this.uiRects.mapPage0Btn)) {
          this.mapPage = 0;
          return;
        }
        if (this.uiRects.mapPage1Btn && this.hitRect(pt, this.uiRects.mapPage1Btn)) {
          this.mapPage = 1;
          return;
        }
        const startIdx = this.mapPage * 20;
        const endIdx = Math.min(this.levels.length, startIdx + 20);
        for (let i = startIdx; i < endIdx; i++) {
          if (this.hitRect(pt, this.uiRects['grid_lvl_' + i])) {
            this.startStage(i);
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
        if (this.uiRects.atlasPage0Btn && this.hitRect(pt, this.uiRects.atlasPage0Btn)) {
          this.atlasPage = 0;
          return;
        }
        if (this.uiRects.atlasPage1Btn && this.hitRect(pt, this.uiRects.atlasPage1Btn)) {
          this.atlasPage = 1;
          return;
        }
        const visible = this.getVisibleAtlasIndices();
        const pageItems = visible.slice(this.atlasPage * 4, this.atlasPage * 4 + 4);
        for (const i of pageItems) {
          if (this.hitRect(pt, this.uiRects['atlas_card_' + i])) {
            this.atlasDetailIdx = i;
            this.sfx.setPeakTheme(this.getAudioPeakId(i));
            this.state = 'atlas_detail';
            return;
          }
        }
        return;
      }

      if (this.state === 'atlas_detail') {
        if (this.uiRects.sharePosterBtn && this.hitRect(pt, this.uiRects.sharePosterBtn)) {
          this.shareAtlasPoster();
          return;
        }
        this.state = 'atlas';
        return;
      }

      if (this.state === 'camp_upgrade') {
        if (ENABLE_REWARDED_ADS && this.uiRects.campAllBtn && this.hitRect(pt, this.uiRects.campAllBtn)) {
          this.showRewardedAd('camp_all_3', () => {
            for (const upg of this.campUpgrades) {
              upg.apply(this);
              this.chosenUpgrades.push(this.L(upg.badge));
            }
            this.trackEvent('camp_pick', { level_id: this.level.id, pick: 'all_3_ad' });
            this.state = 'playing';
            this.phase = 'aim_sweep';
            this.sfx.playUpgrade();
            this.addToast(this.t.toastAllUpgrades, LOGICAL_W / 2, this.logicalH * 0.26);
          });
          return;
        }
        for (let i = 0; i < this.campUpgrades.length; i++) {
          if (this.hitRect(pt, this.uiRects['upg_' + i])) {
            const upg = this.campUpgrades[i];
            upg.apply(this);
            this.chosenUpgrades.push(this.L(upg.badge));
            this.trackEvent('camp_pick', { level_id: this.level.id, pick: upg.id });
            this.state = 'playing';
            this.phase = 'aim_sweep';
            this.sfx.playUpgrade();
            this.addToast(this.t.toastUpgrade(this.L(upg.title)), LOGICAL_W / 2, this.logicalH * 0.26);
            return;
          }
        }
        return;
      }

      if (this.state === 'victory') {
        if (this.hitRect(pt, this.uiRects.nextBtn)) {
          const next = (this.currentLevelIdx + 1) % this.levels.length;
          this.startStage(next);
          return;
        }
        if (this.hitRect(pt, this.uiRects.viewAtlasBtn)) {
          this.atlasDetailIdx = this.level.atlasId;
          this.state = 'atlas_detail';
          return;
        }
        if (this.hitRect(pt, this.uiRects.shareBtn)) {
          this.shareToFriend();
          return;
        }
        if (this.hitRect(pt, this.uiRects.homeBtn)) {
          this.state = 'title';
          return;
        }
        return;
      }

      if (this.state === 'paused_fail') {
        if (ENABLE_REWARDED_ADS && this.uiRects.rescueBtn && this.hitRect(pt, this.uiRects.rescueBtn)) {
          this.showRewardedAd('rescue_revive', () => {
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
            this.addToast(this.t.toastRescued, LOGICAL_W / 2, this.logicalH * 0.28);
          });
          return;
        }
        if (this.hitRect(pt, this.uiRects.campBtn)) {
          this.respawnAtCamp();
          this.state = 'playing';
          return;
        }
        return;
      }

      if (this.hitRect(pt, this.uiRects.backBtn)) {
        this.state = 'title';
        this.sfx.setPeakTheme(this.getAudioPeakId(this.levels[this.currentLevelIdx].atlasId));
        return;
      }
      if (this.hitRect(pt, this.uiRects.muteBtn)) {
        this.sfx.toggleMute();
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
      if (nx * nx + ny * ny <= 1.0) return r;
    }
    return null;
  }

  shootRope() {
    if (this.pitonsLeft <= 0) {
      this.triggerFail(this.t.failNoPitons);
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
    this.sfx.playShoot();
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

    // 3-tier cracked rock logic:
    // - crack1: 1st hit adds 1 fissure (safe, NO countdown!); 2nd hit adds 2nd fissure (starts countdown only once stood on!)
    // - crack2: safe while aiming timing bar; starts countdown once player lands on it!
    // - crack3: hardest tier — starts countdown the moment piton embeds!
    rock.pitonHits = (rock.pitonHits || 0) + 1;
    if (rock.type === 'crack3') {
      rock.cracking = true;
      rock.crackTimer = Math.max(rock.crackTimer, 0.05);
      this.addToast(this.t.toastCrackWarn, LOGICAL_W / 2, this.logicalH * 0.26);
    }

    const distRatio = Math.max(0, Math.min(1, (rp.len - 95) / 258));
    const distGreen = 0.50 - distRatio * 0.36;
    const updraftBoosted = this.isInUpdraft(rock.y);
    let combinedGreen = (rp.tier.baseGreen * 0.55 + distGreen * 0.45) * this.mods.greenBonus;
    if (updraftBoosted) {
      combinedGreen *= 1.24;
      this.addToast(this.t.toastUpdraft, LOGICAL_W / 2, this.logicalH * 0.24);
    }
    rp.greenWidth = Math.max(0.09, Math.min(0.66, combinedGreen));
    rp.updraftBoosted = updraftBoosted;

    this.spawnSparks(rp.x, rp.y, 14);
    this.spawnImpactRing(rp.x, rp.y, 26, this.level.palette.gold);
    this.sfx.playEmbed(rock.type === 'small');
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
      result: null,
      updraftBoosted: !!rp.updraftBoosted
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
        duration: 0.24 + (rp.len / 362) * 0.16,
        isPerfect
      };
      this.spawnSparks(p.x, p.y, 6);
      this.sfx.playLeap(isPerfect, this.combo, this.leap.duration);
      if (isPerfect) {
        this.addToast(this.t.toastPerfect(this.combo), LOGICAL_W / 2, this.logicalH * 0.26);
      }
    } else {
      b.result = 'miss';
      this.combo = 0;
      this.trackEvent('step_miss', { level_id: this.level.id, tier: rp.tier.id, rock_id: rp.hitRock.id });
      this.phase = 'miss_recoil';
      this.spawnSparks((p.x + rp.x) / 2, (p.y + rp.y) / 2, 12);
      this.sfx.playMiss();
      this.leap = {
        fromX: p.x, fromY: p.y,
        toX: p.x + (rp.x - p.x) * 0.26,
        toY: p.y + (rp.y - p.y) * 0.26,
        t: 0, duration: 0.40
      };
      this.addToast(this.t.toastSlip, LOGICAL_W / 2, this.logicalH * 0.28);
    }
  }

  handleCrackedRockBreak(rock) {
    rock.broken = true;
    rock.cracking = false;
    rock.crackTimer = 0;
    rock.respawnTimer = 3.5;
    this.spawnRockShatter(rock.x, rock.y, 16);
    this.sfx.playCrackBreak();

    if (this.activeRope && this.activeRope.hitRock === rock && this.phase === 'timing_bar') {
      this.activeRope = null;
      this.addToast(this.t.toastCrackBreak, LOGICAL_W / 2, this.logicalH * 0.28);
      if (this.pitonsLeft <= 0) this.triggerFail(this.t.failNoPitons);
      else this.phase = 'aim_sweep';
      return;
    }

    if (this.currentRock === rock && (this.phase === 'aim_sweep' || this.phase === 'rope_shoot' || this.phase === 'timing_bar')) {
      this.hearts--;
      this.activeRope = null;
      if (this.hearts <= 0) {
        this.triggerFail(this.t.failCrackHearts);
      } else {
        this.currentRock = this.lastCamp;
        this.player.offsetX = 0;
        this.player.x = this.lastCamp.x;
        this.player.y = this.lastCamp.y + this.lastCamp.h * 0.48;
        this.phase = 'aim_sweep';
        this.addToast(this.t.toastCrackFall, LOGICAL_W / 2, this.logicalH * 0.28);
      }
    }
  }

  triggerFail(reason) {
    this.failReason = reason;
    this.trackEvent('level_fail', { level_id: this.level.id, reason, jumps: this.totalJumps });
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

  spawnImpactRing(x, y, maxR, color) {
    this.impactRings.push({ x, y, r: 4, maxR: maxR || 34, life: 0.28, maxLife: 0.28, color: color || this.level.palette.ice });
  }

  spawnLandingDust(x, y) {
    const pal = this.level.palette;
    for (let i = 0; i < 12; i++) {
      // Fan stone chips & dust cleanly outward left & right along the rock surface!
      const dir = i % 2 === 0 ? 1 : -1;
      const vx = dir * (45 + Math.random() * 105);
      const vy = 22 + Math.random() * 68;
      this.particles.push({
        x: x + dir * (4 + Math.random() * 8),
        y: y - 2,
        vx, vy,
        r: 2.0 + Math.random() * 2.8,
        life: 0.34 + Math.random() * 0.22,
        maxLife: 0.56,
        color: i % 3 === 0 ? pal.ice : pal.rockLight
      });
    }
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
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + 40,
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
    for (let i = this.impactRings.length - 1; i >= 0; i--) {
      const ir = this.impactRings[i];
      ir.life -= dt;
      ir.r = ir.maxR * (1 - Math.max(0, ir.life / ir.maxLife));
      if (ir.life <= 0) this.impactRings.splice(i, 1);
    }

    if (this.state !== 'playing') return;

    for (const r of this.rocks) {
      if (r.landBounce > 0) {
        r.landBounce = Math.max(0, r.landBounce - dt * 5.2);
      }
      if (r.type === 'moving') {
        r.x = Math.max(54, Math.min(LOGICAL_W - 54, r.baseX + Math.sin(this.time * r.moveSpeed + r.movePhase) * r.moveAmp));
      }
      if (r.broken) {
        r.respawnTimer -= dt;
        if (r.respawnTimer <= 0) {
          r.broken = false;
          r.cracking = false;
          r.crackTimer = 0;
          r.pitonHits = 0;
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
    if (p.landSquash > 0) p.landSquash = Math.max(0, p.landSquash - dt * 5.5);

    if (this.currentRock && this.phase !== 'leaping' && this.phase !== 'miss_recoil') {
      const dip = Math.sin(this.currentRock.landBounce * Math.PI) * 6.5;
      p.x = this.currentRock.x + p.offsetX;
      p.y = this.currentRock.y + this.currentRock.h * 0.48 - dip;
    }

    if (this.activeRope && this.activeRope.embedded && this.activeRope.hitRock) {
      const hr = this.activeRope.hitRock;
      this.activeRope.x = hr.x + this.activeRope.offsetX;
      this.activeRope.landX = this.activeRope.x;
    }

    if (this.phase === 'aim_sweep') {
      this.sweepAngle += this.sweepDir * this.level.sweepSpeed * dt;
      if (this.sweepAngle >= SWEEP_MAX_ANGLE) { this.sweepAngle = SWEEP_MAX_ANGLE; this.sweepDir = -1; }
      else if (this.sweepAngle <= -SWEEP_MAX_ANGLE) { this.sweepAngle = -SWEEP_MAX_ANGLE; this.sweepDir = 1; }
      if (Math.abs(this.sweepAngle) > 0.08) p.facing = this.sweepAngle >= 0 ? 1 : -1;
    }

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
        this.addToast(this.t.toastMissRope, LOGICAL_W / 2, this.logicalH * 0.28);
      }
    }

    if (this.phase === 'rope_retract' && this.activeRope) {
      const rp = this.activeRope;
      rp.len -= ROPE_SHOOT_SPEED * 1.25 * dt;
      if (rp.len <= 10) {
        this.activeRope = null;
        if (this.pitonsLeft <= 0) this.triggerFail(this.t.failNoPitons);
        else this.phase = 'aim_sweep';
      } else {
        rp.x = rp.originX + rp.dx * rp.len;
        rp.y = rp.originY + rp.dy * rp.len;
      }
    }

    if (this.activeRope) {
      if (this.activeRope.twang > 0) this.activeRope.twang = Math.max(0, this.activeRope.twang - dt * 3.2);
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

    if (this.phase === 'timing_bar' && !this.bar.frozen) {
      this.bar.pos += this.bar.dir * this.bar.speed * dt;
      if (this.bar.pos >= 1) { this.bar.pos = 1; this.bar.dir = -1; }
      else if (this.bar.pos <= 0) { this.bar.pos = 0; this.bar.dir = 1; }
    }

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
        // Tactile landing impact: rock spring dip + climber knee-bend squash + lateral stone dust + shock ring + boot-on-stone sound!
        landedRock.landBounce = 1.0;
        p.landSquash = 1.0;
        this.spawnLandingDust(p.x, p.y);
        this.spawnImpactRing(p.x, p.y - 2, lp.isPerfect ? 44 : 32, lp.isPerfect ? this.level.palette.gold : this.level.palette.ice);
        this.sfx.playLand(landedRock.type === 'small' && !landedRock.bonusUsed);
        if (lp.isPerfect) this.spawnSparks(p.x, p.y, 12);

        this.activeRope = null;
        this.leap = null;

        if (landedRock.type === 'crack2' || landedRock.type === 'crack3' || (landedRock.type === 'crack1' && landedRock.pitonHits >= 2)) {
          landedRock.cracking = true;
          this.addToast(this.t.toastCrackWarn, LOGICAL_W / 2, this.logicalH * 0.28);
        }
        if (landedRock.type === 'small' && !landedRock.bonusUsed) {
          landedRock.bonusUsed = true;
          this.pitonsLeft += 1;
          this.addToast(this.t.toastSmallBonus, LOGICAL_W / 2, this.logicalH * 0.24);
        }

        if (landedRock.type === 'summit') {
          const atlas = this.atlasPeaks[this.level.atlasId];
          const prevCount = atlas ? this.getAtlasFragmentCount(atlas) : 0;
          this.clearedLevels.add(this.level.id);
          this.saveSet('cliff_climber_cleared_v1', this.clearedLevels);
          const newCount = atlas ? this.getAtlasFragmentCount(atlas) : 0;
          this.justCompletedAtlas = (newCount >= 5 && prevCount < 5);
          this.trackEvent('level_win', { level_id: this.level.id, jumps: this.totalJumps });
          this.state = 'victory';
          this.sfx.playVictory();
          this.spawnSparks(landedRock.x, landedRock.y + 45, 36);
          if (this.justCompletedAtlas && !this.hasRecommended && !this.recommendPromptedThisSession) {
            this.recommendPromptedThisSession = true;
            setTimeout(() => {
              if (this.state === 'victory') this.showRecommend(false);
            }, 900);
          }
        } else if (landedRock.type === 'camp' && !landedRock.campUsed) {
          landedRock.campUsed = true;
          this.lastCamp = landedRock;
          this.state = 'camp_upgrade';
        } else if (this.pitonsLeft <= 0) {
          this.triggerFail(this.t.failNoPitons);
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

    if (this.phase === 'miss_recoil' && this.leap) {
      const lp = this.leap;
      lp.t += dt / lp.duration;
      if (lp.t >= 1) {
        p.x = this.currentRock.x + p.offsetX;
        p.y = this.currentRock.y + this.currentRock.h * 0.48;
        this.hearts--;
        this.activeRope = null;
        this.leap = null;
        if (this.hearts <= 0) this.triggerFail(this.t.failNoHearts);
        else if (this.pitonsLeft <= 0) this.triggerFail(this.t.failNoPitons);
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
    this.syncGameClubButton();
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
      if (this.state === 'mechanic_tip') this.renderMechanicTipModal(ctx);
      if (this.state === 'camp_upgrade') this.renderCampUpgradeModal(ctx);
      if (this.state === 'paused_fail') this.renderFailModal(ctx);
      if (this.state === 'victory') this.renderVictoryModal(ctx);
    }

    ctx.restore();
  }

  renderTitle(ctx) {
    const W = LOGICAL_W, H = this.logicalH;

    if (this.coverLoaded) {
      const imgRatio = this.coverImg.width / this.coverImg.height;
      const scrRatio = W / H;
      let dw = W, dh = H, dx = 0, dy = 0;
      if (scrRatio > imgRatio) { dh = W / imgRatio; dy = (H - dh) * 0.16; }
      else { dw = H * imgRatio; dx = (W - dw) * 0.5; }
      ctx.drawImage(this.coverImg, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = '#94D8B0';
      ctx.fillRect(0, 0, W, H);
    }

    // Explicitly set centered alignment for all homepage UI cards & buttons
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // Minimalist mute toggle button at top-left safe area on homepage
    this.uiRects.muteBtn = { x: 16, y: this.safeTopY, w: 36, h: 32 };
    this.drawRoundRect(ctx, 16, this.safeTopY, 36, 32, 9, 'rgba(8, 23, 61, 0.56)', 'rgba(234, 251, 242, 0.4)', 1.2);
    ctx.fillStyle = this.sfx.muted ? 'rgba(234, 251, 242, 0.45)' : '#EAFBF2';
    ctx.font = '15px sans-serif';
    ctx.fillText(this.sfx.muted ? '×' : '♪', 34, this.safeTopY + 21);

    // Fixed homepage entry for WeChat Official Recommend Component (right next to Game Club button)
    this.uiRects.recommendBtn = { x: 142, y: this.safeTopY, w: 54, h: 32 };
    this.drawRoundRect(ctx, 142, this.safeTopY, 54, 32, 9, 'rgba(8, 23, 61, 0.78)', 'rgba(234, 251, 242, 0.45)', 1.1);
    ctx.fillStyle = '#EAFBF2';
    ctx.font = 'bold 12px "PingFang SC", sans-serif';
    ctx.fillText(this.t.recommendBtn, 169, this.safeTopY + 20);

    // Stage Selector Card
    const lv = this.levels[this.currentLevelIdx];
    const cardW = 316, cardH = 66;
    const cardX = (W - cardW) / 2, cardY = H - 238;
    this.drawRoundRect(ctx, cardX, cardY, cardW, cardH, 14, 'rgba(8, 23, 61, 0.78)', 'rgba(234, 251, 242, 0.4)', 1.2);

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
    ctx.fillText(this.t.levelTitle(lv.id, this.L(lv.name)), W / 2, cardY + 29);

    ctx.fillStyle = isCleared ? '#94D8B0' : '#BCE8D4';
    ctx.font = '11.5px "PingFang SC", sans-serif';
    const atlas = this.atlasPeaks[lv.atlasId];
    const fragStatus = isCleared ? this.t.fragCleared : (lv.isBoss ? this.t.fragBoss : this.t.fragProgress(lv.fragIdx + 1));
    ctx.fillText(`${this.L(atlas.shortName)} · ${fragStatus}（${this.t.tapSelect}）`, W / 2, cardY + 50);

    // Primary CTA
    const btnW = 248, btnH = 52;
    const btnX = (W - btnW) / 2, btnY = H - 154;
    this.uiRects.startBtn = { x: btnX, y: btnY, w: btnW, h: btnH };
    this.drawRoundRect(ctx, btnX, btnY, btnW, btnH, 14, '#08173D', '#EAFBF2', 1.8);
    ctx.fillStyle = '#EAFBF2';
    ctx.font = 'bold 18px "PingFang SC", sans-serif';
    ctx.fillText(this.t.startBtn, W / 2, btnY + 32);

    // Secondary CTA: Peak Atlas
    const atlW = 248, atlH = 42;
    const atlX = (W - atlW) / 2, atlY = H - 90;
    this.uiRects.atlasBtn = { x: atlX, y: atlY, w: atlW, h: atlH };
    this.drawRoundRect(ctx, atlX, atlY, atlW, atlH, 12, 'rgba(8, 23, 61, 0.56)', 'rgba(234, 251, 242, 0.45)', 1.2);
    ctx.fillStyle = '#F2D06B';
    ctx.font = '500 14px "PingFang SC", sans-serif';
    ctx.fillText(this.t.atlasBtn(this.getCompletedAtlasCount(), this.atlasPeaks.length), W / 2, atlY + 26);
  }

  // First-time Mechanic Explanation Card with crisp mini diagram!
  renderMechanicTipModal(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const card = this.activeTipCard;
    if (!card) return;
    const pal = this.level.palette;

    ctx.fillStyle = 'rgba(6, 16, 40, 0.72)';
    ctx.fillRect(0, 0, W, H);

    const mw = 324, mh = 292;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 18, 'rgba(8, 23, 61, 0.96)', pal.gold, 1.8);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.gold;
    ctx.font = 'bold 19px "PingFang SC", sans-serif';
    ctx.fillText(this.L(card.title), W / 2, my + 40);

    // Mini schematic illustration box
    const boxX = mx + 26, boxY = my + 58, boxW = mw - 52, boxH = 88;
    this.drawRoundRect(ctx, boxX, boxY, boxW, boxH, 10, 'rgba(23, 55, 117, 0.45)', 'rgba(234, 251, 242, 0.28)', 1);

    const cx = W / 2, cy = boxY + boxH / 2;
    if (card.icon === 'basic') {
      // Sweeping rope + green timing bar icon
      this.drawTaperedRope(ctx, cx - 70, cy + 20, cx - 10, cy - 22, 4, 5, 0, pal.ice, 0.95, 0);
      this.drawDiamondPiton(ctx, cx - 10, cy - 22, 6, pal.gold);
      this.drawRoundRect(ctx, cx + 16, cy - 8, 92, 16, 8, 'rgba(234,251,242,0.2)', pal.ice, 1);
      ctx.fillStyle = '#5EB096';
      ctx.fillRect(cx + 42, cy - 7, 40, 14);
      ctx.fillStyle = pal.ice;
      ctx.fillRect(cx + 60, cy - 11, 4, 22);
    } else if (card.icon === 'long_rope') {
      this.drawTaperedRope(ctx, cx - 95, cy + 16, cx + 90, cy - 18, 1.4, 3.2, 1.8, '#F7C6A3', 1, 0.8);
      this.drawDiamondPiton(ctx, cx + 90, cy - 18, 6, pal.gold);
    } else if (card.icon === 'crack') {
      ctx.fillStyle = pal.rockDark;
      ctx.fillRect(cx - 38, cy - 18, 76, 36);
      ctx.strokeStyle = pal.danger;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 18); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx - 8, cy + 18);
      ctx.stroke();
    } else if (card.icon === 'moving') {
      ctx.fillStyle = pal.rockDark;
      ctx.fillRect(cx - 34, cy - 16, 68, 32);
      ctx.strokeStyle = pal.ice;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 7); ctx.lineTo(cx - 56, cy); ctx.lineTo(cx - 46, cy + 7);
      ctx.moveTo(cx + 46, cy - 7); ctx.lineTo(cx + 56, cy); ctx.lineTo(cx + 46, cy + 7);
      ctx.stroke();
    } else if (card.icon === 'updraft') {
      ctx.strokeStyle = pal.updraft || pal.gold;
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 26, cy + 26);
        ctx.quadraticCurveTo(cx + i * 26 + 8, cy, cx + i * 26, cy - 26);
        ctx.stroke();
      }
    } else if (card.icon === 'frost') {
      ctx.fillStyle = pal.ice;
      for (let i = -2; i <= 2; i++) {
        this.drawDiamondPiton(ctx, cx + i * 28, cy + (i % 2) * 14 - 4, 4.5, pal.ice);
      }
    }

    // Two-line crisp description
    const lines = this.L(card.desc).split('\n');
    ctx.fillStyle = pal.ice;
    ctx.font = '13px "PingFang SC", sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, my + 174 + idx * 24);
    });

    // Dismiss button
    this.drawRoundRect(ctx, mx + 36, my + mh - 62, mw - 72, 42, 12, '#5EB096', pal.ice, 1.4);
    ctx.fillStyle = '#08173D';
    ctx.font = 'bold 15px "PingFang SC", sans-serif';
    ctx.fillText(this.t.gotItBtn, W / 2, my + mh - 36);
  }

  // Minimalist Vertical Expedition Unlock Map (Mount Tai -> Mount Hua -> Matterhorn -> Everest!)
  renderLevelSelectModal(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    ctx.fillStyle = '#071430';
    ctx.fillRect(0, 0, W, H);

    // Subtle background Yume ridgeline silhouette for the map screen
    this.drawScenicMountainArt(ctx, 0, 0, W, H, this.atlasPeaks[0].palette, 0, false);
    ctx.fillStyle = 'rgba(7, 20, 48, 0.84)';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = 'bold 19px "PingFang SC", sans-serif';
    ctx.fillText(this.t.selectHeader, W / 2, this.safeTopY + 14);

    // 2-page switcher for 8 world peaks (40 stages): Page 0 = Lv 1-20, Page 1 = Lv 21-40
    const tabY = this.safeTopY + 26;
    const tabW = 162, tabH = 30, tabGap = 12;
    const tabX0 = (W - (tabW * 2 + tabGap)) / 2;
    this.uiRects.mapPage0Btn = { x: tabX0, y: tabY, w: tabW, h: tabH };
    this.uiRects.mapPage1Btn = { x: tabX0 + tabW + tabGap, y: tabY, w: tabW, h: tabH };

    this.drawRoundRect(ctx, tabX0, tabY, tabW, tabH, 10, this.mapPage === 0 ? '#5EB096' : 'rgba(8,23,61,0.75)', this.mapPage === 0 ? '#EAFBF2' : 'rgba(234,251,242,0.3)', 1.2);
    ctx.fillStyle = this.mapPage === 0 ? '#08173D' : '#EAFBF2';
    ctx.font = 'bold 12.5px "PingFang SC", sans-serif';
    ctx.fillText(this.t.mapPage1, tabX0 + tabW / 2, tabY + 20);

    this.drawRoundRect(ctx, tabX0 + tabW + tabGap, tabY, tabW, tabH, 10, this.mapPage === 1 ? '#F2D06B' : 'rgba(8,23,61,0.75)', this.mapPage === 1 ? '#FFF3D1' : 'rgba(234,251,242,0.3)', 1.2);
    ctx.fillStyle = this.mapPage === 1 ? '#08173D' : '#EAFBF2';
    ctx.fillText(this.t.mapPage2, tabX0 + tabW + tabGap + tabW / 2, tabY + 20);

    const startCh = this.mapPage * 4;
    const endCh = Math.min(this.atlasPeaks.length, startCh + 4);
    const count = endCh - startCh;
    const topStart = tabY + tabH + 12;
    const botEnd = H - 70;
    const availH = Math.max(320, botEnd - topStart);
    const gapY = 12;
    const cardH = Math.min(124, Math.floor((availH - gapY * (count - 1)) / count));
    const totalStackH = count * cardH + (count - 1) * gapY;
    const stackTop = topStart + Math.floor((availH - totalStackH) / 2);

    const nodePositions = [];
    for (let localIdx = 0; localIdx < count; localIdx++) {
      const rowFromTop = (count - 1) - localIdx;
      const cy = stackTop + rowFromTop * (cardH + gapY) + cardH / 2;
      const cx = (localIdx % 2 === 0) ? 108 : 282;
      nodePositions.push({ cx, cy });
    }

    // Dotted expedition path connecting peaks on this page
    ctx.save();
    ctx.strokeStyle = 'rgba(234, 251, 242, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(nodePositions[0].cx, nodePositions[0].cy);
    for (let i = 1; i < nodePositions.length; i++) {
      const prev = nodePositions[i - 1];
      const curr = nodePositions[i];
      ctx.quadraticCurveTo(W / 2, (prev.cy + curr.cy) / 2, curr.cx, curr.cy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const cardW = 344;
    const cellW = 58, gapX = 7;
    const headerH = 40;
    const cellH = Math.max(44, Math.min(54, cardH - headerH - 12));
    for (let localIdx = 0; localIdx < count; localIdx++) {
      const ch = startCh + localIdx;
      const atlas = this.atlasPeaks[ch];
      const pos = nodePositions[localIdx];
      const cx = (W - cardW) / 2;
      const cy = pos.cy - cardH / 2;
      const frags = this.getAtlasFragmentCount(atlas);
      const isDone = frags >= 5;

      this.drawRoundRect(
        ctx, cx, cy, cardW, cardH, 13,
        'rgba(8, 23, 61, 0.90)',
        isDone ? '#F2D06B' : atlas.palette.sky,
        isDone ? 2 : 1.2
      );

      this.drawDiamondPiton(ctx, cx + 20, cy + headerH * 0.54, 7, isDone ? '#F2D06B' : atlas.palette.sky);

      ctx.textAlign = 'left';
      ctx.fillStyle = isDone ? '#F2D06B' : '#EAFBF2';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(`${this.L(atlas.shortName)} · ${atlas.elevation}${this.t.meterUnit}`, cx + 34, cy + headerH * 0.66);

      ctx.textAlign = 'right';
      ctx.fillStyle = atlas.palette.sky;
      ctx.font = '11px "PingFang SC", sans-serif';
      ctx.fillText(`${this.L(atlas.region)} · ${this.t.fragCount(frags)}`, cx + cardW - 12, cy + headerH * 0.64);

      const rowStartX = cx + (cardW - (5 * cellW + 4 * gapX)) / 2;
      const rowY = cy + headerH + 5;
      for (let k = 0; k < 5; k++) {
        const idx = ch * 5 + k;
        const lv = this.levels[idx];
        if (!lv) continue;
        const rx = rowStartX + k * (cellW + gapX);
        this.uiRects['grid_lvl_' + idx] = { x: rx, y: rowY, w: cellW, h: cellH };

        const cleared = this.clearedLevels.has(lv.id);
        const bg = lv.isBoss
          ? (cleared ? '#F2D06B' : 'rgba(242, 208, 107, 0.22)')
          : (cleared ? '#5EB096' : 'rgba(234, 251, 242, 0.10)');
        this.drawRoundRect(ctx, rx, rowY, cellW, cellH, 8, bg, lv.isBoss ? '#F2D06B' : 'rgba(234,251,242,0.32)', lv.isBoss ? 1.4 : 1);

        ctx.textAlign = 'center';
        ctx.fillStyle = cleared ? '#08173D' : '#EAFBF2';
        ctx.font = 'bold 14.5px sans-serif';
        ctx.fillText(`${lv.id}`, rx + cellW / 2, rowY + cellH * 0.48);

        ctx.font = '9.5px "PingFang SC", sans-serif';
        ctx.fillText(lv.isBoss ? this.t.bossTag : (cleared ? this.t.clearedTag : this.t.fragTag), rx + cellW / 2, rowY + cellH * 0.82);
      }
    }

    // Close button at bottom
    this.uiRects.closeSubBtn = { x: W / 2 - 70, y: H - 62, w: 140, h: 40 };
    this.drawRoundRect(ctx, W / 2 - 70, H - 62, 140, 40, 12, 'rgba(234,251,242,0.14)', '#EAFBF2', 1.3);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = '14px "PingFang SC", sans-serif';
    ctx.fillText(this.t.backHome, W / 2, H - 37);
  }

  drawScenicMountainArt(ctx, x, y, w, h, pal, cameraOffset, isBoss) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const skyGrad = ctx.createLinearGradient(x, y, x, y + h);
    skyGrad.addColorStop(0, pal.sky);
    skyGrad.addColorStop(1, pal.sky2 || pal.sky);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = pal.sun || pal.ice;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(x + w * 0.76, y + h * 0.22, Math.min(w, h) * (isBoss ? 0.14 : 0.10), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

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

  renderAtlasGallery(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    ctx.fillStyle = '#071430';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(this.t.atlasHeader, W / 2, this.safeTopY + 18);

    ctx.fillStyle = '#94D8B0';
    ctx.font = '12px "PingFang SC", sans-serif';
    ctx.fillText(this.t.atlasSub, W / 2, this.safeTopY + 42);

    const visible = this.getVisibleAtlasIndices();
    const hiddenCount = this.atlasPeaks.length - visible.length;
    const hasSecondPage = visible.length > 4;
    if (!hasSecondPage) this.atlasPage = 0;

    let startY = this.safeTopY + 56;
    if (hasSecondPage) {
      const tabY = this.safeTopY + 54;
      const tabW = 140, tabH = 28, tabGap = 12;
      const tabX0 = (W - (tabW * 2 + tabGap)) / 2;
      this.uiRects.atlasPage0Btn = { x: tabX0, y: tabY, w: tabW, h: tabH };
      this.uiRects.atlasPage1Btn = { x: tabX0 + tabW + tabGap, y: tabY, w: tabW, h: tabH };

      this.drawRoundRect(ctx, tabX0, tabY, tabW, tabH, 9, this.atlasPage === 0 ? '#5EB096' : 'rgba(8,23,61,0.75)', this.atlasPage === 0 ? '#EAFBF2' : 'rgba(234,251,242,0.3)', 1.1);
      ctx.fillStyle = this.atlasPage === 0 ? '#08173D' : '#EAFBF2';
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.fillText(this.t.atlasPage1, tabX0 + tabW / 2, tabY + 18);

      this.drawRoundRect(ctx, tabX0 + tabW + tabGap, tabY, tabW, tabH, 9, this.atlasPage === 1 ? '#F2D06B' : 'rgba(8,23,61,0.75)', this.atlasPage === 1 ? '#FFF3D1' : 'rgba(234,251,242,0.3)', 1.1);
      ctx.fillStyle = this.atlasPage === 1 ? '#08173D' : '#EAFBF2';
      ctx.fillText(this.t.atlasPage2, tabX0 + tabW + tabGap + tabW / 2, tabY + 18);

      startY = tabY + tabH + 12;
    } else {
      this.uiRects.atlasPage0Btn = null;
      this.uiRects.atlasPage1Btn = null;
    }

    const pageItems = visible.slice(this.atlasPage * 4, this.atlasPage * 4 + 4);
    const cardW = 344;
    const bottomReserve = hiddenCount > 0 ? 96 : 74;
    const availH = Math.max(300, H - bottomReserve - startY);
    const gap = 14;
    const cardH = Math.min(132, Math.floor((availH - gap * (Math.max(1, pageItems.length) - 1)) / Math.max(1, pageItems.length)));

    for (let idx = 0; idx < pageItems.length; idx++) {
      const i = pageItems[idx];
      const a = this.atlasPeaks[i];
      const cx = (W - cardW) / 2;
      const cy = startY + idx * (cardH + gap);
      this.uiRects['atlas_card_' + i] = { x: cx, y: cy, w: cardW, h: cardH };

      const frags = this.getAtlasFragmentCount(a);
      const isComplete = frags >= 5;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, cardH, 14);
      ctx.clip();

      // Real high-res mountain illustration (distinct from gameplay backdrop!)
      this.drawAtlasArtwork(ctx, i, cx, cy, cardW, cardH);

      const fragW = cardW / 5;
      for (let f = 0; f < 5; f++) {
        const hasFrag = this.clearedLevels.has(a.unlockedByLevels[f]);
        if (!hasFrag) {
          ctx.fillStyle = 'rgba(6, 14, 38, 0.86)';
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

      ctx.fillStyle = 'rgba(6, 14, 38, 0.68)';
      ctx.fillRect(cx, cy + cardH - 34, cardW, 34);
      ctx.restore();

      this.drawRoundRect(
        ctx, cx, cy, cardW, cardH, 12, 'transparent',
        isComplete ? '#F2D06B' : 'rgba(234, 251, 242, 0.35)',
        isComplete ? 2.2 : 1.2
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = isComplete ? '#F2D06B' : '#EAFBF2';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(this.L(a.name), cx + 14, cy + cardH - 12);

      ctx.textAlign = 'right';
      ctx.fillStyle = isComplete ? '#F2D06B' : (a.available ? '#94D8B0' : '#8BA4B5');
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.fillText(
        isComplete ? this.t.atlasComplete : (a.available ? this.t.fragCount(frags) : this.t.comingSoon),
        cx + cardW - 14, cy + cardH - 12
      );
    }

    if (hiddenCount > 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(188, 232, 212, 0.65)';
      ctx.font = '12px "PingFang SC", sans-serif';
      ctx.fillText(this.t.hiddenPeaksHint(hiddenCount), W / 2, H - 76);
    }

    this.uiRects.closeSubBtn = { x: W / 2 - 70, y: H - 64, w: 140, h: 40 };
    this.drawRoundRect(ctx, W / 2 - 70, H - 64, 140, 40, 12, 'rgba(234, 251, 242, 0.14)', '#EAFBF2', 1.4);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#EAFBF2';
    ctx.font = '14px "PingFang SC", sans-serif';
    ctx.fillText(this.t.backHome, W / 2, H - 39);
  }

  renderAtlasDetail(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const a = this.atlasPeaks[this.atlasDetailIdx] || this.atlasPeaks[0];
    const frags = this.getAtlasFragmentCount(a);
    const isComplete = frags >= 5;

    this.drawAtlasArtwork(ctx, this.atlasDetailIdx, 0, 0, W, H);

    if (!isComplete) {
      const fw = W / 5;
      for (let f = 0; f < 5; f++) {
        if (!this.clearedLevels.has(a.unlockedByLevels[f])) {
          ctx.fillStyle = 'rgba(6, 14, 38, 0.86)';
          ctx.fillRect(f * fw, 0, fw + 0.5, H);
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(234, 251, 242, 0.48)';
          ctx.font = '12px "PingFang SC", sans-serif';
          ctx.fillText(this.t.stageNum(a.unlockedByLevels[f]), f * fw + fw / 2, H * 0.5);
        }
      }
    }

    if (isComplete) {
      const clearedCount = this.clearedLevels ? this.clearedLevels.size : 0;

      // Dark bottom gradient for readable achievement poster preview
      const grad = ctx.createLinearGradient(0, H - 300, 0, H);
      grad.addColorStop(0, 'rgba(8, 23, 61, 0)');
      grad.addColorStop(0.45, 'rgba(8, 23, 61, 0.72)');
      grad.addColorStop(1, 'rgba(8, 23, 61, 0.96)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, H - 300, W, 300);

      // Top golden pill badge (below safeTopY)
      const pillW = 200, pillH = 30, pillX = (W - pillW) / 2, pillY = this.safeTopY + 4;
      this.drawRoundRect(ctx, pillX, pillY, pillW, pillH, 15, 'rgba(8, 23, 61, 0.76)', 'rgba(242, 208, 107, 0.85)', 1.3);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#F2D06B';
      ctx.font = 'bold 13px "PingFang SC", sans-serif';
      ctx.fillText(`◆ ${this.t.posterTopTag} ◆`, W / 2, pillY + 20);

      // Achievement + QR preview card
      const cardX = 18, cardW = W - 36, cardH = 132, cardY = H - cardH - 76;
      this.drawRoundRect(ctx, cardX, cardY, cardW, cardH, 14, 'rgba(10, 28, 68, 0.90)', 'rgba(242, 208, 107, 0.72)', 1.5);

      const lx = cardX + 14;
      this.drawRoundRect(ctx, lx, cardY + 14, 50, 20, 5, '#F2D06B', 'transparent', 0);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#08173D';
      ctx.font = 'bold 11px "PingFang SC", sans-serif';
      ctx.fillText(this.t.posterBadge, lx + 25, cardY + 28);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#94D8B0';
      ctx.font = 'bold 11px "PingFang SC", sans-serif';
      ctx.fillText(`${a.elevation}${this.t.meterUnit} · ${this.L(a.region)}`, lx + 58, cardY + 28);

      ctx.fillStyle = '#EAFBF2';
      ctx.font = 'bold 20px "PingFang SC", sans-serif';
      ctx.fillText(this.t.posterHeadline(this.L(a.shortName)), lx, cardY + 62);

      ctx.fillStyle = '#BCE8D4';
      ctx.font = '11px "PingFang SC", sans-serif';
      ctx.fillText(this.t.posterSub(this.L(a.name), clearedCount, this.levels.length), lx, cardY + 86);

      ctx.fillStyle = 'rgba(234, 251, 242, 0.72)';
      ctx.font = '10px "PingFang SC", sans-serif';
      ctx.fillText(this.t.posterScanTip, lx, cardY + 112);

      const qrBox = 98;
      const qrX = cardX + cardW - qrBox - 12;
      const qrY = cardY + (cardH - qrBox) / 2;
      this.drawRoundRect(ctx, qrX, qrY, qrBox, qrBox, 10, '#FFFFFF', 'transparent', 0);
      if (this.qrLoaded && this.qrImg) {
        ctx.drawImage(this.qrImg, qrX + 5, qrY + 5, qrBox - 10, qrBox - 10);
      }

      // Action row below poster card: Share Poster + Back
      const btnY = H - 58;
      this.uiRects.sharePosterBtn = { x: 18, y: btnY, w: W - 146, h: 38 };
      this.drawRoundRect(ctx, 18, btnY, W - 146, 38, 11, '#F2D06B', '#FFF3D1', 1.3);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#08173D';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(this.t.sharePosterBtn, 18 + (W - 146) / 2, btnY + 24);

      this.drawRoundRect(ctx, W - 118, btnY, 100, 38, 11, 'rgba(8, 23, 61, 0.82)', 'rgba(234, 251, 242, 0.45)', 1.2);
      ctx.fillStyle = '#EAFBF2';
      ctx.font = '13px "PingFang SC", sans-serif';
      ctx.fillText(this.t.backAtlasBtn, W - 68, btnY + 24);
    } else {
      const boxH = 86;
      const boxY = H - boxH - 34;
      this.drawRoundRect(ctx, 24, boxY, W - 48, boxH, 14, 'rgba(6, 14, 38, 0.84)', '#EAFBF2', 1.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EAFBF2';
      ctx.font = 'bold 18px "PingFang SC", sans-serif';
      ctx.fillText(this.L(a.name), W / 2, boxY + 34);
      ctx.fillStyle = '#BCE8D4';
      ctx.font = '12.5px "PingFang SC", sans-serif';
      ctx.fillText(this.t.detailLock(frags, a.unlockedByLevels[4]), W / 2, boxY + 62);
      this.uiRects.sharePosterBtn = null;
    }
  }

  renderWorld(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;

    this.drawScenicMountainArt(ctx, 0, 0, W, H, pal, this.cameraY, this.level.isBoss);

    // Alpine / Himalayan gentle geometric snowfall!
    if (this.level.snow) {
      ctx.save();
      ctx.fillStyle = pal.ice;
      for (const sf of this.snowflakes) {
        const sx = ((sf.x + this.time * sf.vx) % W + W) % W;
        const sy = ((sf.y + this.time * sf.vy) % H + H) % H;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(sx, sy, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Chapter 2 Volcano Rising Updraft Zones!
    if (this.level.updrafts && this.level.updrafts.length > 0) {
      for (const u of this.level.updrafts) {
        const yTop = this.worldToScreenY(u.yMax);
        const yBot = this.worldToScreenY(u.yMin);
        if (yBot < 0 || yTop > H) continue;
        ctx.save();
        const grad = ctx.createLinearGradient(0, yBot, 0, yTop);
        grad.addColorStop(0, 'rgba(255, 224, 163, 0.04)');
        grad.addColorStop(0.5, 'rgba(255, 224, 163, 0.16)');
        grad.addColorStop(1, 'rgba(255, 224, 163, 0.04)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, yTop, W, yBot - yTop);

        ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
        ctx.lineWidth = 1.4;
        const zoneH = Math.max(40, yBot - yTop);
        for (let i = 0; i < 7; i++) {
          const sx = 34 + i * 54;
          const phase = ((this.time * 75 + i * 47) % zoneH);
          const sy = yBot - phase;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + 7, sy - 16, sx, sy - 34);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    const summit = this.rocks[this.rocks.length - 1];
    const sumY = this.worldToScreenY(summit.y);
    if (sumY > -220 && sumY < H + 200) {
      this.drawSummitMarker(ctx, summit.x, sumY - summit.h * 0.48, pal);
    }

    const p = this.player;
    const py = this.worldToScreenY(p.y);
    let highlightedRock = null;
    if (this.phase === 'aim_sweep') {
      const hitInfo = this.raycastRock(p.x, p.y + 14, this.sweepAngle, this.getCurrentTier().maxLen);
      if (hitInfo) highlightedRock = hitInfo.rock;
    }

    for (const r of this.rocks) {
      if (r.broken) continue;
      const sy = this.worldToScreenY(r.y);
      if (sy < -140 || sy > H + 160) continue;
      this.drawYumeRock(ctx, r, sy, r === highlightedRock, pal);
    }

    for (const pt of this.placedPitons) {
      const sy = this.worldToScreenY(pt.y);
      if (sy < -40 || sy > H + 40) continue;
      this.drawDiamondPiton(ctx, pt.x, sy, 4, pal.iceMuted);
    }

    if (this.phase === 'aim_sweep') {
      this.drawAutoSweepGuide(ctx, p.x, py - 14, pal);
    }

    if (this.activeRope && this.phase !== 'miss_recoil') {
      this.drawActiveRope(ctx, p.x, py - 14, this.activeRope, pal);
    }

    this.drawAthleticClimber(ctx, p.x, py, p, pal);

    // Crisp expanding landing & piton impact rings
    for (const ir of this.impactRings) {
      const sy = this.worldToScreenY(ir.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, ir.life / ir.maxLife) * 0.75;
      ctx.strokeStyle = ir.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(ir.x, sy, ir.r, ir.r * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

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
    const shake = r.cracking ? Math.sin(this.time * 65) * (1.5 + (r.crackTimer / CRACK_LIMIT) * 3.5) : 0;
    const bounceY = r.landBounce > 0 ? Math.sin(r.landBounce * Math.PI) * 6.5 : 0;
    const x = r.x + shake;
    sy = sy + bounceY;
    const hw = r.w / 2, hh = r.h / 2;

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

    ctx.fillStyle = pal.rockDark;
    ctx.beginPath();
    ctx.moveTo(x - hw, sy - hh * 0.35);
    ctx.lineTo(x - hw * 0.35, sy - hh * 0.12);
    ctx.lineTo(x - hw * 0.05, sy + hh * 0.95);
    ctx.lineTo(x - hw * 0.68, sy + hh * 0.45);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.rockMid;
    ctx.beginPath();
    ctx.moveTo(x - hw * 0.35, sy - hh * 0.12);
    ctx.lineTo(x + hw * 0.25, sy - hh * 0.08);
    ctx.lineTo(x + hw, sy - hh * 0.30);
    ctx.lineTo(x + hw * 0.62, sy + hh * 0.48);
    ctx.lineTo(x - hw * 0.05, sy + hh * 0.95);
    ctx.closePath();
    ctx.fill();

    if (r.type === 'crack1' || r.type === 'crack2' || r.type === 'crack3') {
      // Visual fissure count matches exact fragility tier!
      // crack1: 1st hit -> 1 crack (safe); 2nd hit -> 2 cracks
      // crack2: always 2 cracks (ticks on landing)
      // crack3: 3 glowing crimson cracks (ticks immediately on piton hit!)
      const fissureCount = r.type === 'crack3'
        ? 3
        : (r.type === 'crack2' ? 2 : (r.pitonHits >= 2 ? 2 : (r.pitonHits >= 1 ? 1 : 0)));

      const isUrgent = r.cracking || r.type === 'crack3';
      const urgency = r.cracking ? 0.55 + 0.45 * Math.sin(this.time * 24) : 0.85;
      ctx.strokeStyle = isUrgent ? pal.danger : pal.gold;
      ctx.globalAlpha = urgency;
      ctx.lineWidth = r.cracking ? 2.2 : (r.type === 'crack3' ? 1.8 : 1.4);

      ctx.beginPath();
      // Subtle pre-existing hairline cue even before 1st hit on crack1 so players recognize it
      if (fissureCount === 0) {
        ctx.globalAlpha = 0.45;
        ctx.moveTo(x - hw * 0.12, sy - hh * 0.42);
        ctx.lineTo(x + hw * 0.02, sy - hh * 0.05);
      }
      if (fissureCount >= 1) {
        ctx.moveTo(x - hw * 0.22, sy - hh * 0.48);
        ctx.lineTo(x + hw * 0.02, sy - hh * 0.02);
        ctx.lineTo(x - hw * 0.12, sy + hh * 0.40);
      }
      if (fissureCount >= 2) {
        ctx.moveTo(x + hw * 0.02, sy - hh * 0.02);
        ctx.lineTo(x + hw * 0.36, sy + hh * 0.22);
        ctx.lineTo(x + hw * 0.18, sy + hh * 0.68);
      }
      if (fissureCount >= 3) {
        ctx.moveTo(x + hw * 0.26, sy - hh * 0.44);
        ctx.lineTo(x + hw * 0.06, sy - hh * 0.02);
        ctx.moveTo(x - hw * 0.12, sy + hh * 0.40);
        ctx.lineTo(x - hw * 0.38, sy + hh * 0.22);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (r.cracking) {
        const rem = Math.max(0, 1 - r.crackTimer / CRACK_LIMIT);
        ctx.fillStyle = 'rgba(8,23,61,0.7)';
        ctx.fillRect(x - 24, sy - hh - 14, 48, 5);
        ctx.fillStyle = pal.danger;
        ctx.fillRect(x - 24, sy - hh - 14, 48 * rem, 5);
      }
    } else if (r.type === 'moving') {
      ctx.strokeStyle = 'rgba(234, 251, 242, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - hw - 8, sy - 4); ctx.lineTo(x - hw - 13, sy); ctx.lineTo(x - hw - 8, sy + 4);
      ctx.moveTo(x + hw + 8, sy - 4); ctx.lineTo(x + hw + 13, sy); ctx.lineTo(x + hw + 8, sy + 4);
      ctx.stroke();
    } else if (r.type === 'small' && !r.bonusUsed) {
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - hw * 0.55, sy - hh * 0.58);
      ctx.lineTo(x + hw * 0.58, sy - hh * 0.54);
      ctx.stroke();
      ctx.fillStyle = pal.gold;
      ctx.font = 'bold 10px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.t.smallTag, x, sy - hh * 0.68);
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
      ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 24);
      ctx.stroke();
      ctx.fillStyle = r.campUsed ? pal.iceMuted : pal.gold;
      ctx.beginPath();
      ctx.moveTo(fx, fy - 24); ctx.lineTo(fx + 14, fy - 19); ctx.lineTo(fx, fy - 14);
      ctx.closePath();
      ctx.fill();
      if (!r.campUsed) {
        ctx.fillStyle = pal.gold;
        ctx.font = 'bold 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.t.campTag, x - 6, fy - 10);
      }
    }

    const labelStr = this.L(r.label);
    if (labelStr) {
      ctx.fillStyle = 'rgba(234, 251, 242, 0.88)';
      ctx.font = '11px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labelStr, x, sy + hh + 16);
    }
    ctx.restore();
  }

  drawSummitMarker(ctx, x, sy, pal) {
    ctx.save();
    const bob = Math.sin(this.time * 2.5) * 5;
    ctx.strokeStyle = pal.ice;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, sy); ctx.lineTo(x, sy - 64 + bob);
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

  drawAthleticClimber(ctx, x, sy, p, pal) {
    ctx.save();
    ctx.translate(x, sy);

    let targetAngle = this.sweepAngle;
    if (this.activeRope) {
      targetAngle = Math.atan2(this.activeRope.x - p.x, this.activeRope.y - p.y);
    }

    const face = p.facing;
    ctx.scale(face, 1);
    const localAngle = targetAngle * face;

    const crouch = (this.phase === 'timing_bar' ? 3 : 0) + (p.landSquash > 0 ? Math.sin(p.landSquash * Math.PI) * 5.5 : 0);
    const lean = this.phase === 'rope_shoot' ? 0.18 : (this.phase === 'leaping' ? 0.24 : 0.04);
    ctx.rotate(lean);

    const wave = Math.sin(p.scarfPhase) * 3.5;
    ctx.fillStyle = pal.iceMuted;
    ctx.beginPath();
    ctx.moveTo(-2, -25 + crouch);
    ctx.quadraticCurveTo(-14, -23 + crouch + wave * 0.7, -23, -15 + crouch + wave);
    ctx.lineTo(-18, -11 + crouch + wave);
    ctx.quadraticCurveTo(-10, -17 + crouch, -2, -20 + crouch);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.iceMuted;
    ctx.beginPath();
    ctx.roundRect(-9, -24 + crouch, 6, 11, 2);
    ctx.fill();

    ctx.fillStyle = pal.ice;
    ctx.strokeStyle = pal.ice;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.8;
    if (this.phase === 'leaping') {
      ctx.beginPath();
      ctx.moveTo(-1, -12); ctx.lineTo(-8, -5); ctx.lineTo(-12, 2);
      ctx.moveTo(1, -12); ctx.lineTo(8, -7); ctx.lineTo(5, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-2, -12 + crouch); ctx.lineTo(-6, -5 + crouch * 0.5); ctx.lineTo(-7, 1);
      ctx.moveTo(2, -12 + crouch); ctx.lineTo(6, -5 + crouch * 0.5); ctx.lineTo(8, 1);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(-5, -25 + crouch);
    ctx.lineTo(5, -25 + crouch);
    ctx.lineTo(3, -11 + crouch);
    ctx.lineTo(-3, -11 + crouch);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(1, -31 + crouch, 4.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 3.0;
    const shX = 3, shY = -23 + crouch;
    const dirX = Math.sin(localAngle);
    const dirY = -Math.cos(localAngle);

    if (this.phase === 'timing_bar' || this.phase === 'leaping') {
      ctx.beginPath();
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dirX * 14, shY + dirY * 14);
      ctx.moveTo(-3, shY); ctx.lineTo(shX + dirX * 10, shY + dirY * 10);
      ctx.stroke();
    } else if (this.phase === 'rope_shoot') {
      ctx.beginPath();
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dirX * 16, shY + dirY * 16);
      ctx.moveTo(-3, shY); ctx.lineTo(-10, shY + 6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dirX * 13, shY + dirY * 13);
      ctx.moveTo(-3, shY); ctx.lineTo(-8, shY + 8);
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
      ctx.fillText(`${this.L(tier.label)} · ${this.L(tier.sub)}`, rx + btnW / 2, y + 40);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(234, 251, 242, 0.85)';
    ctx.font = '11.5px "PingFang SC", sans-serif';
    ctx.fillText(this.t.aimHint, W / 2, y - 12);
  }

  renderTimingBar(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;
    const b = this.bar;
    const rp = this.activeRope;

    const panelW = 336, panelH = 96;
    const px = (W - panelW) / 2, py = H - panelH - 30;

    this.drawRoundRect(ctx, px, py, panelW, panelH, 14, 'rgba(8, 23, 61, 0.90)', b.updraftBoosted ? pal.gold : pal.ice, 1.6);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ice;
    ctx.font = '500 13px "PingFang SC", sans-serif';
    const pct = Math.round(b.greenWidth * 100);
    let label = this.t.timingPrompt(this.L(rp.tier.label), pct, b.updraftBoosted);
    if (b.frozen) {
      label = b.result === 'perfect' ? this.t.resPerfect : (b.result === 'good' ? this.t.resGood : this.t.resMiss);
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

    const mw = 330, mh = ENABLE_REWARDED_ADS ? 434 : 378;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 16, 'rgba(8, 23, 61, 0.96)', pal.ice, 1.8);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.gold;
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(this.t.campTitle, W / 2, my + 40);

    ctx.fillStyle = pal.iceMuted;
    ctx.font = '12.5px "PingFang SC", sans-serif';
    ctx.fillText(this.t.campSub, W / 2, my + 64);

    const cardW = mw - 36, cardH = 80, gap = 12, startY = my + 84;
    for (let i = 0; i < this.campUpgrades.length; i++) {
      const upg = this.campUpgrades[i];
      const cx = mx + 18, cy = startY + i * (cardH + gap);
      this.uiRects['upg_' + i] = { x: cx, y: cy, w: cardW, h: cardH };

      this.drawRoundRect(ctx, cx, cy, cardW, cardH, 12, 'rgba(23, 55, 117, 0.72)', 'rgba(234, 251, 242, 0.45)', 1.4);
      this.drawRoundRect(ctx, cx + cardW - 76, cy + 14, 62, 24, 8, pal.gold, 'transparent', 0);
      ctx.fillStyle = '#08173D';
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.L(upg.badge), cx + cardW - 45, cy + 30);

      ctx.textAlign = 'left';
      ctx.fillStyle = pal.ice;
      ctx.font = 'bold 16px "PingFang SC", sans-serif';
      ctx.fillText(this.L(upg.title), cx + 16, cy + 32);

      ctx.fillStyle = pal.iceMuted;
      ctx.font = '12px "PingFang SC", sans-serif';
      ctx.fillText(this.L(upg.desc), cx + 16, cy + 58);
    }

    // Natural Rewarded Ad Option: Claim all 3 upgrades (hidden until Traffic Master ad unit is live)
    if (ENABLE_REWARDED_ADS) {
      const allY = startY + 3 * (cardH + gap) + 4;
      this.uiRects.campAllBtn = { x: mx + 18, y: allY, w: cardW, h: 42 };
      this.drawRoundRect(ctx, mx + 18, allY, cardW, 42, 12, 'rgba(242, 208, 107, 0.20)', pal.gold, 1.5);
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.gold;
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(this.t.campAllBtn, W / 2, allY + 26);
    } else {
      this.uiRects.campAllBtn = null;
    }
  }

  renderHUD(ctx) {
    const W = LOGICAL_W;
    const pal = this.level.palette;

    const topY = this.safeTopY;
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
    const pillW = 224, pillX = (W - pillW) / 2;
    this.drawRoundRect(ctx, pillX, topY, pillW, 32, 16, 'rgba(8, 23, 61, 0.68)', this.level.isBoss ? pal.gold : 'rgba(234, 251, 242, 0.35)', 1.2);
    ctx.fillStyle = this.level.isBoss ? pal.gold : pal.ice;
    ctx.font = '500 12.5px "PingFang SC", sans-serif';
    ctx.fillText(`${this.t.stageNum(this.level.id)} ${this.L(this.level.name)} ${curM}${this.t.meterUnit}`, W / 2, topY + 21);

    const row2Y = topY + 42;
    this.uiRects.muteBtn = { x: W - 50, y: row2Y, w: 36, h: 25 };
    this.drawRoundRect(ctx, W - 50, row2Y, 36, 25, 10, 'rgba(8, 23, 61, 0.62)', 'rgba(234, 251, 242, 0.25)', 1);
    ctx.fillStyle = this.sfx.muted ? 'rgba(234, 251, 242, 0.42)' : pal.ice;
    ctx.font = '13px sans-serif';
    ctx.fillText(this.sfx.muted ? '×' : '♪', W - 32, row2Y + 17);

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
    ctx.fillText(this.t.pitonsLabel(this.pitonsLeft), pitonX + 44, row2Y + 17);

    if (this.chosenUpgrades.length > 0) {
      const badgeText = this.chosenUpgrades.slice(-2).join(' · ');
      ctx.font = 'bold 11px "PingFang SC", sans-serif';
      const bw = ctx.measureText(badgeText).width + 18;
      this.drawRoundRect(ctx, W - bw - 56, row2Y, bw, 25, 12, pal.gold, 'transparent', 0);
      ctx.fillStyle = '#08173D';
      ctx.fillText(badgeText, W - bw / 2 - 56, row2Y + 16);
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

    const mw = 296, mh = ENABLE_REWARDED_ADS ? 212 : 164;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 16, 'rgba(8, 23, 61, 0.96)', pal.ice, 1.8);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ice;
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(this.failReason || this.t.failDefault, W / 2, my + 46);

    ctx.fillStyle = pal.iceMuted;
    ctx.font = '12.5px "PingFang SC", sans-serif';
    ctx.fillText(this.t.failTip, W / 2, my + 74);

    if (ENABLE_REWARDED_ADS) {
      this.uiRects.rescueBtn = { x: mx + 20, y: my + 100, w: mw - 40, h: 42 };
      this.drawRoundRect(ctx, mx + 20, my + 100, mw - 40, 42, 10, '#5EB096', pal.ice, 1.4);
      ctx.fillStyle = '#08173D';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(this.t.rescueBtn, W / 2, my + 126);

      this.uiRects.campBtn = { x: mx + 20, y: my + 152, w: mw - 40, h: 38 };
      this.drawRoundRect(ctx, mx + 20, my + 152, mw - 40, 38, 10, 'rgba(234, 251, 242, 0.12)', 'rgba(234, 251, 242, 0.35)', 1.2);
      ctx.fillStyle = pal.ice;
      ctx.font = '13.5px "PingFang SC", sans-serif';
      ctx.fillText(this.t.backCampBtn, W / 2, my + 176);
    } else {
      this.uiRects.rescueBtn = null;
      this.uiRects.campBtn = { x: mx + 20, y: my + 100, w: mw - 40, h: 42 };
      this.drawRoundRect(ctx, mx + 20, my + 100, mw - 40, 42, 10, '#5EB096', pal.ice, 1.4);
      ctx.fillStyle = '#08173D';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(this.t.backCampBtn, W / 2, my + 126);
    }
  }

  renderVictoryModal(ctx) {
    const W = LOGICAL_W, H = this.logicalH;
    const pal = this.level.palette;
    const atlas = this.atlasPeaks[this.level.atlasId];
    const frags = atlas ? this.getAtlasFragmentCount(atlas) : 0;

    ctx.fillStyle = 'rgba(6, 16, 40, 0.62)';
    ctx.fillRect(0, 0, W, H);

    const mw = 316, mh = 316;
    const mx = (W - mw) / 2, my = (H - mh) / 2;
    this.drawRoundRect(ctx, mx, my, mw, mh, 16, 'rgba(8, 23, 61, 0.96)', this.justCompletedAtlas ? pal.gold : pal.ice, 2);

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.gold;
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(this.justCompletedAtlas ? this.t.winAtlas : this.t.winNormal, W / 2, my + 42);

    ctx.fillStyle = pal.ice;
    ctx.font = '12.5px "PingFang SC", sans-serif';
    ctx.fillText(this.t.winSub(this.level.id, this.L(this.level.name), frags), W / 2, my + 68);

    const artX = mx + 24, artY = my + 84, artW = mw - 48, artH = 74;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(artX, artY, artW, artH, 10);
    ctx.clip();
    this.drawAtlasArtwork(ctx, this.level.atlasId, artX, artY, artW, artH);
    const fw = artW / 5;
    for (let f = 0; f < 5; f++) {
      if (!this.clearedLevels.has(atlas.unlockedByLevels[f])) {
        ctx.fillStyle = 'rgba(6, 14, 38, 0.86)';
        ctx.fillRect(artX + f * fw, artY, fw + 0.5, artH);
      }
    }
    ctx.restore();
    this.drawRoundRect(ctx, artX, artY, artW, artH, 10, 'transparent', pal.gold, 1.4);

    this.uiRects.nextBtn = { x: mx + 24, y: my + 174, w: mw - 48, h: 42 };
    this.drawRoundRect(ctx, mx + 24, my + 174, mw - 48, 42, 10, '#5EB096', pal.ice, 1.4);
    ctx.fillStyle = '#08173D';
    ctx.font = 'bold 15px "PingFang SC", sans-serif';
    const isLast = this.currentLevelIdx >= this.levels.length - 1;
    ctx.fillText(isLast ? this.t.replayFirstBtn : this.t.nextStageBtn(this.level.id + 1), W / 2, my + 200);

    this.uiRects.viewAtlasBtn = { x: mx + 24, y: my + 224, w: mw - 48, h: 36 };
    this.drawRoundRect(ctx, mx + 24, my + 224, mw - 48, 36, 10, 'rgba(242, 208, 107, 0.18)', pal.gold, 1.2);
    ctx.fillStyle = pal.gold;
    ctx.font = '13.5px "PingFang SC", sans-serif';
    ctx.fillText(this.t.viewAtlasBtn, W / 2, my + 247);

    const halfW = (mw - 48 - 10) / 2;
    this.uiRects.shareBtn = { x: mx + 24, y: my + 268, w: halfW, h: 34 };
    this.drawRoundRect(ctx, mx + 24, my + 268, halfW, 34, 10, 'rgba(94, 176, 150, 0.24)', '#5EB096', 1.1);
    ctx.fillStyle = '#EAFBF2';
    ctx.font = 'bold 13px "PingFang SC", sans-serif';
    ctx.fillText(this.t.shareBtn, mx + 24 + halfW / 2, my + 290);

    this.uiRects.homeBtn = { x: mx + 24 + halfW + 10, y: my + 268, w: halfW, h: 34 };
    this.drawRoundRect(ctx, mx + 24 + halfW + 10, my + 268, halfW, 34, 10, 'rgba(234, 251, 242, 0.10)', 'rgba(234, 251, 242, 0.3)', 1);
    ctx.fillStyle = pal.ice;
    ctx.font = '13px "PingFang SC", sans-serif';
    ctx.fillText(this.t.backHome, mx + 24 + halfW + 10 + halfW / 2, my + 290);
  }

  drawRoundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth) {
    const rad = Math.min(typeof r === 'number' ? r : (r && r[0]) || 0, w / 2, h / 2);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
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
