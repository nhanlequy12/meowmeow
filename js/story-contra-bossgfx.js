"use strict";
/* ============================================================================
   MÈO XU v1.2.18 — CONTRA BOSS, DEATH, ULT VFX & HAZARDS GRAPHICS ENGINE
   File: js/story-contra-bossgfx.js
   Metal Slug × Mega Man X multi-part illustrated procedural canvas renderer.
   Global export: STCT_BOSS_GFX = { drawBoss, drawBossDeath, drawUltFx, drawHazards }
   Zero canvas state leaks: every transform, dash, shadow, clip & alpha is
   strictly scoped inside g.save() / g.restore().
   ============================================================================ */

const STCT_BOSS_GFX = (function () {
  const TAU = Math.PI * 2;

  /* -------------------- Math & Safety Helpers -------------------- */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function num(v, def) {
    return Number.isFinite(v) ? v : def;
  }

  function hash1(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  /* -------------------- Shared Vector & Metallic Primitives -------------------- */
  function metalGrad(g, x0, y0, x1, y1, hi, mid, dark, rim) {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, hi);
    gr.addColorStop(0.42, mid);
    gr.addColorStop(0.84, dark);
    gr.addColorStop(1, rim || mid);
    return gr;
  }

  function roundRectPath(g, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
    g.beginPath();
    g.moveTo(x + rr, y);
    g.lineTo(x + w - rr, y);
    g.quadraticCurveTo(x + w, y, x + w, y + rr);
    g.lineTo(x + w, y + h - rr);
    g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    g.lineTo(x + rr, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - rr);
    g.lineTo(x, y + rr);
    g.quadraticCurveTo(x, y, x + rr, y);
    g.closePath();
  }

  function bevelPlate(g, x, y, w, h, r, fill, strokeCol, hiCol) {
    g.save();
    roundRectPath(g, x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
    if (hiCol && h > 4 && w > 6) {
      g.save();
      g.clip();
      g.fillStyle = hiCol;
      g.fillRect(x + 1, y + 1, w - 2, Math.max(1.5, Math.min(3, h * 0.16)));
      g.fillStyle = "rgba(0,0,0,0.28)";
      g.fillRect(x + 1, y + h - Math.max(1.5, Math.min(3, h * 0.14)), w - 2, Math.max(1.5, Math.min(3, h * 0.14)));
      g.restore();
    }
    if (strokeCol) {
      g.strokeStyle = strokeCol;
      g.lineWidth = 1.4;
      roundRectPath(g, x, y, w, h, r);
      g.stroke();
    }
    g.restore();
  }

  function drawRivets(g, pts, r, darkCol, hiCol) {
    const rad = Math.max(0.8, r || 1.3);
    g.save();
    for (let i = 0; i < pts.length; i++) {
      const rx = pts[i][0];
      const ry = pts[i][1];
      g.fillStyle = darkCol || "#12151f";
      g.beginPath();
      g.arc(rx, ry, rad, 0, TAU);
      g.fill();
      g.fillStyle = hiCol || "rgba(255,255,255,0.58)";
      g.beginPath();
      g.arc(rx - rad * 0.3, ry - rad * 0.3, rad * 0.45, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  function drawHazardStripes(g, x, y, w, h, colA, colB, stripeW) {
    const sw = Math.max(3, stripeW || 7);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.fillStyle = colA || "#f4be2c";
    g.fillRect(x, y, w, h);
    g.fillStyle = colB || "#1a1721";
    for (let sx = x - h - sw; sx < x + w + h + sw; sx += sw * 2) {
      g.beginPath();
      g.moveTo(sx, y + h);
      g.lineTo(sx + sw, y + h);
      g.lineTo(sx + sw + h, y);
      g.lineTo(sx + h, y);
      g.closePath();
      g.fill();
    }
    g.restore();
  }

  function drawEnergyGlow(g, cx, cy, r, coreCol, midCol, outerCol, alpha) {
    const rad = Math.max(1, r);
    g.save();
    g.globalAlpha = clamp(alpha == null ? 1 : alpha, 0, 1);
    const rg = g.createRadialGradient(cx, cy, rad * 0.06, cx, cy, rad);
    rg.addColorStop(0, coreCol);
    rg.addColorStop(0.45, midCol);
    rg.addColorStop(1, outerCol || "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.beginPath();
    g.arc(cx, cy, rad, 0, TAU);
    g.fill();
    g.restore();
  }

  function drawElectricArc(g, x0, y0, x1, y1, segs, amp, seed, outerCol, coreCol, width) {
    const n = Math.max(2, segs | 0);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const pts = [[x0, y0]];
    for (let i = 1; i < n; i++) {
      const f = i / n;
      const jitter = (hash1(seed + i * 13.7) - 0.5) * 2 * amp * Math.sin(f * Math.PI);
      pts.push([x0 + dx * f + nx * jitter, y0 + dy * f + ny * jitter]);
    }
    pts.push([x1, y1]);

    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = outerCol || "rgba(180,110,255,0.85)";
    g.lineWidth = (width || 2.2) * 2.2;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();

    g.strokeStyle = coreCol || "#ffffff";
    g.lineWidth = Math.max(1, (width || 2.2) * 0.72);
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
    g.restore();
  }

  function drawGear(g, cx, cy, outerR, innerR, teeth, rot, fillCol, strokeCol, hubCol) {
    const tCount = Math.max(6, teeth | 0);
    const oR = Math.max(4, outerR);
    const iR = Math.max(2, Math.min(oR - 2, innerR));
    const step = TAU / tCount;
    g.save();
    g.translate(cx, cy);
    g.rotate(rot);

    g.beginPath();
    for (let i = 0; i < tCount; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.2;
      const a2 = a0 + step * 0.48;
      const a3 = a0 + step * 0.68;
      if (i === 0) g.moveTo(Math.cos(a0) * iR, Math.sin(a0) * iR);
      else g.lineTo(Math.cos(a0) * iR, Math.sin(a0) * iR);
      g.lineTo(Math.cos(a1) * oR, Math.sin(a1) * oR);
      g.lineTo(Math.cos(a2) * oR, Math.sin(a2) * oR);
      g.lineTo(Math.cos(a3) * iR, Math.sin(a3) * iR);
    }
    g.closePath();
    g.fillStyle = fillCol;
    g.fill();
    g.strokeStyle = strokeCol || "#24170c";
    g.lineWidth = 1.4;
    g.stroke();

    // Inner recessed ring & 4 spokes
    g.fillStyle = "rgba(18,12,24,0.68)";
    g.beginPath();
    g.arc(0, 0, iR * 0.66, 0, TAU);
    g.fill();

    g.strokeStyle = fillCol;
    g.lineWidth = Math.max(2, iR * 0.18);
    for (let s = 0; s < 4; s++) {
      const sa = (s * TAU) / 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(sa) * iR * 0.72, Math.sin(sa) * iR * 0.72);
      g.stroke();
    }

    // Center axle hub
    g.fillStyle = hubCol || "#ffe29a";
    g.beginPath();
    g.arc(0, 0, Math.max(2.5, iR * 0.28), 0, TAU);
    g.fill();
    g.strokeStyle = strokeCol || "#24170c";
    g.lineWidth = 1.1;
    g.stroke();

    g.restore();
  }

  function drawSpokedWheel(g, cx, cy, r, rot, rimCol, hubCol) {
    const rad = Math.max(5, r);
    g.save();
    g.translate(cx, cy);

    // Outer heavy rubber tire
    g.fillStyle = "#181620";
    g.beginPath();
    g.arc(0, 0, rad, 0, TAU);
    g.fill();
    g.strokeStyle = "#0a0810";
    g.lineWidth = 1.4;
    g.stroke();

    // Rotating tread lugs
    g.save();
    g.rotate(rot);
    const lugs = 10;
    g.fillStyle = "#2b2736";
    for (let i = 0; i < lugs; i++) {
      const a = (i / lugs) * TAU;
      g.save();
      g.rotate(a);
      g.fillRect(rad - 2.4, -1.6, 2.8, 3.2);
      g.restore();
    }

    // Steel inner rim
    g.fillStyle = "#2d2a38";
    g.beginPath();
    g.arc(0, 0, rad * 0.68, 0, TAU);
    g.fill();
    g.strokeStyle = rimCol || "#c8b288";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, rad * 0.66, 0, TAU);
    g.stroke();

    // 6 rotating spokes
    g.strokeStyle = rimCol || "#e0be78";
    g.lineWidth = 1.8;
    for (let s = 0; s < 6; s++) {
      const sa = (s / 6) * TAU;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(sa) * rad * 0.62, Math.sin(sa) * rad * 0.62);
      g.stroke();
    }

    // Hubcap + lug bolts
    g.fillStyle = hubCol || "#f2c45a";
    g.beginPath();
    g.arc(0, 0, rad * 0.28, 0, TAU);
    g.fill();
    g.strokeStyle = "#1a1420";
    g.lineWidth = 1;
    g.stroke();
    g.restore();

    // Fixed specular tire highlight arc (top-left)
    g.strokeStyle = "rgba(255,255,255,0.22)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(0, 0, rad - 1.8, -Math.PI * 0.85, -Math.PI * 0.25);
    g.stroke();

    g.restore();
  }

  function drawThrusterFlame(g, x, y, angle, len, wid, t, outerCol, midCol, coreCol) {
    const fl = Math.max(4, len * (0.82 + Math.sin(t * 36) * 0.22));
    const fw = Math.max(2, wid * (0.9 + Math.cos(t * 29) * 0.12));
    g.save();
    g.translate(x, y);
    g.rotate(angle);

    // Outer jet sheath
    g.fillStyle = outerCol || "rgba(255,72,56,0.78)";
    g.beginPath();
    g.moveTo(0, -fw);
    g.quadraticCurveTo(fl * 0.55, -fw * 0.72, fl, 0);
    g.quadraticCurveTo(fl * 0.55, fw * 0.72, 0, fw);
    g.closePath();
    g.fill();

    // Mid incandescent jet
    g.fillStyle = midCol || "#ffb84d";
    g.beginPath();
    g.moveTo(0, -fw * 0.62);
    g.quadraticCurveTo(fl * 0.42, -fw * 0.42, fl * 0.72, 0);
    g.quadraticCurveTo(fl * 0.42, fw * 0.42, 0, fw * 0.62);
    g.closePath();
    g.fill();

    // Core shock-diamond flame
    g.fillStyle = coreCol || "#fff9d8";
    g.beginPath();
    g.moveTo(0, -fw * 0.34);
    g.lineTo(fl * 0.42, 0);
    g.lineTo(0, fw * 0.34);
    g.closePath();
    g.fill();

    // Shock ring
    g.strokeStyle = "rgba(255,255,255,0.5)";
    g.lineWidth = 1.1;
    g.beginPath();
    g.ellipse(fl * 0.34, 0, 1.5, fw * 0.48, 0, 0, TAU);
    g.stroke();

    g.restore();
  }

  /* -------------------- Phase-2/3 Aura & Damage-State Flicker -------------------- */
  function drawPhase2Aura(g, b, cy, rx, ry) {
    const ph = num(b.phase, 1);
    if (ph < 2) return;
    const t = num(b.t, 0);
    const isAqua = b.idx === 5;
    const isChrono = b.idx === 7;
    const isEclipse = b.idx === 8;
    const isP3 = ph >= 3;
    const colA = isEclipse
      ? (isP3 ? "rgba(255,216,86,0.46)" : "rgba(196,92,255,0.40)")
      : isChrono ? "rgba(102,240,255,0.36)" : isAqua ? "rgba(64,235,255,0.34)" : b.idx === 3 ? "rgba(212,92,255,0.34)" : "rgba(255,46,84,0.36)";
    const colB = isEclipse
      ? (isP3 ? "rgba(255,58,88,0.28)" : "rgba(255,212,86,0.24)")
      : isChrono ? "rgba(255,212,86,0.22)" : isAqua ? "rgba(255,96,158,0.16)" : "rgba(255,180,64,0.18)";
    const pulse = 1 + Math.sin(t * (isP3 ? 12 : 9)) * (isP3 ? 0.11 : 0.08);

    g.save();
    g.translate(0, cy);
    const maxR = Math.max(rx, ry) * (isP3 ? 1.42 : 1.25) * pulse;
    const rg = g.createRadialGradient(0, 0, maxR * 0.2, 0, 0, maxR);
    rg.addColorStop(0, colA);
    rg.addColorStop(0.62, colB);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.beginPath();
    g.ellipse(0, 0, rx * (isP3 ? 1.42 : 1.28) * pulse, ry * (isP3 ? 1.42 : 1.28) * pulse, 0, 0, TAU);
    g.fill();

    // Rising anime overdrive flame tongues
    const wisps = isP3 ? 12 : 9;
    for (let i = 0; i < wisps; i++) {
      const ang = (i / wisps) * TAU + t * (isP3 ? 2.2 : 1.6);
      const wx = Math.cos(ang) * rx * 0.94;
      const wy = Math.sin(ang) * ry * 0.86;
      const lift = ((t * (isP3 ? 2.8 : 2.2) + i * 0.37) % 1) * (isP3 ? 24 : 18);
      const alpha = (1 - lift / (isP3 ? 24 : 18)) * (isP3 ? 0.78 : 0.65);
      g.fillStyle = i % 2 === 0
        ? (isEclipse
          ? (isP3 ? `rgba(255,68,96,${alpha.toFixed(2)})` : `rgba(208,108,255,${alpha.toFixed(2)})`)
          : isAqua ? `rgba(110,248,255,${alpha.toFixed(2)})` : `rgba(255,78,108,${alpha.toFixed(2)})`)
        : `rgba(255,226,112,${alpha.toFixed(2)})`;
      g.beginPath();
      g.moveTo(wx - 4, wy - lift * 0.25);
      g.quadraticCurveTo(wx, wy - lift - 12, wx + 4, wy - lift * 0.25);
      g.closePath();
      g.fill();
    }
    g.restore();
  }

  function drawDamageOverlay(g, b, cy, w, h, isDying) {
    const maxHp = Math.max(1, num(b.maxHp, 100));
    const hp = num(b.hp, maxHp);
    const ratio = clamp(hp / maxHp, 0, 1);
    if (!isDying && ratio >= 0.5) return;

    const t = num(b.t, 0);
    const sev = isDying ? 1 : clamp((0.5 - ratio) / 0.5, 0.15, 1);
    const flicker = Math.sin(t * 28 + b.idx * 2.1);

    g.save();
    // Glowing heat-fracture cracks & spark bursts
    const sparkCount = isDying ? 5 : (sev > 0.55 ? 4 : 2);
    for (let i = 0; i < sparkCount; i++) {
      const sx = (hash1(b.idx * 17 + i * 31.3) - 0.5) * w * 0.72;
      const sy = cy + (hash1(b.idx * 23 + i * 19.7) - 0.5) * h * 0.62;
      const phase = (t * 2.8 + i * 0.43) % 1;

      // Rising dark damaged smoke puff
      const smY = sy - phase * 26;
      const smR = 3.5 + phase * 6.5;
      g.fillStyle = `rgba(26,22,32,${((1 - phase) * 0.48 * sev).toFixed(2)})`;
      g.beginPath();
      g.arc(sx + Math.sin(t * 4 + i) * 4, smY, smR, 0, TAU);
      g.fill();

      // Flickering ember vent / fracture spark
      if (flicker > -0.25 || i % 2 === 0) {
        const sparkCol = i % 2 === 0 ? "#ff9242" : "#7ef4ff";
        drawEnergyGlow(g, sx, sy, 6 + sev * 5, "#ffffff", sparkCol, "rgba(255,90,30,0)", 0.65 * sev);
        if (Math.sin(t * 22 + i * 3.1) > 0.2) {
          drawElectricArc(
            g,
            sx - 5,
            sy - 3,
            sx + 7,
            sy + 5,
            3,
            4.5,
            Math.floor(t * 16) + i * 19,
            sparkCol,
            "#ffffff",
            1.2
          );
        }
      }
    }

    // Subtle crimson/amber warning heat pulse across hull when critically low
    if (flicker > 0.35 && !isDying) {
      g.fillStyle = `rgba(255,110,50,${(0.14 * sev).toFixed(2)})`;
      g.beginPath();
      g.ellipse(0, cy, w * 0.46, h * 0.42, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  /* -------------------- Sweeping Boss Lasers -------------------- */
  function drawBoss3Laser(g, b, cy) {
    if (!(b.laserTele > 0 || b.laserOn > 0)) return;
    const t = num(b.t, 0);
    const ang = num(b.laserA, Math.PI);
    const len = 460;

    g.save();
    g.translate(0, cy);
    g.rotate(ang);

    if (b.laserTele > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 26);
      // Faint amber-violet warning corridor
      const cg = g.createLinearGradient(0, -10, 0, 10);
      cg.addColorStop(0, "rgba(255,204,88,0)");
      cg.addColorStop(0.5, `rgba(255,214,96,${(0.24 * pulse).toFixed(2)})`);
      cg.addColorStop(1, "rgba(255,204,88,0)");
      g.fillStyle = cg;
      g.fillRect(0, -10, len, 20);

      // Dashed amber targeting line
      g.save();
      g.strokeStyle = `rgba(255,222,102,${(0.65 + 0.3 * pulse).toFixed(2)})`;
      g.setLineDash([8, 6]);
      g.lineDashOffset = -(t * 95);
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(14, 0);
      g.lineTo(len, 0);
      g.stroke();
      g.restore();

      // Gathering charge ring at muzzle
      g.strokeStyle = "#e0a2ff";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, 10 + (b.laserTele % 0.35) * 34, 0, TAU);
      g.stroke();
    } else {
      // Multi-layered blazing violet-white Tesla beam
      const wMod = 1 + Math.sin(t * 48) * 0.14;
      g.lineCap = "round";

      // Wide outer violet plasma sheath
      g.strokeStyle = "rgba(176,68,255,0.38)";
      g.lineWidth = 28 * wMod;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(len, 0);
      g.stroke();

      // Mid magenta-violet core
      g.strokeStyle = "rgba(222,138,255,0.82)";
      g.lineWidth = 14 * wMod;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(len, 0);
      g.stroke();

      // Blinding white plasma center
      g.strokeStyle = "#ffffff";
      g.lineWidth = 5.2 * wMod;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(len, 0);
      g.stroke();

      // Crackling electric arcs dancing along the beam
      const seed = Math.floor(t * 28);
      drawElectricArc(g, 16, -2, len, -2, 12, 10, seed + 3, "#d88aff", "#ffffff", 1.8);
      drawElectricArc(g, 16, 2, len, 2, 11, 10, seed + 17, "#9c4eff", "#fff6ff", 1.4);

      // Muzzle plasma flare
      drawEnergyGlow(g, 0, 0, 26 * wMod, "#ffffff", "rgba(218,124,255,0.92)", "rgba(148,50,255,0)", 1);
    }
    g.restore();
  }

  function drawHorizontalBossLaser(g, b, cy, variant) {
    // variant: 'mecha' (Boss 4), 'hydro' (Boss 5), 'sky' (Boss 6), 'chrono' (Boss 7), 'eclipse' (Boss 8)
    if (!(b.laserTele > 0 || b.laserOn > 0)) return;
    const t = num(b.t, 0);
    const by = num(b.y, 200);
    const ly = num(b.laserA, by + cy) - by;
    const beamLen = 580;
    const startX = variant === "eclipse" ? -40 : variant === "chrono" ? -42 : variant === "sky" ? -46 : variant === "hydro" ? -38 : -18;
    const isHydro = variant === "hydro";
    const isSky = variant === "sky";
    const isChrono = variant === "chrono";
    const isEclipse = variant === "eclipse";

    g.save();
    if (b.laserTele > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 28);
      const laneH = 34;

      // Translucent pulsing danger corridor
      const lg = g.createLinearGradient(0, ly - laneH * 0.5, 0, ly + laneH * 0.5);
      if (isHydro) {
        lg.addColorStop(0, "rgba(42,216,255,0.06)");
        lg.addColorStop(0.5, `rgba(76,232,255,${(0.32 * pulse).toFixed(2)})`);
        lg.addColorStop(1, "rgba(42,216,255,0.06)");
      } else if (isEclipse) {
        lg.addColorStop(0, "rgba(180,52,255,0.08)");
        lg.addColorStop(0.5, `rgba(255,44,86,${(0.38 * pulse).toFixed(2)})`);
        lg.addColorStop(1, "rgba(180,52,255,0.08)");
      } else if (isChrono) {
        lg.addColorStop(0, "rgba(255,204,72,0.06)");
        lg.addColorStop(0.5, `rgba(255,78,96,${(0.34 * pulse).toFixed(2)})`);
        lg.addColorStop(1, "rgba(255,204,72,0.06)");
      } else {
        lg.addColorStop(0, "rgba(255,44,82,0.08)");
        lg.addColorStop(0.5, `rgba(255,66,94,${(0.34 * pulse).toFixed(2)})`);
        lg.addColorStop(1, "rgba(255,44,82,0.08)");
      }
      g.fillStyle = lg;
      g.fillRect(-beamLen, ly - laneH * 0.5, beamLen + startX, laneH);

      // Top & bottom crisp danger boundary lines
      g.strokeStyle = isHydro
        ? `rgba(128,246,255,${(0.55 * pulse).toFixed(2)})`
        : isEclipse
          ? `rgba(255,72,102,${(0.72 * pulse).toFixed(2)})`
          : isChrono
            ? `rgba(255,224,104,${(0.62 * pulse).toFixed(2)})`
            : `rgba(255,112,130,${(0.58 * pulse).toFixed(2)})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(-beamLen, ly - laneH * 0.5);
      g.lineTo(startX, ly - laneH * 0.5);
      g.moveTo(-beamLen, ly + laneH * 0.5);
      g.lineTo(startX, ly + laneH * 0.5);
      g.stroke();

      // Dashed center targeting line
      g.save();
      g.strokeStyle = isHydro ? "#aef8ff" : isEclipse ? "#ff4668" : isChrono ? "#ff5e74" : "#ffe08a";
      g.setLineDash([10, 6]);
      g.lineDashOffset = t * 140;
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(-beamLen, ly);
      g.lineTo(startX, ly);
      g.stroke();
      g.restore();

      // Scrolling warning chevrons pointing left
      g.strokeStyle = isHydro ? "rgba(180,252,255,0.72)" : isEclipse ? "rgba(255,224,104,0.82)" : isChrono ? "rgba(116,246,255,0.78)" : "rgba(255,212,120,0.75)";
      g.lineWidth = 2;
      const shift = (t * 160) % 52;
      for (let cx = startX - 24 - shift; cx > -beamLen + 20; cx -= 52) {
        g.beginPath();
        g.moveTo(cx + 8, ly - 8);
        g.lineTo(cx, ly);
        g.lineTo(cx + 8, ly + 8);
        g.stroke();
      }

      // Charging energy vortex at emitter
      drawEnergyGlow(
        g,
        startX,
        ly,
        16 + pulse * 10,
        "#ffffff",
        isHydro ? "rgba(86,238,255,0.88)" : isEclipse ? "rgba(204,92,255,0.92)" : isChrono ? "rgba(255,214,82,0.92)" : "rgba(255,84,108,0.9)",
        "rgba(0,0,0,0)",
        0.95
      );
    } else {
      // ACTIVE ROARING LASER BEAM!
      const wMod = 1 + Math.sin(t * 52) * 0.12;
      const outerH = (isEclipse ? 48 : isSky || isChrono ? 44 : 40) * wMod;
      const midH = (isEclipse ? 24 : isSky || isChrono ? 22 : 20) * wMod;
      const coreH = (isEclipse ? 10 : 9) * wMod;

      // Outer radiant sheath
      const og = g.createLinearGradient(0, ly - outerH * 0.5, 0, ly + outerH * 0.5);
      if (isHydro) {
        og.addColorStop(0, "rgba(20,180,255,0)");
        og.addColorStop(0.24, "rgba(42,216,255,0.68)");
        og.addColorStop(0.5, "rgba(180,252,255,0.95)");
        og.addColorStop(0.76, "rgba(42,216,255,0.68)");
        og.addColorStop(1, "rgba(20,180,255,0)");
      } else if (isEclipse) {
        og.addColorStop(0, "rgba(148,40,255,0)");
        og.addColorStop(0.22, "rgba(176,62,255,0.82)");
        og.addColorStop(0.5, "rgba(255,218,86,0.98)");
        og.addColorStop(0.78, "rgba(176,62,255,0.82)");
        og.addColorStop(1, "rgba(148,40,255,0)");
      } else if (isChrono) {
        og.addColorStop(0, "rgba(66,220,255,0)");
        og.addColorStop(0.22, "rgba(82,232,255,0.72)");
        og.addColorStop(0.5, "rgba(255,222,92,0.96)");
        og.addColorStop(0.78, "rgba(82,232,255,0.72)");
        og.addColorStop(1, "rgba(66,220,255,0)");
      } else {
        og.addColorStop(0, "rgba(255,34,74,0)");
        og.addColorStop(0.22, isSky ? "rgba(255,36,84,0.78)" : "rgba(255,48,76,0.76)");
        og.addColorStop(0.5, "rgba(255,214,96,0.96)");
        og.addColorStop(0.78, isSky ? "rgba(255,36,84,0.78)" : "rgba(255,48,76,0.76)");
        og.addColorStop(1, "rgba(255,34,74,0)");
      }
      g.fillStyle = og;
      g.fillRect(-beamLen, ly - outerH * 0.5, beamLen + startX, outerH);

      // Scorching mid plasma / hydro / chrono / eclipse stream
      g.fillStyle = isHydro ? "rgba(136,248,255,0.88)" : isEclipse ? "rgba(255,222,96,0.92)" : isChrono ? "rgba(255,222,96,0.9)" : "rgba(255,196,76,0.86)";
      g.fillRect(-beamLen, ly - midH * 0.5, beamLen + startX, midH);

      // Pure white-hot center core
      g.fillStyle = isHydro ? "#f4ffff" : "#fffce8";
      g.fillRect(-beamLen, ly - coreH * 0.5, beamLen + startX, coreH);

      if (isHydro) {
        const rShift = (t * 360) % 64;
        g.strokeStyle = "rgba(232,254,255,0.82)";
        g.lineWidth = 2.2;
        for (let rx = startX - 18 - rShift; rx > -beamLen + 20; rx -= 64) {
          const swell = 1 + (1 - clamp((startX - rx) / beamLen, 0, 1)) * 0.3;
          g.beginPath();
          g.ellipse(rx, ly, 4.5, outerH * 0.52 * swell, 0, 0, TAU);
          g.stroke();
        }
        g.fillStyle = "rgba(220,252,255,0.78)";
        for (let i = 0; i < 14; i++) {
          const sx = startX - ((t * 420 + i * 47) % beamLen);
          const side = i % 2 === 0 ? -1 : 1;
          const sy = ly + side * (outerH * 0.42 + (hash1(i * 11.3) * 10));
          g.beginPath();
          g.ellipse(sx, sy, 6, 2.2, 0, 0, TAU);
          g.fill();
        }
      } else {
        const seed = Math.floor(t * 30);
        drawElectricArc(
          g,
          startX,
          ly - midH * 0.55,
          -beamLen,
          ly - midH * 0.55,
          12,
          8,
          seed + 5,
          isEclipse ? "#d278ff" : isChrono ? "#66f0ff" : isSky ? "#ff4274" : "#ff6848",
          "#fff4b8",
          1.7
        );
        drawElectricArc(
          g,
          startX,
          ly + midH * 0.55,
          -beamLen,
          ly + midH * 0.55,
          12,
          8,
          seed + 23,
          isEclipse ? "#ffe058" : isChrono ? "#ffd858" : isSky ? "#ff285a" : "#ff9c38",
          "#ffffff",
          1.6
        );
        const rShift = (t * 420) % 78;
        g.strokeStyle = isEclipse ? "rgba(255,228,118,0.88)" : isChrono ? "rgba(116,246,255,0.82)" : "rgba(255,244,186,0.75)";
        g.lineWidth = 2;
        for (let rx = startX - 14 - rShift; rx > -beamLen + 20; rx -= 78) {
          g.beginPath();
          g.ellipse(rx, ly, 4, outerH * 0.48, 0, 0, TAU);
          g.stroke();
        }
      }

      drawEnergyGlow(
        g,
        startX,
        ly,
        32 * wMod,
        "#ffffff",
        isHydro ? "rgba(104,244,255,0.95)" : isEclipse ? "rgba(214,122,255,0.96)" : isChrono ? "rgba(255,222,92,0.95)" : "rgba(255,146,66,0.95)",
        "rgba(0,0,0,0)",
        1
      );
    }
    g.restore();
  }

  /* ==================== BOSS 0: XE LỒNG SẮT LÃO CÁO ==================== */
  function drawBoss0(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const vx = num(b.vx, 0);
    const charging = b.mode === "charge";
    const chug = Math.sin(t * 28) * (charging ? 1.4 : 0.7);
    const wheelRot = -(t * (charging ? 14 : 4.8) + num(b.x, 0) * 0.085);

    const hullHi = flash ? "#ffffff" : b.phase === 2 ? "#e24864" : "#786c8a";
    const hullMid = flash ? "#fff1cc" : b.phase === 2 ? "#9a1d36" : "#4b405c";
    const hullDark = flash ? "#e4cfa0" : b.phase === 2 ? "#541020" : "#282135";
    const trimCol = flash ? "#fff6c8" : "#e8aa46";

    // Ground shadow
    g.fillStyle = "rgba(0,0,0,0.34)";
    g.beginPath();
    g.ellipse(0, -1, 46, 5.5, 0, 0, TAU);
    g.fill();

    // Speed lines trailing behind during charge!
    if (charging) {
      g.save();
      g.strokeStyle = "rgba(255,146,82,0.58)";
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const sy = -54 + i * 13;
        const sl = 24 + ((t * 180 + i * 19) % 34);
        g.beginPath();
        g.moveTo(42, sy);
        g.lineTo(42 + sl, sy);
        g.stroke();
      }
      g.restore();
    }

    // Volumetric glowing yellow headlight cone projecting LEFT
    g.save();
    const coneAlpha = charging ? 0.36 + Math.sin(t * 24) * 0.1 : 0.25;
    const hlg = g.createLinearGradient(-40, -29, -172, -22);
    hlg.addColorStop(0, `rgba(255,232,126,${coneAlpha.toFixed(2)})`);
    hlg.addColorStop(0.55, `rgba(255,216,96,${(coneAlpha * 0.42).toFixed(2)})`);
    hlg.addColorStop(1, "rgba(255,216,96,0)");
    g.fillStyle = hlg;
    g.beginPath();
    g.moveTo(-40, -33);
    g.lineTo(-172, -52);
    g.lineTo(-172, -4);
    g.lineTo(-40, -24);
    g.closePath();
    g.fill();
    g.restore();

    g.save();
    g.translate(0, chug);
    g.rotate(clamp(vx * 0.00016, -0.05, 0.05));

    // Chugging vertical exhaust pipe & diesel smoke rings
    bevelPlate(
      g,
      30,
      -68,
      7,
      26,
      2,
      metalGrad(g, 30, -68, 37, -68, "#949cae", "#525868", "#272b35"),
      "#14161e",
      "rgba(255,255,255,0.35)"
    );
    g.fillStyle = "#1a1c24";
    g.fillRect(29, -70, 9, 3.5);
    const smokeDrift = 22 + Math.max(0, -vx * 0.09);
    for (let s = 0; s < 4; s++) {
      const sp = (t * (charging ? 2.6 : 1.5) + s * 0.25) % 1;
      const sx = 34 + sp * smokeDrift + Math.sin(t * 6 + s) * 3;
      const sy = -72 - sp * 26;
      const sr = 3.5 + sp * 7.5;
      g.fillStyle = `rgba(60,56,70,${((1 - sp) * 0.52).toFixed(2)})`;
      g.beginPath();
      g.arc(sx, sy, sr, 0, TAU);
      g.fill();
    }

    // Heavy undercarriage frame & axle beam
    g.fillStyle = "#191522";
    g.fillRect(-35, -18, 72, 9);

    // Reinforced rear steel cage interior (shadowed with mesh)
    g.fillStyle = "#161220";
    g.fillRect(-8, -54, 42, 32);
    g.strokeStyle = "rgba(120,108,148,0.22)";
    g.lineWidth = 1;
    for (let my = -48; my <= -26; my += 7) {
      g.beginPath();
      g.moveTo(-7, my);
      g.lineTo(33, my);
      g.stroke();
    }

    // Thick vertical reinforced iron cage bars with metallic glint
    for (let bx = -3; bx <= 29; bx += 8) {
      g.fillStyle = metalGrad(g, bx - 1.5, -54, bx + 2, -54, "#f0d49a", "#8e7f66", "#2a2334");
      g.fillRect(bx - 1.5, -54, 3.2, 32);
    }
    // Horizontal cross-bar
    bevelPlate(
      g,
      -9,
      -40,
      44,
      4,
      1,
      metalGrad(g, 0, -40, 0, -36, "#c4b69a", "#6e6258", "#2a2334"),
      "#14101c"
    );

    // Cage roof & rear armor frame
    bevelPlate(
      g,
      -10,
      -59,
      48,
      7,
      2,
      metalGrad(g, 0, -59, 0, -52, hullHi, hullMid, hullDark),
      "#120e1a",
      "rgba(255,255,255,0.34)"
    );
    bevelPlate(
      g,
      32,
      -56,
      8,
      38,
      2,
      metalGrad(g, 32, 0, 40, 0, hullHi, hullMid, hullDark),
      "#120e1a"
    );

    // Truck bed armored skirt + warning chevrons
    bevelPlate(
      g,
      -10,
      -23,
      50,
      9,
      2,
      metalGrad(g, 0, -23, 0, -14, hullHi, hullMid, hullDark),
      "#120e1a"
    );
    drawHazardStripes(g, -6, -21, 38, 5, "#f2bc2e", "#1b1724", 6);

    // Angled armored front cab
    g.save();
    g.beginPath();
    g.moveTo(-32, -56);
    g.lineTo(-8, -56);
    g.lineTo(-8, -14);
    g.lineTo(-40, -14);
    g.lineTo(-40, -34);
    g.closePath();
    g.fillStyle = metalGrad(g, -40, -56, -8, -14, hullHi, hullMid, hullDark);
    g.fill();
    g.strokeStyle = "#14101d";
    g.lineWidth = 1.6;
    g.stroke();

    // Cab top specular bevel
    g.strokeStyle = "rgba(255,255,255,0.34)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-31, -54.5);
    g.lineTo(-9, -54.5);
    g.stroke();
    g.restore();

    // Tinted armored windshield + Lão Cáo silhouette & glowing amber eyes
    g.save();
    g.beginPath();
    g.moveTo(-30, -51);
    g.lineTo(-12, -51);
    g.lineTo(-12, -35);
    g.lineTo(-36, -35);
    g.closePath();
    g.fillStyle = "#182436";
    g.fill();
    g.clip();

    // Shadowed Lão Cáo head & pointed fox ears inside cab
    g.fillStyle = "#0a0812";
    g.beginPath();
    g.moveTo(-27, -34);
    g.lineTo(-27, -45);
    g.lineTo(-29, -51);
    g.lineTo(-23, -46);
    g.lineTo(-18, -51);
    g.lineTo(-16, -44);
    g.lineTo(-15, -34);
    g.closePath();
    g.fill();

    // Glowing amber predatory eyes
    g.fillStyle = charging ? "#ff4d3d" : "#ffc938";
    g.beginPath();
    g.moveTo(-28, -43);
    g.lineTo(-23, -41.5);
    g.lineTo(-27.5, -40.5);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(-21, -43);
    g.lineTo(-16.5, -41.5);
    g.lineTo(-20.5, -40.5);
    g.closePath();
    g.fill();

    // Glass reflection diagonal
    g.fillStyle = "rgba(180,224,255,0.22)";
    g.beginPath();
    g.moveTo(-33, -52);
    g.lineTo(-26, -52);
    g.lineTo(-32, -34);
    g.lineTo(-37, -34);
    g.closePath();
    g.fill();
    g.restore();

    // Windshield metal frame
    g.strokeStyle = trimCol;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-30, -51);
    g.lineTo(-12, -51);
    g.lineTo(-12, -35);
    g.lineTo(-36, -35);
    g.closePath();
    g.stroke();

    // Roof warning siren beacon (pulses red/amber!)
    const sirenPulse = charging ? 0.5 + 0.5 * Math.sin(t * 28) : 0.3 + 0.3 * Math.sin(t * 7);
    g.fillStyle = "#2b2636";
    g.fillRect(-25, -60, 10, 4);
    g.fillStyle = charging ? "#ff3044" : "#ff9a38";
    g.beginPath();
    g.arc(-20, -61, 3.6, Math.PI, TAU);
    g.fill();
    drawEnergyGlow(g, -20, -61, 10 + sirenPulse * 7, "#fff4d2", charging ? "rgba(255,44,68,0.8)" : "rgba(255,168,54,0.5)", "rgba(0,0,0,0)", sirenPulse);

    // Front headlight housing & bright lens
    g.fillStyle = "#2b2535";
    g.fillRect(-42, -33, 5, 9);
    g.fillStyle = "#fff4ad";
    g.fillRect(-43, -32, 3, 7);

    // Spiny ramming front bumper (flashes bright crimson during charge!)
    const ramFlash = charging && Math.sin(t * 32) > -0.15;
    const ramGrad = ramFlash
      ? metalGrad(g, -51, -28, -36, -10, "#ff9688", "#ff3444", "#8a101c")
      : metalGrad(g, -51, -28, -36, -10, "#b8c0ce", "#687082", "#262a36");
    g.fillStyle = ramGrad;
    g.strokeStyle = "#120e18";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-38, -28);
    g.lineTo(-49, -25);
    g.lineTo(-42, -21);
    g.lineTo(-52, -17);
    g.lineTo(-42, -14);
    g.lineTo(-48, -9);
    g.lineTo(-37, -11);
    g.closePath();
    g.fill();
    g.stroke();
    if (ramFlash) {
      drawEnergyGlow(g, -46, -18, 16, "#fff0cc", "rgba(255,48,68,0.85)", "rgba(255,30,40,0)", 0.9);
    }

    // Armored wheel fenders
    g.fillStyle = hullDark;
    g.strokeStyle = trimCol;
    g.lineWidth = 1.6;
    for (const wx of [-23, 21]) {
      g.beginPath();
      g.arc(wx, -11, 14.5, Math.PI * 1.05, Math.PI * 1.95);
      g.stroke();
    }

    // Rivets across cab & cage frame
    drawRivets(g, [
      [-11, -53], [-11, -37], [-11, -26], [-37, -31], [-37, -18],
      [35, -53], [35, -36], [35, -19], [-5, -56], [10, -56], [24, -56]
    ], 1.2);

    g.restore(); // end chug transform

    // 2 Detailed rotating spoked wheels (anchored cleanly on floor)
    drawSpokedWheel(g, -23, -12, 12, wheelRot, trimCol, charging ? "#ff5248" : "#f5c452");
    drawSpokedWheel(g, 21, -12, 12, wheelRot, trimCol, charging ? "#ff5248" : "#f5c452");
  }

  /* ==================== BOSS 1: VUA CHUỘT THIẾT GIÁP ==================== */
  function drawBoss1(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const vy = num(b.vy, 0);
    const floorY = (G && Number.isFinite(G.floorY)) ? G.floorY : 316;
    const airH = Math.max(0, floorY - num(b.y, floorY));
    const breathe = Math.sin(t * 4.4) * 1.8;

    const steelHi = flash ? "#ffffff" : b.phase === 2 ? "#e85468" : "#a89888";
    const steelMid = flash ? "#fff2cf" : b.phase === 2 ? "#9e2036" : "#6c594b";
    const steelDark = flash ? "#e4cfa4" : b.phase === 2 ? "#4a0f1d" : "#342822";
    const goldHi = flash ? "#ffffff" : "#ffe88a";
    const goldMid = flash ? "#fff4be" : "#dfa236";

    // Ground shadow (scales softly with jump height)
    if (airH < 140) {
      const shScale = clamp(1 - airH / 160, 0.35, 1);
      g.fillStyle = `rgba(0,0,0,${(0.32 * shScale).toFixed(2)})`;
      g.beginPath();
      g.ellipse(0, airH - 1, 36 * shScale, 5 * shScale, 0, 0, TAU);
      g.fill();
    }

    // Whipping segmented metal tail behind right
    g.save();
    let tx = 18;
    let ty = -18 + breathe * 0.5;
    for (let i = 1; i <= 6; i++) {
      const wave = Math.sin(t * 6.8 - i * 0.72) * (5 + i * 1.6);
      const nx = 18 + i * 7.2;
      const ny = -18 - i * 2.2 + wave;
      const rad = Math.max(2.6, 6.2 - i * 0.55);
      g.strokeStyle = "#1c161c";
      g.lineWidth = rad * 2 + 1.5;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo(nx, ny);
      g.stroke();

      g.strokeStyle = i % 2 === 0 ? steelHi : steelMid;
      g.lineWidth = rad * 1.65;
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo(nx, ny);
      g.stroke();
      tx = nx;
      ty = ny;
    }
    // Sharp metallic tail blade tip
    g.fillStyle = steelHi;
    g.strokeStyle = "#181216";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(tx - 2, ty - 4);
    g.lineTo(tx + 10, ty - 1);
    g.lineTo(tx - 1, ty + 5);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();

    // Billowing tattered dark royal cape
    g.save();
    const capeLift = clamp(-vy * 0.03, -8, 12);
    const fl1 = Math.sin(t * 7.2) * 5;
    const fl2 = Math.cos(t * 6.1) * 6;
    const cg = g.createLinearGradient(0, -54, 42, -4);
    cg.addColorStop(0, flash ? "#ffe8cc" : "#5e152c");
    cg.addColorStop(0.55, flash ? "#e4c4a2" : "#300d1c");
    cg.addColorStop(1, "#180812");
    g.fillStyle = cg;
    g.beginPath();
    g.moveTo(-14, -50 + breathe);
    g.lineTo(20, -50 + breathe);
    g.quadraticCurveTo(38 + fl1, -30 - capeLift, 44 + fl2, -6 - capeLift);
    g.lineTo(31 + fl1, -11 - capeLift);
    g.lineTo(24 + fl2 * 0.6, -4 - capeLift);
    g.lineTo(13, -12 - capeLift * 0.5);
    g.lineTo(2, -5);
    g.closePath();
    g.fill();
    g.strokeStyle = goldMid;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(19, -49 + breathe);
    g.quadraticCurveTo(36 + fl1, -29 - capeLift, 42 + fl2, -8 - capeLift);
    g.stroke();
    g.restore();

    // Heavy armored greaves & clawed boots
    const legBend = vy < -20 ? -5 : vy > 20 ? 3 : 0;
    for (const lx of [-14, 10]) {
      bevelPlate(
        g,
        lx - 6,
        -20 + legBend * 0.4,
        14,
        17,
        3,
        metalGrad(g, lx - 6, -20, lx + 8, -3, steelHi, steelMid, steelDark),
        "#181214",
        "rgba(255,255,255,0.34)"
      );
      // Iron claws
      g.fillStyle = "#c8ceda";
      g.beginPath();
      g.moveTo(lx - 7, -3);
      g.lineTo(lx - 11, 0);
      g.lineTo(lx - 3, 0);
      g.closePath();
      g.fill();
    }

    // Broad riveted chest armor (torso)
    g.save();
    g.translate(0, breathe);
    bevelPlate(
      g,
      -26,
      -52,
      52,
      36,
      11,
      metalGrad(g, -26, -52, 26, -16, steelHi, steelMid, steelDark),
      "#181115",
      "rgba(255,255,255,0.38)"
    );

    // Sculpted layered chest cuirass & glowing red core belt buckle
    bevelPlate(
      g,
      -18,
      -47,
      36,
      18,
      5,
      metalGrad(g, -18, -47, 18, -29, "#c4b6a6", steelMid, steelDark),
      "#1c1418",
      "rgba(255,255,255,0.42)"
    );
    g.fillStyle = "#261b20";
    g.fillRect(-23, -26, 46, 7);
    g.fillStyle = goldMid;
    g.fillRect(-7, -27, 14, 9);
    g.fillStyle = "#ff3a4c";
    g.beginPath();
    g.arc(0, -22.5, 3.2, 0, TAU);
    g.fill();

    drawRivets(g, [
      [-21, -46], [21, -46], [-21, -32], [21, -32], [-14, -44], [14, -44], [-14, -33], [14, -33]
    ], 1.3);

    // Massive spiked shoulder pauldrons (right/back first, left/front after head)
    function drawPauldron(px, py, dir) {
      g.save();
      g.translate(px, py);
      g.fillStyle = metalGrad(g, -13, -10, 13, 10, steelHi, steelMid, steelDark);
      g.strokeStyle = "#161014";
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(0, 0, 13, Math.PI * 0.9, Math.PI * 2.1);
      g.lineTo(11, 8);
      g.lineTo(-11, 8);
      g.closePath();
      g.fill();
      g.stroke();

      // 3 iron shoulder spikes
      g.fillStyle = "#dce4f0";
      const spAngles = [-2.25, -1.57, -0.9];
      for (let s = 0; s < 3; s++) {
        const a = spAngles[s] + dir * 0.14;
        const bx = Math.cos(a) * 11;
        const by = Math.sin(a) * 11;
        const tx2 = Math.cos(a) * 20;
        const ty2 = Math.sin(a) * 20;
        g.beginPath();
        g.moveTo(bx - Math.sin(a) * 3, by + Math.cos(a) * 3);
        g.lineTo(tx2, ty2);
        g.lineTo(bx + Math.sin(a) * 3, by - Math.cos(a) * 3);
        g.closePath();
        g.fill();
        g.stroke();
      }
      drawRivets(g, [[-7, 3], [0, 4], [7, 3]], 1.2);
      g.restore();
    }

    drawPauldron(23, -46, 1);

    // Rat ears (armored rims + battle-notched inner ear)
    for (const ex of [-16, 16]) {
      g.fillStyle = flash ? "#fff6d8" : "#8e7064";
      g.strokeStyle = "#1d1416";
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(ex, -63, 10.5, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = "#5c3438";
      g.beginPath();
      g.arc(ex, -63, 5.5, 0, TAU);
      g.fill();
    }

    // Armored Rat King Head & fierce snarling snout
    g.fillStyle = metalGrad(g, -22, -66, 18, -42, steelHi, steelMid, steelDark);
    g.strokeStyle = "#161014";
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, -53, 17, 0, TAU);
    g.fill();
    g.stroke();

    // Projecting armored snout facing LEFT
    g.fillStyle = metalGrad(g, -30, -56, -8, -42, "#9a8274", "#5c4a40", "#2a201d");
    g.beginPath();
    g.moveTo(-8, -59);
    g.lineTo(-28, -54);
    g.lineTo(-30, -47);
    g.lineTo(-10, -42);
    g.closePath();
    g.fill();
    g.stroke();

    // Snarling jaw & bared gleaming fangs
    g.fillStyle = "#220a10";
    g.beginPath();
    g.moveTo(-27, -47);
    g.lineTo(-11, -46);
    g.lineTo(-12, -41);
    g.lineTo(-24, -42);
    g.closePath();
    g.fill();
    g.fillStyle = "#fff9e8";
    for (let fx = -25; fx <= -15; fx += 4) {
      g.beginPath();
      g.moveTo(fx, -47);
      g.lineTo(fx + 1.8, -42.5);
      g.lineTo(fx + 3.4, -47);
      g.closePath();
      g.fill();
    }

    // Dark crimson visor housing + glowing crimson eyes
    g.fillStyle = "#14080c";
    g.fillRect(-19, -58, 22, 8);
    g.fillStyle = "#ff2e44";
    g.beginPath();
    g.moveTo(-17, -56.5);
    g.lineTo(-8, -54.5);
    g.lineTo(-16, -52);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(-5, -54.5);
    g.lineTo(2, -56.5);
    g.lineTo(1, -52);
    g.closePath();
    g.fill();
    drawEnergyGlow(g, -13, -54, 8, "#fff2c6", "rgba(255,36,64,0.85)", "rgba(255,20,40,0)", 0.85);

    // Gleaming golden jagged crown on head with ruby gems!
    g.fillStyle = metalGrad(g, -15, -78, 15, -63, goldHi, goldMid, "#8c5612", goldHi);
    g.strokeStyle = "#362008";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-14, -64);
    g.lineTo(-16, -77);
    g.lineTo(-8, -70);
    g.lineTo(0, -80);
    g.lineTo(8, -70);
    g.lineTo(16, -77);
    g.lineTo(14, -64);
    g.closePath();
    g.fill();
    g.stroke();
    // Crown rubies
    for (const rx of [-8, 0, 8]) {
      g.fillStyle = "#ff2e54";
      g.beginPath();
      g.arc(rx, -67.5, 2.2, 0, TAU);
      g.fill();
      g.fillStyle = "#ffd6de";
      g.fillRect(rx - 0.8, -68.5, 1.2, 1.2);
    }

    // Front pauldron
    drawPauldron(-21, -45, -1);

    // Articulated giant metallic war-hammer arm swinging with b.t & jump vy!
    const jumpSwing = clamp(-vy * 0.0032, -0.95, 0.95);
    const armAng = Math.sin(t * 4.2) * 0.42 + jumpSwing;
    g.save();
    g.translate(-22, -40);
    g.rotate(armAng);

    // Upper armored forearm
    bevelPlate(
      g,
      -18,
      -5,
      20,
      10,
      3,
      metalGrad(g, -18, -5, 2, 5, steelHi, steelMid, steelDark),
      "#181216"
    );

    // Giant war-hammer handle & massive anvil head
    g.save();
    g.translate(-16, 0);
    g.rotate(-0.35 + Math.sin(t * 4.2 - 0.5) * 0.25);

    // Reinforced iron haft
    bevelPlate(
      g,
      -3.5,
      -32,
      7,
      44,
      2,
      metalGrad(g, -3.5, 0, 3.5, 0, "#b8c0d0", "#667082", "#282c38"),
      "#12141c"
    );

    // Colossal chamfered iron war-hammer head
    g.fillStyle = metalGrad(g, -18, -42, 18, -22, "#d8e0ec", "#7d889c", "#323846", "#a8b4c8");
    g.strokeStyle = "#12151e";
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(-17, -42);
    g.lineTo(13, -42);
    g.lineTo(22, -32);
    g.lineTo(13, -22);
    g.lineTo(-17, -22);
    g.lineTo(-21, -26);
    g.lineTo(-21, -38);
    g.closePath();
    g.fill();
    g.stroke();

    // Glowing impact face & gold band on hammer
    g.fillStyle = goldMid;
    g.fillRect(-5, -42, 9, 20);
    g.fillStyle = vy > 80 ? "#ff6838" : "#ffbb4a";
    g.fillRect(-21, -37, 3.5, 10);
    drawRivets(g, [[-13, -38], [-13, -26], [9, -38], [9, -26]], 1.3);

    g.restore();
    g.restore();

    g.restore(); // end breathe
  }

  /* ==================== BOSS 2: CHIẾN THUYỀN HƠI NƯỚC ĐEN ==================== */
  function drawBoss2(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const hullHi = flash ? "#ffffff" : b.phase === 2 ? "#d6425c" : "#627894";
    const hullMid = flash ? "#fff1cc" : b.phase === 2 ? "#8c1b32" : "#34465c";
    const hullDark = flash ? "#e0cda2" : b.phase === 2 ? "#460e1c" : "#1a2432";
    const brassHi = flash ? "#ffffff" : "#ffe696";
    const brassMid = flash ? "#fff2c2" : "#d89c3c";
    const brassDark = "#6e4614";

    // Target aim angle toward player G.p (clamped to left-facing naval firing arc)
    const bx = num(b.x, 0);
    const by = num(b.y, 316);
    const px = (G && G.p && Number.isFinite(G.p.x)) ? G.p.x : bx - 240;
    const py = (G && G.p && Number.isFinite(G.p.y)) ? G.p.y - 14 : by - 24;
    function calcCannonAngle(ox, oy) {
      let a = Math.atan2(py - (by + oy), px - (bx + ox));
      if (a < 0) a += TAU;
      return clamp(a, Math.PI * 0.62, Math.PI * 1.38);
    }

    // 2 Towering smoking brass-ringed funnels behind deck
    const funnels = [
      { x: -10, y: -82, w: 17, h: 38 },
      { x: 14, y: -76, w: 15, h: 34 }
    ];
    for (let f = 0; f < funnels.length; f++) {
      const fn = funnels[f];
      // Billowing dark steam & glowing orange embers
      for (let s = 0; s < 5; s++) {
        const sp = (t * 1.35 + s * 0.2 + f * 0.45) % 1;
        const sx = fn.x + fn.w * 0.5 + sp * 28 + Math.sin(t * 4 + s) * 4;
        const sy = fn.y - 3 - sp * 34;
        const sr = 5 + sp * 11;
        g.fillStyle = `rgba(38,42,54,${((1 - sp) * 0.54).toFixed(2)})`;
        g.beginPath();
        g.arc(sx, sy, sr, 0, TAU);
        g.fill();
        if (s % 2 === 0) {
          g.fillStyle = `rgba(255,146,56,${((1 - sp) * 0.8).toFixed(2)})`;
          g.beginPath();
          g.arc(sx - 3, sy + 2, 1.6, 0, TAU);
          g.fill();
        }
      }
      // Funnel iron shaft
      bevelPlate(
        g,
        fn.x,
        fn.y,
        fn.w,
        fn.h,
        2,
        metalGrad(g, fn.x, 0, fn.x + fn.w, 0, "#5e6a7c", "#2c3442", "#141922"),
        "#0c1018"
      );
      // Double gleaming brass collars
      bevelPlate(g, fn.x - 1.5, fn.y + 4, fn.w + 3, 5, 1, metalGrad(g, fn.x, 0, fn.x + fn.w, 0, brassHi, brassMid, brassDark), "#2b1908");
      bevelPlate(g, fn.x - 1.5, fn.y + 15, fn.w + 3, 4.5, 1, metalGrad(g, fn.x, 0, fn.x + fn.w, 0, brassHi, brassMid, brassDark), "#2b1908");
      // Flared dark rim
      g.fillStyle = "#121620";
      g.fillRect(fn.x - 2, fn.y - 2, fn.w + 4, 4);
    }

    // Rear armored conning tower / bridge + fluttering dark pennant
    bevelPlate(
      g,
      26,
      -62,
      24,
      22,
      2,
      metalGrad(g, 26, -62, 50, -40, hullHi, hullMid, hullDark),
      "#0f1620",
      "rgba(255,255,255,0.28)"
    );
    // Glowing bridge window slits
    g.fillStyle = "#ff9c3b";
    g.fillRect(29, -56, 7, 3.5);
    g.fillRect(39, -56, 7, 3.5);
    // Flag mast & waving pennant
    g.strokeStyle = "#8d9aae";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(42, -62);
    g.lineTo(42, -84);
    g.stroke();
    g.fillStyle = "#b8243a";
    const pw = Math.sin(t * 9) * 3;
    g.beginPath();
    g.moveTo(42, -83);
    g.quadraticCurveTo(51, -81 + pw, 58, -79 - pw);
    g.lineTo(52, -76);
    g.lineTo(57, -73 + pw);
    g.lineTo(42, -73);
    g.closePath();
    g.fill();

    // Massive dark ironclad dreadnought hull & raked armored bow
    g.save();
    g.beginPath();
    g.moveTo(-54, -44);
    g.lineTo(52, -44);
    g.lineTo(52, 2);
    g.lineTo(-34, 2);
    g.lineTo(-47, -18);
    g.closePath();
    g.fillStyle = metalGrad(g, -54, -44, 52, 2, hullHi, hullMid, hullDark);
    g.fill();
    g.strokeStyle = "#0e1520";
    g.lineWidth = 2;
    g.stroke();

    // Riveted steel armor plating seams along bow
    g.strokeStyle = "rgba(12,18,28,0.65)";
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-48, -28);
    g.lineTo(50, -28);
    g.moveTo(-42, -13);
    g.lineTo(50, -13);
    g.moveTo(-18, -44);
    g.lineTo(-14, 1);
    g.moveTo(14, -44);
    g.lineTo(14, 1);
    g.stroke();

    // Armored upper deck gunwale bevel
    bevelPlate(
      g,
      -55,
      -47,
      108,
      6,
      2,
      metalGrad(g, 0, -47, 0, -41, "#9aaec8", "#4e6078", "#202b3a"),
      "#101722",
      "rgba(255,255,255,0.45)"
    );
    g.restore();

    drawRivets(g, [
      [-45, -39], [-30, -39], [-10, -39], [8, -39], [28, -39], [44, -39],
      [-40, -23], [-22, -23], [-4, -23], [18, -23], [36, -23]
    ], 1.25);

    // Glowing furnace portholes along hull side
    const glowFlick = 0.78 + Math.sin(t * 14) * 0.22;
    for (let i = 0; i < 4; i++) {
      const px2 = -8 + i * 16;
      const py2 = -20;
      g.fillStyle = brassMid;
      g.beginPath();
      g.arc(px2, py2, 5.2, 0, TAU);
      g.fill();
      g.fillStyle = "#26120c";
      g.beginPath();
      g.arc(px2, py2, 3.6, 0, TAU);
      g.fill();
      g.fillStyle = `rgba(255,134,42,${glowFlick.toFixed(2)})`;
      g.beginPath();
      g.arc(px2, py2, 3.1, 0, TAU);
      g.fill();
      g.fillStyle = "#fff1b2";
      g.beginPath();
      g.arc(px2 - 0.8, py2 - 0.8, 1.3, 0, TAU);
      g.fill();
    }

    // Ornate golden cat-skull bow emblem on forward prow!
    g.save();
    g.translate(-35, -31);
    g.fillStyle = metalGrad(g, -9, -9, 9, 9, brassHi, brassMid, brassDark);
    g.strokeStyle = "#3a2208";
    g.lineWidth = 1.2;
    // Skull cranium + pointed cat ears
    g.beginPath();
    g.moveTo(-7, -2);
    g.lineTo(-8, -10);
    g.lineTo(-2, -6);
    g.lineTo(2, -6);
    g.lineTo(8, -10);
    g.lineTo(7, -2);
    g.quadraticCurveTo(8, 6, 4, 8);
    g.lineTo(-4, 8);
    g.quadraticCurveTo(-8, 6, -7, -2);
    g.closePath();
    g.fill();
    g.stroke();
    // Glowing ember cat-skull eyes & nose
    g.fillStyle = "#ff4e32";
    g.beginPath();
    g.arc(-3, -1, 1.8, 0, TAU);
    g.arc(3, -1, 1.8, 0, TAU);
    g.fill();
    g.fillStyle = "#321808";
    g.fillRect(-1, 2, 2, 2);
    g.restore();

    // Dangling heavy iron anchor chain & spiked anchor swaying gently
    g.save();
    const sway = Math.sin(t * 2.5) * 4;
    g.strokeStyle = "#252b36";
    g.lineWidth = 2.4;
    for (let c = 0; c < 5; c++) {
      const f = c / 4;
      const cx2 = -44 + sway * f;
      const cy2 = -22 + c * 5;
      g.beginPath();
      g.ellipse(cx2, cy2, 2.2, 3.2, sway * 0.05, 0, TAU);
      g.stroke();
    }
    const ax = -44 + sway;
    const ay = 1;
    g.strokeStyle = "#8a96a8";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(ax, ay - 7);
    g.lineTo(ax, ay + 1);
    g.moveTo(ax - 7, ay - 2);
    g.quadraticCurveTo(ax, ay + 5, ax + 7, ay - 2);
    g.stroke();
    g.restore();

    // 2 Recoiling brass naval deck cannons aiming toward G.p!
    function drawNavalCannon(ox, oy, scale, phaseShift) {
      const ang = calcCannonAngle(ox, oy);
      const recoil = Math.pow(Math.max(0, Math.sin(t * 4.8 + phaseShift)), 8) * 5.5;
      g.save();
      g.translate(ox, oy);

      // Armored turret cupola
      g.fillStyle = metalGrad(g, -10, -8, 10, 8, hullHi, hullMid, hullDark);
      g.strokeStyle = "#101620";
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(0, 0, 9 * scale, Math.PI, TAU);
      g.lineTo(9 * scale, 4);
      g.lineTo(-9 * scale, 4);
      g.closePath();
      g.fill();
      g.stroke();

      // Rotating brass barrel
      g.rotate(ang);
      g.translate(-recoil, 0);
      bevelPlate(
        g,
        2,
        -4.2 * scale,
        24 * scale,
        8.4 * scale,
        2,
        metalGrad(g, 0, -4.2 * scale, 0, 4.2 * scale, brassHi, brassMid, brassDark),
        "#2a1a08",
        "rgba(255,255,255,0.5)"
      );
      // Flared brass muzzle collar
      g.fillStyle = brassHi;
      g.strokeStyle = "#2a1a08";
      g.lineWidth = 1.2;
      g.fillRect(22 * scale, -5.2 * scale, 4.5 * scale, 10.4 * scale);
      g.strokeRect(22 * scale, -5.2 * scale, 4.5 * scale, 10.4 * scale);

      // Muzzle ember glint on recoil
      if (recoil > 2.2) {
        drawEnergyGlow(g, 27 * scale, 0, 10 * scale, "#fff8d6", "rgba(255,112,50,0.9)", "rgba(255,60,20,0)", 0.9);
      }
      g.restore();
    }

    drawNavalCannon(-22, -48, 1.05, 0);
    drawNavalCannon(-34, -17, 0.88, 1.6);

    // Animated waterline foam wake & churning sea spray at base
    g.save();
    for (let i = 0; i < 8; i++) {
      const fx = -50 + i * 14 + Math.sin(t * 5 + i * 1.1) * 3;
      const fy = 1 + Math.cos(t * 6.5 + i * 1.4) * 2.2;
      const fw = 9 + (i % 3) * 3;
      g.fillStyle = i % 2 === 0 ? "rgba(210,250,255,0.78)" : "rgba(104,224,255,0.55)";
      g.beginPath();
      g.ellipse(fx, fy, fw, 3.2, 0, 0, TAU);
      g.fill();
    }
    // Bow wave crest curling left
    g.fillStyle = "rgba(232,253,255,0.88)";
    g.beginPath();
    g.moveTo(-46, 2);
    g.quadraticCurveTo(-56, -8 + Math.sin(t * 8) * 3, -44, -10);
    g.quadraticCurveTo(-40, -2, -32, 3);
    g.closePath();
    g.fill();
    g.restore();
  }

  /* ==================== BOSS 3: THÁP PHÁO ĐỒNG HỒ (2 PHASE) ==================== */
  function drawBoss3(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const rage = b.phase === 2 ? 1.55 : 1;

    const bronzeHi = flash ? "#ffffff" : "#f2c672";
    const bronzeMid = flash ? "#fff2c2" : "#b87a30";
    const bronzeDark = "#4f2f10";
    const gothicHi = flash ? "#ffffff" : b.phase === 2 ? "#c43866" : "#7c589c";
    const gothicMid = flash ? "#ffe8c6" : b.phase === 2 ? "#7a1a40" : "#4b2e68";
    const gothicDark = "#211234";

    // Swinging metallic gothic pendulum below the fortress
    g.save();
    const pendAng = Math.sin(t * 2.9 * rage) * 0.5;
    g.translate(0, cy + 28);
    g.rotate(pendAng);
    g.strokeStyle = metalGrad(g, -2, 0, 2, 0, bronzeHi, bronzeMid, bronzeDark);
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 28);
    g.stroke();
    // Ornate pendulum bob
    g.fillStyle = metalGrad(g, -11, 22, 11, 40, bronzeHi, bronzeMid, bronzeDark);
    g.strokeStyle = "#24140a";
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(0, 20);
    g.lineTo(11, 30);
    g.lineTo(0, 41);
    g.lineTo(-11, 30);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = b.phase === 2 ? "#ff4e88" : "#c484ff";
    g.beginPath();
    g.arc(0, 30, 3.8, 0, TAU);
    g.fill();
    g.restore();

    // 3 Interlocking counter-rotating toothed bronze gears behind hull
    const g1Grad = metalGrad(g, -46, cy - 42, -6, cy - 2, bronzeHi, bronzeMid, bronzeDark);
    const g2Grad = metalGrad(g, 8, cy - 38, 46, cy + 2, "#ffd98c", "#a46a28", "#482a0e");
    const g3Grad = metalGrad(g, 2, cy + 4, 42, cy + 44, bronzeHi, "#9d682a", bronzeDark);
    drawGear(g, -28, cy - 22, 22, 16, 12, t * 1.4 * rage, g1Grad, "#28180a", "#ffe69e");
    drawGear(g, 28, cy - 18, 19, 14, 10, -t * 1.75 * rage, g2Grad, "#28180a", "#ffd478");
    drawGear(g, 23, cy + 23, 21, 15, 11, t * 1.55 * rage, g3Grad, "#28180a", "#ffe69e");

    // Gothic fortress octagonal flange & spire finials
    g.save();
    g.translate(0, cy);
    g.fillStyle = metalGrad(g, -38, -44, 38, 44, gothicHi, gothicMid, gothicDark);
    g.strokeStyle = "#180c24";
    g.lineWidth = 1.8;
    // Cardinal gothic spires
    for (let s = 0; s < 4; s++) {
      g.save();
      g.rotate((s * TAU) / 4);
      g.beginPath();
      g.moveTo(-7, -34);
      g.lineTo(0, -49);
      g.lineTo(7, -34);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }

    // Main outer clock casing
    g.beginPath();
    g.arc(0, 0, 37, 0, TAU);
    g.fill();
    g.stroke();

    // Ornate double-beveled gold rim
    g.strokeStyle = metalGrad(g, -34, -34, 34, 34, "#fff0a8", "#dfa034", "#704210", "#ffe494");
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 33, 0, TAU);
    g.stroke();

    // Deep midnight clock face
    const dialGrad = g.createRadialGradient(0, 0, 4, 0, 0, 29);
    dialGrad.addColorStop(0, b.phase === 2 ? "#361238" : "#281844");
    dialGrad.addColorStop(0.7, "#160e26");
    dialGrad.addColorStop(1, "#0b0614");
    g.fillStyle = dialGrad;
    g.beginPath();
    g.arc(0, 0, 29.5, 0, TAU);
    g.fill();

    // Subtle filigree inner dial ring
    g.strokeStyle = "rgba(232,186,92,0.38)";
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 0, 21.5, 0, TAU);
    g.stroke();

    // 12 Ornate Roman-style clock tick marks around dial
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI * 0.5;
      const isCard = i % 3 === 0;
      const rIn = isCard ? 21 : 23.5;
      const rOut = 28;
      g.strokeStyle = isCard ? "#ffe688" : "rgba(232,188,104,0.85)";
      g.lineWidth = isCard ? 2.6 : 1.4;
      g.beginPath();
      g.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      g.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      g.stroke();
      if (isCard) {
        // Roman double-bar flourish
        const px = -Math.sin(a) * 2.2;
        const py = Math.cos(a) * 2.2;
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(Math.cos(a) * (rIn + 1) + px, Math.sin(a) * (rIn + 1) + py);
        g.lineTo(Math.cos(a) * (rOut - 1) + px, Math.sin(a) * (rOut - 1) + py);
        g.stroke();
      }
    }

    // Spinning ornate gilded clock hands
    const hourA = t * 1.9 * rage;
    const minA = -t * 4.8 * rage;
    g.save();
    g.rotate(hourA);
    g.fillStyle = "#ffe478";
    g.beginPath();
    g.moveTo(-4, -2.4);
    g.lineTo(19, 0);
    g.lineTo(-4, 2.4);
    g.closePath();
    g.fill();
    g.restore();

    g.save();
    g.rotate(minA);
    g.fillStyle = "#ff688c";
    g.beginPath();
    g.moveTo(-4, -1.8);
    g.lineTo(25, 0);
    g.lineTo(-4, 1.8);
    g.closePath();
    g.fill();
    g.restore();

    // Central pulsing violet Tesla plasma core!
    const coreR = 10.5 + Math.sin(t * 10) * 1.8 + (b.laserOn > 0 ? 4 : 0);
    drawEnergyGlow(
      g,
      0,
      0,
      coreR * 1.9,
      "#ffffff",
      b.phase === 2 ? "rgba(235,84,255,0.92)" : "rgba(182,110,255,0.88)",
      "rgba(110,30,220,0)",
      1
    );
    g.strokeStyle = "#ffe896";
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, 0, 10.5, 0, TAU);
    g.stroke();

    // Phase 2: jagged Tesla plasma arcs snapping across dial & gears!
    if (b.phase === 2) {
      const seed = Math.floor(t * 20);
      drawElectricArc(g, 0, 0, -28, -22, 5, 6, seed + 1, "#e288ff", "#ffffff", 1.7);
      drawElectricArc(g, 0, 0, 28, -18, 5, 6, seed + 9, "#ff68a8", "#ffffff", 1.5);
      drawElectricArc(g, 0, 0, 22, 24, 5, 6, seed + 17, "#c46eff", "#ffffff", 1.6);
    }

    // Perimeter bronze rivets
    const rPts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 8;
      rPts.push([Math.cos(a) * 35.5, Math.sin(a) * 35.5]);
    }
    drawRivets(g, rPts, 1.25);

    g.restore();

    // Sweeping Violet Lightning Laser (drawn on top of hub for clean emission!)
    drawBoss3Laser(g, b, cy);
  }

  /* ==================== BOSS 4: ĐẠI TƯỚNG MECHA-KURO (2 PHASE) ==================== */
  function drawBoss4(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const hover = Math.sin(t * 4.5) * 2.5;
    const isP2 = b.phase === 2;

    const armorHi = flash ? "#ffffff" : isP2 ? "#f04664" : "#6c485c";
    const armorMid = flash ? "#fff1cc" : isP2 ? "#9a1834" : "#3a2232";
    const armorDark = flash ? "#dfc79c" : isP2 ? "#460a18" : "#1c101a";
    const steelHi = flash ? "#ffffff" : "#cad4e4";
    const steelDark = "#2d3344";
    const goldHi = flash ? "#ffffff" : "#ffe686";
    const goldMid = "#d9922c";

    // Draw Mega-Laser behind or seamlessly integrated from chest reactor
    drawHorizontalBossLaser(g, b, cy, "mecha");

    g.save();
    g.translate(0, hover);

    // Twin rear hovering thruster pods & roaring anime jet flames
    for (const tx of [-24, 24]) {
      bevelPlate(
        g,
        tx - 9,
        -22,
        18,
        15,
        3,
        metalGrad(g, tx - 9, -22, tx + 9, -7, "#768098", "#3a4052", "#1a1d28"),
        "#0e1018"
      );
      drawThrusterFlame(
        g,
        tx,
        -7,
        Math.PI * 0.5 + (tx < 0 ? 0.14 : -0.14),
        26 + (isP2 ? 8 : 0),
        7.5,
        t + (tx > 0 ? 0.4 : 0),
        isP2 ? "rgba(255,44,86,0.85)" : "rgba(255,104,48,0.8)",
        "#ffd254",
        "#ffffff"
      );
    }

    // Articulated twin shoulder missile / plasma pods!
    for (const side of [-1, 1]) {
      const podBob = Math.sin(t * 4.2 + side) * 2.4;
      g.save();
      g.translate(side * 44, -64 + podBob);
      g.rotate(side * (0.08 + Math.sin(t * 3.1) * 0.06));
      bevelPlate(
        g,
        -12,
        -13,
        24,
        26,
        4,
        metalGrad(g, -12, -13, 12, 13, armorHi, armorMid, armorDark),
        "#140a10",
        "rgba(255,255,255,0.36)"
      );
      // Gold trim band
      g.fillStyle = goldMid;
      g.fillRect(-11, -2, 22, 3.5);
      // 4 glowing missile/plasma launcher tubes
      for (const mx of [-5, 5]) {
        for (const my of [-7.5, 6.5]) {
          g.fillStyle = "#12080d";
          g.beginPath();
          g.arc(mx, my, 3.4, 0, TAU);
          g.fill();
          g.fillStyle = isP2 ? "#ffe862" : "#ff425c";
          g.beginPath();
          g.arc(mx, my, 2.1, 0, TAU);
          g.fill();
        }
      }
      g.restore();
    }

    // Armored samurai waist tassets / lower skirt plates
    for (const side of [-1, 1]) {
      g.fillStyle = metalGrad(g, side * 10, -24, side * 34, -4, armorHi, armorMid, armorDark);
      g.strokeStyle = "#160a12";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(side * 6, -24);
      g.lineTo(side * 30, -24);
      g.lineTo(side * 35, -5);
      g.lineTo(side * 10, -8);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = goldMid;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(side * 11, -9);
      g.lineTo(side * 33, -6);
      g.stroke();
    }

    // Heavy segmented armored torso
    g.fillStyle = metalGrad(g, -36, -66, 36, -16, armorHi, armorMid, armorDark);
    g.strokeStyle = "#140a10";
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-36, -64);
    g.lineTo(36, -64);
    g.lineTo(30, -18);
    g.lineTo(0, -10);
    g.lineTo(-30, -18);
    g.closePath();
    g.fill();
    g.stroke();

    // Sculpted layered chest armor wings + steel vents
    for (const side of [-1, 1]) {
      g.fillStyle = metalGrad(g, side * 12, -62, side * 34, -34, steelHi, "#6a748a", steelDark);
      g.strokeStyle = "#161018";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(side * 12, -60);
      g.lineTo(side * 33, -58);
      g.lineTo(side * 28, -34);
      g.lineTo(side * 14, -38);
      g.closePath();
      g.fill();
      g.stroke();
      // Glowing chest heat vents
      g.fillStyle = isP2 ? "#ffe862" : "#ff4a68";
      g.fillRect(side > 0 ? 18 : -27, -53, 9, 2.5);
      g.fillRect(side > 0 ? 17 : -26, -47, 9, 2.5);
    }

    drawRivets(g, [
      [-31, -59], [31, -59], [-26, -24], [26, -24], [-14, -20], [14, -20]
    ], 1.3);

    // Pulsing glowing chest plasma reactor core!
    const corePulse = 14 + Math.sin(t * 9) * 2.2 + ((b.laserTele > 0 || b.laserOn > 0) ? 4 : 0);
    // Titanium circular housing
    g.fillStyle = "#1a1018";
    g.strokeStyle = goldHi;
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(0, -39, 16, 0, TAU);
    g.fill();
    g.stroke();
    // Rotating aperture ticks
    g.save();
    g.translate(0, -39);
    g.rotate(t * (isP2 ? 3.8 : 1.8));
    g.strokeStyle = "rgba(255,218,120,0.75)";
    g.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.beginPath();
      g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
      g.lineTo(Math.cos(a) * 15, Math.sin(a) * 15);
      g.stroke();
    }
    g.restore();

    drawEnergyGlow(
      g,
      0,
      -39,
      corePulse * 1.45,
      "#ffffff",
      isP2 ? "rgba(255,222,72,0.96)" : "rgba(255,58,88,0.94)",
      "rgba(255,20,56,0)",
      1
    );

    // Sharp angular samurai-cat helmet!
    // Twin razor steel mecha-cat ears with glowing energy vents
    for (const side of [-1, 1]) {
      g.fillStyle = metalGrad(g, side * 10, -114, side * 36, -84, steelHi, armorMid, armorDark);
      g.strokeStyle = "#140a10";
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(side * 8, -86);
      g.lineTo(side * 25, -114);
      g.lineTo(side * 34, -84);
      g.closePath();
      g.fill();
      g.stroke();

      // Glowing inner-ear plasma slit
      g.fillStyle = isP2 ? "#ffe862" : "#ff405e";
      g.beginPath();
      g.moveTo(side * 14, -88);
      g.lineTo(side * 24, -104);
      g.lineTo(side * 27, -87);
      g.closePath();
      g.fill();
    }

    // Main angular helmet dome & cheek guards
    g.fillStyle = metalGrad(g, -32, -92, 32, -62, armorHi, armorMid, armorDark);
    g.strokeStyle = "#140a10";
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-28, -88);
    g.lineTo(28, -88);
    g.lineTo(34, -70);
    g.lineTo(22, -60);
    g.lineTo(-22, -60);
    g.lineTo(-34, -70);
    g.closePath();
    g.fill();
    g.stroke();

    // Ornate golden Samurai V-Crest (Kuwagata) on brow
    g.fillStyle = metalGrad(g, -22, -102, 22, -82, goldHi, goldMid, "#7a4610");
    g.strokeStyle = "#2b1608";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, -83);
    g.lineTo(-22, -97);
    g.lineTo(-14, -86);
    g.lineTo(0, -80);
    g.lineTo(14, -86);
    g.lineTo(22, -97);
    g.closePath();
    g.fill();
    g.stroke();

    // Menacing dark faceplate + scanning crimson/gold cyber-visor!
    g.fillStyle = "#10060a";
    g.beginPath();
    g.moveTo(-26, -79);
    g.lineTo(26, -79);
    g.lineTo(22, -66);
    g.lineTo(-22, -66);
    g.closePath();
    g.fill();
    g.strokeStyle = "#5a3242";
    g.lineWidth = 1.2;
    g.stroke();

    // Glowing visor bar + sweeping scanner eye beam
    const scanX = Math.sin(t * 4.8) * 14;
    const visorCol = isP2 ? "#ffe856" : "#ff324e";
    g.fillStyle = isP2 ? "rgba(255,224,72,0.45)" : "rgba(255,44,74,0.45)";
    g.fillRect(-21, -76, 42, 6);
    drawEnergyGlow(g, scanX, -73, 12, "#ffffff", visorCol, "rgba(255,30,60,0)", 1);
    g.fillStyle = "#ffffff";
    g.fillRect(scanX - 5, -75, 10, 4);

    // Metallic respirator chin guard
    bevelPlate(
      g,
      -12,
      -65,
      24,
      6,
      2,
      metalGrad(g, -12, -65, 12, -59, steelHi, "#6d7890", steelDark),
      "#120a10"
    );

    g.restore(); // end hover
  }

  /* ==================== BOSS 5: RỒNG BÃO LEVIATHAN-MECHA (2 PHASE) ==================== */
  function drawBoss5(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const isP2 = b.phase === 2;

    const scaleHi = flash ? "#ffffff" : isP2 ? "#d84874" : "#4482b4";
    const scaleMid = flash ? "#fff2cc" : isP2 ? "#841c42" : "#1c4068";
    const scaleDark = flash ? "#dccba4" : isP2 ? "#3e0d24" : "#0e223a";
    const finGlow = flash ? "#ffffff" : isP2 ? "#ff689c" : "#48ecff";
    const finCore = isP2 ? "#ffe878" : "#d8fdff";

    // Draw Sweeping Hydro-Laser first so dragon jaws visibly frame the emitter
    drawHorizontalBossLaser(g, b, cy, "hydro");

    // 5-Segment articulated serpentine steel sea-dragon trailing behind head!
    // Drawn back-to-front (i = 5 -> 1)
    const segs = [];
    for (let i = 1; i <= 5; i++) {
      segs.push({
        i,
        x: 16 + i * 19,
        y: cy + 6 + Math.sin(t * 3.6 - i * 0.8) * (11 + i * 1.8),
        r: Math.max(9.5, 22 - i * 2.2)
      });
    }

    for (let k = segs.length - 1; k >= 0; k--) {
      const sg = segs[k];
      const i = sg.i;

      // Tail hydro-fin fluke on segment 5
      if (i === 5) {
        g.save();
        g.translate(sg.x + 6, sg.y);
        g.rotate(Math.sin(t * 3.6 - 4.5) * 0.35);
        g.fillStyle = isP2 ? "rgba(255,104,156,0.72)" : "rgba(66,232,255,0.72)";
        g.strokeStyle = finCore;
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(16, -24, 30, -20);
        g.quadraticCurveTo(18, -4, 14, 0);
        g.quadraticCurveTo(18, 6, 28, 22);
        g.quadraticCurveTo(14, 24, 0, 0);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }

      // Translucent glowing aqua dorsal energy fin on top of each segment
      g.save();
      g.fillStyle = isP2 ? "rgba(255,104,156,0.68)" : "rgba(62,232,255,0.68)";
      g.strokeStyle = finCore;
      g.lineWidth = 1.3;
      const finH = 19 - i * 1.5;
      g.beginPath();
      g.moveTo(sg.x - sg.r * 0.4, sg.y - sg.r + 3);
      g.lineTo(sg.x + sg.r * 0.65, sg.y - sg.r - finH);
      g.lineTo(sg.x + sg.r * 0.85, sg.y - sg.r + 6);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();

      // Flexible steel ball-joint collar connecting to forward segment
      const prevX = k > 0 ? segs[k - 1].x : 8;
      const prevY = k > 0 ? segs[k - 1].y : cy + 4;
      g.strokeStyle = "#0e1d30";
      g.lineWidth = sg.r * 1.1;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(sg.x, sg.y);
      g.lineTo(prevX, prevY);
      g.stroke();

      // Layered armored steel rib-plate body segment
      g.fillStyle = metalGrad(g, sg.x - sg.r, sg.y - sg.r, sg.x + sg.r, sg.y + sg.r, scaleHi, scaleMid, scaleDark);
      g.strokeStyle = "#0b1626";
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(sg.x, sg.y, sg.r * 1.12, sg.r * 0.96, 0, 0, TAU);
      g.fill();
      g.stroke();

      // Steel rib ridge + glowing cyan gill-vent strip
      g.strokeStyle = finGlow;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(sg.x, sg.y, sg.r * 0.72, -Math.PI * 0.75, Math.PI * 0.45);
      g.stroke();

      drawRivets(g, [[sg.x - sg.r * 0.35, sg.y - sg.r * 0.4], [sg.x + sg.r * 0.35, sg.y + sg.r * 0.35]], 1.1);
    }

    // Sweeping translucent pectoral hydro-fin under neck
    g.save();
    g.fillStyle = isP2 ? "rgba(255,104,156,0.72)" : "rgba(64,234,255,0.72)";
    g.strokeStyle = finCore;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(2, cy + 14);
    g.quadraticCurveTo(18, cy + 36, 30, cy + 46 + Math.sin(t * 4.2) * 5);
    g.quadraticCurveTo(6, cy + 42, -10, cy + 28);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();

    // Articulated snapping lower jaw (opens WIDE during laserTele/laserOn!)
    const isFiring = b.laserTele > 0 || b.laserOn > 0;
    const jawAngle = isFiring ? -0.44 : -0.1 - Math.sin(t * 5) * 0.06;

    // Blazing hydro-reactor throat exposed inside open jaws!
    const throatR = isFiring ? 15 + Math.sin(t * 28) * 2.5 : 8 + Math.sin(t * 9) * 1.5;
    drawEnergyGlow(
      g,
      -26,
      cy + 4 + (isFiring ? 5 : 1),
      throatR * 1.6,
      "#ffffff",
      finGlow,
      "rgba(20,180,255,0)",
      isFiring ? 1 : 0.82
    );

    // Lower jaw steel mandible
    g.save();
    g.translate(-4, cy + 6);
    g.rotate(jawAngle);
    g.fillStyle = metalGrad(g, -44, 0, 8, 18, "#3e648c", "#182f4a", "#0c1828");
    g.strokeStyle = "#09121e";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(4, -2);
    g.lineTo(-42, 0);
    g.lineTo(-34, 15);
    g.lineTo(8, 14);
    g.closePath();
    g.fill();
    g.stroke();
    // Sharp metallic lower dragon fangs
    g.fillStyle = "#e8f8ff";
    for (let fx = -38; fx <= -18; fx += 9) {
      g.beginPath();
      g.moveTo(fx, 0);
      g.lineTo(fx + 3, -7);
      g.lineTo(fx + 6, 0);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Fierce armored sea-dragon upper skull & snout!
    g.fillStyle = metalGrad(g, -50, cy - 36, 30, cy + 12, scaleHi, scaleMid, scaleDark);
    g.strokeStyle = "#0a1524";
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-50, cy - 6);
    g.lineTo(-40, cy - 24);
    g.lineTo(-10, cy - 38);
    g.lineTo(28, cy - 28);
    g.lineTo(30, cy + 12);
    g.lineTo(-4, cy + 10);
    g.lineTo(-44, cy + 4);
    g.closePath();
    g.fill();
    g.stroke();

    // Upper dragon steel fangs
    g.fillStyle = "#effaff";
    for (let fx = -44; fx <= -20; fx += 10) {
      g.beginPath();
      g.moveTo(fx, cy + 4);
      g.lineTo(fx + 3, cy + 11.5);
      g.lineTo(fx + 6, cy + 4);
      g.closePath();
      g.fill();
    }

    // Swept-back horned metallic dragon crest & glowing energy fins
    g.fillStyle = metalGrad(g, -12, cy - 58, 28, cy - 28, finCore, finGlow, "#206890");
    g.strokeStyle = "#0c1d30";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-10, cy - 35);
    g.lineTo(18, cy - 58);
    g.lineTo(24, cy - 30);
    g.closePath();
    g.fill();
    g.stroke();
    // Secondary swept crest horn
    g.beginPath();
    g.moveTo(6, cy - 30);
    g.lineTo(34, cy - 48);
    g.lineTo(28, cy - 20);
    g.closePath();
    g.fill();
    g.stroke();

    // Armored brow ridge & glowing gill vents
    g.fillStyle = finGlow;
    g.fillRect(-30, cy - 25, 22, 3);
    g.fillRect(-2, cy - 16, 18, 3);
    g.fillRect(2, cy - 9, 16, 3);

    // Fierce storm-cyan glowing eye visor!
    g.fillStyle = "#08101c";
    g.beginPath();
    g.moveTo(-34, cy - 18);
    g.lineTo(-12, cy - 22);
    g.lineTo(-14, cy - 11);
    g.lineTo(-32, cy - 11);
    g.closePath();
    g.fill();
    const eyeCol = isP2 ? "#ffe856" : "#4cf4ff";
    g.fillStyle = eyeCol;
    g.beginPath();
    g.moveTo(-31, cy - 16);
    g.lineTo(-15, cy - 19);
    g.lineTo(-17, cy - 13);
    g.lineTo(-29, cy - 13);
    g.closePath();
    g.fill();
    drawEnergyGlow(g, -23, cy - 15.5, 10, "#ffffff", eyeCol, "rgba(40,220,255,0)", 0.9);

    drawRivets(g, [
      [-36, cy - 1], [-18, cy - 2], [4, cy - 24], [18, cy - 18], [18, cy + 4]
    ], 1.25);
  }

  /* ==================== BOSS 6: PHÁO ĐÀI BAY HẮC LONG (SKY-DREADNOUGHT) ==================== */
  function drawBoss6(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const isP2 = b.phase === 2;
    const isFiring = b.laserTele > 0 || b.laserOn > 0;

    const hullHi = flash ? "#ffffff" : isP2 ? "#c23456" : "#56688a";
    const hullMid = flash ? "#fff1cc" : isP2 ? "#6e162e" : "#26324c";
    const hullDark = flash ? "#dccba4" : isP2 ? "#320a18" : "#121928";
    const trimCol = flash ? "#fff4c6" : isP2 ? "#ff688a" : "#ff8666";
    const glowCol = isP2 ? "#ff3868" : "#ff6e54";

    const bx = num(b.x, 0);
    const by = num(b.y, 192);
    const px = (G && G.p && Number.isFinite(G.p.x)) ? G.p.x : bx - 260;
    const py = (G && G.p && Number.isFinite(G.p.y)) ? G.p.y - 14 : by + cy;

    // Draw Hắc Long Sky-Laser sweep
    drawHorizontalBossLaser(g, b, cy, "sky");

    // Rear twin jet afterburner flames
    drawThrusterFlame(g, 46, cy - 12, 0, 30 + (isP2 ? 8 : 0), 8.5, t, "rgba(255,66,54,0.85)", "#ffbe48", "#fffbe0");
    drawThrusterFlame(g, 46, cy + 12, 0, 30 + (isP2 ? 8 : 0), 8.5, t + 0.5, "rgba(255,66,54,0.85)", "#ffbe48", "#fffbe0");

    // 4 Fast-spinning vertical hover-rotor blades with translucent motion-blur discs!
    const rotors = [
      { x: -12, y: cy - 39, top: true },
      { x: 25, y: cy - 35, top: true },
      { x: -10, y: cy + 39, top: false },
      { x: 25, y: cy + 35, top: false }
    ];
    for (let r = 0; r < rotors.length; r++) {
      const rt = rotors[r];
      // Armored pylon strut connecting rotor to wing
      g.fillStyle = "#1c2438";
      g.fillRect(rt.x - 3, rt.top ? rt.y : rt.y - 12, 6, 12);

      // Translucent elliptical motion-blur rotor disc
      g.save();
      g.translate(rt.x, rt.y);
      const discG = g.createRadialGradient(0, 0, 2, 0, 0, 18);
      discG.addColorStop(0, "rgba(255,212,196,0.55)");
      discG.addColorStop(0.65, isP2 ? "rgba(255,74,112,0.34)" : "rgba(164,196,238,0.34)");
      discG.addColorStop(1, "rgba(120,160,220,0)");
      g.fillStyle = discG;
      g.beginPath();
      g.ellipse(0, 0, 19, 4.8, 0, 0, TAU);
      g.fill();

      // Strobing high-speed rotor blade crossbars
      const spin = Math.cos(t * 36 + r * 1.4);
      g.strokeStyle = "#e6eefc";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-17 * spin, 0);
      g.lineTo(17 * spin, 0);
      g.stroke();

      // Rotor center hub cap
      g.fillStyle = trimCol;
      g.beginPath();
      g.arc(0, 0, 3.2, 0, TAU);
      g.fill();
      g.restore();
    }

    // Swept armored upper & lower dreadnought wings
    for (const s of [-1, 1]) {
      g.fillStyle = metalGrad(g, -20, cy + s * 20, 46, cy + s * 42, "#3c4b6e", "#1e273c", "#101624");
      g.strokeStyle = "#0a0e18";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-18, cy + s * 20);
      g.lineTo(36, cy + s * 40);
      g.lineTo(48, cy + s * 22);
      g.closePath();
      g.fill();
      g.stroke();
      // Glowing wing leading-edge crimson strip
      g.strokeStyle = glowCol;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-14, cy + s * 22);
      g.lineTo(34, cy + s * 38);
      g.stroke();
    }

    // Sleek layered armored battleship hull
    g.fillStyle = metalGrad(g, -46, cy - 26, 48, cy + 26, hullHi, hullMid, hullDark);
    g.strokeStyle = "#0b101c";
    g.lineWidth = 1.9;
    g.beginPath();
    g.moveTo(-48, cy - 12);
    g.lineTo(-24, cy - 27);
    g.lineTo(46, cy - 23);
    g.lineTo(50, cy + 23);
    g.lineTo(-24, cy + 27);
    g.lineTo(-46, cy + 12);
    g.closePath();
    g.fill();
    g.stroke();

    // Raised armored deck carapace & panel seams
    bevelPlate(
      g,
      -18,
      cy - 18,
      58,
      36,
      5,
      metalGrad(g, -18, cy - 18, 40, cy + 18, hullHi, hullMid, hullDark),
      "#101624",
      "rgba(255,255,255,0.28)"
    );

    // Glowing crimson engine slits arrayed along flanks!
    const slitPulse = 0.72 + Math.sin(t * 14) * 0.28;
    g.fillStyle = isP2 ? `rgba(255,70,118,${slitPulse.toFixed(2)})` : `rgba(255,112,84,${slitPulse.toFixed(2)})`;
    for (let s = 0; s < 4; s++) {
      g.fillRect(-10 + s * 12, cy - 11, 8, 3.2);
      g.fillRect(-10 + s * 12, cy + 8, 8, 3.2);
    }
    // Central armored spine reactor channel
    g.fillStyle = "#121622";
    g.fillRect(-14, cy - 3.5, 48, 7);
    g.fillStyle = glowCol;
    g.fillRect(-12, cy - 1.5, 44, 3);

    drawRivets(g, [
      [-14, cy - 15], [8, cy - 15], [34, cy - 15], [-14, cy + 15], [8, cy + 15], [34, cy + 15]
    ], 1.2);

    // Sculpted glowing Crimson Dragon Prow at nose with opening plasma maw!
    const mawOpen = isFiring ? 10 : 3 + Math.sin(t * 6) * 1.5;

    // Blazing dragon-prow plasma cannon core inside maw
    drawEnergyGlow(
      g,
      -47,
      cy + 1,
      (isFiring ? 17 : 10) + Math.sin(t * 16) * 2,
      "#ffffff",
      glowCol,
      "rgba(255,24,60,0)",
      1
    );

    // Lower articulated crimson dragon jaw
    g.fillStyle = metalGrad(g, -58, cy + 2, -26, cy + 20, "#a82442", "#5c1226", "#280812");
    g.strokeStyle = trimCol;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-26, cy + 10);
    g.lineTo(-54, cy + 4 + mawOpen);
    g.lineTo(-42, cy + 18 + mawOpen * 0.6);
    g.lineTo(-22, cy + 20);
    g.closePath();
    g.fill();
    g.stroke();

    // Upper sculpted Crimson Dragon Prow skull & swept horns
    g.fillStyle = metalGrad(g, -60, cy - 26, -20, cy + 6, "#d93658", "#7e1834", "#320a18");
    g.strokeStyle = trimCol;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-58, cy - 2 - mawOpen * 0.45);
    g.lineTo(-42, cy - 22);
    g.lineTo(-20, cy - 25);
    g.lineTo(-18, cy + 4);
    g.lineTo(-46, cy + 1 - mawOpen * 0.3);
    g.closePath();
    g.fill();
    g.stroke();

    // Swept golden-crimson dragon horns
    g.fillStyle = metalGrad(g, -40, cy - 42, -8, cy - 22, "#ffe28a", trimCol, "#6e1830");
    g.beginPath();
    g.moveTo(-38, cy - 21);
    g.lineTo(-12, cy - 43);
    g.lineTo(-8, cy - 23);
    g.closePath();
    g.fill();
    g.stroke();

    // Fierce glowing dragon-prow eye
    g.fillStyle = "#10060c";
    g.fillRect(-38, cy - 16, 14, 7);
    g.fillStyle = isP2 ? "#ffe856" : "#ff4c74";
    g.beginPath();
    g.moveTo(-36, cy - 14);
    g.lineTo(-26, cy - 15.5);
    g.lineTo(-28, cy - 10.5);
    g.closePath();
    g.fill();

    // Twin articulated upper & lower wing plasma turrets tracking G.p!
    function drawWingTurret(tx, ty) {
      let a = Math.atan2(py - (by + ty), px - (bx + tx));
      if (a < 0) a += TAU;
      a = clamp(a, Math.PI * 0.58, Math.PI * 1.42);
      g.save();
      g.translate(tx, ty);
      // Swivel armored mount
      g.fillStyle = "#3a4868";
      g.strokeStyle = "#101624";
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(0, 0, 7.5, 0, TAU);
      g.fill();
      g.stroke();

      // Aiming twin plasma rail barrel
      g.rotate(a);
      bevelPlate(
        g,
        -2,
        -4,
        19,
        8,
        2,
        metalGrad(g, 0, -4, 0, 4, "#9eb0d0", "#465678", "#1e2638"),
        "#0e1422"
      );
      // Glowing plasma rail core
      g.fillStyle = glowCol;
      g.fillRect(6, -1.6, 13, 3.2);
      g.fillStyle = "#fff6cc";
      g.fillRect(14, -1.2, 4, 2.4);
      g.restore();
    }

    drawWingTurret(-30, cy - 25);
    drawWingTurret(-30, cy + 21);

    // Phase 2: shimmering hexagonal/faceted crimson energy shields!
    if (isP2) {
      g.save();
      const shAlpha = 0.36 + Math.sin(t * 11) * 0.14;
      g.strokeStyle = `rgba(255,76,120,${(shAlpha + 0.3).toFixed(2)})`;
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(-10, cy, 56, Math.PI * 0.62, Math.PI * 1.38);
      g.stroke();

      // Faceted hexagonal energy cells along front shield arc
      g.fillStyle = `rgba(255,58,108,${(shAlpha * 0.45).toFixed(2)})`;
      g.strokeStyle = `rgba(255,176,198,${(shAlpha * 0.85).toFixed(2)})`;
      g.lineWidth = 1.1;
      for (let h = -2; h <= 2; h++) {
        const ha = Math.PI + h * 0.22;
        const hx = -10 + Math.cos(ha) * 54;
        const hy = cy + Math.sin(ha) * 52;
        g.beginPath();
        for (let v = 0; v < 6; v++) {
          const va = (v / 6) * TAU + t * 0.4;
          const vx = hx + Math.cos(va) * 8;
          const vy = hy + Math.sin(va) * 8;
          if (v === 0) g.moveTo(vx, vy);
          else g.lineTo(vx, vy);
        }
        g.closePath();
        g.fill();
        g.stroke();
      }
      g.restore();
    }
  }

  /* ==================== BOSS 7 (#8): CHRONO-SPHINX ==================== */
  function drawBoss7(g, G, b, flash, cy) {
    const t = num(b.t, 0);
    const isP2 = b.phase === 2;
    const rev = (isP2 || (G && num(G.chronoShift, 0) > 0)) ? -1 : 1;
    const hover = Math.sin(t * 3.1) * 3.5;

    // Sweeping horizontal Clock-Hand Laser (drawn behind body)
    drawHorizontalBossLaser(g, b, cy, "chrono");

    g.save();
    g.translate(0, hover);

    // 1. Massive Rotating Antique-Gold & Cyan Zodiac Clock Halo behind Sphinx
    g.save();
    g.translate(4, cy - 4);
    drawGear(g, 0, 0, 62, 52, 16, rev * t * (isP2 ? 0.85 : 0.35), isP2 ? "#2d2842" : "#4b381e", "#ffd868", "#66f0ff");
    g.strokeStyle = isP2 ? "rgba(102,240,255,0.8)" : "rgba(255,216,104,0.72)";
    g.lineWidth = 2.2;
    g.beginPath(); g.arc(0, 0, 56, 0, TAU); g.stroke();
    // 12 Radiant Clock Ticks
    g.save();
    g.rotate(rev * t * (isP2 ? 1.15 : 0.4));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const major = i % 3 === 0;
      g.strokeStyle = major ? "#66f0ff" : "#ffe282";
      g.lineWidth = major ? 2.6 : 1.4;
      g.beginPath();
      g.moveTo(Math.cos(a) * (major ? 44 : 48), Math.sin(a) * (major ? 44 : 48));
      g.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
      g.stroke();
    }
    g.restore();
    // Spinning Clock Hands reversing rapidly in Phase 2!
    g.save();
    g.rotate(rev * t * (isP2 ? 2.8 : 0.9));
    g.strokeStyle = "#ffe678";
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(44, 0); g.stroke();
    g.rotate(rev * t * (isP2 ? 4.4 : 1.8));
    g.strokeStyle = isP2 ? "#ff4868" : "#66f0ff";
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(32, 0); g.stroke();
    g.restore();
    g.restore();

    // 2. Two Independent Floating Mechanical Hands with Crackling Energy Tethers!
    const hxL = -62 + Math.sin(t * 2.5) * 7;
    const hyL = cy + 6 + Math.cos(t * 3.1) * 11;
    const hxR = 58 + Math.cos(t * 2.3) * 7;
    const hyR = cy - 4 + Math.sin(t * 2.8) * 11;
    const arcSeed = Math.floor(t * 20);
    drawElectricArc(g, -28, cy + 4, hxL + 8, hyL, 5, 7, arcSeed + 3, isP2 ? "#ff4e72" : "#66f0ff", "#fff8d0", 1.7);
    drawElectricArc(g, 28, cy + 2, hxR - 8, hyR, 5, 7, arcSeed + 19, "#66f0ff", "#fff8d0", 1.7);

    const drawSphinxHand = function (hx, hy, side) {
      g.save();
      g.translate(hx, hy);
      g.rotate(Math.sin(t * 3 + side) * 0.16);
      // Glowing palm energy core
      drawEnergyGlow(g, side * -3, 0, 14, "#ffffff", isP2 ? "rgba(255,78,108,0.85)" : "rgba(102,240,255,0.85)", "rgba(0,0,0,0)", 0.85);
      // Armored antique-gold gauntlet palm
      bevelPlate(
        g, -11, -12, 22, 24, 5,
        metalGrad(g, -11, -12, 11, 12, flash ? "#ffffff" : "#ffe28a", flash ? "#fff0cc" : "#c89232", "#5e3e14"),
        "#1a120a",
        "rgba(255,250,210,0.48)"
      );
      // Cerulean lapis plate inlay
      g.fillStyle = isP2 ? "#9a1d38" : "#1e5ea8";
      roundRectPath(g, -6, -7, 12, 14, 3);
      g.fill();
      g.fillStyle = isP2 ? "#ff6884" : "#66f0ff";
      g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill();
      // 3 Articulated mechanical claw fingers
      for (let f = -1; f <= 1; f++) {
        const fy = f * 7.5;
        const fx = side < 0 ? -15 : 10;
        bevelPlate(g, fx, fy - 2.5, 6.5, 5, 1.5, "#e6b852", "#1a120a");
      }
      g.restore();
    };
    drawSphinxHand(hxL, hyL, -1);
    drawSphinxHand(hxR, hyR, 1);

    // 3. Sweeping Armored Wing-Plates & Gilded Sphinx Torso
    const goldHi = flash ? "#ffffff" : "#ffe58c";
    const goldMid = flash ? "#fff2cc" : "#c99230";
    const goldDark = flash ? "#dfcaa0" : "#5e3f14";
    const lapis = flash ? "#e8f6ff" : (isP2 ? "#8c1a34" : "#1c5ea8");

    // Shoulder wing fins
    g.fillStyle = metalGrad(g, -48, cy - 20, 48, cy + 20, goldHi, goldMid, goldDark);
    g.strokeStyle = "#1a120c";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-46, cy - 8); g.lineTo(-26, cy - 26); g.lineTo(26, cy - 26); g.lineTo(46, cy - 8);
    g.lineTo(36, cy + 28); g.lineTo(0, cy + 44); g.lineTo(-36, cy + 28);
    g.closePath();
    g.fill(); g.stroke();

    // Lapis-blue & gold chest pectoral collar
    g.fillStyle = lapis;
    g.beginPath();
    g.moveTo(-34, cy - 14); g.lineTo(34, cy - 14); g.lineTo(24, cy + 24); g.lineTo(0, cy + 36); g.lineTo(-24, cy + 24);
    g.closePath();
    g.fill(); g.stroke();
    drawRivets(g, [[-30, cy - 10], [30, cy - 10], [-20, cy + 20], [20, cy + 20]], 1.4);

    // 4. Giant Rotating Chest Hourglass Core!
    g.save();
    g.translate(0, cy + 8);
    const hgRot = isP2 ? Math.sin(t * 2.6) * 0.45 + (G && num(G.chronoShift, 0) > 0 ? t * 3.5 : 0) : Math.sin(t * 1.4) * 0.14;
    g.rotate(hgRot);
    drawEnergyGlow(g, 0, 0, 22, "#ffffff", isP2 ? "rgba(102,240,255,0.88)" : "rgba(255,214,82,0.85)", "rgba(0,0,0,0)", 0.85);
    // Hourglass caps
    bevelPlate(g, -13, -20, 26, 4.5, 1.5, "#ffe078", "#241608");
    bevelPlate(g, -13, 15.5, 26, 4.5, 1.5, "#ffe078", "#241608");
    // Hourglass crystal shell
    g.fillStyle = isP2 ? "rgba(102,240,255,0.34)" : "rgba(255,244,200,0.28)";
    g.strokeStyle = "#fff0a8";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-10, -15); g.quadraticCurveTo(-9, -4, -2, 0); g.quadraticCurveTo(-9, 4, -10, 15);
    g.lineTo(10, 15); g.quadraticCurveTo(9, 4, 2, 0); g.quadraticCurveTo(9, -4, 10, -15);
    g.closePath();
    g.fill(); g.stroke();
    // Glowing golden-cyan sand pouring inside core
    g.fillStyle = isP2 ? "#7ef4ff" : "#ffd854";
    g.beginPath(); g.moveTo(-7, -12); g.lineTo(7, -12); g.lineTo(1.5, -1); g.lineTo(-1.5, -1); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-8, 14); g.lineTo(0, 4); g.lineTo(8, 14); g.closePath(); g.fill();
    g.strokeStyle = "#ffffff"; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, -1); g.lineTo(0, 13); g.stroke();
    g.restore();

    // 5. Pharaoh Nemes Headdress (Gold & Cerulean Blue Stripes) + Feline Ears
    const hy = cy - 28;
    g.save();
    g.beginPath();
    g.moveTo(-36, hy + 18);
    g.lineTo(-42, hy - 4);
    g.quadraticCurveTo(-30, hy - 28, 0, hy - 28);
    g.quadraticCurveTo(30, hy - 28, 42, hy - 4);
    g.lineTo(36, hy + 18);
    g.lineTo(20, hy + 12);
    g.lineTo(-20, hy + 12);
    g.closePath();
    g.fillStyle = metalGrad(g, -42, hy - 28, 42, hy + 18, goldHi, goldMid, goldDark);
    g.fill();
    // Alternating Cerulean Blue Stripes clipped to Nemes silhouette!
    g.save();
    g.clip();
    g.fillStyle = lapis;
    for (let sy = hy - 22; sy <= hy + 14; sy += 7.5) {
      g.fillRect(-44, sy, 88, 3.6);
    }
    g.restore();
    g.strokeStyle = "#18100a";
    g.lineWidth = 1.6;
    g.stroke();

    // Mechanical Cat-Sphinx Ears atop Nemes
    g.fillStyle = metalGrad(g, -22, hy - 42, 22, hy - 18, goldHi, goldMid, goldDark);
    g.beginPath();
    g.moveTo(-22, hy - 20); g.lineTo(-17, hy - 42); g.lineTo(-7, hy - 25); g.closePath();
    g.moveTo(7, hy - 25); g.lineTo(17, hy - 42); g.lineTo(22, hy - 20); g.closePath();
    g.fill(); g.stroke();
    // Inner glowing cyan ear slits
    g.fillStyle = isP2 ? "#ff4e72" : "#66f0ff";
    g.beginPath();
    g.moveTo(-18, hy - 23); g.lineTo(-16, hy - 35); g.lineTo(-11, hy - 25); g.closePath();
    g.moveTo(11, hy - 25); g.lineTo(16, hy - 35); g.lineTo(18, hy - 23); g.closePath();
    g.fill();

    // Central Golden Cobra Uraeus Crest
    g.fillStyle = "#ffe268";
    g.strokeStyle = "#241608";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-4, hy - 18); g.quadraticCurveTo(0, hy - 36, 4, hy - 18); g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = isP2 ? "#ff385c" : "#66f0ff";
    g.beginPath(); g.arc(0, hy - 24, 2.5, 0, TAU); g.fill();

    // 6. Sphinx Face & Phase 2 Split-Open Pharaoh Mask!
    // Inner Face Cavity (revealed when Phase 2 splits the mask!)
    g.fillStyle = "#101424";
    roundRectPath(g, -17, hy - 16, 34, 26, 7);
    g.fill();
    g.strokeStyle = "#ffd868";
    g.lineWidth = 1.4;
    g.stroke();

    if (isP2) {
      // Exposed Blazing Blue-Gold Crystal Core inside open mask!
      drawEnergyGlow(g, 0, hy + 1, 15, "#ffffff", "rgba(102,240,255,0.95)", "rgba(255,58,92,0)", 1);
      g.fillStyle = "#7ef4ff";
      g.beginPath();
      g.moveTo(0, hy - 8); g.lineTo(7, hy + 1); g.lineTo(0, hy + 9); g.lineTo(-7, hy + 1);
      g.closePath();
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(0, hy + 1, 3, 0, TAU); g.fill();
    }

    // Two Sliding Pharaoh Mask Cheek/Jaw Plates (closed in Phase 1, opened outward in Phase 2!)
    const split = isP2 ? 10 : 0;
    for (const side of [-1, 1]) {
      g.save();
      g.translate(side * split, 0);
      bevelPlate(
        g, side < 0 ? -17 : 0, hy - 14, 17, 23, 4,
        metalGrad(g, -16, hy - 14, 16, hy + 10, goldHi, goldMid, goldDark),
        "#1a120a",
        "rgba(255,250,210,0.42)"
      );
      g.restore();
    }

    // Piercing Crystal Eyes (blazing golden-cyan in P1 -> fiery red-cyan in P2!)
    const eyeCol = isP2 ? "#ff365c" : "#66f0ff";
    const eyeGlow = isP2 ? "rgba(255,54,92,0.85)" : "rgba(102,240,255,0.85)";
    for (const ex of [-7.5, 7.5]) {
      drawEnergyGlow(g, ex, hy - 5, 8.5, "#ffffff", eyeGlow, "rgba(0,0,0,0)", 0.9);
      g.fillStyle = eyeCol;
      g.beginPath();
      g.moveTo(ex - 4.5, hy - 5); g.lineTo(ex, hy - 7.8); g.lineTo(ex + 4.5, hy - 5); g.lineTo(ex, hy - 2.4);
      g.closePath();
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(ex, hy - 5, 1.5, 0, TAU); g.fill();
    }
    g.restore();

    g.restore();
  }

  /* ==================== BOSS 8 (#9): OMEGA-ECLIPSE (3 PHASE HD) ==================== */
  function drawBoss8(g, G, b, flashArg, cyArg) {
    if (!g || !b) return;
    const t = num(b.t, 0);
    const ph = clamp(num(b.phase, 1), 1, 3);
    const isP2 = ph >= 2;
    const isP3 = ph >= 3;
    const flash = typeof flashArg === "boolean" ? flashArg : num(b.hitT, 0) > 0;
    const cy = typeof cyArg === "number" && Number.isFinite(cyArg) ? cyArg : -Math.max(40, num(b.h, 112)) * 0.5;
    const hover = Math.sin(t * (isP3 ? 3.8 : 2.6)) * (isP3 ? 4.5 : 3.2);
    const spinMul = isP3 ? 2.1 : isP2 ? 1.45 : 1.0;
    const wingSpread = isP3 ? 1.46 : isP2 ? 1.18 : 0.85;
    const arcSeed = Math.floor(t * 22);

    // Sweeping Purple-Gold Void Laser (drawn behind core)
    drawHorizontalBossLaser(g, b, cy, "eclipse");

    g.save();
    g.translate(0, hover);

    // 1. Two Counter-Rotating Sacred Golden-Violet Halo Rings (plus Phase 3 Supernova Ring)
    g.save();
    g.translate(0, cy);

    if (isP3) {
      // Expanding blazing supernova shock-ring in Phase 3
      const sr = 72 + Math.sin(t * 8) * 4;
      g.strokeStyle = "rgba(255,212,86,0.55)";
      g.lineWidth = 3.2;
      g.beginPath();
      g.arc(0, 0, sr, 0, TAU);
      g.stroke();
      g.strokeStyle = "rgba(255,68,96,0.48)";
      g.lineWidth = 1.6;
      g.setLineDash([10, 8]);
      g.beginPath();
      g.arc(0, 0, sr + 7, 0, TAU);
      g.stroke();
      g.setLineDash([]);
    }

    // Outer Halo Ring (Clockwise — Imperial Gold + Violet Zodiac Nodes)
    g.save();
    g.rotate(t * 0.48 * spinMul);
    g.strokeStyle = isP3 ? "#ffe668" : "#ffd252";
    g.lineWidth = 3.0;
    g.beginPath();
    g.arc(0, 0, 62, 0, TAU);
    g.stroke();
    g.strokeStyle = "rgba(200,110,255,0.68)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, 57, 0, TAU);
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const major = i % 3 === 0;
      const rIn = major ? 50 : 55;
      const rOut = major ? 69 : 65;
      g.strokeStyle = major ? (isP3 ? "#ff5a76" : "#fff2a8") : "#d88cff";
      g.lineWidth = major ? 2.6 : 1.5;
      g.beginPath();
      g.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      g.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      g.stroke();
      if (major) {
        g.fillStyle = isP3 ? "#ffe866" : "#d88cff";
        g.beginPath();
        g.arc(Math.cos(a) * 62, Math.sin(a) * 62, 4.2, 0, TAU);
        g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(Math.cos(a) * 62, Math.sin(a) * 62, 1.8, 0, TAU);
        g.fill();
      }
    }
    g.restore();

    // Inner Halo Ring (Counter-Clockwise — Royal Violet + Golden Filigree)
    g.save();
    g.rotate(-t * 0.78 * spinMul);
    g.strokeStyle = isP3 ? "#ff6884" : "#c86eff";
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(0, 0, 46, 0, TAU);
    g.stroke();
    g.strokeStyle = "rgba(255,224,116,0.78)";
    g.lineWidth = 1.6;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.arc(0, 0, 41, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      g.save();
      g.rotate(a);
      g.fillStyle = i % 2 === 0 ? "#ffe268" : "#d88cff";
      g.beginPath();
      g.moveTo(46, -3.5);
      g.lineTo(52, 0);
      g.lineTo(46, 3.5);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.restore();
    g.restore();

    // 2. Four Articulated Multi-Layer Energy Wing-Blades (Widen Dramatically Across Phase 1 -> 2 -> 3!)
    const wings = [
      { sx: -1, sy: -1, baseAng: -0.62 },
      { sx: 1, sy: -1, baseAng: -0.62 },
      { sx: -1, sy: 1, baseAng: 0.56 },
      { sx: 1, sy: 1, baseAng: 0.56 },
    ];
    for (let w = 0; w < wings.length; w++) {
      const wg = wings[w];
      const flap = Math.sin(t * (isP3 ? 5.2 : 3.2) + w * 1.1) * (isP3 ? 0.14 : 0.08);
      const anchorX = wg.sx * (24 + (wingSpread - 0.85) * 26);
      const anchorY = cy + wg.sy * (14 + (wingSpread - 0.85) * 18);

      // Crackling energy tether between core and detached wing-blade in Phase 2/3
      if (isP2) {
        drawElectricArc(
          g,
          wg.sx * 18,
          cy + wg.sy * 8,
          anchorX,
          anchorY,
          4,
          6,
          arcSeed + w * 11,
          isP3 ? "#ff5874" : "#c86eff",
          "#fff4b8",
          1.6
        );
      }

      g.save();
      g.translate(anchorX, anchorY);
      g.scale(wg.sx, 1);
      g.rotate(wg.baseAng * (0.82 + wingSpread * 0.2) + flap * wg.sy);

      const bladeLen = 46 * wingSpread;
      const bladeH = 16 * (0.9 + wingSpread * 0.14);

      // Outer glowing plasma energy blade
      const wGrad = g.createLinearGradient(0, 0, bladeLen, 0);
      if (isP3) {
        wGrad.addColorStop(0, "rgba(255,226,112,0.95)");
        wGrad.addColorStop(0.45, "rgba(255,74,98,0.88)");
        wGrad.addColorStop(1, "rgba(182,42,255,0.22)");
      } else if (isP2) {
        wGrad.addColorStop(0, "rgba(255,226,112,0.92)");
        wGrad.addColorStop(0.5, "rgba(196,88,255,0.86)");
        wGrad.addColorStop(1, "rgba(128,32,216,0.18)");
      } else {
        wGrad.addColorStop(0, "rgba(242,196,84,0.85)");
        wGrad.addColorStop(0.55, "rgba(156,74,228,0.78)");
        wGrad.addColorStop(1, "rgba(88,24,158,0.15)");
      }
      g.fillStyle = wGrad;
      g.strokeStyle = isP3 ? "#ffe878" : "#e2b0ff";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(bladeLen * 0.35, -bladeH, bladeLen, -bladeH * 0.25 * wg.sy);
      g.quadraticCurveTo(bladeLen * 0.45, bladeH * 0.55, 4, bladeH * 0.36);
      g.closePath();
      g.fill();
      g.stroke();

      // Inner incandescent gold razor feather vane
      g.fillStyle = isP3 ? "#fff4b0" : "rgba(255,232,126,0.85)";
      g.beginPath();
      g.moveTo(4, 0);
      g.quadraticCurveTo(bladeLen * 0.36, -bladeH * 0.46, bladeLen * 0.82, -bladeH * 0.14 * wg.sy);
      g.quadraticCurveTo(bladeLen * 0.36, bladeH * 0.14, 6, bladeH * 0.16);
      g.closePath();
      g.fill();

      // Armored obsidian-gold mechanical wing pinion housing at base
      bevelPlate(
        g, -7, -6.5, 16, 13, 3.5,
        metalGrad(g, -7, -6.5, 9, 6.5, flash ? "#ffffff" : "#3a2252", "#1c0f2c", "#0c0615"),
        "#ffd85c",
        "rgba(255,236,156,0.45)"
      );
      g.fillStyle = isP3 ? "#ffe668" : "#d88cff";
      g.beginPath();
      g.arc(1, 0, 2.8, 0, TAU);
      g.fill();
      g.restore();
    }

    // 3. Central Black-Gold Total-Eclipse Core Sphere
    const coreR = 28;
    // Radiant golden solar-flare corona behind core sphere
    drawEnergyGlow(
      g,
      0,
      cy,
      coreR * (isP3 ? 2.05 : isP2 ? 1.82 : 1.65),
      "#fffbe0",
      isP3 ? "rgba(255,186,58,0.92)" : "rgba(255,204,76,0.82)",
      isP3 ? "rgba(255,44,82,0)" : "rgba(168,52,255,0)",
      0.95
    );

    // Subtle pulsing corona flame tongues right around black sphere limb
    g.save();
    g.translate(0, cy);
    g.rotate(-t * 0.35 * spinMul);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const fl = coreR + 6 + Math.sin(t * 9 + i * 1.7) * (isP3 ? 5 : 3);
      g.fillStyle = i % 2 === 0 ? "rgba(255,228,108,0.82)" : (isP3 ? "rgba(255,74,98,0.75)" : "rgba(206,112,255,0.7)");
      g.beginPath();
      g.moveTo(Math.cos(a - 0.12) * coreR, Math.sin(a - 0.12) * coreR);
      g.lineTo(Math.cos(a) * fl, Math.sin(a) * fl);
      g.lineTo(Math.cos(a + 0.12) * coreR, Math.sin(a + 0.12) * coreR);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Pitch-black total-eclipse sphere body
    const coreG = g.createRadialGradient(-7, cy - 8, 3, 0, cy, coreR);
    if (flash) {
      coreG.addColorStop(0, "#ffffff");
      coreG.addColorStop(0.7, "#ffe8a4");
      coreG.addColorStop(1, "#c88aff");
    } else {
      coreG.addColorStop(0, "#24113a");
      coreG.addColorStop(0.55, "#0d051a");
      coreG.addColorStop(1, "#04010a");
    }
    g.fillStyle = coreG;
    g.beginPath();
    g.arc(0, cy, coreR, 0, TAU);
    g.fill();

    // Blazing imperial-gold total-eclipse corona rim + crescent highlight
    g.strokeStyle = isP3 ? "#fff3a4" : "#ffd85c";
    g.lineWidth = 2.8;
    g.beginPath();
    g.arc(0, cy, coreR, 0, TAU);
    g.stroke();

    g.strokeStyle = "rgba(255,252,226,0.72)";
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, cy, coreR - 3, -Math.PI * 0.85, -Math.PI * 0.18);
    g.stroke();

    // Upper & lower floating obsidian-gold collar armor arcs
    for (const dir of [-1, 1]) {
      g.save();
      g.translate(0, cy + dir * (coreR + 5));
      g.fillStyle = metalGrad(g, -22, -4, 22, 4, flash ? "#ffffff" : "#ffe278", "#b88224", "#4a2c0c");
      g.strokeStyle = "#160a20";
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(-20, -dir * 3);
      g.quadraticCurveTo(0, dir * 6, 20, -dir * 3);
      g.lineTo(14, dir * 4);
      g.quadraticCurveTo(0, dir * 10, -14, dir * 4);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }

    // 4. Phase 2+: Crimson-Gold Eclipse Eye Tracking the Player!
    if (isP2) {
      const px = (G && G.p) ? num(G.p.x, num(b.x, 1200) - 240) : num(b.x, 1200) - 240;
      const py = (G && G.p) ? num(G.p.y, 290) - 14 : 276;
      const bx = num(b.x, 1200);
      const by = num(b.y, 196) + cy;
      const lookX = clamp((px - bx) / 240, -1, 1) * 7.2;
      const lookY = clamp((py - by) / 170, -1, 1) * 4.4;
      const eyeH = isP3 ? 12.5 : 10.2;

      // Glowing crimson-gold eye aura
      drawEnergyGlow(g, 0, cy, 22, "#fff5b8", "rgba(255,58,84,0.88)", "rgba(255,40,70,0)", 0.92);

      // Almond eclipse eye socket
      g.save();
      g.beginPath();
      g.moveTo(-19, cy);
      g.quadraticCurveTo(0, cy - eyeH * 1.45, 19, cy);
      g.quadraticCurveTo(0, cy + eyeH * 1.45, -19, cy);
      g.closePath();
      const sclG = g.createRadialGradient(lookX * 0.5, cy + lookY * 0.5, 2, 0, cy, 19);
      sclG.addColorStop(0, "#fff29c");
      sclG.addColorStop(0.5, "#ff485e");
      sclG.addColorStop(1, "#58081e");
      g.fillStyle = sclG;
      g.fill();
      g.strokeStyle = "#ffe272";
      g.lineWidth = 1.6;
      g.stroke();

      // Clip iris & tracking vertical slit pupil inside eye almond
      g.clip();
      const ix = lookX;
      const iy = cy + lookY;
      // Fiery golden iris ring
      g.fillStyle = "#ffe054";
      g.beginPath();
      g.arc(ix, iy, 8.2, 0, TAU);
      g.fill();
      g.strokeStyle = "#ff2e4e";
      g.lineWidth = 1.8;
      g.stroke();
      // Sharp vertical feline-eclipse slit pupil
      g.fillStyle = "#120312";
      g.beginPath();
      g.ellipse(ix, iy, 2.6, 7.6, 0, 0, TAU);
      g.fill();
      // Starlight eye specular glint
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(ix - 3, iy - 2.6, 1.9, 0, TAU);
      g.fill();
      g.restore();
    } else {
      // Phase 1: Dormant sealed golden crescent rune across dark eclipse core
      g.strokeStyle = "rgba(255,224,108,0.86)";
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(0, cy, 13, 0.45, Math.PI - 0.45);
      g.stroke();
      g.fillStyle = "#ffe678";
      g.beginPath();
      g.arc(0, cy - 2, 3.6, 0, TAU);
      g.fill();
    }

    // 5. Phase 3: Blazing Gold-Crimson Supernova Crown!
    if (isP3) {
      const crownY = cy - coreR - 17 + Math.sin(t * 5.2) * 2.4;
      g.save();
      g.translate(0, crownY);

      // Blinding golden-red supernova aura behind crown
      drawEnergyGlow(g, 0, -4, 34, "#ffffff", "rgba(255,204,68,0.95)", "rgba(255,44,72,0)", 0.96);

      // Radiating supernova crown rays
      g.strokeStyle = "rgba(255,234,126,0.75)";
      g.lineWidth = 1.5;
      for (let r = -2; r <= 2; r++) {
        const ra = -Math.PI * 0.5 + r * 0.34;
        const rLen = r === 0 ? 32 : 24;
        g.beginPath();
        g.moveTo(r * 7, -4);
        g.lineTo(r * 7 + Math.cos(ra) * rLen, -4 + Math.sin(ra) * rLen);
        g.stroke();
      }

      // 5-Spire Imperial Supernova Crown
      const crG = g.createLinearGradient(0, -24, 0, 8);
      crG.addColorStop(0, "#fffbe0");
      crG.addColorStop(0.45, "#ffc636");
      crG.addColorStop(1, "#e02446");
      g.fillStyle = crG;
      g.strokeStyle = "#240610";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(-24, 6);
      g.lineTo(-27, -10);
      g.lineTo(-15, -2);
      g.lineTo(-11, -18);
      g.lineTo(-4, -5);
      g.lineTo(0, -25); // Central towering supernova spire
      g.lineTo(4, -5);
      g.lineTo(11, -18);
      g.lineTo(15, -2);
      g.lineTo(27, -10);
      g.lineTo(24, 6);
      g.closePath();
      g.fill();
      g.stroke();

      // Blazing diamond-star jewel at crown heart
      g.fillStyle = "#ff2e54";
      g.beginPath();
      g.moveTo(0, -14);
      g.lineTo(5, -6);
      g.lineTo(0, 2);
      g.lineTo(-5, -6);
      g.closePath();
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(0, -6, 2.2, 0, TAU);
      g.fill();

      // Crackling supernova arcs dancing off crown tips
      drawElectricArc(g, -24, -8, 0, -22, 4, 5, arcSeed + 31, "#ffe668", "#ffffff", 1.4);
      drawElectricArc(g, 24, -8, 0, -22, 4, 5, arcSeed + 47, "#ff4a68", "#fff6d4", 1.4);
      g.restore();
    }

    g.restore();
  }

  /* -------------------- Master Boss Dispatcher -------------------- */
  function drawBossCore(g, G, b, isDying) {
    const idx = clamp(b.idx | 0, 0, 8);
    const w = Math.max(40, num(b.w, 80));
    const h = Math.max(40, num(b.h, 74));
    const cy = -h * 0.5;
    const flash = num(b.hitT, 0) > 0;

    // Angry Phase-2/3 aura behind boss
    if (!isDying) {
      drawPhase2Aura(g, b, cy, w * 0.62, h * 0.6);
    }

    if (idx === 0) drawBoss0(g, G, b, flash, cy);
    else if (idx === 1) drawBoss1(g, G, b, flash, cy);
    else if (idx === 2) drawBoss2(g, G, b, flash, cy);
    else if (idx === 3) drawBoss3(g, G, b, flash, cy);
    else if (idx === 4) drawBoss4(g, G, b, flash, cy);
    else if (idx === 5) drawBoss5(g, G, b, flash, cy);
    else if (idx === 6) drawBoss6(g, G, b, flash, cy);
    else if (idx === 7) drawBoss7(g, G, b, flash, cy);
    else drawBoss8(g, G, b, flash, cy);

    // Crisp hit-confirm sheen overlay when hitT > 0
    if (flash) {
      g.save();
      g.globalAlpha = 0.34;
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.ellipse(0, cy, w * 0.52, h * 0.48, 0, 0, TAU);
      g.fill();
      g.restore();
    }

    // Glowing damage-state sparks, smoke & flicker when HP < 50%
    drawDamageOverlay(g, b, cy, w, h, isDying);
  }

  function drawBoss(g, G, b) {
    if (!g || !b) return;
    g.save();
    try {
      g.translate(Math.round(num(b.x, 0)), Math.round(num(b.y, 200)));
      drawBossCore(g, G, b, false);
    } finally {
      g.restore();
    }
  }

  /* ==================== BOSS DEATH SEQUENCE ==================== */
  function drawBossDeath(g, G) {
    if (!g || !G || !G.bossDeath) return;
    const d = G.bossDeath;
    const max = Math.max(0.05, num(d.max, 1.6));
    const rawT = Math.max(0, num(d.t, 0));
    const elapsed = Math.max(0, max - rawT);
    const prog = clamp(elapsed / max, 0, 1);
    const w = Math.max(50, num(d.w, 86));
    const h = Math.max(50, num(d.h, 78));
    const cy = -h * 0.5;

    g.save();
    try {
      // Violent shuddering offset escalating with meltdown
      const amp = 3.5 + prog * 7.5;
      const shX = Math.sin(elapsed * 74) * amp;
      const shY = Math.cos(elapsed * 91) * amp * 0.72;
      g.translate(num(d.x, 0) + shX, num(d.y, 200) + shY);

      // Render defeated boss silhouette shuddering & flashing white/orange
      const dIdx = clamp(d.idx | 0, 0, 8);
      const isEclipseDeath = dIdx === 8;
      const hullAlpha = prog > 0.78 ? clamp((1 - prog) / 0.22, 0, 1) : 1;
      if (hullAlpha > 0.02) {
        const flashOn = Math.sin(elapsed * 46) > -0.1;
        const dyingBoss = {
          idx: dIdx,
          x: num(d.x, 0),
          y: num(d.y, 200),
          w,
          h,
          hp: 1,
          maxHp: 100,
          phase: isEclipseDeath ? 3 : 2,
          t: elapsed * 0.4,
          hitT: flashOn ? 0.12 : 0,
          vx: 0,
          vy: 0,
          mode: "idle",
          laserA: 0,
          laserOn: 0,
          laserTele: 0,
          laserDir: 1,
          spiralA: 0
        };
        g.save();
        g.globalAlpha = hullAlpha;
        drawBossCore(g, G, dyingBoss, true);

        // Bright white/orange (or eclipse violet-gold) crackle overload wash across silhouette
        g.fillStyle = isEclipseDeath
          ? (flashOn ? "rgba(255,244,180,0.56)" : "rgba(196,86,255,0.42)")
          : (flashOn ? "rgba(255,248,214,0.48)" : "rgba(255,112,38,0.34)");
        g.beginPath();
        g.ellipse(0, cy, w * 0.54, h * 0.5, 0, 0, TAU);
        g.fill();
        g.restore();
      }

      // Radiating bright white-gold overload energy shafts tearing out of hull
      const rayCount = isEclipseDeath ? 12 : 8;
      g.save();
      g.translate(0, cy);
      for (let i = 0; i < rayCount; i++) {
        const a = (i / rayCount) * TAU + elapsed * 0.55;
        const rayLen = (24 + prog * (isEclipseDeath ? 102 : 74)) * (0.65 + 0.35 * Math.sin(elapsed * 24 + i * 2.1));
        const spread = 0.06 + prog * 0.06;
        g.fillStyle = isEclipseDeath
          ? (i % 2 === 0 ? "rgba(255,238,142,0.72)" : "rgba(208,112,255,0.58)")
          : (i % 2 === 0 ? "rgba(255,250,210,0.62)" : "rgba(255,146,62,0.52)");
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(Math.cos(a - spread) * rayLen, Math.sin(a - spread) * rayLen);
        g.lineTo(Math.cos(a + spread) * rayLen, Math.sin(a + spread) * rayLen);
        g.closePath();
        g.fill();
      }
      if (isEclipseDeath) {
        // Shattering eclipse rings bursting into warm golden dawn!
        for (let r = 0; r < 2; r++) {
          const rp = (prog + r * 0.32) % 1;
          g.strokeStyle = r === 0
            ? `rgba(255,224,104,${((1 - rp) * 0.92).toFixed(2)})`
            : `rgba(204,108,255,${((1 - rp) * 0.85).toFixed(2)})`;
          g.lineWidth = Math.max(1.4, (1 - rp) * 5.2);
          g.beginPath();
          g.arc(0, 0, 26 + rp * 118, 0, TAU);
          g.stroke();
        }
      }
      g.restore();

      // Cascading chain-reaction explosions across the boss hull!
      const bursts = 7;
      for (let i = 0; i < bursts; i++) {
        const bx = (hash1(i * 19.3 + (d.idx | 0) * 7) - 0.5) * w * 0.92;
        const by = cy + (hash1(i * 31.7 + (d.idx | 0) * 11) - 0.5) * h * 0.85;
        const lp = (elapsed * 2.5 + i * 0.19) % 1;
        const bAlpha = 1 - lp;
        const bRad = (10 + lp * 28) * (0.85 + prog * 0.45);

        // Expanding shockwave ring
        g.save();
        g.strokeStyle = `rgba(255,226,136,${(bAlpha * 0.9).toFixed(2)})`;
        g.lineWidth = Math.max(1.2, 3.8 * bAlpha);
        g.beginPath();
        g.arc(bx, by, bRad * 1.15, 0, TAU);
        g.stroke();

        // Outer fiery orange fireball
        drawEnergyGlow(
          g,
          bx,
          by,
          bRad,
          "#ffffff",
          `rgba(255,142,42,${(bAlpha * 0.95).toFixed(2)})`,
          "rgba(220,36,24,0)",
          bAlpha
        );

        // Crisp glowing smoke halo on late burst phase
        if (lp > 0.35) {
          g.fillStyle = `rgba(48,32,42,${((1 - lp) * 0.55).toFixed(2)})`;
          g.beginPath();
          g.arc(bx + lp * 8, by - lp * 12, bRad * 0.55, 0, TAU);
          g.fill();
        }
        g.restore();
      }

      // Crackling electric meltdown arcs across hull
      const arcSeed = Math.floor(rawT * 26);
      drawElectricArc(g, -w * 0.42, cy - h * 0.25, w * 0.4, cy + h * 0.22, 6, 12, arcSeed + 1, "#ff9c42", "#ffffff", 2);
      drawElectricArc(g, -w * 0.35, cy + h * 0.3, w * 0.38, cy - h * 0.28, 6, 12, arcSeed + 13, "#7ef4ff", "#ffffff", 1.7);

      // Final culminating blinding white-gold nova surge & anamorphic lens flare!
      if (prog > 0.68) {
        const nf = clamp((prog - 0.68) / 0.32, 0, 1);
        const novaAlpha = Math.sin(nf * Math.PI);
        drawEnergyGlow(g, 0, cy, 45 + nf * 72, "#ffffff", "rgba(255,224,126,0.92)", "rgba(255,90,32,0)", novaAlpha);
        g.save();
        g.globalAlpha = novaAlpha * 0.9;
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.ellipse(0, cy, 90 + nf * 60, 5 + novaAlpha * 6, 0, 0, TAU);
        g.fill();
        g.restore();
      }
    } finally {
      g.restore();
    }
  }

  /* ==================== SHOWSTOPPER ULT VFX ==================== */
  function drawUltWave(g, G, fx, floorY) {
    const t = (G && Number.isFinite(G.t)) ? G.t : 0;
    const x = num(fx.x, 0);
    const w = Math.max(36, num(fx.w, 72));
    const maxLife = Math.max(0.05, num(fx.max, 1.55));
    const life = clamp(num(fx.life, maxLife) / maxLife, 0, 1);
    const alpha = life < 0.18 ? life / 0.18 : 1;
    const waveH = Math.min(floorY - 14, Math.max(120, num(fx.h, floorY) * 0.88));
    const topY = floorY - waveH;

    g.save();
    g.globalAlpha = clamp(alpha, 0, 1);

    // 1. Deep translucent back-swell layer for massive ocean volume
    const backGrad = g.createLinearGradient(x - 36, floorY, x + w, topY);
    backGrad.addColorStop(0, "rgba(12,102,168,0.12)");
    backGrad.addColorStop(0.55, "rgba(24,174,230,0.52)");
    backGrad.addColorStop(1, "rgba(116,244,255,0.72)");
    g.fillStyle = backGrad;
    g.beginPath();
    g.moveTo(x - 34, floorY);
    g.quadraticCurveTo(x + w * 0.15, topY + waveH * 0.25, x + w * 0.82, topY + 12);
    g.quadraticCurveTo(x + w + 12, floorY * 0.52, x + w - 12, floorY);
    g.closePath();
    g.fill();

    // 2. Main towering cyan-teal tsunami body with overhanging barrel curl
    const mainGrad = g.createLinearGradient(x, floorY, x + w + 24, topY);
    mainGrad.addColorStop(0, "rgba(16,124,196,0.34)");
    mainGrad.addColorStop(0.45, "rgba(38,210,250,0.82)");
    mainGrad.addColorStop(0.82, "rgba(154,248,255,0.92)");
    mainGrad.addColorStop(1, "rgba(242,254,255,0.98)");
    g.fillStyle = mainGrad;
    g.beginPath();
    g.moveTo(x, floorY);
    g.bezierCurveTo(x + w * 0.22, topY + waveH * 0.32, x + w * 0.52, topY - 8, x + w + 22, topY + 18);
    g.quadraticCurveTo(x + w + 6, topY + 38, x + w - 2, topY + 56);
    g.quadraticCurveTo(x + w + 16, floorY - waveH * 0.34, x + w - 4, floorY);
    g.closePath();
    g.fill();

    // 3. Translucent glowing aqua refraction ribbons sweeping up into curl
    g.strokeStyle = "rgba(218,254,255,0.68)";
    g.lineCap = "round";
    for (let r = 0; r < 4; r++) {
      g.lineWidth = 3.2 - r * 0.5;
      const off = r * 14;
      g.beginPath();
      g.moveTo(x + 10 + off * 0.6, floorY - 8);
      g.quadraticCurveTo(x + w * 0.48 + off * 0.35, topY + waveH * 0.42 + off, x + w + 12 - r * 5, topY + 24 + r * 14);
      g.stroke();
    }

    // 4. Curling frothy white foam crest tumbling off wave lip
    g.fillStyle = "rgba(246,255,255,0.96)";
    for (let f = 0; f < 7; f++) {
      const ff = f / 6;
      const fx2 = x + w * (0.58 + ff * 0.62) + Math.sin(t * 18 + f) * 3;
      const fy2 = topY + 6 + ff * 28 + Math.cos(t * 16 + f * 1.4) * 3;
      const fr = 7.5 + (1 - Math.abs(ff - 0.5) * 1.5) * 6;
      g.beginPath();
      g.arc(fx2, fy2, Math.max(3, fr), 0, TAU);
      g.fill();
    }

    // 5. Churning ground surf foam along floorY
    for (let s = 0; s < 6; s++) {
      const sx = x - 8 + s * (w * 0.21) + Math.sin(t * 20 + s) * 3;
      const sr = 6 + (s % 3) * 3;
      g.fillStyle = s % 2 === 0 ? "rgba(242,255,255,0.92)" : "rgba(116,240,255,0.75)";
      g.beginPath();
      g.arc(sx, floorY - 3, sr, Math.PI, TAU);
      g.fill();
    }

    // 6. Trailing airborne spray bubbles & mist droplets
    for (let d = 0; d < 12; d++) {
      const dr = 1.8 + hash1(d * 17.3) * 3.4;
      const dx = x - 26 + hash1(d * 29.1) * (w + 46) - ((t * 95 + d * 11) % 28);
      const dy = topY + 12 + hash1(d * 43.7) * (waveH - 22) + Math.sin(t * 12 + d) * 5;
      g.fillStyle = d % 2 === 0 ? "rgba(240,255,255,0.86)" : "rgba(104,242,255,0.74)";
      g.beginPath();
      g.arc(dx, dy, dr, 0, TAU);
      g.fill();
    }

    g.restore();
  }

  function drawUltBolt(g, G, fx, floorY) {
    const x = num(fx.x, 0);
    const maxLife = Math.max(0.05, num(fx.max, 0.58));
    const life = clamp(num(fx.life, maxLife) / maxLife, 0, 1);
    const endY = Number.isFinite(fx.y) && fx.y > 40
      ? fx.y
      : (Number.isFinite(fx.h) && fx.h > 40 ? fx.h : floorY);
    const seed = Math.floor(x * 0.3) + Math.floor((1 - life) * 18);

    // Generate deterministic multi-segment jagged main trunk from y=0 to endY
    const segs = 10;
    const pts = [[x, 0]];
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      const amp = 22 * Math.sin(f * Math.PI);
      const jx = (hash1(seed + i * 19.7) - 0.5) * 2 * amp;
      pts.push([x + jx, f * endY]);
    }
    pts.push([x + (hash1(seed + 99) - 0.5) * 6, endY]);

    g.save();
    g.globalAlpha = clamp(life * 1.15, 0, 1);
    g.lineCap = "round";
    g.lineJoin = "round";

    // Sky discharge storm corona at top
    drawEnergyGlow(g, x, 6, 36 * life + 10, "#ffffff", "rgba(108,242,255,0.82)", "rgba(40,160,255,0)", life);

    // Helper to stroke trunk path
    function traceTrunk() {
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    }

    // Layer 1: Wide electric cyan plasma glow
    g.strokeStyle = "rgba(62,226,255,0.52)";
    g.lineWidth = 22 * (0.65 + life * 0.5);
    traceTrunk();
    g.stroke();

    // Layer 2: Blazing golden-amber thunder core
    g.strokeStyle = "#ffe266";
    g.lineWidth = 9 * (0.65 + life * 0.45);
    traceTrunk();
    g.stroke();

    // Layer 3: Pure white incandescent filament
    g.strokeStyle = "#ffffff";
    g.lineWidth = 3.4;
    traceTrunk();
    g.stroke();

    // Branching secondary lightning forks splitting off mid-trunk
    const branchIndices = [2, 4, 6, 7];
    for (let bIdx = 0; bIdx < branchIndices.length; bIdx++) {
      const pi = branchIndices[bIdx];
      const orig = pts[pi];
      const dir = bIdx % 2 === 0 ? -1 : 1;
      const bx1 = orig[0] + dir * (16 + hash1(seed + bIdx * 13) * 18);
      const by1 = orig[1] + 22 + hash1(seed + bIdx * 29) * 22;
      const bx2 = bx1 + dir * (12 + hash1(seed + bIdx * 41) * 16);
      const by2 = Math.min(endY - 4, by1 + 20 + hash1(seed + bIdx * 53) * 18);

      g.strokeStyle = "rgba(86,238,255,0.75)";
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(orig[0], orig[1]);
      g.lineTo(bx1, by1);
      g.lineTo(bx2, by2);
      g.stroke();

      g.strokeStyle = "#ffffff";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(orig[0], orig[1]);
      g.lineTo(bx1, by1);
      g.lineTo(bx2, by2);
      g.stroke();
    }

    // Impact crater flash halo & expanding glowing ground electric ring
    const impX = pts[pts.length - 1][0];
    const ringExp = 1 - life;
    const rx = 18 + ringExp * 46;
    const ry = 5 + ringExp * 11;

    drawEnergyGlow(g, impX, endY - 4, 34 * life + 12, "#ffffff", "rgba(255,226,104,0.92)", "rgba(64,230,255,0)", life);

    g.strokeStyle = "rgba(116,246,255,0.92)";
    g.lineWidth = Math.max(1.2, 3.6 * life);
    g.beginPath();
    g.ellipse(impX, endY - 1, rx, ry, 0, 0, TAU);
    g.stroke();

    g.strokeStyle = "#fff4ad";
    g.lineWidth = Math.max(1, 2 * life);
    g.beginPath();
    g.ellipse(impX, endY - 1, rx * 0.68, ry * 0.68, 0, 0, TAU);
    g.stroke();

    // Small crackling ground spark arcs bouncing off crater
    drawElectricArc(g, impX - rx * 0.6, endY - 2, impX - rx * 0.95, endY - 14, 3, 5, seed + 71, "#ffe266", "#ffffff", 1.3);
    drawElectricArc(g, impX + rx * 0.6, endY - 2, impX + rx * 0.95, endY - 14, 3, 5, seed + 83, "#62eeff", "#ffffff", 1.3);

    g.restore();
  }

  function drawUltTimeRing(g, G, fx) {
    const cx = num(fx.x, 0);
    const cy = num(fx.y, 200);
    const maxLife = Math.max(0.05, num(fx.max, 0.75));
    const life = clamp(num(fx.life, maxLife) / maxLife, 0, 1);
    const prog = 1 - life;
    const baseR = Math.max(24, num(fx.r, 155));
    const R = Math.max(14, baseR * (0.2 + 0.8 * easeOutCubic(prog)));
    const rot = prog * 1.45;

    g.save();
    g.translate(cx, cy);
    g.globalAlpha = clamp(life * 1.25, 0, 1);

    // Crimson-gold temporal distortion radial wash
    const wg = g.createRadialGradient(0, 0, R * 0.15, 0, 0, R);
    wg.addColorStop(0, "rgba(255,212,102,0.06)");
    wg.addColorStop(0.76, "rgba(232,46,74,0.16)");
    wg.addColorStop(0.95, "rgba(255,186,78,0.34)");
    wg.addColorStop(1, "rgba(232,46,74,0)");
    g.fillStyle = wg;
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.fill();

    // Outer ornate crimson-gold shock ring
    g.strokeStyle = "#e8344c";
    g.lineWidth = Math.max(1.8, 5.2 * life + 1.4);
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    g.stroke();

    g.strokeStyle = "#ffe27a";
    g.lineWidth = Math.max(1.2, 2.2 * life + 0.6);
    g.beginPath();
    g.arc(0, 0, R - 4, 0, TAU);
    g.stroke();

    // Rotating 12 Roman-style clockwork ticks & glowing arcane rune diamonds
    g.save();
    g.rotate(rot);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const isCard = i % 3 === 0;
      const rIn = R - (isCard ? 16 : 10);
      const rOut = R - 2;
      g.strokeStyle = isCard ? "#fff2a6" : "#ff6c7c";
      g.lineWidth = isCard ? 2.6 : 1.5;
      g.beginPath();
      g.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      g.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      g.stroke();

      // Rune diamond midpoint between ticks
      const ma = a + TAU / 24;
      const mx = Math.cos(ma) * (R - 7);
      const my = Math.sin(ma) * (R - 7);
      g.fillStyle = "#ffd966";
      g.beginPath();
      g.moveTo(mx, my - 2.6);
      g.lineTo(mx + 2.6, my);
      g.lineTo(mx, my + 2.6);
      g.lineTo(mx - 2.6, my);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Counter-rotating inner dashed arcane clockwork circle + gear nodes
    const innerR = R * 0.72;
    g.save();
    g.rotate(-rot * 1.6);
    g.strokeStyle = "rgba(255,220,114,0.78)";
    g.setLineDash([8, 6]);
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(0, 0, innerR, 0, TAU);
    g.stroke();
    g.restore();

    // Ghostly spinning crimson-gold clock hands sweeping out from center
    g.save();
    g.rotate(rot * 2.4);
    g.strokeStyle = "rgba(255,232,130,0.85)";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(innerR * 0.85, 0);
    g.stroke();
    g.rotate(-rot * 5.2);
    g.strokeStyle = "rgba(255,78,98,0.85)";
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(innerR * 0.55, 0);
    g.stroke();
    g.restore();

    // Central crimson-gold flash spark
    drawEnergyGlow(g, 0, 0, 18 * life + 6, "#ffffff", "rgba(255,96,86,0.85)", "rgba(230,30,60,0)", life);

    g.restore();
  }

  function drawTurret(g, tr, t) {
    const tx = num(tr.x, 0);
    const ty = num(tr.y, 316);
    const aimA = num(tr.aimA, 0);
    const rec = clamp(num(tr.recoil, 0), 0, 1) * 4.5;
    const maxL = Math.max(0.1, num(tr.max, 5.2));
    const frac = clamp(num(tr.life, 0) / maxL, 0, 1);

    g.save();
    g.translate(tx, ty);

    // Contact shadow
    g.fillStyle = "rgba(0,0,0,0.38)";
    g.beginPath(); g.ellipse(0, 0, 17, 4, 0, 0, TAU); g.fill();

    // Heavy iron tripod base legs
    g.strokeStyle = "#18141c";
    g.lineWidth = 4.6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-12, 0); g.lineTo(-4, -12);
    g.moveTo(12, 0); g.lineTo(4, -12);
    g.moveTo(0, 0); g.lineTo(0, -12);
    g.stroke();
    g.strokeStyle = "#6e7a90";
    g.lineWidth = 2.4;
    g.stroke();

    // Jackfruit-wood & brass turret box housing
    bevelPlate(
      g, -11, -24, 22, 14, 3,
      metalGrad(g, -11, -24, 11, -10, "#dca246", "#a86824", "#5c3410"),
      "#1c1008",
      "rgba(255,235,175,0.45)"
    );
    // Glowing amber power gear & rivets
    drawGear(g, 0, -17, 5.5, 4, 8, t * 4, "#f0c250", "#261608", "#66f0ff");
    drawRivets(g, [[-8, -21], [8, -21], [-8, -13], [8, -13]], 1.1);

    // Rotating Twin Brass Auto-Cannon Barrel with Kickback Recoil
    g.save();
    g.translate(0, -19);
    g.rotate(aimA);
    g.translate(-rec, 0);
    bevelPlate(
      g, 0, -4.5, 19, 9, 2,
      metalGrad(g, 0, -4.5, 0, 4.5, "#ffe080", "#c2862e", "#5a3a12"),
      "#18100a"
    );
    g.fillStyle = "#485468";
    g.fillRect(14, -3.6, 7, 2.6);
    g.fillRect(14, 1.0, 7, 2.6);
    if (num(tr.muzzle, 0) > 0) {
      drawEnergyGlow(g, 23, 0, 10, "#ffffff", "rgba(255,222,96,0.92)", "rgba(255,140,32,0)", 1);
    }
    g.restore();

    // Compact remaining lifetime gauge bar
    g.fillStyle = "rgba(16,10,24,0.82)";
    g.fillRect(-13, 4, 26, 3.6);
    g.fillStyle = frac > 0.3 ? "#ffd24a" : "#ff6654";
    g.fillRect(-12, 4.8, 24 * frac, 2);

    g.restore();
  }

  function drawUltFx(g, G) {
    if (!g || !G) return;
    const hasFx = Array.isArray(G.ultFx) && G.ultFx.length > 0;
    const hasTurrets = Array.isArray(G.turrets) && G.turrets.length > 0;
    if (!hasFx && !hasTurrets) return;
    const floorY = Number.isFinite(G.floorY) ? G.floorY : 316;
    const t = Number.isFinite(G.t) ? G.t : 0;
    g.save();
    try {
      if (hasTurrets) {
        for (let i = 0; i < G.turrets.length; i++) {
          if (G.turrets[i]) drawTurret(g, G.turrets[i], t);
        }
      }
      if (hasFx) {
        for (let i = 0; i < G.ultFx.length; i++) {
          const fx = G.ultFx[i];
          if (!fx) continue;
          if (fx.kind === "wave" || fx.kind === "assist_wave") drawUltWave(g, G, fx, floorY);
          else if (fx.kind === "bolt") drawUltBolt(g, G, fx, floorY);
          else if (fx.kind === "time_ring") drawUltTimeRing(g, G, fx);
        }
      }
    } finally {
      g.restore();
    }
  }

  /* ==================== RICH BOSS HAZARDS (GEYSERS & METEORS) ==================== */
  function drawGeyser(g, gy, floorY, t) {
    const x = num(gy.x, 0);
    const w = Math.max(16, num(gy.w, 32));
    const hw = w * 0.5;

    g.save();
    if (num(gy.tele, 0) > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 20);

      // Glowing aqua deck fracture warning pool
      const pg = g.createLinearGradient(x - hw, floorY, x + hw, floorY);
      pg.addColorStop(0, "rgba(42,216,255,0.1)");
      pg.addColorStop(0.5, `rgba(98,244,255,${(0.82 * pulse).toFixed(2)})`);
      pg.addColorStop(1, "rgba(42,216,255,0.1)");
      g.fillStyle = pg;
      g.beginPath();
      g.ellipse(x, floorY - 2, hw * 1.15, 6.5, 0, 0, TAU);
      g.fill();

      // Bubbling aqua warning foam rising off deck
      for (let b = 0; b < 6; b++) {
        const bp = (t * 2.8 + b * 0.17) % 1;
        const bx = x + (hash1(b * 23.1 + x * 0.1) - 0.5) * w * 0.85;
        const by = floorY - 3 - bp * 22;
        const br = (2.2 + (b % 3) * 1.2) * (1 - bp * 0.4);
        g.fillStyle = `rgba(224,254,255,${((1 - bp) * 0.92).toFixed(2)})`;
        g.beginPath();
        g.arc(bx, by, br, 0, TAU);
        g.fill();
      }

      // Pulsing upward chevron arrows!
      const shift = (t * 54) % 18;
      g.lineCap = "round";
      g.lineJoin = "round";
      for (let c = 0; c < 3; c++) {
        const cy = floorY - 14 - c * 16 - shift * 0.65;
        const ca = clamp(1 - c * 0.25, 0.25, 1) * pulse;
        g.strokeStyle = `rgba(190,252,255,${ca.toFixed(2)})`;
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(x - 9, cy + 6);
        g.lineTo(x, cy);
        g.lineTo(x + 9, cy + 6);
        g.stroke();
      }
    } else if (num(gy.active, 0) > 0) {
      // Roaring translucent white-cyan pressurized water jet!
      const fade = clamp(num(gy.active, 0.5) / 0.16, 0.15, 1);
      const topY = 58;
      const colH = Math.max(40, floorY - topY);

      g.globalAlpha = fade;

      // Outer billowing pressurized aqua sheath with undulating edges
      const wg = g.createLinearGradient(x - hw * 1.15, 0, x + hw * 1.15, 0);
      wg.addColorStop(0, "rgba(26,184,242,0.12)");
      wg.addColorStop(0.24, "rgba(44,218,255,0.72)");
      wg.addColorStop(0.5, "rgba(232,254,255,0.95)");
      wg.addColorStop(0.76, "rgba(44,218,255,0.72)");
      wg.addColorStop(1, "rgba(26,184,242,0.12)");
      g.fillStyle = wg;

      g.beginPath();
      g.moveTo(x - hw * 1.15, floorY);
      const steps = 10;
      for (let i = 1; i <= steps; i++) {
        const f = i / steps;
        const y = floorY - f * colH;
        const wob = Math.sin(t * 28 - f * 9) * 3.8;
        g.lineTo(x - hw * (0.95 + f * 0.16) + wob, y);
      }
      for (let i = steps; i >= 0; i--) {
        const f = i / steps;
        const y = floorY - f * colH;
        const wob = Math.cos(t * 28 - f * 9) * 3.8;
        g.lineTo(x + hw * (0.95 + f * 0.16) + wob, y);
      }
      g.closePath();
      g.fill();

      // Intense central white-cyan hydro-core
      g.fillStyle = "rgba(244,255,255,0.88)";
      g.fillRect(x - hw * 0.34, topY + 6, w * 0.34, colH - 6);

      // Rapidly ascending vertical foam pressure streaks
      g.strokeStyle = "rgba(255,255,255,0.72)";
      g.lineWidth = 2;
      for (let s = 0; s < 5; s++) {
        const sx = x + (s - 2) * (hw * 0.36);
        const sy = floorY - ((t * 440 + s * 62) % colH);
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(sx, Math.max(topY, sy - 26));
        g.stroke();
      }

      // Base eruption splash surf crown at floorY
      for (let p = -2; p <= 2; p++) {
        const px = x + p * (hw * 0.45);
        const pr = 7 + (2 - Math.abs(p)) * 2.5 + Math.sin(t * 22 + p) * 1.8;
        g.fillStyle = p % 2 === 0 ? "rgba(242,255,255,0.92)" : "rgba(116,242,255,0.82)";
        g.beginPath();
        g.arc(px, floorY - 2, Math.max(3, pr), Math.PI, TAU);
        g.fill();
      }

      // Top geyser fountain crest & flying spray droplets
      drawEnergyGlow(g, x, topY + 6, hw * 1.45, "#ffffff", "rgba(128,246,255,0.85)", "rgba(42,200,255,0)", 0.9);
      for (let d = 0; d < 8; d++) {
        const side = d % 2 === 0 ? -1 : 1;
        const dp = (t * 2.6 + d * 0.23) % 1;
        const dx = x + side * (hw * 0.5 + dp * 26);
        const dy = topY + 8 + dp * dp * 42 - dp * 18;
        g.fillStyle = `rgba(228,254,255,${((1 - dp) * 0.9).toFixed(2)})`;
        g.beginPath();
        g.arc(dx, dy, 2.4 + (1 - dp) * 2.2, 0, TAU);
        g.fill();
      }
    }
    g.restore();
  }

  function drawMeteor(g, mt, floorY, t) {
    const x = num(mt.x, 0);
    const y = num(mt.y, -20);
    const r = Math.max(6, num(mt.r, 12));
    const isGold = mt.style === "golden";

    g.save();
    if (num(mt.tele, 0) > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 24);

      // Pulsing red / golden orbital laser targeting corridor
      const lg = g.createLinearGradient(x - 10, 0, x + 10, 0);
      lg.addColorStop(0, isGold ? "rgba(255,212,68,0)" : "rgba(255,56,82,0)");
      lg.addColorStop(0.5, isGold ? `rgba(255,214,82,${(0.32 * pulse).toFixed(2)})` : `rgba(255,64,88,${(0.28 * pulse).toFixed(2)})`);
      lg.addColorStop(1, isGold ? "rgba(255,212,68,0)" : "rgba(255,56,82,0)");
      g.fillStyle = lg;
      g.fillRect(x - 10, 0, 20, floorY);

      // Dashed orbital targeting laser line
      g.save();
      g.strokeStyle = isGold
        ? `rgba(255,226,104,${(0.72 + 0.25 * pulse).toFixed(2)})`
        : `rgba(255,104,116,${(0.65 + 0.32 * pulse).toFixed(2)})`;
      g.setLineDash([9, 6]);
      g.lineDashOffset = -(t * 140);
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, floorY);
      g.stroke();
      g.restore();

      // Downward warning chevrons
      const cShift = (t * 95) % 44;
      g.strokeStyle = isGold ? "rgba(255,244,168,0.82)" : "rgba(255,214,130,0.72)";
      g.lineWidth = 1.8;
      for (let cy = cShift + 24; cy < floorY - 26; cy += 44) {
        g.beginPath();
        g.moveTo(x - 6, cy - 5);
        g.lineTo(x, cy);
        g.lineTo(x + 6, cy - 5);
        g.stroke();
      }

      // Ground target reticle at floorY!
      const lockR = 14 + pulse * 5;
      g.fillStyle = isGold ? `rgba(255,210,68,${(0.36 * pulse).toFixed(2)})` : `rgba(255,54,78,${(0.32 * pulse).toFixed(2)})`;
      g.beginPath();
      g.ellipse(x, floorY - 2, lockR, 5, 0, 0, TAU);
      g.fill();

      g.strokeStyle = isGold ? "#ffe058" : "#ff5e74";
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, floorY - 2, lockR, 5, 0, 0, TAU);
      g.stroke();

      // Crisp crosshair bracket ticks
      g.strokeStyle = isGold ? "#d88cff" : "#ffe28a";
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(x - lockR - 5, floorY - 2);
      g.lineTo(x - lockR + 3, floorY - 2);
      g.moveTo(x + lockR - 3, floorY - 2);
      g.lineTo(x + lockR + 5, floorY - 2);
      g.stroke();

      g.fillStyle = "#fff4c2";
      g.beginPath();
      g.arc(x, floorY - 2, 2.5, 0, TAU);
      g.fill();
    } else {
      // Falling blazing jagged volcanic / golden supernova meteor!
      for (let s = 0; s < 5; s++) {
        const sp = (t * 4.5 + s * 0.2) % 1;
        const sx = x + Math.sin(t * 14 + s * 2.1) * (3 + sp * 6);
        const sy = y - r * 0.8 - sp * 64;
        const sr = r * (0.72 - sp * 0.35);
        g.fillStyle = isGold
          ? `rgba(186,108,255,${((1 - sp) * 0.48).toFixed(2)})`
          : `rgba(54,32,38,${((1 - sp) * 0.56).toFixed(2)})`;
        g.beginPath();
        g.arc(sx, sy, Math.max(2, sr), 0, TAU);
        g.fill();
      }

      // 2. Fiery plasma flame envelope streaming upward
      const flameLen = r * 3.8 + Math.sin(t * 36 + x) * 6;
      const fg = g.createLinearGradient(x, y + r, x, y - flameLen);
      if (isGold) {
        fg.addColorStop(0, "#ffffff");
        fg.addColorStop(0.28, "#ffe464");
        fg.addColorStop(0.68, "rgba(255,164,42,0.84)");
        fg.addColorStop(1, "rgba(204,76,255,0)");
      } else {
        fg.addColorStop(0, "#fff8c8");
        fg.addColorStop(0.28, "#ff9e34");
        fg.addColorStop(0.68, "rgba(255,58,46,0.82)");
        fg.addColorStop(1, "rgba(210,24,42,0)");
      }
      g.fillStyle = fg;
      g.beginPath();
      g.moveTo(x - r * 1.25, y);
      g.quadraticCurveTo(x - r * 0.9, y - flameLen * 0.55, x, y - flameLen);
      g.quadraticCurveTo(x + r * 0.9, y - flameLen * 0.55, x + r * 1.25, y);
      g.arc(x, y, r * 1.25, 0, Math.PI);
      g.closePath();
      g.fill();

      // Inner incandescent yellow-white flame tongue
      g.fillStyle = isGold ? "rgba(255,250,204,0.94)" : "rgba(255,232,126,0.88)";
      g.beginPath();
      g.moveTo(x - r * 0.78, y + 2);
      g.quadraticCurveTo(x, y - flameLen * 0.62, x + r * 0.78, y + 2);
      g.arc(x, y + 2, r * 0.78, 0, Math.PI);
      g.closePath();
      g.fill();

      // 3. Rotating jagged meteor rock with molten veins
      g.save();
      g.translate(x, y);
      g.rotate(t * 5.2 + x * 0.08);
      const verts = 9;
      g.beginPath();
      for (let v = 0; v < verts; v++) {
        const va = (v / verts) * TAU;
        const vr = r * (0.78 + hash1(v * 17.9 + Math.floor(x)) * 0.34);
        const vx = Math.cos(va) * vr;
        const vy = Math.sin(va) * vr;
        if (v === 0) g.moveTo(vx, vy);
        else g.lineTo(vx, vy);
      }
      g.closePath();
      g.fillStyle = isGold
        ? metalGrad(g, -r, -r, r, r, "#ffe67a", "#b8761c", "#341840")
        : metalGrad(g, -r, -r, r, r, "#6a2832", "#34141c", "#180a10");
      g.fill();
      g.strokeStyle = isGold ? "#fff4a8" : "#ff8242";
      g.lineWidth = 1.6;
      g.stroke();

      // Glowing molten magma veins across rock core
      g.strokeStyle = isGold ? "#ffffff" : "#ffe884";
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(-r * 0.52, -r * 0.25);
      g.lineTo(0, r * 0.08);
      g.lineTo(r * 0.48, -r * 0.2);
      g.moveTo(0, r * 0.08);
      g.lineTo(-r * 0.14, r * 0.58);
      g.stroke();
      g.restore();

      // Hot atmospheric re-entry leading-edge glow
      drawEnergyGlow(g, x, y + r * 0.45, r * 1.15, "#ffffff", isGold ? "rgba(255,226,96,0.92)" : "rgba(255,196,74,0.85)", "rgba(255,60,24,0)", 0.88);
    }
    g.restore();
  }

  function drawSandPillar(g, sp, floorY, t) {
    const x = num(sp.x, 0);
    const w = Math.max(18, num(sp.w, 34));
    const hw = w * 0.5;
    const fromTop = !!sp.fromTop;
    const isEclipse = sp.style === "eclipse";

    g.save();
    if (num(sp.tele, 0) > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 22);
      const baseY = fromTop ? 12 : floorY - 3;
      const dir = fromTop ? 1 : -1;

      // Glowing temporal / eclipse warning seal
      const sg = g.createLinearGradient(x - hw, baseY, x + hw, baseY);
      sg.addColorStop(0, isEclipse ? "rgba(186,78,255,0.10)" : "rgba(255,204,76,0.08)");
      sg.addColorStop(0.5, isEclipse ? `rgba(216,132,255,${(0.9 * pulse).toFixed(2)})` : `rgba(255,222,102,${(0.86 * pulse).toFixed(2)})`);
      sg.addColorStop(1, isEclipse ? "rgba(186,78,255,0.10)" : "rgba(255,204,76,0.08)");
      g.fillStyle = sg;
      g.beginPath();
      g.ellipse(x, baseY, hw * 1.15, 6.5, 0, 0, TAU);
      g.fill();

      // Dashed danger column preview
      g.save();
      g.strokeStyle = isEclipse
        ? `rgba(255,216,96,${(0.68 * pulse).toFixed(2)})`
        : `rgba(102,240,255,${(0.55 * pulse).toFixed(2)})`;
      g.setLineDash([7, 6]);
      g.lineDashOffset = -dir * t * 110;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x - hw * 0.85, baseY);
      g.lineTo(x - hw * 0.85, fromTop ? floorY - 68 : 82);
      g.moveTo(x + hw * 0.85, baseY);
      g.lineTo(x + hw * 0.85, fromTop ? floorY - 68 : 82);
      g.stroke();
      g.restore();

      // Pulsing directional chevrons
      const shift = (t * 58) % 18;
      g.lineCap = "round";
      for (let c = 0; c < 3; c++) {
        const cy = baseY + dir * (16 + c * 18 + shift * 0.65);
        g.strokeStyle = isEclipse
          ? `rgba(216,140,255,${(pulse * (1 - c * 0.22)).toFixed(2)})`
          : `rgba(255,232,126,${(pulse * (1 - c * 0.22)).toFixed(2)})`;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x - 9, cy - dir * 6);
        g.lineTo(x, cy);
        g.lineTo(x + 9, cy - dir * 6);
        g.stroke();
      }
    } else if (num(sp.active, 0) > 0) {
      const fade = clamp(num(sp.active, 0.5) / 0.16, 0.15, 1);
      const yTop = fromTop ? 0 : 82;
      const yBot = fromTop ? Math.max(120, floorY - 66) : floorY;
      const colH = Math.max(40, yBot - yTop);
      g.globalAlpha = fade;

      // Swirling golden sandstorm / royal violet-gold eclipse energy pillar
      const cg = g.createLinearGradient(x - hw * 1.1, 0, x + hw * 1.1, 0);
      if (isEclipse) {
        cg.addColorStop(0, "rgba(120,34,210,0.18)");
        cg.addColorStop(0.24, "rgba(186,76,255,0.84)");
        cg.addColorStop(0.5, "rgba(255,238,158,0.98)");
        cg.addColorStop(0.76, "rgba(186,76,255,0.84)");
        cg.addColorStop(1, "rgba(120,34,210,0.18)");
      } else {
        cg.addColorStop(0, "rgba(182,118,32,0.16)");
        cg.addColorStop(0.24, "rgba(235,176,62,0.82)");
        cg.addColorStop(0.5, "rgba(255,242,172,0.95)");
        cg.addColorStop(0.76, "rgba(235,176,62,0.82)");
        cg.addColorStop(1, "rgba(182,118,32,0.16)");
      }
      g.fillStyle = cg;

      g.beginPath();
      g.moveTo(x - hw, yBot);
      const steps = 10;
      for (let i = 1; i <= steps; i++) {
        const f = i / steps;
        const y = yBot - f * colH;
        const wob = Math.sin(t * 26 + f * 10) * 4;
        g.lineTo(x - hw * 0.95 + wob, y);
      }
      for (let i = steps; i >= 0; i--) {
        const f = i / steps;
        const y = yBot - f * colH;
        const wob = Math.cos(t * 26 + f * 10) * 4;
        g.lineTo(x + hw * 0.95 + wob, y);
      }
      g.closePath();
      g.fill();

      // Spiraling vortex ribbons
      g.strokeStyle = isEclipse ? "rgba(255,222,102,0.84)" : "rgba(102,240,255,0.72)";
      g.lineWidth = 2;
      for (let r = 0; r < 5; r++) {
        const ry = yTop + ((t * 220 + r * (colH / 5)) % colH);
        g.beginPath();
        g.ellipse(x, ry, hw * 0.88, 5, 0, 0, TAU);
        g.stroke();
      }
      // Base / cap glow
      drawEnergyGlow(g, x, fromTop ? yBot : yTop, hw * 1.35, "#ffffff", isEclipse ? "rgba(216,120,255,0.92)" : "rgba(255,214,82,0.85)", "rgba(0,0,0,0)", 0.9);
    }
    g.restore();
  }

  function drawHazards(g, G) {
    if (!g || !G) return;
    const floorY = Number.isFinite(G.floorY) ? G.floorY : 316;
    const t = Number.isFinite(G.t) ? G.t : 0;

    g.save();
    try {
      if (Array.isArray(G.geysers)) {
        for (let i = 0; i < G.geysers.length; i++) {
          if (G.geysers[i]) drawGeyser(g, G.geysers[i], floorY, t);
        }
      }
      if (Array.isArray(G.meteors)) {
        for (let i = 0; i < G.meteors.length; i++) {
          if (G.meteors[i]) drawMeteor(g, G.meteors[i], floorY, t);
        }
      }
      if (Array.isArray(G.sandPillars)) {
        for (let i = 0; i < G.sandPillars.length; i++) {
          if (G.sandPillars[i]) drawSandPillar(g, G.sandPillars[i], floorY, t);
        }
      }
    } finally {
      g.restore();
    }
  }

  return { drawBoss, drawBossDeath, drawUltFx, drawHazards, drawBoss8 };
})();

if (typeof window !== "undefined") {
  window.STCT_BOSS_GFX = STCT_BOSS_GFX;
}
