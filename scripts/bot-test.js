#!/usr/bin/env node
// Automated AI Bot Level Tester & WeChat Compliance Auditor for Anchor Peak / 一钉登顶
// Usage: node scripts/bot-test.js

const fs = require('fs');
const path = require('path');
const { LEVELS, ROPE_TIERS, CAMP_UPGRADES, ATLAS_PEAKS, MECHANIC_CARDS } = require('../js/levels.js');

const LOGICAL_W = 390;
const SWEEP_MAX_ANGLE = 1.28;
const RUNS_PER_LEVEL = 400;

// 1. Check WeChat Chinese-only compliance (0 ASCII letters in any UI string!)
function auditChineseCompliance() {
  const violations = [];
  const UI_KEYS = new Set(['label', 'sub', 'name', 'shortName', 'region', 'title', 'desc', 'badge']);
  function scan(obj, keyPath) {
    if (!obj || typeof obj !== 'object') return;
    for (const k of Object.keys(obj)) {
      const val = obj[k];
      if (typeof val === 'string' && UI_KEYS.has(k)) {
        const m = val.match(/[A-Za-z]+/g);
        if (m) violations.push(`${keyPath}.${k} contains ASCII: "${m.join(', ')}" in "${val}"`);
      } else if (typeof val === 'object') {
        scan(val, `${keyPath}.${k}`);
      }
    }
  }
  scan(LEVELS, 'LEVELS');
  scan(ROPE_TIERS, 'ROPE_TIERS');
  scan(CAMP_UPGRADES, 'CAMP_UPGRADES');
  scan(ATLAS_PEAKS, 'ATLAS_PEAKS');
  scan(MECHANIC_CARDS, 'MECHANIC_CARDS');

  // Also scan STRINGS inside js/engine.js
  const engineSrc = fs.readFileSync(path.join(__dirname, '../js/engine.js'), 'utf8');
  const strBlockMatch = engineSrc.match(/const STRINGS = (\{[\s\S]*?\n  \});/);
  if (strBlockMatch) {
    const literals = strBlockMatch[1].match(/'[^']*'/g) || [];
    for (const lit of literals) {
      if (/[A-Za-z]/.test(lit)) {
        violations.push(`engine.js STRINGS contains ASCII: ${lit}`);
      }
    }
  }
  return violations;
}

// 2. Geometric Reachability Audit
function auditReachability() {
  const maxLong = ROPE_TIERS[2].maxLen;
  const maxShort = ROPE_TIERS[0].maxLen;
  const issues = [];

  for (const lv of LEVELS) {
    for (let i = 0; i < lv.rocks.length - 1; i++) {
      const a = lv.rocks[i];
      const b = lv.rocks[i + 1];
      const ax = a.x * LOGICAL_W;
      const ay = a.y + a.h * 0.48 + 14;
      const bx = b.x * LOGICAL_W;
      const by = b.y;
      const dist = Math.hypot(bx - ax, by - ay);
      const angle = Math.abs(Math.atan2(bx - ax, by - ay));

      // Account for rock radius (~40px)
      const effectiveDist = dist - Math.min(b.w, b.h) * 0.42;
      if (effectiveDist > maxLong) {
        issues.push(`Level ${lv.id}: Rock ${i} -> ${i + 1} unreachable! dist=${Math.round(dist)} > ${maxLong}`);
      }
      if (angle > SWEEP_MAX_ANGLE) {
        issues.push(`Level ${lv.id}: Rock ${i} -> ${i + 1} outside sweep angle! angle=${angle.toFixed(2)} > ${SWEEP_MAX_ANGLE}`);
      }
      if (lv.id === 1 && effectiveDist > maxShort) {
        issues.push(`Level 1 (tutorial): Rock ${i} -> ${i + 1} exceeds Short Rope! effDist=${Math.round(effectiveDist)} > ${maxShort}`);
      }
    }
  }
  return issues;
}

function isInUpdraft(lv, y) {
  if (!lv.updrafts) return false;
  return lv.updrafts.some((u) => y >= u.yMin && y <= u.yMax);
}

// 3. Monte Carlo Bot Simulation (Casual vs Skilled player)
function simulateRun(lv, skill) {
  // skill: { aimBase, barSigma, crackPenalty, movePenalty, smartCamp }
  let hearts = lv.maxHearts;
  let pitons = lv.startPitons;
  let greenBonus = 1.0;
  let idx = 0;
  let jumps = 0;
  let guard = 0;

  while (idx < lv.rocks.length - 1 && guard < 80) {
    guard++;
    const curr = lv.rocks[idx];
    const next = lv.rocks[idx + 1];
    const ax = curr.x * LOGICAL_W;
    const ay = curr.y + curr.h * 0.48 + 14;
    const bx = next.x * LOGICAL_W;
    const by = next.y;
    const dist = Math.hypot(bx - ax, by - ay);
    const effDist = Math.max(60, dist - Math.min(next.w, next.h) * 0.4);

    // Choose shortest rope tier that reaches next rock
    let tier = ROPE_TIERS.find((t) => t.maxLen >= effDist) || ROPE_TIERS[2];

    if (pitons <= 0) return { win: false, jumps, failAt: idx };
    pitons--;

    // Step 1: Aim hit probability (depends on rock width, sweep speed, moving rock)
    let hitProb = skill.aimBase;
    if (next.type === 'small') hitProb -= 0.08;
    if (next.type === 'moving') hitProb -= skill.movePenalty;
    hitProb -= Math.max(0, (lv.sweepSpeed - 1.15) * 0.14);
    hitProb = Math.max(0.45, Math.min(0.98, hitProb));

    if (Math.random() > hitProb) {
      // Missed rope throw (wasted 1 piton)
      if (pitons <= 0) return { win: false, jumps, failAt: idx };
      continue;
    }

    // Step 2: Timing bar hit probability
    const distRatio = Math.max(0, Math.min(1, (dist - 95) / 258));
    const distGreen = 0.50 - distRatio * 0.36;
    let greenW = (tier.baseGreen * 0.55 + distGreen * 0.45) * greenBonus;
    if (isInUpdraft(lv, next.y)) greenW *= 1.24;
    greenW = Math.max(0.09, Math.min(0.66, greenW));

    const barSpeed = lv.barSpeed * tier.barSpeedMult;
    // Effective timing window in seconds: greenW / barSpeed
    const windowSec = greenW / barSpeed;
    // Probability that player's reaction falls inside windowSec
    let jumpProb = Math.min(0.98, windowSec / (windowSec + skill.barSigma));
    if (next.type === 'crack3') {
      jumpProb -= skill.crackPenalty * 1.1; // immediate countdown pressure
    } else if (curr.type === 'crack2' || curr.type === 'crack3') {
      jumpProb -= skill.crackPenalty * 0.45; // standing countdown pressure
    }
    jumpProb = Math.max(0.25, Math.min(0.98, jumpProb));

    if (Math.random() <= jumpProb) {
      idx++;
      jumps++;
      if (next.type === 'small') pitons += 1;
      if (next.type === 'camp') {
        // Pick optimal upgrade at mid-camp
        if (hearts <= 1) hearts = lv.maxHearts;
        else if (pitons <= 4) pitons += 5;
        else greenBonus *= 1.30;
      }
    } else {
      hearts--;
      if (hearts <= 0) return { win: false, jumps, failAt: idx };
    }
  }

  return { win: idx === lv.rocks.length - 1, jumps, failAt: -1 };
}

function runSuite() {
  console.log('=== 1. WeChat Pure-Chinese Compliance Audit ===');
  const zhViolations = auditChineseCompliance();
  if (zhViolations.length === 0) {
    console.log('PASS: 0 English/ASCII leaks found in Chinese UI!\n');
  } else {
    console.log('FAIL:', zhViolations);
    process.exitCode = 1;
  }

  console.log('=== 2. Geometric Reachability Audit ===');
  const geoIssues = auditReachability();
  if (geoIssues.length === 0) {
    console.log(`PASS: All ${LEVELS.length} levels 100% reachable (Level 1 100% Short-Rope clearable)!\n`);
  } else {
    console.log('FAIL:', geoIssues);
    process.exitCode = 1;
  }

  console.log('=== 3. AI Bot Simulation (400 runs / level) ===');
  const casualSkill = { aimBase: 0.91, barSigma: 0.085, crackPenalty: 0.07, movePenalty: 0.11 };
  const skilledSkill = { aimBase: 0.97, barSigma: 0.032, crackPenalty: 0.02, movePenalty: 0.04 };

  const casualRates = [];
  console.log('Lv | Role     | Name                 | Casual Win% | Skilled Win% | Avg Jumps');
  console.log('---|----------|----------------------|-------------|--------------|----------');

  for (const lv of LEVELS) {
    let cWins = 0, sWins = 0, totalJ = 0;
    for (let r = 0; r < RUNS_PER_LEVEL; r++) {
      const c = simulateRun(lv, casualSkill);
      if (c.win) cWins++;
      const s = simulateRun(lv, skilledSkill);
      if (s.win) { sWins++; totalJ += s.jumps; }
    }
    const cPct = Math.round((cWins / RUNS_PER_LEVEL) * 100);
    const sPct = Math.round((sWins / RUNS_PER_LEVEL) * 100);
    const avgJ = sWins > 0 ? (totalJ / sWins).toFixed(1) : '-';
    casualRates.push(cPct);
    console.log(
      `${String(lv.id).padStart(2)} | ${lv.waveRole.padEnd(8)} | ${lv.name.padEnd(14)} | ${String(cPct).padStart(10)}% | ${String(sPct).padStart(11)}% | ${String(avgJ).padStart(8)}`
    );
  }

  // Wave curve checks across all 8 chapters (40 levels)!
  const waveChecks = [
    { name: 'Lv1 intro easy (>=80%)', ok: casualRates[0] >= 80 },
    { name: 'Lv4 breather > Lv3 peak', ok: casualRates[3] > casualRates[2] },
    { name: 'Lv6 breather > Lv5 boss', ok: casualRates[5] > casualRates[4] },
    { name: 'Lv8 breather > Lv7 peak', ok: casualRates[7] > casualRates[6] },
    { name: 'Lv11 breather > Lv10 boss', ok: casualRates[10] > casualRates[9] },
    { name: 'Lv13 breather > Lv12 peak', ok: casualRates[12] > casualRates[11] },
    { name: 'Lv16 breather > Lv15 boss', ok: casualRates[15] > casualRates[14] },
    { name: 'Lv18 breather > Lv17 peak', ok: casualRates[17] > casualRates[16] },
    { name: 'Lv21 breather > Lv20 boss', ok: casualRates[20] > casualRates[19] },
    { name: 'Lv23 breather > Lv22 peak', ok: casualRates[22] > casualRates[21] },
    { name: 'Lv26 breather > Lv25 boss', ok: casualRates[25] > casualRates[24] },
    { name: 'Lv28 breather > Lv27 peak', ok: casualRates[27] > casualRates[26] },
    { name: 'Lv31 breather > Lv30 boss', ok: casualRates[30] > casualRates[29] },
    { name: 'Lv33 breather > Lv32 peak', ok: casualRates[32] > casualRates[31] },
    { name: 'Lv36 breather > Lv35 boss', ok: casualRates[35] > casualRates[34] },
    { name: 'Lv38 breather > Lv37 peak', ok: casualRates[37] > casualRates[36] }
  ];
  console.log('\n=== 4. Wave Difficulty Curve Check ===');
  for (const w of waveChecks) {
    console.log(`${w.ok ? 'PASS' : 'WARN'}: ${w.name}`);
  }
}

runSuite();
