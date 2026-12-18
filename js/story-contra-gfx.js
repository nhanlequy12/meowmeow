/* ============================================================================
 * Mèo Xu — Story Contra Graphics Engine (v1.2.18)
 * High-craft Metal Slug × Contra III × Mega Man X 2D Canvas Renderer
 * Scope: 7 Parallax Worlds, Beveled Platforms, 5 Articulated Cat Heroes,
 *        6 Animated Enemies, Rich Projectiles, Capsules/Pickups, Layered VFX,
 *        Anime Ultimate Cut-In & Canvas HUD.
 * Global export: STCT_GFX (and window.STCT_GFX)
 * ============================================================================ */
const STCT_GFX = (function () {
  'use strict';

  const W = 640;
  const H = 360;
  const TAU = Math.PI * 2;
  const INK = '#160d1c';

  const DEF_PAL = {
    xoai: { fur: '#9c958c', fur2: '#665f58', belly: '#d8cfc4', stripe: '#524b44', ear: '#e8a2a8', eye: '#ffe266', band: '#e83b48', hi: '#bfb7ad' },
    mun:  { fur: '#302c3b', fur2: '#1d1a26', belly: '#484159', stripe: '#14111c', ear: '#c48a9c', eye: '#ffd84a', band: '#a86eff', hi: '#5a5270' },
    nghe: { fur: '#eba03f', fur2: '#b86d1c', belly: '#ffe0a8', stripe: '#9e5210', ear: '#f4b6a0', eye: '#52e092', band: '#d93232', hi: '#ffc26b' },
    khoi: { fur: '#8299b8', fur2: '#576d8c', belly: '#d2e2f7', stripe: '#465b78', ear: '#dfb0be', eye: '#96f0ff', band: '#4ee6ff', hi: '#b4cae6' },
    cao:  { fur: '#c95832', fur2: '#7a261a', belly: '#fff0d6', stripe: '#5c1b14', ear: '#2b1e24', eye: '#ffdf6b', band: '#d42c3b', hi: '#e87c54', trim: '#f2c14e' },
    muop: { fur: '#b8894a', fur2: '#7a5526', belly: '#f0d8b0', stripe: '#634118', ear: '#e8b89a', eye: '#ffe066', band: '#f0b838', hi: '#dca864', trim: '#66f0ff' },
  };

  const DEF_TH = {
    alley:        { sky1: '#15122b', sky2: '#472b48', ground: '#3d2f3a', top: '#6b525c', acc: '#ffaa5c', moon: '#ffe8b0' },
    sewer:        { sky1: '#0c1a20', sky2: '#1e3d42', ground: '#2a3c3a', top: '#4c6b64', acc: '#68e3b2', moon: '#94f0d8' },
    harbor:       { sky1: '#091329', sky2: '#1f3a60', ground: '#453428', top: '#7d5b42', acc: '#8cc8ff', moon: '#fff4d2' },
    tower:        { sky1: '#180d29', sky2: '#3c2159', ground: '#352b44', top: '#685880', acc: '#c288ff', moon: '#e6d0ff' },
    fortress:     { sky1: '#1d070e', sky2: '#521420', ground: '#331b22', top: '#73323e', acc: '#ff5858', moon: '#ff8a7a' },
    storm_sea:    { sky1: '#061020', sky2: '#163452', ground: '#3b281c', top: '#6e4d36', acc: '#4ee6ff', moon: '#c6f4ff' },
    sky_cloud:    { sky1: '#102248', sky2: '#3b598a', ground: '#3f485e', top: '#8899ba', acc: '#ff7a92', moon: '#fff2c8' },
    chrono_tower: { sky1: '#0c0f24', sky2: '#382a20', ground: '#4a3b26', top: '#c49a4c', acc: '#66f0ff', moon: '#ffe49c' },
    eclipse_void: { sky1: '#0a0418', sky2: '#340d2d', ground: '#1c1528', top: '#d8a63c', acc: '#ffd95e', moon: '#ffd254' },
  };

  function num(v, d) {
    return typeof v === 'number' && Number.isFinite(v) ? v : d;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(e0, e1, x) {
    if (e0 === e1) return x < e0 ? 0 : 1;
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function comboMul(c) {
    return c >= 50 ? 10 : c >= 25 ? 5 : c >= 10 ? 2 : 1;
  }

  function getPal(G, heroId) {
    const id = heroId || (G && G.hero && G.hero.id) || 'xoai';
    const base = DEF_PAL[id] || DEF_PAL.xoai;
    const src = (G && G.pal) ? G.pal : null;
    if (!src) return base;
    return {
      fur: src.fur || base.fur,
      fur2: src.fur2 || base.fur2,
      belly: base.belly,
      stripe: base.stripe,
      ear: src.ear || base.ear,
      eye: src.eye || base.eye,
      band: src.band || base.band,
      hi: base.hi,
      trim: base.trim || '#f2c14e',
    };
  }

  function getTheme(G) {
    const tk = (G && G.themeKey) || 'alley';
    const base = DEF_TH[tk] || DEF_TH.alley;
    const src = (G && G.theme) ? G.theme : null;
    if (!src) return base;
    return {
      sky1: src.sky1 || base.sky1,
      sky2: src.sky2 || base.sky2,
      ground: src.ground || base.ground,
      top: src.top || base.top,
      acc: src.acc || base.acc,
      moon: src.moon || base.moon,
    };
  }

  function rrect(g, x, y, w, h, r) {
    const rr = clamp(num(r, 0), 0, Math.min(Math.abs(w), Math.abs(h)) * 0.5);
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

  function drawStarburst(g, cx, cy, outerR, innerR, pts, rot) {
    const n = Math.max(3, pts | 0);
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i * Math.PI) / n;
      const rad = (i % 2 === 0) ? outerR : innerR;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
  }

  function drawGear(g, cx, cy, outerR, innerR, teeth, rot, fillCol, strokeCol, rimCol) {
    const n = Math.max(6, teeth | 0);
    const toothDepth = outerR - innerR;
    g.save();
    g.translate(cx, cy);
    g.rotate(rot);

    // Outer gear teeth
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * TAU;
      const a1 = ((i + 0.18) / n) * TAU;
      const a2 = ((i + 0.48) / n) * TAU;
      const a3 = ((i + 0.66) / n) * TAU;
      const rIn = innerR;
      const rOut = outerR;
      if (i === 0) g.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      else g.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      g.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      g.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
      g.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
    }
    g.closePath();
    g.fillStyle = fillCol;
    g.fill();
    if (strokeCol) {
      g.strokeStyle = strokeCol;
      g.lineWidth = 1.5;
      g.stroke();
    }

    // Inner recessed ring
    const ringR = innerR * 0.78;
    const hubR = innerR * 0.30;
    g.strokeStyle = rimCol || strokeCol || 'rgba(255,220,160,0.35)';
    g.lineWidth = Math.max(2, toothDepth * 0.45);
    g.beginPath();
    g.arc(0, 0, ringR, 0, TAU);
    g.stroke();

    // Spokes
    const spokes = n >= 14 ? 6 : 4;
    g.strokeStyle = fillCol;
    g.lineWidth = Math.max(3, innerR * 0.14);
    for (let s = 0; s < spokes; s++) {
      const sa = (s / spokes) * TAU;
      g.beginPath();
      g.moveTo(Math.cos(sa) * hubR, Math.sin(sa) * hubR);
      g.lineTo(Math.cos(sa) * ringR, Math.sin(sa) * ringR);
      g.stroke();
    }

    // Hub + rivets
    g.fillStyle = fillCol;
    g.beginPath();
    g.arc(0, 0, hubR, 0, TAU);
    g.fill();
    if (rimCol) {
      g.strokeStyle = rimCol;
      g.lineWidth = 1.4;
      g.stroke();
    }
    g.fillStyle = 'rgba(12,6,22,0.55)';
    g.beginPath();
    g.arc(0, 0, hubR * 0.42, 0, TAU);
    g.fill();

    g.fillStyle = rimCol || 'rgba(255,230,175,0.45)';
    for (let s = 0; s < spokes; s++) {
      const sa = (s / spokes) * TAU;
      g.beginPath();
      g.arc(Math.cos(sa) * (ringR * 0.94), Math.sin(sa) * (ringR * 0.94), 1.8, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  function drawStars(g, t, count, maxY, alphaMul) {
    const am = num(alphaMul, 1);
    for (let i = 0; i < count; i++) {
      const sx = (i * 97 + 29) % W;
      const sy = 10 + ((i * 53 + 17) % maxY);
      const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * (1.7 + (i % 5) * 0.45) + i * 1.9));
      const a = clamp(tw * am, 0.05, 0.95);
      g.fillStyle = i % 7 === 0
        ? 'rgba(185,228,255,' + a.toFixed(2) + ')'
        : 'rgba(255,248,224,' + a.toFixed(2) + ')';
      const sz = (i % 5 === 0) ? 2.2 : 1.4;
      g.fillRect(sx, sy, sz, sz);
      if (i % 9 === 0 && tw > 0.72) {
        g.fillStyle = 'rgba(255,252,235,' + (a * 0.55).toFixed(2) + ')';
        g.fillRect(sx - 2, sy + 0.5, 6, 1);
        g.fillRect(sx + 0.5, sy - 2, 1, 6);
      }
    }
  }

  function drawMoon(g, cx, cy, r, col, haloCol, craterCol) {
    // Atmospheric glow
    const halo = g.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 3.1);
    halo.addColorStop(0, haloCol || 'rgba(255,235,180,0.42)');
    halo.addColorStop(0.45, 'rgba(255,220,170,0.12)');
    halo.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, r * 3.1, 0, TAU);
    g.fill();

    // Disc
    const disc = g.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.1, cx, cy, r);
    disc.addColorStop(0, '#ffffff');
    disc.addColorStop(0.55, col);
    disc.addColorStop(1, craterCol || 'rgba(210,185,150,0.92)');
    g.fillStyle = disc;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();

    // Subtle craters
    g.fillStyle = 'rgba(90,70,95,0.13)';
    g.beginPath(); g.arc(cx - r * 0.28, cy - r * 0.12, r * 0.22, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx + r * 0.25, cy + r * 0.22, r * 0.18, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx + r * 0.10, cy - r * 0.34, r * 0.12, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx - r * 0.12, cy + r * 0.34, r * 0.11, 0, TAU); g.fill();
  }

  /* ==========================================================================
   * 1. SEVEN MULTI-LAYER PARALLAX WORLDS — drawBg(g, G)
   * ========================================================================== */
  function drawBgAlley(g, G, T, t, camX, floorY) {
    // Twilight multi-stop sky
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#120f29');
    sky.addColorStop(0.42, '#2a1d42');
    sky.addColorStop(0.76, '#5c314e');
    sky.addColorStop(1, '#a6555a');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Horizon warm dusk glow
    const hz = g.createRadialGradient(W * 0.36, floorY - 10, 20, W * 0.36, floorY - 10, 320);
    hz.addColorStop(0, 'rgba(255,168,104,0.34)');
    hz.addColorStop(0.55, 'rgba(215,96,112,0.12)');
    hz.addColorStop(1, 'rgba(215,96,112,0)');
    g.fillStyle = hz;
    g.fillRect(0, 0, W, floorY);

    drawStars(g, t, 32, 130, 0.85);
    drawMoon(g, 515 - (camX * 0.04) % 160, 62, 23, T.moon, 'rgba(255,220,165,0.40)', '#e8c48b');

    // Parallax Layer 1 (Far): Tiered city rooftops + water tanks + antennas
    const step1 = 110;
    const off1 = mod(camX * 0.12, step1);
    for (let i = -1; i <= 7; i++) {
      const idx = Math.floor(camX * 0.12 / step1) + i;
      const bx = i * step1 - off1;
      const h1 = 82 + mod(idx * 37 + 19, 64);
      const w1 = 76 + mod(idx * 23, 28);
      g.fillStyle = '#231836';
      g.fillRect(bx, floorY - h1, w1, h1);
      // Sloped gable roof
      if (mod(idx, 2) === 0) {
        g.beginPath();
        g.moveTo(bx - 5, floorY - h1);
        g.lineTo(bx + w1 * 0.5, floorY - h1 - 18);
        g.lineTo(bx + w1 + 5, floorY - h1);
        g.closePath();
        g.fill();
      } else {
        // Rooftop water tank & antenna
        g.fillRect(bx + 14, floorY - h1 - 16, 16, 12);
        g.fillRect(bx + 17, floorY - h1 - 4, 2, 4);
        g.fillRect(bx + 25, floorY - h1 - 4, 2, 4);
        g.strokeStyle = '#2e2046';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(bx + w1 - 14, floorY - h1);
        g.lineTo(bx + w1 - 14, floorY - h1 - 28);
        g.moveTo(bx + w1 - 20, floorY - h1 - 21);
        g.lineTo(bx + w1 - 8, floorY - h1 - 21);
        g.stroke();
      }
      // Subtle warm far windows
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (mod(idx * 7 + r * 5 + c * 3, 5) < 2) {
            g.fillStyle = mod(idx + r + c, 4) === 0 ? 'rgba(255,190,120,0.42)' : 'rgba(255,222,150,0.24)';
            g.fillRect(bx + 10 + c * 20, floorY - h1 + 14 + r * 20, 8, 10);
          }
        }
      }
    }

    // Soft twilight haze separating layers
    const haze = g.createLinearGradient(0, floorY - 120, 0, floorY);
    haze.addColorStop(0, 'rgba(92,49,78,0)');
    haze.addColorStop(1, 'rgba(130,66,86,0.26)');
    g.fillStyle = haze;
    g.fillRect(0, floorY - 120, W, 120);

    // Parallax Layer 2 (Mid): Vietnamese shophouses, glowing windows, tiled eaves & shop awnings
    const step2 = 138;
    const off2 = mod(camX * 0.28, step2);
    for (let i = -1; i <= 6; i++) {
      const idx = Math.floor(camX * 0.28 / step2) + i;
      const bx = i * step2 - off2;
      const bh = 112 + mod(idx * 43 + 11, 58);
      const bw = 116;
      // Facade
      g.fillStyle = mod(idx, 2) === 0 ? '#2b1e34' : '#332236';
      g.fillRect(bx, floorY - bh, bw, bh);
      // Side rim highlight
      g.fillStyle = 'rgba(255,176,118,0.11)';
      g.fillRect(bx, floorY - bh, 4, bh);
      // Tiled roof eave
      g.fillStyle = '#47293c';
      g.beginPath();
      g.moveTo(bx - 6, floorY - bh + 2);
      g.lineTo(bx + 8, floorY - bh - 12);
      g.lineTo(bx + bw - 8, floorY - bh - 12);
      g.lineTo(bx + bw + 6, floorY - bh + 2);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(255,180,120,0.22)';
      g.fillRect(bx - 4, floorY - bh + 1, bw + 8, 2);

      // Glowing warm apartment windows with frames & subtle interior sill glow
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const wx = bx + 14 + col * 32;
          const wy = floorY - bh + 18 + row * 34;
          const lit = mod(idx * 11 + row * 7 + col * 5, 4) !== 0;
          g.fillStyle = '#1b1224';
          g.fillRect(wx - 2, wy - 2, 22, 24);
          if (lit) {
            const warm = mod(idx + col + row, 3) !== 0;
            g.fillStyle = warm ? '#ffcf75' : '#ff9b6a';
            g.fillRect(wx, wy, 18, 20);
            g.fillStyle = 'rgba(255,250,224,0.45)';
            g.fillRect(wx + 2, wy + 2, 6, 7);
            // Mullion cross
            g.fillStyle = '#3a2234';
            g.fillRect(wx + 8, wy, 2, 20);
            g.fillRect(wx, wy + 9, 18, 2);
          } else {
            g.fillStyle = '#251a30';
            g.fillRect(wx, wy, 18, 20);
          }
          // Balcony / sill
          g.fillStyle = '#4b3346';
          g.fillRect(wx - 3, wy + 20, 24, 3);
        }
      }

      // Glowing vertical neon sign on alternating buildings
      if (mod(idx, 2) === 0) {
        const sx = bx + bw - 14;
        const sy = floorY - bh + 24;
        const nCol = mod(idx, 4) === 0 ? '#ff6a78' : '#5ce8ff';
        g.fillStyle = 'rgba(18,10,28,0.85)';
        g.fillRect(sx, sy, 14, 42);
        g.strokeStyle = nCol;
        g.lineWidth = 1.5;
        g.strokeRect(sx + 1, sy + 1, 12, 40);
        g.fillStyle = nCol;
        g.fillRect(sx + 4, sy + 7, 6, 5);
        g.fillRect(sx + 4, sy + 17, 6, 5);
        g.fillRect(sx + 4, sy + 27, 6, 5);
      }
    }

    // Parallax Layer 3 (Near): Brick alley wall, utility power poles, catenary wires & warm streetlamps
    const step3 = 185;
    const off3 = mod(camX * 0.50, step3);
    // Low brick alley garden wall along bottom
    g.fillStyle = '#241726';
    g.fillRect(0, floorY - 36, W, 36);
    g.fillStyle = '#4a3242';
    g.fillRect(0, floorY - 38, W, 4);
    const brickOff = mod(camX * 0.50, 28);
    g.fillStyle = 'rgba(255,172,115,0.08)';
    for (let x = -28; x < W + 28; x += 28) {
      g.fillRect(x - brickOff, floorY - 30, 22, 6);
      g.fillRect(x - brickOff + 14, floorY - 20, 22, 6);
    }

    // Power poles & catenary wires + glowing streetlamps
    const poles = [];
    for (let i = -1; i <= 5; i++) {
      const px = i * step3 - off3;
      poles.push(px);
    }
    // Sweeping sagged catenary electrical wires between poles
    g.strokeStyle = 'rgba(18,12,26,0.82)';
    g.lineWidth = 1.25;
    for (let i = 0; i < poles.length - 1; i++) {
      const x1 = poles[i];
      const x2 = poles[i + 1];
      const mx = (x1 + x2) * 0.5;
      for (let w = 0; w < 3; w++) {
        const wy = 98 + w * 11;
        g.beginPath();
        g.moveTo(x1, wy);
        g.quadraticCurveTo(mx, wy + 22 + w * 4, x2, wy);
        g.stroke();
      }
    }
    // Poles & warm glowing streetlamps
    for (let i = 0; i < poles.length; i++) {
      const px = poles[i];
      // Pole shaft
      g.fillStyle = '#181020';
      g.fillRect(px - 3.5, 86, 7, floorY - 86);
      g.fillStyle = 'rgba(255,180,120,0.14)';
      g.fillRect(px - 3.5, 86, 1.8, floorY - 86);
      // Crossbars & insulators
      g.fillStyle = '#181020';
      g.fillRect(px - 18, 95, 36, 3.5);
      g.fillRect(px - 14, 108, 28, 3);
      g.fillStyle = '#5c4b66';
      g.fillRect(px - 15, 92, 3, 4);
      g.fillRect(px + 12, 92, 3, 4);

      // Curved bracket + warm paper streetlamp
      const lx = px + 22;
      const ly = 166;
      g.strokeStyle = '#24182e';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(px + 2, 174);
      g.quadraticCurveTo(px + 12, 158, lx, ly - 5);
      g.stroke();

      // Warm radial light cone
      const flicker = 0.92 + 0.08 * Math.sin(t * 7 + i * 2.1);
      const cone = g.createRadialGradient(lx, ly + 8, 4, lx, ly + 42, 95);
      cone.addColorStop(0, 'rgba(255,214,132,' + (0.36 * flicker).toFixed(2) + ')');
      cone.addColorStop(0.5, 'rgba(255,156,84,' + (0.14 * flicker).toFixed(2) + ')');
      cone.addColorStop(1, 'rgba(255,156,84,0)');
      g.fillStyle = cone;
      g.beginPath();
      g.arc(lx, ly + 18, 95, 0, TAU);
      g.fill();

      // Lamp globe
      g.fillStyle = '#33202e';
      g.fillRect(lx - 7, ly - 6, 14, 3);
      g.fillStyle = '#fff0ba';
      g.beginPath();
      g.ellipse(lx, ly + 3, 6.5, 7.5, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(lx - 1.5, ly + 1, 2.5, 0, TAU);
      g.fill();
    }
  }

  function drawBgSewer(g, G, T, t, camX, floorY) {
    // Subterranean vault gradient
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#071217');
    sky.addColorStop(0.45, '#11282e');
    sky.addColorStop(0.82, '#1a4245');
    sky.addColorStop(1, '#265c56');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Emerald eerie under-mist
    const mist = g.createLinearGradient(0, floorY - 90, 0, floorY);
    mist.addColorStop(0, 'rgba(66,220,175,0)');
    mist.addColorStop(1, 'rgba(84,238,186,0.24)');
    g.fillStyle = mist;
    g.fillRect(0, floorY - 90, W, 90);

    // Parallax Layer 1 (Far): Arched mossy brick underground vaults + grated ceiling rain shafts
    const step1 = 152;
    const off1 = mod(camX * 0.14, step1);
    for (let i = -1; i <= 5; i++) {
      const ax = i * step1 - off1;
      // Vault pillar
      g.fillStyle = '#12262b';
      g.fillRect(ax, 20, 28, floorY - 20);
      // Pointed/rounded vault arch
      g.strokeStyle = '#1a363c';
      g.lineWidth = 14;
      g.beginPath();
      g.arc(ax + step1 * 0.5, 118, step1 * 0.48, Math.PI, 0);
      g.stroke();
      // Brick keystone marks
      g.fillStyle = '#254a4d';
      g.fillRect(ax + step1 * 0.5 - 6, 38, 12, 16);

      // Grated rain shaft light beam from ceiling
      const sx = ax + step1 * 0.5;
      const beam = g.createLinearGradient(sx, 0, sx - 25, floorY);
      beam.addColorStop(0, 'rgba(140,245,218,0.22)');
      beam.addColorStop(0.65, 'rgba(92,225,186,0.09)');
      beam.addColorStop(1, 'rgba(92,225,186,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(sx - 22, 0);
      g.lineTo(sx + 22, 0);
      g.lineTo(sx + 46, floorY);
      g.lineTo(sx - 48, floorY);
      g.closePath();
      g.fill();

      // Ceiling grate bars
      g.fillStyle = '#091418';
      g.fillRect(sx - 24, 0, 48, 10);
      g.fillStyle = '#4f8c84';
      for (let b = -18; b <= 18; b += 9) g.fillRect(sx + b, 0, 2, 10);
    }

    // Parallax Layer 2 (Mid): Industrial horizontal pipes, valve wheels & dripping water
    const pipeYs = [82, 148, 224];
    for (let p = 0; p < pipeYs.length; p++) {
      const py = pipeYs[p];
      const ph = p === 1 ? 16 : 11;
      const pg = g.createLinearGradient(0, py, 0, py + ph);
      pg.addColorStop(0, '#3a5f5d');
      pg.addColorStop(0.32, '#5c8a82');
      pg.addColorStop(0.75, '#1d3638');
      pg.addColorStop(1, '#102124');
      g.fillStyle = pg;
      g.fillRect(0, py, W, ph);

      const jStep = 112 + p * 28;
      const jOff = mod(camX * (0.24 + p * 0.05), jStep);
      for (let i = -1; i <= 7; i++) {
        const jx = i * jStep - jOff;
        // Flanged pipe collar
        g.fillStyle = '#254445';
        g.fillRect(jx - 5, py - 3, 10, ph + 6);
        g.fillStyle = '#73b0a3';
        g.fillRect(jx - 3, py - 2, 2, ph + 4);
        // Hanging moss patch
        g.fillStyle = 'rgba(72,188,128,0.45)';
        g.beginPath();
        g.moveTo(jx + 18, py + ph);
        g.quadraticCurveTo(jx + 26, py + ph + 14, jx + 32, py + ph);
        g.fill();
        // Dripping water bead falling from joint
        const dropProg = mod(t * (0.85 + p * 0.2) + i * 0.37 + p * 0.5, 1);
        const dy = py + ph + dropProg * (floorY - 24 - py - ph);
        g.fillStyle = 'rgba(138,248,220,0.75)';
        g.beginPath();
        g.ellipse(jx + 1, dy, 1.7, 3.8, 0, 0, TAU);
        g.fill();
      }
      // Pressure valve wheel on middle pipe
      if (p === 1) {
        const vStep = 220;
        const vOff = mod(camX * 0.29, vStep);
        for (let i = -1; i <= 4; i++) {
          const vx = i * vStep - vOff + 60;
          g.strokeStyle = '#9c4338';
          g.lineWidth = 2.6;
          g.beginPath(); g.arc(vx, py - 9, 10, 0, TAU); g.stroke();
          g.beginPath();
          g.moveTo(vx - 10, py - 9); g.lineTo(vx + 10, py - 9);
          g.moveTo(vx, py - 19); g.lineTo(vx, py + 1);
          g.stroke();
        }
      }
    }

    // Parallax Layer 3 (Near): Foreground mossy brick piers + glowing emerald sewer water reflection
    const step3 = 210;
    const off3 = mod(camX * 0.48, step3);
    for (let i = -1; i <= 4; i++) {
      const px = i * step3 - off3;
      g.fillStyle = '#14292c';
      g.fillRect(px, 0, 22, floorY - 22);
      g.fillStyle = 'rgba(104,227,178,0.12)';
      g.fillRect(px + 19, 0, 3, floorY - 22);
      // Mossy cap
      g.fillStyle = 'rgba(64,178,128,0.42)';
      g.fillRect(px - 2, floorY - 58, 26, 7);
    }

    // Glowing emerald water channel at base
    const waterY = floorY - 24;
    const wg = g.createLinearGradient(0, waterY, 0, floorY);
    wg.addColorStop(0, 'rgba(34,148,124,0.88)');
    wg.addColorStop(0.5, 'rgba(62,216,174,0.68)');
    wg.addColorStop(1, 'rgba(18,68,64,0.92)');
    g.fillStyle = wg;
    g.fillRect(0, waterY, W, 24);

    // Animated water shimmer ripples
    g.fillStyle = 'rgba(184,255,232,0.42)';
    for (let i = 0; i < 16; i++) {
      const rx = mod(i * 58 - camX * 0.55 + Math.sin(t * 2.5 + i) * 14, W + 40) - 20;
      const ry = waterY + 3 + (i % 4) * 5;
      g.fillRect(rx, ry, 20 + (i % 3) * 8, 1.8);
    }

    // Tunnel rain streaks
    g.strokeStyle = 'rgba(156,245,222,0.28)';
    g.lineWidth = 1.1;
    g.beginPath();
    for (let i = 0; i < 38; i++) {
      const rx = mod(i * 73 + t * 195, W + 50) - 25;
      const ry = mod(i * 47 + t * 370, floorY);
      g.moveTo(rx, ry);
      g.lineTo(rx - 5, ry + 14);
    }
    g.stroke();
  }

  function drawBgHarbor(g, G, T, t, camX, floorY) {
    // Moonlit ocean night gradient
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#070f24');
    sky.addColorStop(0.45, '#13274a');
    sky.addColorStop(0.78, '#234a76');
    sky.addColorStop(1, '#366891');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    drawStars(g, t, 38, 155, 0.92);

    // Huge luminous moon
    const moonX = 486 - mod(camX * 0.05, 160);
    drawMoon(g, moonX, 68, 34, '#fff6d8', 'rgba(165,215,255,0.46)', '#d9d4be');

    // Parallax Layer 1 (Far): Distant container cranes, lighthouse beam & ship masts
    const seaY = floorY - 76;
    const step1 = 175;
    const off1 = mod(camX * 0.12, step1);
    for (let i = -1; i <= 5; i++) {
      const idx = Math.floor(camX * 0.12 / step1) + i;
      const cx = i * step1 - off1;
      g.fillStyle = '#0f203d';
      g.strokeStyle = '#152b4f';
      g.lineWidth = 2.2;
      if (mod(idx, 2) === 0) {
        // Container crane
        g.fillRect(cx + 12, seaY - 92, 6, 92);
        g.fillRect(cx + 42, seaY - 92, 6, 92);
        g.fillRect(cx - 10, seaY - 96, 86, 5);
        g.beginPath();
        g.moveTo(cx + 15, seaY - 96); g.lineTo(cx + 28, seaY - 118); g.lineTo(cx + 74, seaY - 96);
        g.moveTo(cx + 15, seaY - 52); g.lineTo(cx + 45, seaY - 82);
        g.moveTo(cx + 45, seaY - 52); g.lineTo(cx + 15, seaY - 82);
        g.stroke();
        // Blinking aviation red tip light
        if (Math.sin(t * 4 + idx) > 0) {
          g.fillStyle = '#ff5a6a';
          g.beginPath(); g.arc(cx + 28, seaY - 120, 2.3, 0, TAU); g.fill();
        }
      } else {
        // Moored cargo ship silhouette + masts
        g.beginPath();
        g.moveTo(cx, seaY - 16);
        g.lineTo(cx + 108, seaY - 16);
        g.lineTo(cx + 98, seaY);
        g.lineTo(cx + 8, seaY);
        g.closePath();
        g.fill();
        g.fillRect(cx + 68, seaY - 38, 28, 22);
        g.fillRect(cx + 26, seaY - 76, 3, 60);
        g.fillRect(cx + 14, seaY - 62, 26, 2);
        // Warm portholes
        g.fillStyle = 'rgba(255,220,145,0.62)';
        for (let p = 0; p < 4; p++) g.fillRect(cx + 18 + p * 12, seaY - 11, 4, 3);
      }
    }

    // Parallax Layer 2 (Mid): Ocean water + shimmering moon reflection column
    const seaGrad = g.createLinearGradient(0, seaY, 0, floorY);
    seaGrad.addColorStop(0, '#102a4e');
    seaGrad.addColorStop(0.55, '#19406b');
    seaGrad.addColorStop(1, '#0c1f3a');
    g.fillStyle = seaGrad;
    g.fillRect(0, seaY, W, floorY - seaY);

    // Moon shimmer reflection bars
    for (let i = 0; i < 14; i++) {
      const wy = seaY + 4 + i * 5;
      const spread = 66 - i * 3 + Math.sin(t * 3.1 + i * 0.9) * 11;
      const a = 0.44 - i * 0.022;
      g.fillStyle = 'rgba(225,244,255,' + clamp(a, 0.08, 0.5).toFixed(2) + ')';
      g.fillRect(moonX - spread * 0.5 + Math.sin(t * 2.2 + i) * 5, wy, Math.max(8, spread), 2.2);
    }

    // Subtle ocean wave highlights
    g.strokeStyle = 'rgba(138,200,255,0.22)';
    g.lineWidth = 1.4;
    for (let r = 0; r < 3; r++) {
      g.beginPath();
      const wy = seaY + 14 + r * 20;
      for (let x = 0; x <= W; x += 24) {
        const y = wy + Math.sin(x * 0.03 + t * (1.8 + r * 0.5) + camX * 0.01) * 2.5;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }

    // Parallax Layer 3 (Near): Wooden pier pilings, dock lamps & stacked shipping crates
    const step3 = 190;
    const off3 = mod(camX * 0.46, step3);
    for (let i = -1; i <= 5; i++) {
      const idx = Math.floor(camX * 0.46 / step3) + i;
      const px = i * step3 - off3;
      // Heavy timber pier piling
      g.fillStyle = '#36241b';
      g.fillRect(px, floorY - 58, 16, 58);
      g.fillStyle = '#5c3f2e';
      g.fillRect(px + 2, floorY - 58, 4, 58);
      // Rope coil wrap
      g.fillStyle = '#9c7d54';
      g.fillRect(px - 1, floorY - 48, 18, 3);
      g.fillRect(px - 1, floorY - 43, 18, 3);

      // Stacked corrugated shipping crates
      if (mod(idx, 2) === 0) {
        const cw = 68, ch = 36;
        const cx = px + 36, cy = floorY - ch;
        g.fillStyle = '#244766';
        g.fillRect(cx, cy, cw, ch);
        g.fillStyle = '#36658c';
        g.fillRect(cx, cy, cw, 4);
        g.fillStyle = 'rgba(10,20,36,0.35)';
        for (let rib = 8; rib < cw - 4; rib += 10) g.fillRect(cx + rib, cy + 5, 3, ch - 8);
        // Top crate
        g.fillStyle = '#6e3438';
        g.fillRect(cx + 10, cy - 26, 46, 26);
        g.fillStyle = '#9e4c52';
        g.fillRect(cx + 10, cy - 26, 46, 3);
        g.strokeStyle = 'rgba(20,10,16,0.5)';
        g.lineWidth = 1.2;
        g.strokeRect(cx + 10, cy - 26, 46, 26);
      } else {
        // Glowing harbor bollard lantern
        const lx = px + 8, ly = floorY - 64;
        const lg = g.createRadialGradient(lx, ly, 2, lx, ly, 44);
        lg.addColorStop(0, 'rgba(255,222,140,0.42)');
        lg.addColorStop(1, 'rgba(255,222,140,0)');
        g.fillStyle = lg;
        g.beginPath(); g.arc(lx, ly, 44, 0, TAU); g.fill();
        g.fillStyle = '#fff2be';
        g.beginPath(); g.arc(lx, ly, 4.2, 0, TAU); g.fill();
      }
    }
  }

  function drawBgTower(g, G, T, t, camX, floorY) {
    // Stormy Gothic violet-indigo interior sky
    const pulse = Math.sin(t * 3.2) * Math.sin(t * 6.9);
    const lightning = pulse > 0.80;

    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, lightning ? '#2e1b4d' : '#130a24');
    sky.addColorStop(0.52, lightning ? '#532e82' : '#2a1647');
    sky.addColorStop(1, '#472866');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Periodic violet lightning sky-glow + forked bolt behind windows
    if (lightning) {
      g.fillStyle = 'rgba(210,165,255,0.22)';
      g.fillRect(0, 0, W, floorY);
      const lx = 110 + mod(Math.floor(t * 2) * 157, 420);
      g.strokeStyle = 'rgba(242,222,255,0.85)';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(lx, 0);
      g.lineTo(lx - 18, 62);
      g.lineTo(lx + 14, 126);
      g.lineTo(lx - 12, 205);
      g.stroke();
    }

    // Parallax Layer 1 (Far): Gothic pointed-arch stained-glass windows + giant clockface
    const step1 = 180;
    const off1 = mod(camX * 0.12, step1);
    for (let i = -1; i <= 5; i++) {
      const wx = i * step1 - off1 + 30;
      const ww = 74, wy = 42, wh = 210;
      // Stained glass backing
      const sg = g.createLinearGradient(wx, wy, wx, wy + wh);
      sg.addColorStop(0, lightning ? 'rgba(232,190,255,0.52)' : 'rgba(148,96,214,0.28)');
      sg.addColorStop(0.55, 'rgba(92,152,224,0.20)');
      sg.addColorStop(1, 'rgba(218,142,102,0.16)');
      g.fillStyle = sg;
      g.beginPath();
      g.moveTo(wx, wy + wh);
      g.lineTo(wx, wy + 52);
      g.quadraticCurveTo(wx, wy, wx + ww * 0.5, wy - 12);
      g.quadraticCurveTo(wx + ww, wy, wx + ww, wy + 52);
      g.lineTo(wx + ww, wy + wh);
      g.closePath();
      g.fill();

      // Gothic rose tracery & mullions
      g.strokeStyle = '#1c102e';
      g.lineWidth = 3;
      g.stroke();
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(wx + ww * 0.5, wy + 44, 20, 0, TAU);
      g.moveTo(wx + ww * 0.5, wy + 64); g.lineTo(wx + ww * 0.5, wy + wh);
      g.moveTo(wx + ww * 0.25, wy + 72); g.lineTo(wx + ww * 0.25, wy + wh);
      g.moveTo(wx + ww * 0.75, wy + 72); g.lineTo(wx + ww * 0.75, wy + wh);
      g.stroke();
    }

    // Giant central translucent clockface silhouette
    const clockX = 320 - mod(camX * 0.08, 240) + 60;
    const clockY = 148;
    g.save();
    g.globalAlpha = 0.24;
    g.strokeStyle = '#e5ccff';
    g.lineWidth = 4;
    g.beginPath(); g.arc(clockX, clockY, 96, 0, TAU); g.stroke();
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * TAU;
      g.beginPath();
      g.moveTo(clockX + Math.cos(a) * 80, clockY + Math.sin(a) * 80);
      g.lineTo(clockX + Math.cos(a) * 92, clockY + Math.sin(a) * 92);
      g.stroke();
    }
    // Sweeping clock hands
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(clockX, clockY);
    g.lineTo(clockX + Math.cos(t * 0.25) * 56, clockY + Math.sin(t * 0.25) * 56);
    g.stroke();
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(clockX, clockY);
    g.lineTo(clockX + Math.cos(t * 1.1) * 78, clockY + Math.sin(t * 1.1) * 78);
    g.stroke();
    g.restore();

    // Parallax Layer 2 (Mid): Giant counter-rotating bronze clockwork gears!
    const gStep = 260;
    const gOff = mod(camX * 0.26, gStep);
    for (let i = -1; i <= 4; i++) {
      const gx = i * gStep - gOff + 90;
      // Large main bronze gear (clockwise)
      drawGear(g, gx, 168, 74, 62, 16, t * 0.42 + i, '#4a313e', '#261522', '#b88a56');
      // Meshing upper-right antique-gold gear (counter-clockwise!)
      drawGear(g, gx + 96, 102, 48, 39, 12, -t * 0.68 - i, '#593d38', '#2a181e', '#dfb06c');
      // Lower meshing gear (counter-clockwise!)
      drawGear(g, gx - 68, 258, 42, 34, 10, -t * 0.85 + i, '#3c2a44', '#1d1226', '#9e7cc4');
    }

    // Parallax Layer 3 (Near): Stone Gothic columns, weight chains & arcane motes
    const step3 = 230;
    const off3 = mod(camX * 0.48, step3);
    for (let i = -1; i <= 4; i++) {
      const cx = i * step3 - off3;
      g.fillStyle = '#1b112b';
      g.fillRect(cx, 0, 24, floorY);
      g.fillStyle = 'rgba(194,136,255,0.16)';
      g.fillRect(cx + 21, 0, 3, floorY);
      // Brass capital band
      g.fillStyle = '#7d5c3e';
      g.fillRect(cx - 4, 42, 32, 8);
      // Hanging clock weight chain
      const chx = cx + 72;
      g.strokeStyle = 'rgba(155,120,90,0.45)';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(chx, 0); g.lineTo(chx, 225); g.stroke();
      g.fillStyle = '#6b4c38';
      g.fillRect(chx - 6, 220, 12, 24);
    }

    // Floating violet motes
    for (let i = 0; i < 18; i++) {
      const mx = mod(i * 67 + Math.sin(t + i) * 20, W);
      const my = mod(i * 43 - t * 22, floorY);
      g.fillStyle = 'rgba(214,168,255,0.45)';
      g.beginPath(); g.arc(mx, my, 1.8, 0, TAU); g.fill();
    }
  }

  function drawBgFortress(g, G, T, t, camX, floorY) {
    // Crimson industrial foundry gradient
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#16040a');
    sky.addColorStop(0.45, '#360b16');
    sky.addColorStop(0.82, '#691822');
    sky.addColorStop(1, '#a63324');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Pulsing magma under-glow
    const mgPulse = 0.24 + 0.08 * Math.sin(t * 3.4);
    const mg = g.createLinearGradient(0, floorY - 110, 0, floorY);
    mg.addColorStop(0, 'rgba(255,88,42,0)');
    mg.addColorStop(1, 'rgba(255,112,48,' + mgPulse.toFixed(2) + ')');
    g.fillStyle = mg;
    g.fillRect(0, floorY - 110, W, 110);

    // Parallax Layer 1 (Far): Industrial girders & glowing magma furnace vents
    const step1 = 160;
    const off1 = mod(camX * 0.14, step1);
    for (let i = -1; i <= 5; i++) {
      const fx = i * step1 - off1;
      // Steel wall panel
      g.fillStyle = '#240b12';
      g.fillRect(fx, 28, 122, floorY - 28);
      // Glowing magma furnace vent
      const vx = fx + 24, vy = floorY - 124, vw = 74, vh = 96;
      const vg = g.createLinearGradient(vx, vy, vx, vy + vh);
      vg.addColorStop(0, '#ff4838');
      vg.addColorStop(0.6, '#ff9c38');
      vg.addColorStop(1, '#fff08a');
      g.fillStyle = vg;
      g.fillRect(vx, vy, vw, vh);
      // Vertical iron furnace grate bars
      g.fillStyle = '#1e080e';
      for (let b = 0; b <= vw; b += 12) g.fillRect(vx + b - 2, vy, 4.5, vh);
      g.fillRect(vx, vy + vh * 0.48, vw, 4);
      g.strokeStyle = '#52222c';
      g.lineWidth = 3;
      g.strokeRect(vx, vy, vw, vh);
    }

    // Parallax Layer 2 (Mid): Red cat-emblem fortress banners & riveted steel buttresses
    const step2 = 190;
    const off2 = mod(camX * 0.30, step2);
    for (let i = -1; i <= 5; i++) {
      const bx = i * step2 - off2;
      // Steel diagonal cross-truss
      g.fillStyle = '#2b121b';
      g.fillRect(bx, 0, 22, floorY);
      g.fillStyle = '#572430';
      g.fillRect(bx + 18, 0, 4, floorY);

      // Hanging red cat-emblem war banner
      const nx = bx + 84;
      const sway = Math.sin(t * 2.2 + i * 1.4) * 4;
      g.fillStyle = '#5c3c36';
      g.fillRect(nx - 24, 34, 48, 5);
      g.fillStyle = '#991a28';
      g.beginPath();
      g.moveTo(nx - 20, 39);
      g.lineTo(nx + 20, 39);
      g.lineTo(nx + 18 + sway, 154);
      g.lineTo(nx + sway, 138);
      g.lineTo(nx - 18 + sway, 154);
      g.closePath();
      g.fill();
      // Gold trim border
      g.strokeStyle = '#e0a848';
      g.lineWidth = 1.6;
      g.stroke();
      // Stylized dark cat-head emblem on banner
      const ex = nx + sway * 0.45, ey = 86;
      g.fillStyle = '#1c0810';
      g.beginPath();
      g.arc(ex, ey, 11, 0, TAU);
      g.fill();
      g.beginPath();
      g.moveTo(ex - 10, ey - 4); g.lineTo(ex - 11, ey - 17); g.lineTo(ex - 2, ey - 9);
      g.moveTo(ex + 10, ey - 4); g.lineTo(ex + 11, ey - 17); g.lineTo(ex + 2, ey - 9);
      g.fill();
      g.fillStyle = '#ff6858';
      g.fillRect(ex - 6, ey - 2, 4, 2.5);
      g.fillRect(ex + 2, ey - 2, 4, 2.5);
    }

    // Parallax Layer 3 (Near): Hanging heavy steel chains + rising furnace embers
    const step3 = 148;
    const off3 = mod(camX * 0.50, step3);
    for (let i = -1; i <= 5; i++) {
      const cx = i * step3 - off3 + 22;
      const sway = Math.sin(t * 1.6 + i * 1.9) * 3;
      const len = 145 + mod(i * 47 + 20, 95);
      g.strokeStyle = '#200f16';
      g.lineWidth = 2.4;
      for (let y = 0; y < len; y += 12) {
        const sx = cx + (y / len) * sway;
        g.beginPath();
        g.ellipse(sx, y + 6, 4.2, 6.5, 0, 0, TAU);
        g.stroke();
        g.strokeStyle = 'rgba(255,142,102,0.28)';
        g.lineWidth = 1;
        g.beginPath();
        g.arc(sx + 1.5, y + 5, 2.2, -1.2, 1.2);
        g.stroke();
        g.strokeStyle = '#200f16';
        g.lineWidth = 2.4;
      }
    }

    // Rising glowing embers
    for (let i = 0; i < 34; i++) {
      const ex = mod(i * 89 + Math.sin(t * 2.1 + i) * 24, W);
      const ey = floorY - mod(i * 41 + t * (54 + (i % 5) * 18), floorY + 20);
      const a = clamp(1 - (floorY - ey) / (floorY * 1.15), 0.15, 0.92);
      g.fillStyle = i % 3 === 0
        ? 'rgba(255,232,120,' + a.toFixed(2) + ')'
        : 'rgba(255,102,56,' + a.toFixed(2) + ')';
      const sz = i % 4 === 0 ? 3 : 2;
      g.fillRect(ex, ey, sz, sz);
    }
  }

  function drawBgStormSea(g, G, T, t, camX, floorY) {
    const flash = Math.sin(t * 2.7) * Math.sin(t * 6.3) > 0.84;

    // Storm sky gradient
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, flash ? '#1c3b5c' : '#050d1a');
    sky.addColorStop(0.48, flash ? '#2b5f85' : '#0f2540');
    sky.addColorStop(0.84, '#1b4769');
    sky.addColorStop(1, '#266380');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Swirling storm-eye cloud vortex in upper sky
    const eyeX = 430 - mod(camX * 0.04, 140);
    const eyeY = 74;
    const vortex = g.createRadialGradient(eyeX, eyeY, 6, eyeX, eyeY, 145);
    vortex.addColorStop(0, 'rgba(145,236,255,0.34)');
    vortex.addColorStop(0.35, 'rgba(34,92,135,0.32)');
    vortex.addColorStop(1, 'rgba(8,22,42,0)');
    g.fillStyle = vortex;
    g.beginPath(); g.ellipse(eyeX, eyeY, 155, 62, -0.08, 0, TAU); g.fill();

    // Swirling storm clouds
    g.fillStyle = 'rgba(10,24,44,0.48)';
    for (let i = 0; i < 6; i++) {
      const cx = mod(i * 135 - t * 24 - camX * 0.08, W + 180) - 90;
      const cy = 32 + (i % 3) * 24;
      g.beginPath();
      g.ellipse(cx, cy, 78, 22, 0, 0, TAU);
      g.fill();
    }

    // Lightning flash + bolt
    if (flash) {
      g.fillStyle = 'rgba(182,244,255,0.22)';
      g.fillRect(0, 0, W, floorY);
      const lx = 140 + mod(Math.floor(t * 3) * 149, 380);
      g.strokeStyle = 'rgba(232,252,255,0.92)';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(lx, 0);
      g.lineTo(lx - 20, 68);
      g.lineTo(lx + 14, 134);
      g.lineTo(lx - 14, 212);
      g.stroke();
    }

    // Parallax Layer 1 (Far): Silhouette ship masts, yards & crisscross rigging
    const step1 = 220;
    const off1 = mod(camX * 0.16, step1);
    for (let i = -1; i <= 4; i++) {
      const mx = i * step1 - off1 + 70;
      const sway = Math.sin(t * 1.4 + i) * 5;
      g.strokeStyle = 'rgba(10,24,42,0.78)';
      g.fillStyle = 'rgba(10,24,42,0.82)';
      // Main mast
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(mx, floorY - 30); g.lineTo(mx + sway, 46); g.stroke();
      // Yardarms
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(mx - 42 + sway * 0.8, 92); g.lineTo(mx + 42 + sway * 0.8, 92);
      g.moveTo(mx - 54 + sway * 0.6, 146); g.lineTo(mx + 54 + sway * 0.6, 146);
      g.stroke();
      // Crow's nest
      g.fillRect(mx - 10 + sway * 0.88, 72, 20, 9);
      // Rigging cables
      g.lineWidth = 1.1;
      g.strokeStyle = 'rgba(22,52,78,0.68)';
      g.beginPath();
      g.moveTo(mx + sway, 52); g.lineTo(mx - 65, floorY - 35);
      g.moveTo(mx + sway, 52); g.lineTo(mx + 65, floorY - 35);
      g.moveTo(mx - 40 + sway * 0.8, 92); g.lineTo(mx - 52 + sway * 0.6, 146);
      g.moveTo(mx + 40 + sway * 0.8, 92); g.lineTo(mx + 52 + sway * 0.6, 146);
      g.stroke();
    }

    // Parallax Layer 2 (Mid): 3-layer animated rolling ocean waves with white foam crests!
    const waveLayers = [
      { baseY: floorY - 58, amp: 8,  freq: 0.018, spd: 2.2, par: 0.18, fill: '#0b2b4a', foam: 'rgba(175,238,255,0.45)' },
      { baseY: floorY - 38, amp: 10, freq: 0.023, spd: 3.1, par: 0.30, fill: '#12466b', foam: 'rgba(205,248,255,0.65)' },
      { baseY: floorY - 18, amp: 11, freq: 0.028, spd: 4.0, par: 0.46, fill: '#1a6287', foam: 'rgba(240,253,255,0.88)' },
    ];
    for (let l = 0; l < waveLayers.length; l++) {
      const wv = waveLayers[l];
      g.fillStyle = wv.fill;
      g.beginPath();
      g.moveTo(0, floorY + 10);
      const pts = [];
      for (let x = 0; x <= W; x += 14) {
        const wx = x + camX * wv.par;
        const wy = wv.baseY
          + Math.sin(wx * wv.freq + t * wv.spd + l * 2.1) * wv.amp
          + Math.cos(wx * wv.freq * 1.9 - t * wv.spd * 0.7) * (wv.amp * 0.35);
        pts.push(wy);
        g.lineTo(x, wy);
      }
      g.lineTo(W, floorY + 10);
      g.closePath();
      g.fill();

      // White foam crests along wave tops
      g.strokeStyle = wv.foam;
      g.lineWidth = l === 2 ? 2.6 : 1.6;
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = i * 14;
        if (i === 0) g.moveTo(x, pts[i]);
        else g.lineTo(x, pts[i]);
      }
      g.stroke();
    }

    // Parallax Layer 3 (Near): Foreground ship deck railing posts + slanting heavy storm rain streaks
    const rStep = 140;
    const rOff = mod(camX * 0.50, rStep);
    g.fillStyle = 'rgba(42,26,18,0.82)';
    g.fillRect(0, floorY - 22, W, 3);
    for (let i = -1; i <= 6; i++) {
      const rx = i * rStep - rOff;
      g.fillRect(rx, floorY - 26, 6, 26);
    }

    // Slanting storm rain streaks
    g.strokeStyle = 'rgba(176,242,255,0.38)';
    g.lineWidth = 1.4;
    g.beginPath();
    for (let i = 0; i < 62; i++) {
      const rx = mod(i * 67 + t * 380, W + 80) - 40;
      const ry = mod(i * 43 + t * 560, H);
      g.moveTo(rx, ry);
      g.lineTo(rx - 13, ry + 22);
    }
    g.stroke();
  }

  function drawBgSkyCloud(g, G, T, t, camX, floorY) {
    const storm = !!(G && G.boss && G.boss.phase === 2);

    // High-altitude sunset-gold sky shifting dramatically to crimson-stormy in Boss Phase 2!
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    if (storm) {
      sky.addColorStop(0, '#180512');
      sky.addColorStop(0.38, '#4a0d26');
      sky.addColorStop(0.76, '#9c203d');
      sky.addColorStop(1, '#e85b52');
    } else {
      sky.addColorStop(0, '#0e1d44');
      sky.addColorStop(0.40, '#264b82');
      sky.addColorStop(0.75, '#8c5f82');
      sky.addColorStop(1, '#f5b076');
    }
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Radiant celestial sun/storm glow on horizon
    const sunX = 480 - mod(camX * 0.04, 150);
    const sunY = storm ? 95 : 138;
    const sg = g.createRadialGradient(sunX, sunY, 12, sunX, sunY, 195);
    if (storm) {
      sg.addColorStop(0, 'rgba(255,120,120,0.48)');
      sg.addColorStop(0.45, 'rgba(215,36,78,0.22)');
      sg.addColorStop(1, 'rgba(215,36,78,0)');
    } else {
      sg.addColorStop(0, 'rgba(255,244,198,0.62)');
      sg.addColorStop(0.42, 'rgba(255,178,108,0.26)');
      sg.addColorStop(1, 'rgba(255,178,108,0)');
    }
    g.fillStyle = sg;
    g.beginPath(); g.arc(sunX, sunY, 195, 0, TAU); g.fill();

    if (!storm) {
      drawStars(g, t, 24, 100, 0.72);
    } else if (Math.sin(t * 3.8) * Math.sin(t * 7.7) > 0.84) {
      g.fillStyle = 'rgba(255,136,158,0.22)';
      g.fillRect(0, 0, W, floorY);
    }

    // Parallax Layer 1 (Far): Distant floating cat-islands & glowing lighthouses!
    const step1 = 205;
    const off1 = mod(camX * 0.12 + t * (storm ? 14 : 6), step1);
    for (let i = -1; i <= 5; i++) {
      const idx = Math.floor((camX * 0.12 + t * (storm ? 14 : 6)) / step1) + i;
      const ix = i * step1 - off1;
      const iy = 186 + mod(idx * 37 + 15, 48) + Math.sin(t * 1.1 + idx) * 4;
      const iw = 76 + mod(idx * 19, 26);

      // Floating island faceted rock underside
      g.fillStyle = storm ? '#3b1528' : '#2d3b66';
      g.beginPath();
      g.moveTo(ix, iy);
      g.lineTo(ix + iw, iy);
      g.lineTo(ix + iw * 0.74, iy + 30);
      g.lineTo(ix + iw * 0.48, iy + 38);
      g.lineTo(ix + iw * 0.22, iy + 24);
      g.closePath();
      g.fill();
      // Lit island crest
      g.fillStyle = storm ? '#822844' : '#6f87ba';
      g.fillRect(ix + 2, iy - 3, iw - 4, 4);

      // Cute cat-ear stone tower / lighthouse
      const lx = ix + iw * 0.38;
      g.fillStyle = storm ? '#541a32' : '#415585';
      g.fillRect(lx, iy - 28, 14, 26);
      // Cat-ear roof spire
      g.beginPath();
      g.moveTo(lx - 2, iy - 28); g.lineTo(lx + 1, iy - 38); g.lineTo(lx + 6, iy - 28);
      g.moveTo(lx + 8, iy - 28); g.lineTo(lx + 13, iy - 38); g.lineTo(lx + 16, iy - 28);
      g.fill();
      // Glowing lighthouse beacon + subtle beam
      const bCol = storm ? '#ff8298' : '#fff0a8';
      g.fillStyle = bCol;
      g.beginPath(); g.arc(lx + 7, iy - 22, 3.2, 0, TAU); g.fill();
      const bRay = g.createLinearGradient(lx + 7, iy - 22, lx + 65, iy - 34);
      bRay.addColorStop(0, storm ? 'rgba(255,120,148,0.34)' : 'rgba(255,244,176,0.34)');
      bRay.addColorStop(1, 'rgba(255,244,176,0)');
      g.fillStyle = bRay;
      g.beginPath();
      g.moveTo(lx + 7, iy - 24);
      g.lineTo(lx + 65, iy - 42);
      g.lineTo(lx + 65, iy - 12);
      g.lineTo(lx + 7, iy - 20);
      g.closePath();
      g.fill();
    }

    // Parallax Layer 2 (Mid): Soaring illuminated billowing cloud sea banks
    for (let layer = 0; layer < 3; layer++) {
      const spd = (layer + 1) * (storm ? 118 : 68);
      const baseCol = storm
        ? (layer === 0 ? 'rgba(92,20,44,0.52)' : layer === 1 ? 'rgba(148,34,62,0.56)' : 'rgba(218,74,98,0.44)')
        : (layer === 0 ? 'rgba(164,190,235,0.32)' : layer === 1 ? 'rgba(232,208,218,0.44)' : 'rgba(255,236,214,0.54)');
      const rimCol = storm ? 'rgba(255,152,152,0.36)' : 'rgba(255,250,230,0.52)';
      for (let i = 0; i < 6; i++) {
        const cw = 90 + layer * 28 + ((i * 23) % 42);
        const ch = 20 + layer * 8;
        const cx = W - mod(i * 145 + t * spd + camX * (0.14 + layer * 0.1) + layer * 70, W + cw * 2) + cw * 0.6;
        const cy = 54 + layer * 86 + ((i * 31) % 36);
        g.fillStyle = baseCol;
        g.beginPath();
        g.ellipse(cx, cy, cw * 0.52, ch * 0.5, 0, 0, TAU);
        g.ellipse(cx - cw * 0.25, cy + 4, cw * 0.34, ch * 0.44, 0, 0, TAU);
        g.ellipse(cx + cw * 0.26, cy + 3, cw * 0.36, ch * 0.42, 0, 0, TAU);
        g.fill();
        // Top sunlit rim highlight
        g.fillStyle = rimCol;
        g.beginPath();
        g.ellipse(cx, cy - ch * 0.22, cw * 0.36, ch * 0.18, 0, 0, TAU);
        g.fill();
      }
    }

    // Parallax Layer 3 (Near): Fast-racing foreground wind wisps!
    g.strokeStyle = storm ? 'rgba(255,180,192,0.34)' : 'rgba(255,252,240,0.34)';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i < 18; i++) {
      const len = 34 + (i % 4) * 20;
      const wx = W - mod(i * 97 + t * (storm ? 480 : 320), W + len + 60) + len;
      const wy = 24 + ((i * 53) % (floorY - 40));
      g.moveTo(wx, wy);
      g.lineTo(wx - len, wy);
    }
    g.stroke();
  }

  function drawBgChronoTower(g, G, T, t, camX, floorY) {
    const rev = (num(G.chronoShift, 0) > 0 || (G.boss && G.boss.phase === 2)) ? -1 : 1;
    // Deep celestial desert-winter night sky
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#070a1c');
    sky.addColorStop(0.38, '#1a1b38');
    sky.addColorStop(0.75, '#3b2b22');
    sky.addColorStop(1, '#684a2d');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Warm golden horizon desert aura
    const hz = g.createRadialGradient(W * 0.5, floorY - 14, 18, W * 0.5, floorY - 14, 340);
    hz.addColorStop(0, rev < 0 ? 'rgba(92,235,255,0.28)' : 'rgba(255,212,118,0.34)');
    hz.addColorStop(0.55, 'rgba(218,154,68,0.14)');
    hz.addColorStop(1, 'rgba(218,154,68,0)');
    g.fillStyle = hz;
    g.fillRect(0, 0, W, floorY);

    drawStars(g, t, 36, 150, 0.92);
    drawMoon(g, 118 - mod(camX * 0.03, 90), 58, 24, '#ffe8a8', 'rgba(255,222,135,0.42)', '#d8ae68');

    // Parallax Layer 1 (Far): Colossal Golden Hourglass + Giant Antique Clockwork Gears
    const hgX = W * 0.52 - mod(camX * 0.06, 90) + 32;
    const hgY = 148;
    drawGear(g, hgX - 118, hgY + 12, 68, 56, 16, rev * t * 0.24, '#2a2024', '#8e6b32', '#e8c068');
    drawGear(g, hgX + 124, hgY - 10, 56, 46, 14, -rev * t * 0.34, '#251d26', '#7a5d2e', '#66e4ff');

    g.save();
    g.translate(hgX, hgY);
    // Hourglass ornate brass frame caps
    g.fillStyle = '#5e4320';
    g.strokeStyle = '#ffd878';
    g.lineWidth = 1.6;
    rrect(g, -64, -104, 128, 12, 3); g.fill(); g.stroke();
    rrect(g, -64, 92, 128, 12, 3); g.fill(); g.stroke();
    // Side brass pillars
    g.fillStyle = '#3d2c19';
    g.fillRect(-54, -92, 7, 184);
    g.fillRect(47, -92, 7, 184);
    // Translucent glass bulbs
    const glassG = g.createLinearGradient(-46, 0, 46, 0);
    glassG.addColorStop(0, 'rgba(102,240,255,0.12)');
    glassG.addColorStop(0.5, 'rgba(255,246,204,0.22)');
    glassG.addColorStop(1, 'rgba(102,240,255,0.12)');
    g.fillStyle = glassG;
    g.strokeStyle = 'rgba(255,226,142,0.52)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-44, -90);
    g.quadraticCurveTo(-42, -24, -7, 0);
    g.quadraticCurveTo(-42, 24, -44, 90);
    g.lineTo(44, 90);
    g.quadraticCurveTo(42, 24, 7, 0);
    g.quadraticCurveTo(42, -24, 44, -90);
    g.closePath();
    g.fill();
    g.stroke();

    // Flowing golden sand inside hourglass
    const sandCycle = mod(t * 0.14 * rev, 1);
    const topH = 22 + (1 - sandCycle) * 32;
    g.fillStyle = 'rgba(255,204,88,0.68)';
    g.beginPath();
    g.moveTo(-34 * (topH / 54), -topH);
    g.lineTo(34 * (topH / 54), -topH);
    g.lineTo(5, -4);
    g.lineTo(-5, -4);
    g.closePath();
    g.fill();

    // Glowing falling sand stream
    g.strokeStyle = rev < 0 ? '#7ef4ff' : '#ffe678';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -4);
    g.lineTo(0, 86);
    g.stroke();
    for (let k = 0; k < 6; k++) {
      const sy = -4 + mod(t * 78 * rev + k * 15, 86);
      g.fillStyle = '#fff9d0';
      g.beginPath(); g.arc(Math.sin(t * 9 + k) * 1.6, sy, 1.8, 0, TAU); g.fill();
    }
    // Lower accumulating sand pyramid
    const botH = 24 + sandCycle * 36;
    g.fillStyle = 'rgba(242,182,66,0.72)';
    g.beginPath();
    g.moveTo(-40, 88);
    g.lineTo(0, 88 - botH);
    g.lineTo(40, 88);
    g.closePath();
    g.fill();
    g.restore();

    // Parallax Layer 2 (Mid): Egyptian-Clockwork Frosted Stone Columns & Rotating Rune Rings
    const step2 = 164;
    const off2 = mod(camX * 0.28, step2);
    for (let i = -1; i <= 5; i++) {
      const idx = Math.floor((camX * 0.28) / step2) + i;
      const px = i * step2 - off2;
      // Fluted sandstone column
      const colG = g.createLinearGradient(px, 0, px + 34, 0);
      colG.addColorStop(0, '#5a4428');
      colG.addColorStop(0.35, '#8a6b3e');
      colG.addColorStop(0.75, '#3b2b1a');
      colG.addColorStop(1, '#241910');
      g.fillStyle = colG;
      g.fillRect(px, 34, 34, floorY - 34);
      // Lotus capital + frosted snow/ice cap!
      g.fillStyle = '#a48148';
      g.beginPath();
      g.moveTo(px - 8, 34); g.lineTo(px + 42, 34); g.lineTo(px + 34, 52); g.lineTo(px, 52);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(225,246,255,0.72)';
      g.beginPath();
      g.ellipse(px + 17, 34, 24, 5, 0, Math.PI, TAU);
      g.fill();
      // Glowing cyan-gold hieroglyph band
      const glowA = 0.45 + 0.35 * Math.sin(t * 3 + idx);
      g.fillStyle = 'rgba(102,240,255,' + glowA.toFixed(2) + ')';
      g.fillRect(px + 6, 98, 22, 3);
      g.fillRect(px + 10, 112, 14, 3);
      g.fillRect(px + 6, 126, 22, 3);
      g.fillStyle = 'rgba(255,214,98,0.45)';
      g.fillRect(px + 15, 142, 4, 28);
      // Small wall gear mounted to every other pillar
      if (mod(idx, 2) === 0) {
        drawGear(g, px + 17, 198, 24, 19, 10, rev * t * 0.9 + idx, '#42301d', '#b88f46', '#66f0ff');
      }
    }

    // Parallax Layer 3 (Near): Shimmering Golden Sand Horizon Drift + Golden Snowfall!
    const sandG = g.createLinearGradient(0, floorY - 26, 0, floorY);
    sandG.addColorStop(0, 'rgba(215,164,74,0)');
    sandG.addColorStop(0.65, 'rgba(235,186,92,0.38)');
    sandG.addColorStop(1, 'rgba(255,222,126,0.62)');
    g.fillStyle = sandG;
    g.fillRect(0, floorY - 26, W, 26);

    // Sparkling golden snow / sand crystals falling gently
    for (let i = 0; i < 42; i++) {
      const fx = mod(i * 67 + Math.sin(t * 1.4 + i) * 22 - camX * 0.22 - t * 18, W + 24) - 12;
      const fy = mod(i * 43 + t * (28 + (i % 4) * 10) * rev, floorY);
      const sz = i % 5 === 0 ? 2.6 : 1.7;
      g.fillStyle = i % 3 === 0 ? 'rgba(255,232,138,0.85)' : i % 4 === 0 ? 'rgba(130,244,255,0.75)' : 'rgba(255,250,235,0.78)';
      g.beginPath();
      g.arc(fx, fy, sz * 0.55, 0, TAU);
      g.fill();
    }
  }

  function drawBgEclipseVoid(g, G, T, t, camX, floorY) {
    const bossPh = (G && G.boss) ? num(G.boss.phase, 1) : 1;
    const isP3 = bossPh >= 3;
    const isP2 = bossPh === 2;

    // 0. Total Solar Eclipse Sky: abyssal indigo -> royal violet -> crimson-red eclipse twilight
    const sky = g.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#070312');
    sky.addColorStop(0.32, isP3 ? '#2c0a26' : '#1b0930');
    sky.addColorStop(0.68, isP3 ? '#5e142c' : '#42102f');
    sky.addColorStop(1, isP3 ? '#882c26' : '#631d2c');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Subtle cosmic nebula wash
    const neb = g.createRadialGradient(W * 0.28, 72, 12, W * 0.28, 72, 240);
    neb.addColorStop(0, 'rgba(176,72,255,0.22)');
    neb.addColorStop(0.55, 'rgba(120,28,150,0.08)');
    neb.addColorStop(1, 'rgba(120,28,150,0)');
    g.fillStyle = neb;
    g.fillRect(0, 0, W, floorY);

    drawStars(g, t, 46, 178, 0.94);

    // Focal Total Eclipse Sun with Slow-Rotating Radiant Golden Corona!
    const ex = W * 0.53 - mod(camX * 0.035, 70) + 22;
    const ey = 96;
    const pulse = 1 + Math.sin(t * (isP3 ? 4.2 : 2.1)) * 0.04;

    // Wide outer atmospheric eclipse glow
    const outG = g.createRadialGradient(ex, ey, 28, ex, ey, 195 * pulse);
    outG.addColorStop(0, isP3 ? 'rgba(255,212,92,0.68)' : 'rgba(255,196,76,0.52)');
    outG.addColorStop(0.32, isP3 ? 'rgba(255,82,92,0.34)' : 'rgba(196,74,196,0.26)');
    outG.addColorStop(0.68, 'rgba(98,20,76,0.12)');
    outG.addColorStop(1, 'rgba(98,20,76,0)');
    g.fillStyle = outG;
    g.beginPath();
    g.arc(ex, ey, 195 * pulse, 0, TAU);
    g.fill();

    // Slow-rotating golden solar-flare corona rays (2 counter-rotating layers)
    g.save();
    g.translate(ex, ey);
    g.save();
    g.rotate(t * (isP3 ? 0.24 : 0.11));
    const rayCount = 20;
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * TAU;
      const major = i % 2 === 0;
      const len = (major ? 92 : 66) * (0.92 + 0.08 * Math.sin(t * 2.5 + i));
      const hw = major ? 0.12 : 0.08;
      const rg = g.createLinearGradient(Math.cos(a) * 32, Math.sin(a) * 32, Math.cos(a) * len, Math.sin(a) * len);
      rg.addColorStop(0, major ? 'rgba(255,244,180,0.85)' : 'rgba(255,192,72,0.62)');
      rg.addColorStop(0.55, isP3 ? 'rgba(255,108,76,0.38)' : 'rgba(222,124,255,0.24)');
      rg.addColorStop(1, 'rgba(255,180,64,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.moveTo(Math.cos(a - hw) * 34, Math.sin(a - hw) * 34);
      g.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      g.lineTo(Math.cos(a + hw) * 34, Math.sin(a + hw) * 34);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Counter-rotating arcane celestial golden ring around eclipse
    g.save();
    g.rotate(-t * (isP3 ? 0.36 : 0.16));
    g.strokeStyle = isP2 ? 'rgba(216,140,255,0.52)' : 'rgba(255,222,118,0.48)';
    g.lineWidth = 1.6;
    g.setLineDash([12, 8]);
    g.beginPath();
    g.arc(0, 0, 56, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    for (let k = 0; k < 8; k++) {
      const ka = (k / 8) * TAU;
      g.fillStyle = k % 2 === 0 ? '#ffe87c' : '#d88cff';
      g.beginPath();
      g.arc(Math.cos(ka) * 56, Math.sin(ka) * 56, 2.3, 0, TAU);
      g.fill();
    }
    g.restore();

    // Blazing golden solar rim + pitch-black eclipsed core + diamond ring flare
    const rimG = g.createRadialGradient(0, 0, 30, 0, 0, 44);
    rimG.addColorStop(0, '#fffbe0');
    rimG.addColorStop(0.45, '#ffd04c');
    rimG.addColorStop(1, 'rgba(255,120,56,0)');
    g.fillStyle = rimG;
    g.beginPath();
    g.arc(0, 0, 44, 0, TAU);
    g.fill();

    g.fillStyle = '#080312';
    g.beginPath();
    g.arc(0, 0, 33, 0, TAU);
    g.fill();

    g.strokeStyle = '#fff0a4';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, 0, 33.6, 0, TAU);
    g.stroke();

    // Diamond-ring glint on upper-left limb of eclipse
    const dx = -24, dy = -23;
    const diaG = g.createRadialGradient(dx, dy, 1, dx, dy, 18);
    diaG.addColorStop(0, '#ffffff');
    diaG.addColorStop(0.35, 'rgba(255,232,126,0.9)');
    diaG.addColorStop(1, 'rgba(255,180,64,0)');
    g.fillStyle = diaG;
    g.beginPath();
    g.arc(dx, dy, 18, 0, TAU);
    g.fill();
    g.restore();

    // Parallax Layer 1 (Far, 0.08x): Floating Shattered Clock-Tower Fragments in Deep Sky!
    const step1 = 152;
    const off1 = mod(camX * 0.08, step1);
    for (let i = -1; i <= 5; i++) {
      const idx = Math.floor((camX * 0.08) / step1) + i;
      const fx = i * step1 - off1 + 26;
      const bob = Math.sin(t * 0.85 + idx * 1.9) * 8;
      const fy = 128 + mod(idx * 47, 54) + bob;
      const tilt = Math.sin(idx * 2.3) * 0.14;
      const tw = 34 + mod(idx * 13, 18);
      const th = 72 + mod(idx * 29, 44);

      g.save();
      g.translate(fx, fy);
      g.rotate(tilt);

      // Soft golden-violet floating rift aura underneath broken spire base
      const liftG = g.createRadialGradient(0, th * 0.52, 2, 0, th * 0.52, 28);
      liftG.addColorStop(0, 'rgba(216,136,255,0.34)');
      liftG.addColorStop(1, 'rgba(216,136,255,0)');
      g.fillStyle = liftG;
      g.beginPath();
      g.arc(0, th * 0.52, 28, 0, TAU);
      g.fill();

      // Shattered stone clock-tower silhouette with jagged broken bottom
      const sg = g.createLinearGradient(-tw * 0.5, -th * 0.5, tw * 0.5, th * 0.5);
      sg.addColorStop(0, '#361a44');
      sg.addColorStop(0.55, '#1d0f2b');
      sg.addColorStop(1, '#10081a');
      g.fillStyle = sg;
      g.strokeStyle = 'rgba(255,212,102,0.32)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-tw * 0.48, -th * 0.3);
      g.lineTo(0, -th * 0.62); // Gothic roof peak
      g.lineTo(tw * 0.48, -th * 0.3);
      g.lineTo(tw * 0.44, th * 0.34);
      g.lineTo(tw * 0.14, th * 0.54);
      g.lineTo(-tw * 0.08, th * 0.38);
      g.lineTo(-tw * 0.34, th * 0.5);
      g.closePath();
      g.fill();
      g.stroke();

      // Glowing golden-amber cracked clockface on alternating fragments
      if (mod(idx, 2) === 0) {
        const cr = Math.min(11, tw * 0.28);
        g.fillStyle = 'rgba(255,218,108,0.22)';
        g.strokeStyle = 'rgba(255,222,124,0.68)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(0, -th * 0.04, cr, 0, TAU);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(0, -th * 0.04);
        g.lineTo(Math.cos(t * 0.5 + idx) * cr * 0.72, -th * 0.04 + Math.sin(t * 0.5 + idx) * cr * 0.72);
        g.moveTo(0, -th * 0.04);
        g.lineTo(Math.cos(-t * 1.1 + idx) * cr * 0.52, -th * 0.04 + Math.sin(-t * 1.1 + idx) * cr * 0.52);
        g.stroke();
      } else {
        // Pointed gothic lantern window glowing warm gold
        g.fillStyle = 'rgba(255,212,102,0.52)';
        g.beginPath();
        g.moveTo(-5, 6);
        g.lineTo(-5, -8);
        g.quadraticCurveTo(0, -16, 5, -8);
        g.lineTo(5, 6);
        g.closePath();
        g.fill();
      }

      // Tiny orbiting rubble pebbles beneath each shattered clock tower
      g.fillStyle = '#2d163c';
      for (let p = 0; p < 3; p++) {
        const rx = (p - 1) * 11 + Math.sin(t * 1.4 + idx + p) * 3;
        const ry = th * 0.56 + p * 6 + Math.cos(t * 1.8 + p) * 2.5;
        g.fillRect(rx - 2, ry - 1.5, 4.5, 3);
      }
      g.restore();
    }

    // Parallax Layer 2 (Mid, 0.26x): Obsidian-Gold Celestial Columns, Broken Arches & Gears
    const step2 = 176;
    const off2 = mod(camX * 0.26, step2);
    for (let i = -1; i <= 5; i++) {
      const idx = Math.floor((camX * 0.26) / step2) + i;
      const px = i * step2 - off2;
      const colH = 115 + mod(idx * 31, 68);
      const topY = floorY - colH;

      // Floating dark-gold gear tucked behind every other obsidian arch
      if (mod(idx, 2) === 0) {
        drawGear(g, px + 88, topY + 28, 30, 24, 10, (idx % 4 === 0 ? 1 : -1) * t * 0.42, '#221132', '#8f6824', '#ffd864');
      }

      // Polished obsidian monolith pillar with golden trim
      const cg = g.createLinearGradient(px, 0, px + 32, 0);
      cg.addColorStop(0, '#2a183b');
      cg.addColorStop(0.45, '#170d26');
      cg.addColorStop(1, '#0c0615');
      g.fillStyle = cg;
      g.fillRect(px, topY, 32, colH);

      // Imperial gold side-edges & illuminated rune strip
      g.fillStyle = 'rgba(255,212,96,0.58)';
      g.fillRect(px, topY, 2, colH);
      g.fillRect(px + 30, topY, 2, colH);
      // Crown capital bar
      g.fillStyle = '#c8922c';
      g.fillRect(px - 5, topY - 4, 42, 6);
      g.fillStyle = '#fff0a8';
      g.fillRect(px - 3, topY - 3, 38, 1.6);

      // Glowing golden lantern rune inset on column
      const rgA = 0.45 + 0.35 * Math.sin(t * 2.8 + idx * 1.4);
      g.fillStyle = 'rgba(255,214,96,' + rgA.toFixed(2) + ')';
      g.beginPath();
      g.moveTo(px + 16, topY + 18);
      g.lineTo(px + 22, topY + 28);
      g.lineTo(px + 16, topY + 38);
      g.lineTo(px + 10, topY + 28);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(200,110,255,' + (rgA * 0.72).toFixed(2) + ')';
      g.fillRect(px + 14.5, topY + 46, 3, Math.max(12, colH - 64));
    }

    // Parallax Layer 3 (Near, 0.48x): Warm Violet-Gold Horizon Mist + Rising Golden-Lantern Petals!
    const mistG = g.createLinearGradient(0, floorY - 46, 0, floorY);
    mistG.addColorStop(0, 'rgba(140,42,168,0)');
    mistG.addColorStop(0.6, 'rgba(182,78,196,0.22)');
    mistG.addColorStop(1, 'rgba(255,208,92,0.38)');
    g.fillStyle = mistG;
    g.fillRect(0, floorY - 46, W, 46);

    // 44 Luminous Golden-Lantern Petals Drifting UPWARD into the Eclipsed Sky!
    for (let i = 0; i < 44; i++) {
      const spd = 22 + (i % 5) * 9;
      const sway = Math.sin(t * (1.3 + (i % 3) * 0.4) + i * 1.7) * 18;
      const px = mod(i * 59 - camX * 0.35 + sway, W + 32) - 16;
      const py = floorY - mod(i * 41 + t * spd, floorY + 24);
      const rot = t * (1.4 + (i % 4) * 0.5) + i;
      const big = i % 5 === 0;
      const pw = big ? 4.4 : 2.9;
      const ph = big ? 2.1 : 1.45;
      const alpha = clamp(0.45 + 0.45 * Math.sin(t * 3 + i * 2.1), 0.25, 0.95);

      g.save();
      g.translate(px, py);
      g.rotate(rot);
      // Warm golden lantern halo
      g.fillStyle = i % 6 === 0
        ? 'rgba(220,138,255,' + (alpha * 0.38).toFixed(2) + ')'
        : 'rgba(255,214,88,' + (alpha * 0.4).toFixed(2) + ')';
      g.beginPath();
      g.arc(0, 0, pw * 1.75, 0, TAU);
      g.fill();

      // Delicate glowing petal silhouette
      g.fillStyle = i % 6 === 0
        ? 'rgba(236,184,255,' + alpha.toFixed(2) + ')'
        : 'rgba(255,232,126,' + alpha.toFixed(2) + ')';
      g.beginPath();
      g.ellipse(0, 0, pw, ph, 0, 0, TAU);
      g.fill();

      // Crisp incandescent golden core
      g.fillStyle = 'rgba(255,252,230,' + (alpha * 0.9).toFixed(2) + ')';
      g.beginPath();
      g.ellipse(0.5, 0, pw * 0.45, ph * 0.45, 0, 0, TAU);
      g.fill();
      g.restore();
    }
  }

  function drawBg(g, G) {
    if (!g || !G) return;
    const T = getTheme(G);
    const tk = G.themeKey || 'alley';
    const t = num(G.t, 0);
    const camX = num(G.camX, 0);
    const floorY = num(G.floorY, 316);

    g.save();
    if (tk === 'sewer') drawBgSewer(g, G, T, t, camX, floorY);
    else if (tk === 'harbor') drawBgHarbor(g, G, T, t, camX, floorY);
    else if (tk === 'tower') drawBgTower(g, G, T, t, camX, floorY);
    else if (tk === 'fortress') drawBgFortress(g, G, T, t, camX, floorY);
    else if (tk === 'storm_sea') drawBgStormSea(g, G, T, t, camX, floorY);
    else if (tk === 'sky_cloud') drawBgSkyCloud(g, G, T, t, camX, floorY);
    else if (tk === 'chrono_tower') drawBgChronoTower(g, G, T, t, camX, floorY);
    else if (tk === 'eclipse_void') drawBgEclipseVoid(g, G, T, t, camX, floorY);
    else drawBgAlley(g, G, T, t, camX, floorY);
    g.restore();
  }

  /* ==========================================================================
   * 2. GROUND & BEVELED PLATFORMS — drawPlatforms(g, G)
   * ========================================================================== */
  function drawHazardChevrons(g, x, y, w, h, colA, colB, stride) {
    const s = Math.max(8, stride || 14);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.fillStyle = colB;
    g.fillRect(x, y, w, h);
    g.fillStyle = colA;
    const startX = Math.floor(x / s) * s - h;
    for (let cx = startX; cx < x + w + h; cx += s) {
      g.beginPath();
      g.moveTo(cx, y + h);
      g.lineTo(cx + s * 0.48, y + h);
      g.lineTo(cx + s * 0.48 + h, y);
      g.lineTo(cx + h, y);
      g.closePath();
      g.fill();
    }
    g.restore();
  }

  function drawPlatforms(g, G) {
    if (!g || !G) return;
    const T = getTheme(G);
    const tk = G.themeKey || 'alley';
    const camX = num(G.camX, 0);
    const floorY = num(G.floorY, 316);
    const x0 = camX - 24;
    const gw = W + 48;
    const gh = H - floorY + 24;

    g.save();
    // Main floor base gradient
    const fg = g.createLinearGradient(0, floorY, 0, H);
    fg.addColorStop(0, T.top);
    fg.addColorStop(0.18, T.ground);
    fg.addColorStop(1, '#120c18');
    g.fillStyle = fg;
    g.fillRect(x0, floorY, gw, gh);

    // Top bright contact lip + bevel shadow
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fillRect(x0, floorY, gw, 2);
    g.fillStyle = 'rgba(0,0,0,0.34)';
    g.fillRect(x0, floorY + 7, gw, 3);

    // Theme-tailored ground textures
    if (tk === 'alley') {
      const b0 = Math.floor(x0 / 32) * 32;
      for (let x = b0; x < x0 + gw; x += 32) {
        g.fillStyle = 'rgba(255,200,150,0.12)';
        g.fillRect(x + 2, floorY + 12, 27, 10);
        g.fillRect(x + 18, floorY + 25, 27, 10);
        g.fillStyle = 'rgba(10,6,18,0.34)';
        g.fillRect(x, floorY + 10, 2, gh);
        // Curb block seam
        g.fillRect(x, floorY, 1.5, 7);
      }
    } else if (tk === 'sewer') {
      const s0 = Math.floor(x0 / 44) * 44;
      for (let x = s0; x < x0 + gw; x += 44) {
        g.fillStyle = 'rgba(104,227,178,0.14)';
        g.fillRect(x + 6, floorY + 13, 30, 8);
        // Recessed drainage slots
        g.fillStyle = '#0c1c1e';
        for (let k = 0; k < 4; k++) g.fillRect(x + 9 + k * 7, floorY + 15, 3, 5);
        g.fillStyle = 'rgba(0,0,0,0.38)';
        g.fillRect(x, floorY + 2, 2, gh);
      }
    } else if (tk === 'harbor' || tk === 'storm_sea') {
      const p0 = Math.floor(x0 / 46) * 46;
      for (let x = p0; x < x0 + gw; x += 46) {
        // Deck plank seams + wood grain + brass bolts
        g.fillStyle = 'rgba(0,0,0,0.38)';
        g.fillRect(x, floorY + 6, 2, gh);
        g.fillStyle = 'rgba(255,216,170,0.13)';
        g.fillRect(x + 4, floorY + 11, 38, 2);
        g.fillRect(x + 8, floorY + 22, 30, 1.5);
        // Nail heads
        g.fillStyle = '#24150e';
        g.beginPath();
        g.arc(x + 8, floorY + 14, 1.8, 0, TAU);
        g.arc(x + 38, floorY + 14, 1.8, 0, TAU);
        g.fill();
      }
    } else if (tk === 'tower') {
      const t0 = Math.floor(x0 / 48) * 48;
      for (let x = t0; x < x0 + gw; x += 48) {
        g.strokeStyle = 'rgba(210,165,255,0.22)';
        g.lineWidth = 1.2;
        g.strokeRect(x + 4, floorY + 11, 40, 24);
        g.fillStyle = 'rgba(225,185,112,0.32)';
        g.fillRect(x + 21, floorY + 16, 6, 14);
      }
    } else if (tk === 'fortress') {
      drawHazardChevrons(g, x0, floorY + 2, gw, 6, '#f2b830', '#1a1216', 16);
      const f0 = Math.floor(x0 / 56) * 56;
      for (let x = f0; x < x0 + gw; x += 56) {
        g.fillStyle = 'rgba(0,0,0,0.45)';
        g.fillRect(x, floorY + 8, 2.5, gh);
        // Glowing furnace grate slot
        g.fillStyle = 'rgba(255,92,56,0.35)';
        g.fillRect(x + 14, floorY + 15, 28, 7);
        g.fillStyle = '#1b0a0e';
        for (let b = 0; b < 4; b++) g.fillRect(x + 18 + b * 6, floorY + 15, 2, 7);
        // Rivets
        g.fillStyle = '#9c525e';
        g.beginPath();
        g.arc(x + 7, floorY + 13, 1.8, 0, TAU);
        g.arc(x + 49, floorY + 13, 1.8, 0, TAU);
        g.fill();
      }
    } else if (tk === 'sky_cloud') {
      const c0 = Math.floor(x0 / 56) * 56;
      const storm = !!(G.boss && G.boss.phase === 2);
      for (let x = c0; x < x0 + gw; x += 56) {
        g.fillStyle = 'rgba(0,0,0,0.38)';
        g.fillRect(x, floorY + 6, 2, gh);
        // Glowing conduit bar
        g.fillStyle = storm ? 'rgba(255,96,128,0.45)' : 'rgba(116,220,255,0.36)';
        g.fillRect(x + 12, floorY + 14, 32, 4);
        // Rivets
        g.fillStyle = '#c8d6f0';
        g.beginPath();
        g.arc(x + 7, floorY + 12, 1.8, 0, TAU);
        g.arc(x + 49, floorY + 12, 1.8, 0, TAU);
        g.fill();
      }
    } else if (tk === 'chrono_tower') {
      // Shimmering golden sand carpet trim & gilded sandstone blocks with turquoise rune inlays
      g.fillStyle = 'rgba(255,228,128,0.42)';
      g.fillRect(x0, floorY, gw, 4);
      const b0 = Math.floor(x0 / 52) * 52;
      for (let x = b0; x < x0 + gw; x += 52) {
        g.fillStyle = 'rgba(18,12,8,0.42)';
        g.fillRect(x, floorY + 6, 2, gh);
        g.strokeStyle = 'rgba(255,216,118,0.34)';
        g.lineWidth = 1.2;
        g.strokeRect(x + 6, floorY + 11, 40, 22);
        g.fillStyle = 'rgba(102,240,255,0.42)';
        g.fillRect(x + 18, floorY + 19, 16, 4);
      }
    } else if (tk === 'eclipse_void') {
      // Polished Obsidian Stone Floor with Imperial Gold Trim & Violet-Gold Geometric Inlays
      g.fillStyle = '#ffd85c';
      g.fillRect(x0, floorY, gw, 3.2);
      g.fillStyle = '#fff5be';
      g.fillRect(x0, floorY, gw, 1.2);
      g.fillStyle = '#9c681c';
      g.fillRect(x0, floorY + 3.2, gw, 2.2);
      const e0 = Math.floor(x0 / 56) * 56;
      for (let x = e0; x < x0 + gw; x += 56) {
        // Obsidian block bevel seam
        g.fillStyle = 'rgba(6,2,14,0.68)';
        g.fillRect(x, floorY + 6, 2.2, gh);
        // Subtle specular polish on obsidian face
        g.fillStyle = 'rgba(196,132,255,0.12)';
        g.fillRect(x + 4, floorY + 9, 48, 3);
        // Imperial gold inlaid frame & glowing violet-gold diamond rune
        g.strokeStyle = 'rgba(255,214,96,0.42)';
        g.lineWidth = 1.2;
        g.strokeRect(x + 7, floorY + 12, 42, 22);
        g.fillStyle = 'rgba(255,216,98,0.52)';
        g.beginPath();
        g.moveTo(x + 28, floorY + 17);
        g.lineTo(x + 34, floorY + 23);
        g.lineTo(x + 28, floorY + 29);
        g.lineTo(x + 22, floorY + 23);
        g.closePath();
        g.fill();
        g.fillStyle = 'rgba(198,108,255,0.55)';
        g.beginPath();
        g.arc(x + 28, floorY + 23, 2.1, 0, TAU);
        g.fill();
      }
    }

    // One-way beveled platforms
    const plats = Array.isArray(G.plats) ? G.plats : [];
    const ph = 11;
    for (let i = 0; i < plats.length; i++) {
      const pl = plats[i];
      if (!pl || pl.x + pl.w < camX - 24 || pl.x > camX + W + 24) continue;

      // Soft drop shadow beneath platform
      g.fillStyle = 'rgba(0,0,0,0.36)';
      rrect(g, pl.x + 3, pl.y + 5, pl.w, ph + 2, 3);
      g.fill();

      // Underside subtle steel support brackets
      g.strokeStyle = 'rgba(15,10,24,0.68)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(pl.x + 10, pl.y + ph);
      g.lineTo(pl.x + 18, pl.y + ph + 5);
      g.lineTo(pl.x + pl.w - 18, pl.y + ph + 5);
      g.lineTo(pl.x + pl.w - 10, pl.y + ph);
      g.stroke();

      // Solid beveled body gradient
      const pg = g.createLinearGradient(0, pl.y, 0, pl.y + ph);
      pg.addColorStop(0, T.top);
      pg.addColorStop(0.55, T.ground);
      pg.addColorStop(1, '#181020');
      g.fillStyle = pg;
      rrect(g, pl.x, pl.y, pl.w, ph, 3);
      g.fill();

      // Dark crisp outline
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.stroke();

      // Metallic rim highlight on top edge
      g.fillStyle = T.acc;
      g.fillRect(pl.x + 2, pl.y + 1, pl.w - 4, 2.4);
      g.fillStyle = 'rgba(255,255,255,0.52)';
      g.fillRect(pl.x + 4, pl.y + 1, pl.w - 8, 1);

      // Fortress & sky_cloud warning stripe inset; eclipse_void golden rune filigree
      if (tk === 'fortress' || tk === 'sky_cloud') {
        drawHazardChevrons(g, pl.x + 12, pl.y + 4.5, Math.max(0, pl.w - 24), 4.2,
          tk === 'fortress' ? '#f2b830' : '#ff7a92', '#1c1220', 10);
      } else if (tk === 'eclipse_void') {
        g.fillStyle = 'rgba(255,216,96,0.28)';
        g.fillRect(pl.x + 10, pl.y + 5, Math.max(0, pl.w - 20), 2.8);
        g.fillStyle = '#d88cff';
        g.beginPath();
        g.arc(pl.x + pl.w * 0.5, pl.y + 6.4, 2.3, 0, TAU);
        g.fill();
      }

      // Rivets along platform body
      g.fillStyle = 'rgba(255,245,230,0.58)';
      const stepR = 24;
      for (let rx = pl.x + 7; rx <= pl.x + pl.w - 7; rx += stepR) {
        g.beginPath();
        g.arc(rx, pl.y + ph * 0.64, 1.35, 0, TAU);
        g.fill();
      }
      g.beginPath();
      g.arc(pl.x + pl.w - 7, pl.y + ph * 0.64, 1.35, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  /* ==========================================================================
   * 3. ARTICULATED ANIMATED 5 CAT HEROES — drawHero(g, G, p)
   * ========================================================================== */
  function drawHeroSilhouetteGhost(g, tr) {
    const dir = num(tr.dir, 1) >= 0 ? 1 : -1;
    const a = clamp(num(tr.alpha, 0.35), 0, 0.75);
    if (a <= 0.02) return;
    g.save();
    g.globalAlpha = a;
    g.translate(num(tr.x, 0), num(tr.y, 0));
    g.fillStyle = tr.col || '#5ceeff';
    if (tr.flipA) {
      g.translate(0, -15);
      g.rotate(num(tr.flipA, 0));
      g.beginPath();
      g.arc(0, 0, 11.5, 0, TAU);
      g.fill();
    } else {
      const hOff = tr.crouch ? 7 : 0;
      // Torso oval
      g.beginPath();
      g.ellipse(0, -11 + hOff, 8.5, tr.crouch ? 6.5 : 9.5, dir * 0.1, 0, TAU);
      g.fill();
      // Head + ears
      const hy = -23 + hOff;
      g.beginPath();
      g.ellipse(dir * 1, hy, 9.5, 8, 0, 0, TAU);
      g.fill();
      g.beginPath();
      g.moveTo(-6, hy - 5); g.lineTo(-8, hy - 14); g.lineTo(-1, hy - 7);
      g.moveTo(2, hy - 7); g.lineTo(8, hy - 14); g.lineTo(8, hy - 5);
      g.fill();
    }
    g.restore();
  }

  function drawClothHeadband(g, pts, pal, isCao) {
    if (!Array.isArray(pts) || pts.length < 2) return;
    const valid = [];
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) valid.push(pt);
    }
    if (valid.length < 2) return;

    const topPts = [];
    const botPts = [];
    const n = valid.length;
    for (let i = 0; i < n; i++) {
      const cur = valid[i];
      const prev = valid[Math.max(0, i - 1)];
      const next = valid[Math.min(n - 1, i + 1)];
      let dx = next.x - prev.x;
      let dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const nx = -dy;
      const ny = dx;
      const t = i / (n - 1);
      const halfW = lerp(2.6, 0.9, t);
      topPts.push({ x: cur.x + nx * halfW, y: cur.y + ny * halfW });
      botPts.push({ x: cur.x - nx * halfW, y: cur.y - ny * halfW });
    }

    g.save();
    g.beginPath();
    g.moveTo(topPts[0].x, topPts[0].y);
    for (let i = 1; i < n; i++) g.lineTo(topPts[i].x, topPts[i].y);
    // Swallow-tail tip notch
    const tip = valid[n - 1];
    const prevTip = valid[n - 2];
    const tdx = tip.x - prevTip.x;
    const tdy = tip.y - prevTip.y;
    const tLen = Math.hypot(tdx, tdy) || 1;
    g.lineTo(tip.x - (tdx / tLen) * 3.2, tip.y - (tdy / tLen) * 3.2);
    for (let i = n - 1; i >= 0; i--) g.lineTo(botPts[i].x, botPts[i].y);
    g.closePath();

    g.fillStyle = pal.band;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.1;
    g.stroke();

    // Glowing top edge highlight (gold trim for Lão Cáo!)
    g.strokeStyle = isCao ? (pal.trim || '#f2c14e') : 'rgba(255,255,255,0.48)';
    g.lineWidth = isCao ? 1.4 : 1.0;
    g.beginPath();
    g.moveTo(topPts[0].x, topPts[0].y);
    for (let i = 1; i < n; i++) g.lineTo(topPts[i].x, topPts[i].y);
    g.stroke();
    g.restore();
  }

  function drawHeroWeapon(g, p, pal, t, heroId) {
    const wpn = p.wpn || 'N';
    const wpnLv = clamp(num(p.wpnLv, 1) | 0, 1, 3);
    const isMuop = heroId === 'muop';
    const ax = num(p.aimX, num(p.dir, 1));
    const ay = num(p.aimY, 0);
    const ang = Math.atan2(ay, ax);
    const flipY = Math.cos(ang) < -0.05 ? -1 : 1;
    const rec = -clamp(num(p.recoil, 0), 0, 1) * 4.5;

    g.save();
    g.rotate(ang);
    g.scale(1, flipY);
    g.translate(rec, 0);

    // Front gripping paw
    g.fillStyle = pal.fur;
    g.strokeStyle = INK;
    g.lineWidth = 1.15;
    g.beginPath();
    g.ellipse(4.5, 2.8, 3.2, 2.5, 0, 0, TAU);
    g.fill();
    g.stroke();

    let muzzleX = 21;
    let muzzleCol = '#ffe878';

    if (wpn === 'S') {
      // Heavy Spread Shotgun
      muzzleX = 23;
      muzzleCol = '#ff7254';
      // Wooden stock & pump grip
      g.fillStyle = '#8a4626';
      rrect(g, -3, -1.5, 9, 5, 1.5);
      g.fill(); g.stroke();
      // Twin steel barrels
      g.fillStyle = '#475066';
      rrect(g, 3, -4.2, 17, 4.4, 1);
      g.fill(); g.stroke();
      g.fillStyle = '#333a4c';
      rrect(g, 4, -0.4, 15, 3.4, 1);
      g.fill(); g.stroke();
      // Flared crimson choke muzzle
      g.fillStyle = '#d93d45';
      g.beginPath();
      g.moveTo(18, -4.5); g.lineTo(22.5, -5.6); g.lineTo(22.5, 2.6); g.lineTo(18, 1.6);
      g.closePath();
      g.fill(); g.stroke();
      // Red pump forend
      g.fillStyle = '#b82e38';
      rrect(g, 9, 0.6, 7.5, 3.2, 1);
      g.fill();
      // Highlight
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.fillRect(5, -3.5, 11, 1.1);
    } else if (wpn === 'R') {
      // Twin Plasma SMG
      muzzleX = 22;
      muzzleCol = '#54e4ff';
      g.fillStyle = '#2d3b54';
      rrect(g, -2, -4.5, 16, 7.5, 2);
      g.fill(); g.stroke();
      // Magazine
      g.fillStyle = '#1e283b';
      rrect(g, 5, 2.5, 4, 5.2, 1);
      g.fill(); g.stroke();
      // Dual plasma barrels
      g.fillStyle = '#5878a8';
      g.fillRect(13, -4.0, 8, 2.4);
      g.fillRect(13, -0.4, 8, 2.4);
      // Glowing cyan plasma coils
      g.fillStyle = '#52e8ff';
      g.fillRect(4, -3.2, 8, 1.6);
      g.fillRect(4, -0.3, 8, 1.6);
      g.fillStyle = '#ffffff';
      g.fillRect(18, -3.6, 2.5, 1.5);
      g.fillRect(18, 0, 2.5, 1.5);
    } else if (wpn === 'L') {
      // Golden Mackerel Railgun
      muzzleX = 26;
      muzzleCol = '#ffe95c';
      // Ornate gold/ivory body
      g.fillStyle = '#d49a24';
      rrect(g, -3, -4.4, 17, 7.8, 2.2);
      g.fill(); g.stroke();
      // Parallel magnetic mackerel prongs
      g.fillStyle = '#ffd954';
      g.beginPath();
      g.moveTo(12, -4.6); g.lineTo(25, -3.4); g.lineTo(22, -1.5); g.lineTo(12, -1.8);
      g.closePath();
      g.fill(); g.stroke();
      g.beginPath();
      g.moveTo(12, 3.6); g.lineTo(25, 2.4); g.lineTo(22, 0.6); g.lineTo(12, 0.8);
      g.closePath();
      g.fill(); g.stroke();
      // Crackling golden energy channel
      g.fillStyle = '#fff9c4';
      g.fillRect(5, -1.2, 18, 2.1);
      // Decorative mackerel fin sight
      g.fillStyle = '#fff4cc';
      g.beginPath();
      g.moveTo(4, -4.4); g.lineTo(8, -7.2); g.lineTo(11, -4.4);
      g.closePath();
      g.fill();
    } else if (wpn === 'H') {
      // Dual-Pod Homing Launcher
      muzzleX = 22;
      muzzleCol = '#ff72cc';
      // Rear exhaust tube
      g.fillStyle = '#363b4f';
      rrect(g, -7, -4.2, 8, 7.6, 1.5);
      g.fill(); g.stroke();
      // Main chunky dual launcher pod
      g.fillStyle = '#475575';
      rrect(g, 0, -5.6, 18, 10.2, 2.2);
      g.fill(); g.stroke();
      // Divider rib & cyan trim
      g.fillStyle = '#242c40';
      g.fillRect(2, -1, 15, 1.6);
      g.fillStyle = '#38e8ff';
      g.fillRect(3, -4.2, 10, 1.6);
      // Peeking twin warheads (pink/cyan)
      g.fillStyle = '#ff6ec7';
      g.beginPath(); g.ellipse(19, -3.0, 3.2, 2.0, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#38e8ff';
      g.beginPath(); g.ellipse(19, 2.0, 3.2, 2.0, 0, 0, TAU); g.fill(); g.stroke();
    } else {
      // N — Classic Fish-Rifle
      muzzleX = 21;
      muzzleCol = '#ffde68';
      // Warm stock
      g.fillStyle = '#7a4b2a';
      rrect(g, -4, -1.6, 8, 4.6, 1.2);
      g.fill(); g.stroke();
      // Gunmetal receiver + barrel
      g.fillStyle = '#435069';
      rrect(g, 2, -3.6, 15, 5.8, 1.6);
      g.fill(); g.stroke();
      // Stylized fish-fin iron sight
      g.fillStyle = '#8cb4e0';
      g.beginPath();
      g.moveTo(6, -3.6); g.lineTo(9.5, -6.2); g.lineTo(12, -3.6);
      g.closePath();
      g.fill();
      // Brass muzzle collar
      g.fillStyle = '#f2c14e';
      rrect(g, 16, -3.4, 4.5, 5.2, 1);
      g.fill(); g.stroke();
      // Specular rail highlight
      g.fillStyle = 'rgba(255,255,255,0.48)';
      g.fillRect(4, -2.6, 10, 1.2);
    }

    // Bác Mướp: antique brass mechanical receiver accents & mini clockwork cog!
    if (isMuop) {
      g.fillStyle = '#d49434';
      g.strokeStyle = INK;
      g.lineWidth = 0.9;
      rrect(g, 3, -3.2, 8.5, 4.4, 1);
      g.fill(); g.stroke();
      g.fillStyle = '#ffe694';
      g.beginPath(); g.arc(7.2, -1, 1.5, 0, TAU); g.fill();
    }

    // Weapon Lv.2 / Lv.3 OVERDRIVE glowing energy charge around barrel!
    if (wpnLv >= 2) {
      const pulse = 0.65 + 0.35 * Math.sin(t * (wpnLv >= 3 ? 26 : 14));
      g.save();
      g.strokeStyle = wpnLv >= 3
        ? ('rgba(255,148,52,' + (0.85 * pulse).toFixed(2) + ')')
        : ('rgba(255,232,102,' + (0.65 * pulse).toFixed(2) + ')');
      g.lineWidth = wpnLv >= 3 ? 2.2 : 1.4;
      g.beginPath();
      g.arc(muzzleX - 2, -0.6, wpnLv >= 3 ? 6.2 : 4.2, 0, TAU);
      g.stroke();
      if (wpnLv >= 3) {
        g.strokeStyle = '#7ef4ff';
        g.lineWidth = 1.2;
        const sp = Math.sin(t * 32) * 3;
        g.beginPath();
        g.moveTo(muzzleX - 7, -4.5); g.lineTo(muzzleX - 2, -6 + sp); g.lineTo(muzzleX + 3, -3.5);
        g.moveTo(muzzleX - 7, 3.5); g.lineTo(muzzleX - 2, 5.5 - sp); g.lineTo(muzzleX + 3, 2.5);
        g.stroke();
      }
      g.restore();
    }

    // Anime multi-pointed starburst muzzle flash!
    if (num(p.muzzle, 0) > 0) {
      const mScale = 0.75 + clamp(p.muzzle / 0.09, 0, 1) * 0.55;
      g.save();
      g.translate(muzzleX + 2, -0.5);
      g.scale(mScale, mScale);
      // Outer weapon-tinted burst
      g.fillStyle = muzzleCol;
      drawStarburst(g, 0, 0, 12.5, 4.2, 7, t * 24);
      g.fill();
      // Warm mid burst
      g.fillStyle = '#fff3a8';
      drawStarburst(g, 1, 0, 8.2, 3.0, 6, -t * 18);
      g.fill();
      // Hot white core
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(1, 0, 4.2, 2.8, 0, 0, TAU);
      g.fill();
      g.restore();
    }

    g.restore();
  }

  function drawHero(g, G, pArg) {
    if (!g || !G) return;
    const p = pArg || G.p;
    if (!p) return;

    const t = num(G.t, 0);
    const heroId = (G.hero && G.hero.id) || 'xoai';
    const pal = getPal(G, heroId);
    const dir = num(p.dir, 1) >= 0 ? 1 : -1;
    const isCao = heroId === 'cao';
    const isMun = heroId === 'mun';
    const isNghe = heroId === 'nghe';
    const isKhoi = heroId === 'khoi';
    const isXoai = heroId === 'xoai';
    const isMuop = heroId === 'muop';
    const wpnLv = clamp(num(p.wpnLv, 1) | 0, 1, 3);
    const shieldCnt = Math.max(0, num(p.shield, 0) | 0);

    // 1. Dash & Phantom Trail silhouettes (world coords, behind hero)
    if (Array.isArray(p.trail)) {
      for (let i = 0; i < p.trail.length; i++) {
        drawHeroSilhouetteGhost(g, p.trail[i]);
      }
    }

    // 2. Cloth-physics 6-segment headband (world coords, behind hero)
    const hasBandPts = Array.isArray(p.bandPts) && p.bandPts.length >= 2;
    if (hasBandPts && !(num(p.flipT, 0) > 0)) {
      drawClothHeadband(g, p.bandPts, pal, isCao);
    }

    // Invulnerability flicker (semi-transparent instead of vanishing completely)
    const invBlink = num(p.inv, 0) > 0 && !(num(p.phantomT, 0) > 0) && Math.floor(p.inv * 16) % 2 === 0;

    g.save();
    g.translate(num(p.x, 0), num(p.y, 0));

    // Soft ground contact shadow
    if (p.onGround) {
      g.fillStyle = 'rgba(8,4,16,0.42)';
      g.beginPath();
      g.ellipse(0, 0.5, p.crouch ? 14 : 12, 3.6, 0, 0, TAU);
      g.fill();
    }

    // Weapon Lv.2 / Lv.3 OVERDRIVE Hero Aura around feet & body
    if (wpnLv >= 2) {
      const ovPulse = 0.72 + 0.28 * Math.sin(t * (wpnLv >= 3 ? 18 : 9));
      const auraR = wpnLv >= 3 ? 24 : 18;
      const ovG = g.createRadialGradient(0, -10, 3, 0, -10, auraR);
      if (wpnLv >= 3) {
        ovG.addColorStop(0, 'rgba(255,214,82,' + (0.36 * ovPulse).toFixed(2) + ')');
        ovG.addColorStop(0.55, 'rgba(255,118,46,' + (0.24 * ovPulse).toFixed(2) + ')');
        ovG.addColorStop(1, 'rgba(255,80,32,0)');
      } else {
        ovG.addColorStop(0, 'rgba(255,232,118,' + (0.28 * ovPulse).toFixed(2) + ')');
        ovG.addColorStop(1, 'rgba(255,214,82,0)');
      }
      g.fillStyle = ovG;
      g.beginPath(); g.arc(0, -10, auraR, 0, TAU); g.fill();
      if (wpnLv >= 3) {
        for (let k = 0; k < 4; k++) {
          const ph = mod(t * 2.8 + k * 0.25, 1);
          const sx = Math.sin(k * 2.3 + t * 5) * 12;
          const sy = -2 - ph * 26;
          g.fillStyle = k % 2 === 0 ? 'rgba(255,220,96,' + ((1 - ph) * 0.85).toFixed(2) + ')' : 'rgba(110,245,255,' + ((1 - ph) * 0.85).toFixed(2) + ')';
          g.beginPath(); g.arc(sx, sy, 2.2 * (1 - ph * 0.4), 0, TAU); g.fill();
        }
      }
    }

    // Blue Armory / Kitchen Shield Energy Barrier
    if (shieldCnt > 0) {
      const sr = 21 + Math.sin(t * 7) * 1.4;
      g.strokeStyle = 'rgba(92,238,255,0.68)';
      g.lineWidth = 1.8;
      g.beginPath(); g.arc(0, -15, sr, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(130,248,255,0.12)';
      g.beginPath(); g.arc(0, -15, sr, 0, TAU); g.fill();
    }

    // Mun Phantom Invulnerability Aura
    if (num(p.phantomT, 0) > 0) {
      const pr = 22 + Math.sin(t * 14) * 2.5;
      const aura = g.createRadialGradient(0, -15, 4, 0, -15, pr + 6);
      aura.addColorStop(0, 'rgba(179,136,255,0.24)');
      aura.addColorStop(0.7, 'rgba(148,96,255,0.16)');
      aura.addColorStop(1, 'rgba(148,96,255,0)');
      g.fillStyle = aura;
      g.beginPath(); g.arc(0, -15, pr + 6, 0, TAU); g.fill();

      g.strokeStyle = 'rgba(202,164,255,0.88)';
      g.lineWidth = 2;
      g.beginPath(); g.arc(0, -15, pr, 0, TAU); g.stroke();
      // Orbiting arcane motes
      g.fillStyle = '#fff0ff';
      for (let m = 0; m < 3; m++) {
        const ma = t * 7 + (m * TAU) / 3;
        g.beginPath();
        g.arc(Math.cos(ma) * pr, -15 + Math.sin(ma) * pr, 2.2, 0, TAU);
        g.fill();
      }
    }

    // Dash kinetic aura
    if (num(p.dashT, 0) > 0) {
      g.strokeStyle = 'rgba(92,238,255,0.72)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-dir * 10, -24); g.lineTo(-dir * 26, -24);
      g.moveTo(-dir * 12, -14); g.lineTo(-dir * 30, -14);
      g.moveTo(-dir * 8, -5); g.lineTo(-dir * 22, -5);
      g.stroke();
    }

    if (invBlink) g.globalAlpha = 0.32;
    else if (num(p.phantomT, 0) > 0) g.globalAlpha = 0.86;

    // Squash & stretch anchored at feet (0, 0)
    const sx = clamp(num(p.squashX, 1), 0.5, 1.8);
    const sy = clamp(num(p.squashY, 1), 0.5, 1.8);
    g.scale(sx, sy);

    // 3. Classic Contra Somersault Flip!
    if (num(p.flipT, 0) > 0) {
      const fAng = num(p.flipA, t * 18 * dir);
      g.save();
      g.translate(0, -15);

      // Outer glowing circular wind-spin arcs (world-oriented spin)
      g.save();
      g.rotate(fAng * 0.85);
      g.strokeStyle = isCao ? 'rgba(255,210,96,0.85)' : 'rgba(102,238,255,0.88)';
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, 15.5, 0.2, 2.3); g.stroke();
      g.strokeStyle = 'rgba(255,252,220,0.92)';
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, 13.8, 3.2, 5.1); g.stroke();
      g.restore();

      // Tucked acrobatic cat-ball spinning by flipA
      g.rotate(fAng);
      g.fillStyle = pal.fur;
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, 0, 10.5, 9.2, 0, 0, TAU);
      g.fill();
      g.stroke();

      // Belly curl highlight
      g.fillStyle = pal.belly;
      g.beginPath();
      g.arc(2.5, 2.5, 4.6, 0, TAU);
      g.fill();

      // Tucked pointed ears along outer edge
      g.fillStyle = pal.fur;
      g.beginPath();
      g.moveTo(-6, -7); g.lineTo(-9, -13); g.lineTo(-1, -9);
      g.closePath();
      g.fill(); g.stroke();
      g.beginPath();
      g.moveTo(1, -9); g.lineTo(6, -13); g.lineTo(7, -6);
      g.closePath();
      g.fill(); g.stroke();

      // Headband wrap stripe across ball
      g.strokeStyle = pal.band;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, 8.2, -2.5, -0.4);
      g.stroke();

      // Curled paw tuck
      g.fillStyle = pal.fur2;
      g.beginPath();
      g.arc(4, 4, 3.2, 0, TAU);
      g.fill();

      g.restore();
      g.restore();
      return;
    }

    // 4. Articulated Standing / Running / Crouching / Airborne Cat Body
    const vxAbs = Math.abs(num(p.vx, 0));
    const isMoving = !!p.onGround && vxAbs > 15;
    const walkT = num(p.walkT, 0);
    const crouch = !!p.crouch;
    const breath = (!isMoving && p.onGround) ? Math.sin(t * 4.5) * 0.85 : 0;
    const runBob = isMoving ? Math.abs(Math.sin(walkT)) * 2.2 : 0;
    const lean = (isMoving && !crouch) ? dir * 0.12 : (!p.onGround ? dir * 0.08 : (crouch ? dir * 0.06 : 0));
    const hOff = crouch ? 7.5 : 0;
    const stride = isMoving ? Math.sin(walkT) : 0;
    const strideLift = isMoving ? Math.max(0, Math.cos(walkT)) : 0;
    const strideLift2 = isMoving ? Math.max(0, -Math.cos(walkT)) : 0;

    // Procedural fallback headband tail if bandPts not provided
    if (!hasBandPts) {
      const hyW = -24 + hOff - runBob + breath;
      const wv1 = Math.sin(t * 14) * 2.5;
      const wv2 = Math.cos(t * 14) * 3.5;
      const fallbackPts = [
        { x: -dir * 7, y: hyW - 2 },
        { x: -dir * 13, y: hyW - 2 + wv1 * 0.5 },
        { x: -dir * 19, y: hyW - 1 + wv1 },
        { x: -dir * 25, y: hyW + 1 + wv2 },
      ];
      drawClothHeadband(g, fallbackPts, pal, isCao);
    }

    // Expressive Animated Tail (behind body)
    g.save();
    const tailWag = Math.sin(t * (isMoving ? 12 : 4.2)) * 3.2;
    if (isCao) {
      // Fluffy auburn fox tail with creamy white tip!
      g.fillStyle = pal.fur;
      g.strokeStyle = INK;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(-dir * 5, -7 + hOff - runBob * 0.5);
      g.quadraticCurveTo(-dir * 18, -3 + hOff + tailWag, -dir * 24, -15 + hOff + tailWag);
      g.quadraticCurveTo(-dir * 17, -24 + hOff + tailWag * 0.7, -dir * 6, -13 + hOff - runBob * 0.5);
      g.closePath();
      g.fill();
      g.stroke();
      // White fluffy fox-tail tip
      g.fillStyle = '#fff5df';
      g.beginPath();
      g.moveTo(-dir * 17, -11 + hOff + tailWag * 0.9);
      g.quadraticCurveTo(-dir * 23, -12 + hOff + tailWag, -dir * 24, -15 + hOff + tailWag);
      g.quadraticCurveTo(-dir * 21, -21 + hOff + tailWag * 0.8, -dir * 16, -18 + hOff + tailWag * 0.8);
      g.quadraticCurveTo(-dir * 19, -15 + hOff + tailWag * 0.85, -dir * 17, -11 + hOff + tailWag * 0.9);
      g.closePath();
      g.fill();
    } else {
      // Expressive curved feline S-tail
      const tx0 = -dir * 6, ty0 = -8 + hOff - runBob * 0.5;
      const tcx = -dir * 17, tcy = -12 + hOff + tailWag;
      const tx1 = -dir * 14, ty1 = -22 + hOff + tailWag * 0.8;
      g.lineCap = 'round';
      g.strokeStyle = INK;
      g.lineWidth = 6.2;
      g.beginPath(); g.moveTo(tx0, ty0); g.quadraticCurveTo(tcx, tcy, tx1, ty1); g.stroke();
      g.strokeStyle = pal.fur;
      g.lineWidth = 3.8;
      g.beginPath(); g.moveTo(tx0, ty0); g.quadraticCurveTo(tcx, tcy, tx1, ty1); g.stroke();
      // Tabby tail rings or glowing tip
      if (isXoai || isNghe || isMuop) {
        g.strokeStyle = pal.stripe;
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(-dir * 13, -13 + hOff + tailWag * 0.6);
        g.lineTo(-dir * 15, -16 + hOff + tailWag * 0.7);
        g.stroke();
      } else if (isKhoi) {
        g.fillStyle = '#aef6ff';
        g.beginPath(); g.arc(tx1, ty1, 2.2, 0, TAU); g.fill();
      }
    }
    g.restore();

    // High-collared fluttering crimson cloak for Lão Cáo (behind body)
    if (isCao) {
      const cw = Math.sin(t * 10) * 2.5 + (isMoving ? 3.5 : 0);
      g.fillStyle = '#8f1826';
      g.strokeStyle = INK;
      g.lineWidth = 1.25;
      g.beginPath();
      g.moveTo(-dir * 3, -19 + hOff - runBob + breath);
      g.quadraticCurveTo(-dir * 14, -15 + hOff + cw * 0.4, -dir * 18, -5 + hOff + cw * 0.6);
      g.lineTo(-dir * 10, -4 + hOff + cw * 0.3);
      g.lineTo(-dir * 4, -10 + hOff - runBob);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Back Leg (darker fur2)
    g.fillStyle = pal.fur2;
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    if (crouch) {
      // Tactical crouched knee back
      g.beginPath();
      g.ellipse(-dir * 5, -3.5, 4.8, 3.2, 0, 0, TAU);
      g.fill(); g.stroke();
    } else {
      const bLegX = !p.onGround ? -dir * 4 : -stride * 5.2 - dir * 1.5;
      const bLegY = !p.onGround ? -4.5 : -3.2 - strideLift2 * 2.8;
      g.beginPath();
      g.ellipse(bLegX, bLegY, 3.4, 4.2, -stride * 0.35, 0, TAU);
      g.fill(); g.stroke();
    }

    // Lean torso & head forward slightly when running
    g.save();
    g.translate(0, -6 + hOff);
    g.rotate(lean);

    // Back pumping arm (subtle motion opposite front leg)
    const armPump = isMoving ? Math.sin(walkT + Math.PI) * 3 : 0;
    g.fillStyle = pal.fur2;
    g.strokeStyle = INK;
    g.lineWidth = 1.15;
    g.beginPath();
    g.ellipse(-dir * 5.5 + armPump * 0.4, -6 - runBob + breath, 2.8, 4.2, dir * 0.25, 0, TAU);
    g.fill(); g.stroke();

    // Rounded Torso
    const torsoH = crouch ? 6.6 : 8.8;
    const torsoY = -6.5 - runBob + breath;
    const bodyGrad = g.createLinearGradient(-8, torsoY - torsoH, 8, torsoY + torsoH);
    bodyGrad.addColorStop(0, pal.hi);
    bodyGrad.addColorStop(0.45, pal.fur);
    bodyGrad.addColorStop(1, pal.fur2);
    g.fillStyle = bodyGrad;
    g.beginPath();
    g.ellipse(0, torsoY, 7.8, torsoH, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.3;
    g.stroke();

    // Soft chest/belly patch
    g.fillStyle = pal.belly;
    g.beginPath();
    g.ellipse(dir * 2.5, torsoY + 0.8, 4.0, torsoH * 0.62, 0, 0, TAU);
    g.fill();

    // Hero-specific chest markings & garments
    if (isXoai || isNghe || isMuop) {
      // Back tabby stripes
      g.fillStyle = pal.stripe;
      g.beginPath();
      g.ellipse(-dir * 4.5, torsoY - 2, 2.6, 1.3, dir * 0.2, 0, TAU);
      g.ellipse(-dir * 4.8, torsoY + 2, 2.4, 1.2, dir * 0.1, 0, TAU);
      g.fill();
    }
    if (isMuop) {
      // Golden yellow mechanic kerchief + brass wrench clasp!
      g.fillStyle = '#f0b838';
      g.strokeStyle = INK;
      g.lineWidth = 1.05;
      g.beginPath();
      g.moveTo(-6.5, torsoY - torsoH + 2.5);
      g.lineTo(6.5, torsoY - torsoH + 2.5);
      g.lineTo(dir * 2.5, torsoY - torsoH + 9.2);
      g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#fff0a8';
      g.beginPath(); g.arc(dir * 2, torsoY - torsoH + 5.2, 1.6, 0, TAU); g.fill();
    }
    if (isNghe) {
      // Crisp blue-white sailor neckerchief!
      g.fillStyle = '#1b58b0';
      g.strokeStyle = INK;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-6, torsoY - torsoH + 2.5);
      g.lineTo(6, torsoY - torsoH + 2.5);
      g.lineTo(dir * 2.5, torsoY - torsoH + 9.5);
      g.closePath();
      g.fill(); g.stroke();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-4, torsoY - torsoH + 4);
      g.lineTo(4, torsoY - torsoH + 4);
      g.stroke();
    } else if (isMun) {
      // Flowing violet-black shinobi scarf wrap
      const sw = Math.sin(t * 11) * 2.2;
      g.fillStyle = '#3a245c';
      g.strokeStyle = INK;
      g.lineWidth = 1;
      // Trailing scarf ribbon
      g.beginPath();
      g.moveTo(-dir * 4, torsoY - torsoH + 3);
      g.lineTo(-dir * 16, torsoY - torsoH + 5 + sw);
      g.lineTo(-dir * 14, torsoY - torsoH + 10 + sw);
      g.lineTo(-dir * 4, torsoY - torsoH + 7);
      g.closePath();
      g.fill(); g.stroke();
      // Neck wrap
      g.fillStyle = '#5a3a8a';
      rrect(g, -7.2, torsoY - torsoH + 0.5, 14.4, 4.6, 2);
      g.fill(); g.stroke();
    } else if (isCao) {
      // High crimson collar + gold brooch clasp
      g.fillStyle = '#c42436';
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(-7.5, torsoY - torsoH + 4);
      g.lineTo(-8.5, torsoY - torsoH - 2.5);
      g.lineTo(8.5, torsoY - torsoH - 2.5);
      g.lineTo(7.5, torsoY - torsoH + 4);
      g.closePath();
      g.fill(); g.stroke();
      // Gold clasp
      g.fillStyle = '#f2c14e';
      g.beginPath();
      g.arc(dir * 2.5, torsoY - torsoH + 2.5, 2.2, 0, TAU);
      g.fill();
    }

    // Articulated Rounded Cat Head
    const hy = (crouch ? -16.2 : -18.8) - runBob + breath;

    // Back Ear (far side)
    const earH = isCao ? 10.5 : 8.2;
    g.fillStyle = pal.fur2;
    g.strokeStyle = INK;
    g.lineWidth = 1.25;
    g.beginPath();
    g.moveTo(dir * 1.5, hy - 5.5);
    g.lineTo(dir * 7.5, hy - 5.5 - earH);
    g.lineTo(dir * 8.8, hy - 2.5);
    g.closePath();
    g.fill(); g.stroke();
    // Dark fox ear tip on far ear
    if (isCao) {
      g.fillStyle = '#24161c';
      g.beginPath();
      g.moveTo(dir * 5.2, hy - 5.5 - earH * 0.62);
      g.lineTo(dir * 7.5, hy - 5.5 - earH);
      g.lineTo(dir * 8.1, hy - 5.5 - earH * 0.42);
      g.closePath();
      g.fill();
    }

    // Main Head Contour (wide soft cheeks)
    const headGrad = g.createRadialGradient(dir * 2, hy - 3, 2, 0, hy, 12);
    headGrad.addColorStop(0, pal.hi);
    headGrad.addColorStop(0.65, pal.fur);
    headGrad.addColorStop(1, pal.fur2);
    g.fillStyle = headGrad;
    g.beginPath();
    g.ellipse(0, hy, 9.8, 8.2, 0, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.35;
    g.stroke();

    // Cheek fluff tufts (extra crisp white cheek fluff for Lão Cáo!)
    if (isCao) {
      g.fillStyle = '#fff5e0';
      g.beginPath();
      g.moveTo(-dir * 7, hy + 1);
      g.lineTo(-dir * 12.2, hy + 2.8);
      g.lineTo(-dir * 8.2, hy + 4.8);
      g.lineTo(-dir * 11, hy + 6.5);
      g.lineTo(-dir * 4.5, hy + 6.8);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(dir * 6.5, hy + 1.5);
      g.lineTo(dir * 11.4, hy + 3.4);
      g.lineTo(dir * 7.5, hy + 5.6);
      g.closePath();
      g.fill();
    } else {
      g.fillStyle = pal.fur;
      g.beginPath();
      g.moveTo(-dir * 8.5, hy + 1.5);
      g.lineTo(-dir * 11.2, hy + 3.2);
      g.lineTo(-dir * 8.0, hy + 4.8);
      g.closePath();
      g.fill();
    }

    // Near Ear (front side, rich inner pink ear)
    g.fillStyle = pal.fur;
    g.strokeStyle = INK;
    g.lineWidth = 1.25;
    g.beginPath();
    g.moveTo(-dir * 8.2, hy - 2.5);
    g.lineTo(-dir * 7.8, hy - 5.5 - earH);
    g.lineTo(-dir * 1.2, hy - 6.2);
    g.closePath();
    g.fill(); g.stroke();
    if (isCao) {
      // Tall dark-tipped fox ear + cream inner fluff
      g.fillStyle = '#24161c';
      g.beginPath();
      g.moveTo(-dir * 8.0, hy - 5.5 - earH * 0.45);
      g.lineTo(-dir * 7.8, hy - 5.5 - earH);
      g.lineTo(-dir * 4.6, hy - 5.5 - earH * 0.56);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffe8cc';
      g.beginPath();
      g.moveTo(-dir * 6.8, hy - 3.6);
      g.lineTo(-dir * 6.5, hy - 8.2);
      g.lineTo(-dir * 3.2, hy - 5.2);
      g.closePath();
      g.fill();
    } else {
      // Inner pink ear
      g.fillStyle = pal.ear;
      g.beginPath();
      g.moveTo(-dir * 6.8, hy - 3.6);
      g.lineTo(-dir * 6.7, hy - 4.2 - earH * 0.65);
      g.lineTo(-dir * 3.0, hy - 5.2);
      g.closePath();
      g.fill();
    }

    // Khói: Subtle crackling electric-cyan spark wisps around ears!
    if (isKhoi) {
      const sp = Math.sin(t * 22);
      g.strokeStyle = '#78f4ff';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(-dir * 8, hy - 14);
      g.lineTo(-dir * 11, hy - 16.5 + sp * 1.5);
      g.lineTo(-dir * 9.5, hy - 19);
      g.moveTo(dir * 7.5, hy - 14);
      g.lineTo(dir * 10.5, hy - 16 - sp * 1.5);
      g.lineTo(dir * 9, hy - 18.5);
      g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(-dir * 10.5, hy - 16.5 + sp * 1.5, 1.2, 0, TAU);
      g.arc(dir * 10, hy - 16 - sp * 1.5, 1.2, 0, TAU);
      g.fill();
    }

    // Tabby forehead stripes (Xoài, Nghệ & Bác Mướp)
    if (isXoai || isNghe || isMuop) {
      g.fillStyle = pal.stripe;
      g.fillRect(-1, hy - 7.5, 1.8, 3.2);
      g.fillRect(dir * 2.5 - 0.8, hy - 7.0, 1.6, 2.8);
      g.fillRect(-dir * 3.2 - 0.8, hy - 7.0, 1.6, 2.8);
    }

    // Soft muzzle highlight
    g.fillStyle = pal.belly;
    g.beginPath();
    g.ellipse(dir * 4.5, hy + 3.4, 3.8, 2.6, 0, 0, TAU);
    g.fill();

    // Heroic Headband wrapped around forehead
    g.fillStyle = pal.band;
    g.strokeStyle = INK;
    g.lineWidth = 1.05;
    rrect(g, -9.6, hy - 4.8, 19.2, 3.6, 1.5);
    g.fill(); g.stroke();
    if (isCao) {
      // Gold-trimmed headband!
      g.fillStyle = pal.trim || '#f2c14e';
      g.fillRect(-9.2, hy - 4.8, 18.4, 1.0);
      g.fillRect(-9.2, hy - 2.2, 18.4, 1.0);
    } else {
      g.fillStyle = 'rgba(255,255,255,0.34)';
      g.fillRect(-8.5, hy - 4.3, 17, 0.9);
    }
    // Headband knot at back of head
    g.fillStyle = pal.band;
    g.beginPath();
    g.arc(-dir * 9.5, hy - 3.0, 2.2, 0, TAU);
    g.fill(); g.stroke();

    // Bác Mướp: Brass Mechanic Goggles resting on forehead!
    if (isMuop) {
      g.save();
      g.strokeStyle = INK;
      g.lineWidth = 1.05;
      for (const gx of [-1.8, 4.6]) {
        const cxG = dir * gx;
        g.fillStyle = '#c98828';
        g.beginPath(); g.arc(cxG, hy - 4.4, 3.3, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#70f0ff';
        g.beginPath(); g.arc(cxG, hy - 4.4, 2.1, 0, TAU); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cxG - 0.7, hy - 5.1, 0.8, 0, TAU); g.fill();
      }
      g.restore();
    }

    // Cute-Fierce Expressive Eyes (3/4 view: prominent near eye + subtle far eye)
    const eyeX = dir * 3.2;
    const eyeY = hy + 0.6;
    const lookX = clamp(num(p.aimX, dir), -1, 1) * 0.9;
    const lookY = clamp(num(p.aimY, 0), -1, 1) * 0.8;

    // Far eye sliver
    g.fillStyle = pal.eye;
    g.beginPath();
    g.ellipse(dir * 7.8, eyeY + 0.2, 1.4, 2.3, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#140a18';
    g.beginPath();
    g.arc(dir * 8.1, eyeY + 0.3 + lookY * 0.5, 0.9, 0, TAU);
    g.fill();

    // Near eye (large anime feline eye)
    g.fillStyle = '#180c1e';
    g.beginPath();
    g.ellipse(eyeX, eyeY, 3.1, 2.9, 0, 0, TAU);
    g.fill();
    g.fillStyle = pal.eye;
    g.beginPath();
    g.ellipse(eyeX, eyeY + 0.15, 2.5, 2.3, 0, 0, TAU);
    g.fill();
    // Vertical slit / heroic pupil
    g.fillStyle = '#160a1c';
    g.beginPath();
    g.ellipse(eyeX + lookX, eyeY + 0.2 + lookY, 1.15, 1.75, 0, 0, TAU);
    g.fill();
    // Bright specular catchlight
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(eyeX - dir * 0.8, eyeY - 0.8, 0.95, 0, TAU);
    g.fill();

    // Expressive fierce eyebrow
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(eyeX - dir * 2.8, eyeY - 3.3);
    g.lineTo(eyeX + dir * 2.4, eyeY - 2.0);
    g.stroke();

    // Cute tiny nose & expressive mouth
    g.fillStyle = isMun ? '#d48aa0' : '#ff8c9e';
    g.beginPath();
    g.moveTo(dir * 6.0, hy + 2.5);
    g.lineTo(dir * 7.4, hy + 2.5);
    g.lineTo(dir * 6.7, hy + 3.5);
    g.closePath();
    g.fill();

    g.strokeStyle = '#301824';
    g.lineWidth = 1.0;
    g.beginPath();
    if (isNghe) {
      // Confident grin!
      g.moveTo(dir * 4.4, hy + 4.4);
      g.quadraticCurveTo(dir * 6.3, hy + 5.9, dir * 7.8, hy + 4.0);
    } else {
      // Determined feline smirk
      g.moveTo(dir * 4.6, hy + 4.7);
      g.quadraticCurveTo(dir * 6.2, hy + 4.3, dir * 7.4, hy + 4.9);
    }
    g.stroke();

    // Restore from lean before drawing front leg & weapon anchored cleanly
    g.restore();

    // Front Leg (brighter main fur + paw pad)
    g.fillStyle = pal.fur;
    g.strokeStyle = INK;
    g.lineWidth = 1.25;
    if (crouch) {
      g.beginPath();
      g.ellipse(dir * 4.8, -3.2, 5.2, 3.2, 0, 0, TAU);
      g.fill(); g.stroke();
    } else {
      const fLegX = !p.onGround ? dir * 4.2 : stride * 5.4 + dir * 1.5;
      const fLegY = !p.onGround ? -5.8 : -3.2 - strideLift * 3.0;
      g.beginPath();
      g.ellipse(fLegX, fLegY, 3.5, 4.3, stride * 0.35, 0, TAU);
      g.fill(); g.stroke();
    }

    // 5. Custom Illustrated Weapon (8-way aim + recoil + anime muzzle starburst)
    g.save();
    g.translate(dir * 1, (crouch ? -10 : -15) - runBob + breath);
    drawHeroWeapon(g, p, pal, t, heroId);
    g.restore();

    g.restore();
  }

  function drawSlashes(g, G) {
    const slashes = Array.isArray(G.slashes) ? G.slashes : [];
    if (!slashes.length) return;
    for (let i = 0; i < slashes.length; i++) {
      const sl = slashes[i];
      if (!sl || num(sl.life, 0) <= 0) continue;
      const maxL = Math.max(0.05, num(sl.max, 0.22));
      const frac = clamp(num(sl.life, 0) / maxL, 0, 1);
      const prog = 1 - frac;
      const rad = Math.max(24, num(sl.rad, 48));
      const ang = num(sl.ang, 0);
      const hitCol = sl.hit ? '#ffe868' : (sl.col || '#5ef2ff');

      g.save();
      g.translate(num(sl.x, 0), num(sl.y, 0));
      g.rotate(ang);
      g.globalAlpha = clamp(frac * 1.25, 0, 1);
      g.lineCap = 'round';

      const sweep = 1.45;
      const startA = -sweep + prog * 0.45;
      const endA = sweep - (1 - prog) * 0.25;

      // Outer luminous crescent slash aura
      g.strokeStyle = sl.hit ? 'rgba(255,214,82,0.52)' : 'rgba(66,232,255,0.48)';
      g.lineWidth = Math.max(2, 16 * frac);
      g.beginPath();
      g.arc(0, 0, rad * (0.86 + prog * 0.14), startA, endA);
      g.stroke();

      // Main vivid cyan/gold crescent blade
      g.strokeStyle = hitCol;
      g.lineWidth = Math.max(1.5, 8.5 * frac);
      g.beginPath();
      g.arc(0, 0, rad * (0.9 + prog * 0.12), startA + 0.08, endA);
      g.stroke();

      // Inner razor white crescent arc + triple claw trails
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(1, 3.2 * frac);
      g.beginPath();
      g.arc(0, 0, rad * (0.94 + prog * 0.1), startA + 0.16, endA);
      g.stroke();

      // Shooting star motes & claw streak arcs
      g.strokeStyle = 'rgba(255,252,230,0.8)';
      g.lineWidth = Math.max(0.8, 1.8 * frac);
      g.beginPath();
      g.arc(0, 0, rad * 0.72, startA + 0.2, endA - 0.15);
      g.stroke();

      for (let s = 0; s < 4; s++) {
        const sa = lerp(startA, endA, (s + 0.5) / 4);
        const sr = rad * (0.82 + (s % 2) * 0.16);
        const sx = Math.cos(sa) * sr, sy = Math.sin(sa) * sr;
        g.fillStyle = s % 2 === 0 ? '#ffffff' : hitCol;
        drawStarburst(g, sx, sy, 5.5 * frac, 1.8 * frac, 4, prog * 5 + s);
        g.fill();
      }
      g.restore();
    }
  }

  function drawAssistUnit(g, G) {
    const au = G.assistUnit;
    if (!au || num(au.t, 0) <= 0) return;
    const maxT = Math.max(0.1, num(au.max, 1.2));
    const frac = clamp(num(au.t, 0) / maxT, 0, 1);
    const ax = num(au.x, 0), ay = num(au.y, 160);
    const pal = DEF_PAL[au.heroId] || DEF_PAL.nghe;

    g.save();
    g.translate(ax, ay);
    g.globalAlpha = clamp(Math.min(1, frac * 3.5) * Math.min(1, (1 - frac) * 6 + 0.25), 0, 1);

    // Slipstream glowing speed ribbon behind dashing partner
    const sg = g.createLinearGradient(-72, 0, 10, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.65, pal.band);
    sg.addColorStop(1, '#ffffff');
    g.fillStyle = sg;
    g.beginPath();
    g.moveTo(10, -12); g.lineTo(-72, -3); g.lineTo(-72, 3); g.lineTo(10, 12);
    g.closePath();
    g.fill();

    // Glowing aura circle + illustrated hero badge
    drawCutInHeroBadge(g, 0, 0, 16, au.heroId, pal.band);
    g.restore();
  }

  /* ==========================================================================
   * 4. SIX ILLUSTRATED ANIMATED ENEMIES — drawEnemy(g, G, e)
   * ========================================================================== */
  function drawEnemy(g, G, e) {
    if (!g || !e) return;
    const t = num(G && G.t, 0);
    const kind = e.kind || 'crow';
    const isGround = kind === 'walker' || kind === 'rat';
    const ew = num(e.w, 24);
    const eh = num(e.h, 18);
    const ex = num(e.x, 0);
    const ey = isGround ? num(e.y, 0) - eh * 0.5 : num(e.y, 0);
    const dir = num(e.vx, -1) > 2 ? 1 : -1;
    const hit = num(e.hitT, 0) > 0;
    const phase = t * 10 + num(e.t, 0);

    g.save();
    g.translate(ex, ey);

    // Ground shadow for ground enemies
    if (isGround) {
      g.fillStyle = 'rgba(0,0,0,0.36)';
      g.beginPath();
      g.ellipse(0, eh * 0.5, ew * 0.52, 3.5, 0, 0, TAU);
      g.fill();
    }

    // Mirror horizontally when moving right (default art faces left: -x)
    g.save();
    if (dir > 0) g.scale(-1, 1);

    if (kind === 'crow') {
      // Quạ Cơ Khí: robotic crow with articulated flapping wings, red visor, hooked beak & blue jet tail-flame
      const flap = Math.sin(phase * 1.45);
      const wingUp = flap * 11;

      // Far wing
      g.fillStyle = hit ? '#ffffff' : '#352a48';
      g.strokeStyle = INK;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(0, -3);
      g.lineTo(7, -11 - wingUp * 0.7);
      g.lineTo(13, -5 - wingUp * 0.5);
      g.lineTo(5, 1);
      g.closePath();
      g.fill(); g.stroke();

      // Blue jet tail-flame
      const jf = 7 + Math.sin(t * 42) * 3.5;
      g.fillStyle = '#38d8ff';
      g.beginPath();
      g.moveTo(10, 0);
      g.lineTo(10 + jf + 4, -3);
      g.lineTo(10 + jf, 1);
      g.lineTo(10 + jf + 3, 4);
      g.lineTo(10, 3);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(12, 1.2, 3, 1.4, 0, 0, TAU);
      g.fill();

      // Sleek armored crow torso
      g.fillStyle = hit ? '#ffffff' : '#4b3e63';
      g.beginPath();
      g.ellipse(0, 1, 11.5, 6.8, -0.1, 0, TAU);
      g.fill(); g.stroke();
      // Metallic highlight plate
      if (!hit) {
        g.fillStyle = '#6f5f8f';
        g.beginPath();
        g.ellipse(-1, -1.5, 7, 2.8, -0.1, 0, TAU);
        g.fill();
      }

      // Head + hooked iron beak
      g.fillStyle = hit ? '#ffffff' : '#584a73';
      g.beginPath();
      g.arc(-8.5, -2.5, 5.5, 0, TAU);
      g.fill(); g.stroke();

      // Hooked metallic beak
      g.fillStyle = hit ? '#ffffff' : '#b8c4d9';
      g.beginPath();
      g.moveTo(-12.5, -4.5);
      g.quadraticCurveTo(-19, -3.5, -18, 1.5);
      g.lineTo(-12.5, -0.5);
      g.closePath();
      g.fill(); g.stroke();

      // Glowing red visor eye
      g.fillStyle = '#ff334b';
      rrect(g, -12.5, -4.8, 5.8, 2.8, 1);
      g.fill();
      g.fillStyle = '#ffd8de';
      g.fillRect(-11.5, -4.2, 2.4, 1.2);

      // Near articulated segmented wing
      g.fillStyle = hit ? '#ffffff' : '#5d4f7a';
      g.beginPath();
      g.moveTo(-3, 0);
      g.lineTo(3, -10 + wingUp);
      g.lineTo(12, -4 + wingUp * 0.85);
      g.lineTo(8, 2 + wingUp * 0.4);
      g.closePath();
      g.fill(); g.stroke();
    } else if (kind === 'walker') {
      // Bẫy Lồng Tự Hành: scuttling iron cage bot with steel bars & blinking red beacon
      const stepA = Math.sin(phase * 1.15);
      const stepB = Math.cos(phase * 1.15);
      const bodyBob = Math.abs(stepA) * 1.8;

      // 4 Articulated scuttling spider-mech legs
      const legs = [
        { ox: -7, dirX: -1, ph: stepA, col: '#4a3d42' },
        { ox: 7,  dirX: 1,  ph: -stepA, col: '#4a3d42' },
        { ox: -4, dirX: -1, ph: stepB, col: '#78666e' },
        { ox: 4,  dirX: 1,  ph: -stepB, col: '#78666e' },
      ];
      g.lineCap = 'round';
      for (let i = 0; i < legs.length; i++) {
        const lg = legs[i];
        const kx = lg.ox + lg.dirX * (6 + lg.ph * 2.5);
        const ky = 2 - Math.max(0, lg.ph) * 3;
        const fx = lg.ox + lg.dirX * (9 + lg.ph * 3.8);
        const fy = eh * 0.5 - Math.max(0, lg.ph) * 2.5;
        g.strokeStyle = INK;
        g.lineWidth = 4.2;
        g.beginPath(); g.moveTo(lg.ox, 3 - bodyBob); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
        g.strokeStyle = hit ? '#ffffff' : lg.col;
        g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(lg.ox, 3 - bodyBob); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
      }

      // Iron cage chassis
      g.save();
      g.translate(0, -bodyBob);
      g.fillStyle = hit ? '#ffffff' : '#261e26';
      rrect(g, -13, -11, 26, 17, 3);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.stroke();

      // Interior glowing crimson sensor eye inside cage
      g.fillStyle = '#ff384e';
      g.beginPath(); g.arc(-5, -2.5, 3.2, 0, TAU); g.fill();
      g.fillStyle = '#fff0f2';
      g.beginPath(); g.arc(-6, -3.2, 1.2, 0, TAU); g.fill();

      // Steel vertical cage bars
      g.fillStyle = hit ? '#ffffff' : '#8f8496';
      for (let bx = -9; bx <= 9; bx += 4.5) {
        g.fillRect(bx - 1, -9, 2, 12);
      }

      // Top & bottom armored frame caps
      g.fillStyle = hit ? '#ffffff' : '#635669';
      rrect(g, -14, -12, 28, 4.5, 1.5);
      g.fill(); g.stroke();
      rrect(g, -14, 3, 28, 4.2, 1.5);
      g.fill(); g.stroke();

      // Blinking red warning beacon on top
      const blink = Math.sin(t * 14 + num(e.t, 0)) > -0.15;
      if (blink) {
        const bg = g.createRadialGradient(0, -15, 1, 0, -15, 11);
        bg.addColorStop(0, 'rgba(255,68,88,0.85)');
        bg.addColorStop(1, 'rgba(255,68,88,0)');
        g.fillStyle = bg;
        g.beginPath(); g.arc(0, -15, 11, 0, TAU); g.fill();
      }
      g.fillStyle = blink ? '#ff4258' : '#6e1f2a';
      g.beginPath(); g.arc(0, -14.2, 3.6, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
      if (blink) {
        g.fillStyle = '#fff5f5';
        g.beginPath(); g.arc(-1, -15.2, 1.2, 0, TAU); g.fill();
      }
      g.restore();
    } else if (kind === 'rat') {
      // Chuột Giáp Cống Ngầm: hunched armored sewer rat, spiked steel helmet, spinning buzz-shield & whipping tail
      const scur = Math.sin(phase * 1.4);
      const bob = Math.abs(scur) * 1.6;

      // Whipping tail behind
      const tw = Math.sin(phase * 1.6) * 5;
      g.strokeStyle = INK;
      g.lineWidth = 4.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(9, 2 - bob);
      g.quadraticCurveTo(18, 4 + tw, 22, -4 + tw);
      g.stroke();
      g.strokeStyle = hit ? '#ffffff' : '#c98896';
      g.lineWidth = 2.4;
      g.stroke();

      // Scurrying feet
      g.fillStyle = hit ? '#ffffff' : '#9c6e78';
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      g.beginPath(); g.ellipse(-5 + scur * 3, eh * 0.5 - 2, 4, 2.2, 0, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(5 - scur * 3, eh * 0.5 - 2, 4, 2.2, 0, 0, TAU); g.fill(); g.stroke();

      // Hunched plated torso
      g.save();
      g.translate(0, -bob);
      g.fillStyle = hit ? '#ffffff' : '#615466';
      g.beginPath();
      g.ellipse(2, 0, 11, 8.5, -0.12, 0, TAU);
      g.fill(); g.stroke();

      // Armored back plates
      if (!hit) {
        g.fillStyle = '#8b8399';
        g.beginPath(); g.arc(4, -3, 7, Math.PI * 1.15, Math.PI * 1.95); g.fill();
        g.strokeStyle = '#382e3d'; g.lineWidth = 1.3; g.stroke();
      }

      // Snout & ear
      g.fillStyle = hit ? '#ffffff' : '#85778a';
      g.beginPath();
      g.moveTo(-5, -3); g.lineTo(-14, 1); g.lineTo(-5, 5);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#e08ca0';
      g.beginPath(); g.arc(-13.5, 1, 1.8, 0, TAU); g.fill();

      // Spiked steel helmet
      g.fillStyle = hit ? '#ffffff' : '#738096';
      g.beginPath();
      g.arc(-3, -4, 7.2, Math.PI * 0.95, Math.PI * 2.08);
      g.closePath();
      g.fill(); g.stroke();
      // Top helmet spike
      g.fillStyle = hit ? '#ffffff' : '#ccd6e8';
      g.beginPath();
      g.moveTo(-5.5, -10.5); g.lineTo(-3, -17); g.lineTo(-0.5, -10.5);
      g.closePath(); g.fill(); g.stroke();

      // Glowing eye beneath visor
      g.fillStyle = '#ff4848';
      g.beginPath(); g.arc(-7.2, -1.8, 2.1, 0, TAU); g.fill();
      g.fillStyle = '#fff2c2';
      g.beginPath(); g.arc(-7.7, -2.2, 0.8, 0, TAU); g.fill();

      // Spinning front buzz-shield!
      g.save();
      g.translate(-12.5, 2.5);
      g.rotate(t * 16);
      g.fillStyle = hit ? '#ffffff' : '#b4c2d6';
      drawStarburst(g, 0, 0, 7.6, 5.0, 8, 0);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      g.stroke();
      g.fillStyle = '#525f75';
      g.beginPath(); g.arc(0, 0, 3.2, 0, TAU); g.fill();
      g.fillStyle = '#ff6648';
      g.beginPath(); g.arc(0, 0, 1.4, 0, TAU); g.fill();
      g.restore();

      g.restore();
    } else if (kind === 'drone') {
      // Drone Móc Sắt: spherical armored turret, top spinning rotor blades, glowing red lens & grapple claw
      const hover = Math.sin(phase * 0.9) * 2.2;
      g.translate(0, hover);

      // Top rotor spindle & spinning blades
      g.fillStyle = '#484e63';
      g.fillRect(-2, -14, 4, 6);
      const bladeW = 11 + Math.abs(Math.cos(t * 36)) * 8;
      g.fillStyle = 'rgba(210,228,255,0.34)';
      g.beginPath(); g.ellipse(0, -14, 18, 2.6, 0, 0, TAU); g.fill();
      g.strokeStyle = hit ? '#ffffff' : '#d8e4f5';
      g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-bladeW, -14); g.lineTo(bladeW, -14); g.stroke();

      // Bottom articulated iron grapple claw
      const grip = 0.25 + Math.sin(phase * 1.2) * 0.16;
      g.strokeStyle = INK;
      g.lineWidth = 3.8;
      g.beginPath();
      g.moveTo(-3, 8); g.quadraticCurveTo(-8, 13, -4 + grip * 5, 16.5);
      g.moveTo(3, 8);  g.quadraticCurveTo(8, 13, 4 - grip * 5, 16.5);
      g.stroke();
      g.strokeStyle = hit ? '#ffffff' : '#a6b4c9';
      g.lineWidth = 2.0;
      g.stroke();

      // Spherical armored turret hull
      const dg = g.createRadialGradient(-3, -4, 2, 0, 0, 11);
      dg.addColorStop(0, hit ? '#ffffff' : '#a878cc');
      dg.addColorStop(0.55, hit ? '#ffffff' : '#6c428c');
      dg.addColorStop(1, hit ? '#ffffff' : '#351f4a');
      g.fillStyle = dg;
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.stroke();

      // Equatorial armor band
      g.strokeStyle = 'rgba(20,10,32,0.6)';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(-9.5, 0); g.lineTo(9.5, 0); g.stroke();

      // Glowing red camera lens
      g.fillStyle = '#241428';
      g.beginPath(); g.arc(-5.5, 0, 4.4, 0, TAU); g.fill();
      g.fillStyle = '#ff364c';
      g.beginPath(); g.arc(-5.8, 0, 3.1, 0, TAU); g.fill();
      g.fillStyle = '#fff0f4';
      g.beginPath(); g.arc(-6.8, -1.1, 1.1, 0, TAU); g.fill();
    } else if (kind === 'seadrone') {
      // Thủy Lôi Bay: streamlined navy torpedo drone, spinning rear propeller, aqua stripe & glowing sensor nose
      const bob = Math.sin(phase) * 2;
      g.translate(0, bob);

      // Spinning rear propeller + cavitation wisp
      const propH = 4 + Math.abs(Math.sin(t * 38)) * 5.5;
      g.fillStyle = 'rgba(136,244,255,0.35)';
      g.beginPath(); g.ellipse(16, 0, 5, 3, 0, 0, TAU); g.fill();
      g.fillStyle = hit ? '#ffffff' : '#d9a84e';
      g.strokeStyle = INK;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(13.5, 0, 2.2, propH, 0, 0, TAU);
      g.fill(); g.stroke();

      // Stabilizer fins top & bottom
      g.fillStyle = hit ? '#ffffff' : '#184e6e';
      g.beginPath();
      g.moveTo(4, -5); g.lineTo(11, -11); g.lineTo(12, -4); g.closePath();
      g.moveTo(4, 5);  g.lineTo(11, 11);  g.lineTo(12, 4);  g.closePath();
      g.fill(); g.stroke();

      // Streamlined navy torpedo hull
      const sg = g.createLinearGradient(0, -8, 0, 8);
      sg.addColorStop(0, hit ? '#ffffff' : '#3a90b8');
      sg.addColorStop(0.5, hit ? '#ffffff' : '#1d5d82');
      sg.addColorStop(1, hit ? '#ffffff' : '#0f314a');
      g.fillStyle = sg;
      g.beginPath();
      g.ellipse(0, 0, 13.5, 6.8, 0, 0, TAU);
      g.fill(); g.stroke();

      // Glowing aqua energy stripe
      g.fillStyle = '#5cf2ff';
      g.fillRect(-7, -1.3, 15, 2.6);

      // Glowing sonar sensor nose
      g.fillStyle = '#4eeeff';
      g.beginPath(); g.arc(-11.5, 0, 3.5, 0, TAU); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(-12.2, -0.8, 1.4, 0, TAU); g.fill();
    } else {
      // skybomber — Oanh Tạc Cơ Hắc Long: swept-wing crimson-black stealth bomber, pulsing jet & glowing bomb bay
      const bob = Math.sin(phase * 0.9) * 1.8;
      g.translate(0, bob);

      // Pulsing jet afterburner cone
      const jLen = 9 + Math.sin(t * 48) * 4;
      g.fillStyle = '#ff6b38';
      g.beginPath();
      g.moveTo(12, -3.5); g.lineTo(12 + jLen + 5, 0); g.lineTo(12, 3.5);
      g.closePath(); g.fill();
      g.fillStyle = '#fff29c';
      g.beginPath();
      g.moveTo(12, -1.8); g.lineTo(12 + jLen, 0); g.lineTo(12, 1.8);
      g.closePath(); g.fill();

      // Swept crimson-black stealth delta wings
      g.fillStyle = hit ? '#ffffff' : '#2a2238';
      g.strokeStyle = INK;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(-16, 0);
      g.lineTo(-2, -6);
      g.lineTo(11, -13);
      g.lineTo(14, -4);
      g.lineTo(11, 0);
      g.lineTo(14, 4);
      g.lineTo(11, 13);
      g.lineTo(-2, 6);
      g.closePath();
      g.fill(); g.stroke();

      // Crimson wing edge accent stripes
      if (!hit) {
        g.strokeStyle = '#e83858';
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(-7, -4); g.lineTo(10, -11.5);
        g.moveTo(-7, 4);  g.lineTo(10, 11.5);
        g.stroke();
      }

      // Glowing crimson cockpit canopy
      g.fillStyle = '#ff5278';
      g.beginPath();
      g.ellipse(-6.5, -1.4, 4.8, 2.2, -0.1, 0, TAU);
      g.fill();
      g.fillStyle = '#ffd8e2';
      g.fillRect(-8.5, -2.2, 3.2, 1);

      // Glowing molten underbelly bomb bay
      const bayPulse = 0.65 + 0.35 * Math.sin(t * 14);
      g.fillStyle = 'rgba(255,152,64,' + bayPulse.toFixed(2) + ')';
      g.fillRect(-4, 3.5, 9, 3);
      g.fillStyle = '#fff2a6';
      g.fillRect(-2, 4.3, 5, 1.4);
    }

    g.restore();

    // Clean tiny HP bar above damaged enemies
    const hp = num(e.hp, 1);
    const maxHp = num(e.maxHp, hp);
    if (hp > 0 && maxHp > 0 && hp < maxHp) {
      const bw = Math.max(22, ew);
      const bx = -bw * 0.5;
      const by = -eh * 0.5 - 11;
      const pct = clamp(hp / maxHp, 0, 1);
      g.fillStyle = 'rgba(14,8,22,0.85)';
      g.fillRect(bx - 1, by - 1, bw + 2, 5);
      g.fillStyle = pct > 0.45 ? '#ff9f42' : '#ff4058';
      g.fillRect(bx, by, bw * pct, 3);
    }

    g.restore();
  }

  /* ==========================================================================
   * 5. RICH PROJECTILES — drawBullet(g, G, b, isEnemy)
   * ========================================================================== */
  function drawBullet(g, G, b, isEnemy) {
    if (!g || !b) return;
    const t = num(G && G.t, 0);
    const bx = num(b.x, 0);
    const by = num(b.y, 0);
    const vx = num(b.vx, 1);
    const vy = num(b.vy, 0);
    const r = Math.max(2, num(b.r, 4.5));

    g.save();
    if (isEnemy) {
      // High-legibility pulsing glowing energy orb with dark rim & bright core
      const pulse = 1 + Math.sin(t * 22 + bx * 0.08 + by * 0.08) * 0.1;
      const rr = r * pulse;
      const col = b.col || '#ff6b57';

      // Soft outer glow halo
      g.globalAlpha = 0.34;
      g.fillStyle = col;
      g.beginPath(); g.arc(bx, by, rr * 1.75, 0, TAU); g.fill();
      g.globalAlpha = 1;

      // Crisp dark contrast outline (legible on every sky/explosion!)
      g.fillStyle = '#14081a';
      g.beginPath(); g.arc(bx, by, rr + 1.3, 0, TAU); g.fill();

      // Main vivid orb
      // Omega-Eclipse special Parryable projectiles: Eclipse Orb & Homing Eclipse Star!
      if (b.kind === 'eclipse_star') {
        g.save();
        g.translate(bx, by);
        // Shimmering golden comet streak
        g.strokeStyle = 'rgba(255,222,96,0.68)';
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-vx * 0.065, -vy * 0.065);
        g.stroke();
        // Pulsing outer parryable ring cue
        g.strokeStyle = 'rgba(216,140,255,0.82)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(0, 0, rr * (1.55 + 0.18 * Math.sin(t * 24)), 0, TAU);
        g.stroke();
        // Spinning 4-point golden-white eclipse star
        g.rotate(t * 9 + bx * 0.05);
        g.fillStyle = '#ffe058';
        drawStarburst(g, 0, 0, rr * 1.55, rr * 0.62, 4, 0);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(0, 0, rr * 0.55, 0, TAU);
        g.fill();
        g.restore();
        g.restore();
        return;
      }
      if (b.kind === 'eclipse_orb') {
        g.save();
        g.translate(bx, by);
        // Radiant violet-gold outer aura
        g.fillStyle = 'rgba(196,107,255,0.34)';
        g.beginPath();
        g.arc(0, 0, rr * 1.9, 0, TAU);
        g.fill();
        // Pitch-black eclipse core + spinning golden corona rim
        g.fillStyle = '#120522';
        g.beginPath();
        g.arc(0, 0, rr * 0.95, 0, TAU);
        g.fill();
        g.strokeStyle = '#ffe066';
        g.lineWidth = 2.1;
        g.beginPath();
        g.arc(0, 0, rr * 1.05, 0, TAU);
        g.stroke();
        g.rotate(t * 10);
        g.strokeStyle = 'rgba(216,140,255,0.85)';
        g.lineWidth = 1.4;
        g.setLineDash([4, 4]);
        g.beginPath();
        g.arc(0, 0, rr * 1.45, 0, TAU);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = '#fff8cc';
        g.beginPath();
        g.arc(-rr * 0.28, -rr * 0.28, rr * 0.34, 0, TAU);
        g.fill();
        g.restore();
        g.restore();
        return;
      }

      g.fillStyle = col;
      g.beginPath(); g.arc(bx, by, rr, 0, TAU); g.fill();

      // Bright luminous core
      g.fillStyle = '#fffbe6';
      g.beginPath(); g.arc(bx - rr * 0.16, by - rr * 0.16, rr * 0.5, 0, TAU); g.fill();

      // Chrono-Sphinx Phase 2 time-pause telegraph ring (clear Parry window!)
      if (b.chronoPausing) {
        const pr = rr * (1.85 + Math.sin(t * 28) * 0.25);
        g.strokeStyle = '#66f0ff';
        g.lineWidth = 2;
        g.beginPath(); g.arc(bx, by, pr, 0, TAU); g.stroke();
        g.strokeStyle = '#ffe878';
        g.lineWidth = 1.4;
        for (let k = 0; k < 4; k++) {
          const ka = t * 6 + (k * Math.PI) * 0.5;
          g.beginPath();
          g.moveTo(bx + Math.cos(ka) * (pr - 3), by + Math.sin(ka) * (pr - 3));
          g.lineTo(bx + Math.cos(ka) * (pr + 3), by + Math.sin(ka) * (pr + 3));
          g.stroke();
        }
      } else if (b.chronoShifted) {
        g.strokeStyle = 'rgba(102,240,255,0.72)';
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx - vx * 0.045, by - vy * 0.045);
        g.stroke();
      }

      // Lobbed bomb/grenade subtle trailing ember spark
      if (num(b.grav, 0) > 0) {
        g.strokeStyle = 'rgba(255,220,120,0.65)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx - vx * 0.032, by - vy * 0.032);
        g.stroke();
      }
      g.restore();
      return;
    }

    // Player bullets
    const ang = Math.atan2(vy, vx);
    const kind = b.kind || '';

    if (kind === 'parry_orb') {
      // Reflected Parry Energy Orb: radiant spinning cyan-white plasma comet!
      g.translate(bx, by);
      g.rotate(ang);
      const tg = g.createLinearGradient(-26, 0, 6, 0);
      tg.addColorStop(0, 'rgba(94,242,255,0)');
      tg.addColorStop(0.6, 'rgba(94,242,255,0.68)');
      tg.addColorStop(1, '#ffffff');
      g.fillStyle = tg;
      g.beginPath();
      g.moveTo(6, -5.5); g.lineTo(-26, 0); g.lineTo(6, 5.5);
      g.closePath(); g.fill();

      g.rotate(t * 22);
      g.fillStyle = 'rgba(94,242,255,0.42)';
      g.beginPath(); g.arc(0, 0, r * 1.9, 0, TAU); g.fill();
      g.fillStyle = '#5ef2ff';
      drawStarburst(g, 0, 0, r * 1.55, r * 0.65, 4, 0);
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, r * 1.15, 0, TAU); g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(0, 0, r * 0.65, 0, TAU); g.fill();
    } else if (kind === 'wrench') {
      // Spinning Brass-Steel Mechanic Wrench (Bác Mướp Ult & Assist)
      g.translate(bx, by);
      g.strokeStyle = 'rgba(255,214,92,0.42)';
      g.lineWidth = 2.4;
      g.beginPath(); g.arc(0, 0, 9.5, 0, TAU); g.stroke();
      g.rotate(t * 22 + bx * 0.12);
      g.fillStyle = '#e8b648';
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      rrect(g, -7.5, -2.2, 15, 4.4, 1.2);
      g.fill(); g.stroke();
      // Twin open jaws on each end
      for (const side of [-1, 1]) {
        g.fillStyle = '#d4dcea';
        g.beginPath();
        g.arc(side * 7.2, 0, 4.2, side > 0 ? 0.55 : Math.PI + 0.55, side > 0 ? TAU - 0.55 : Math.PI - 0.55);
        g.lineTo(side * 5.2, 0);
        g.closePath();
        g.fill(); g.stroke();
      }
      g.fillStyle = '#fff5be';
      g.fillRect(-4, -0.8, 8, 1.4);
    } else if (kind === 'hfish') {
      // Homing Mini Fish-Missile rotated along (vx, vy) with tail fin, pink thruster & curling exhaust!
      g.translate(bx, by);
      g.rotate(ang);
      // Curling exhaust trail
      const wv = Math.sin(t * 36 + bx * 0.2) * 2.5;
      g.strokeStyle = 'rgba(255,150,225,0.58)';
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-10, 0);
      g.quadraticCurveTo(-17, wv, -23, -wv * 0.7);
      g.stroke();
      // Glowing pink thruster flame
      g.fillStyle = '#ff5ec4';
      g.beginPath();
      g.moveTo(-8, -3); g.lineTo(-16 - Math.sin(t * 45) * 2.5, 0); g.lineTo(-8, 3);
      g.closePath(); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(-10, 0, 1.8, 0, TAU); g.fill();
      // Swept tail fin
      g.fillStyle = '#ff6ec7';
      g.beginPath();
      g.moveTo(-5, 0); g.lineTo(-11.5, -5); g.lineTo(-9, 0); g.lineTo(-11.5, 5);
      g.closePath(); g.fill();
      // Armored cyan fish-missile body
      g.fillStyle = '#38e8ff';
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(1.5, 0, 8.2, 4.1, 0, 0, TAU);
      g.fill(); g.stroke();
      // Specular sheen & cute-fierce missile eye
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(2, -1.6, 4.2, 1.1, 0, 0, TAU); g.fill();
      g.fillStyle = '#140c1f';
      g.beginPath(); g.arc(5.2, -0.4, 1.2, 0, TAU); g.fill();
    } else if (kind === 'fish') {
      // Rotating Golden Fish Rocket (Xoài Ult)
      g.translate(bx, by);
      g.rotate(ang);
      // Golden streak
      g.fillStyle = 'rgba(255,214,82,0.35)';
      g.beginPath();
      g.moveTo(-8, -3.5); g.lineTo(-24, 0); g.lineTo(-8, 3.5);
      g.closePath(); g.fill();
      // Fish body + tail
      g.fillStyle = '#ffd24a';
      g.strokeStyle = '#6e3b00';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(-6, 0); g.lineTo(-13, -5); g.lineTo(-11, 0); g.lineTo(-13, 5);
      g.closePath(); g.fill(); g.stroke();
      g.beginPath();
      g.ellipse(1, 0, 8.8, 4.6, 0, 0, TAU);
      g.fill(); g.stroke();
      g.fillStyle = '#fffbe0';
      g.beginPath(); g.ellipse(2, -1.5, 4.6, 1.3, 0, 0, TAU); g.fill();
      g.fillStyle = '#1e1000';
      g.beginPath(); g.arc(5.5, -0.4, 1.2, 0, TAU); g.fill();
    } else if (kind === 'shuriken') {
      // Spinning 4-blade violet ninja shuriken (Mun Ult)
      g.translate(bx, by);
      // Motion blur ring
      g.strokeStyle = 'rgba(182,136,255,0.45)';
      g.lineWidth = 2.6;
      g.beginPath(); g.arc(0, 0, 8.2, 0, TAU); g.stroke();
      g.rotate(t * 24 + bx * 0.1);
      g.fillStyle = '#b388ff';
      g.strokeStyle = '#241042';
      g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const x1 = Math.cos(a) * 9.2, y1 = Math.sin(a) * 9.2;
        const x2 = Math.cos(a + 0.45) * 3.2, y2 = Math.sin(a + 0.45) * 3.2;
        if (i === 0) g.moveTo(x1, y1); else g.lineTo(x1, y1);
        g.lineTo(x2, y2);
      }
      g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(0, 0, 2.4, 0, TAU); g.fill();
    } else if (kind === 'crescent') {
      // Wide glowing crimson-gold crescent slash (Lão Cáo Ult)
      g.translate(bx, by);
      g.rotate(ang);
      g.lineCap = 'round';
      // Outer crimson aura
      g.strokeStyle = 'rgba(232,59,72,0.38)';
      g.lineWidth = 10;
      g.beginPath(); g.arc(-5, 0, 12.5, -1.25, 1.25); g.stroke();
      // Main crimson blade
      g.strokeStyle = '#e83b48';
      g.lineWidth = 5.4;
      g.beginPath(); g.arc(-4, 0, 12, -1.2, 1.2); g.stroke();
      // Blazing gold-white inner edge
      g.strokeStyle = '#ffe878';
      g.lineWidth = 2.4;
      g.beginPath(); g.arc(-2.8, 0, 11.4, -1.05, 1.05); g.stroke();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.2;
      g.beginPath(); g.arc(-2, 0, 11, -0.75, 0.75); g.stroke();
    } else if (b.wpn === 'L' || b.pierce || b.col === '#ffe252') {
      // L — Blazing Golden Mackerel Energy Beam with glowing energy rings (scales up at Lv.2/Lv.3!)
      const lScale = num(b.lv, 1) >= 3 ? 1.42 : num(b.lv, 1) === 2 ? 1.24 : 1.0;
      g.translate(bx, by);
      g.rotate(ang);
      g.scale(1, lScale);
      // Outer bloom
      g.fillStyle = 'rgba(255,212,64,0.34)';
      g.beginPath(); g.ellipse(-2, 0, 20, 7.6, 0, 0, TAU); g.fill();
      // Main golden beam shaft
      g.fillStyle = b.col || '#ffe252';
      rrect(g, -18, -4.0, 32, 8.0, 4);
      g.fill();
      // Energy rings pulsing along beam
      g.strokeStyle = '#fff5b8';
      g.lineWidth = 1.6;
      for (let k = 0; k < 2; k++) {
        const rx = -10 + mod(t * 60 + k * 12, 20);
        g.beginPath(); g.ellipse(rx, 0, 2.2, 6.2, 0, 0, TAU); g.stroke();
      }
      // Blinding white core
      g.fillStyle = '#ffffff';
      rrect(g, -15, -1.8, 27, 3.6, 1.8);
      g.fill();
    } else if (b.wpn === 'R' || b.col === '#52c8ff') {
      // R — Sleek elongated electric-cyan laser needle!
      g.translate(bx, by);
      g.rotate(ang);
      g.fillStyle = 'rgba(82,200,255,0.34)';
      g.beginPath(); g.ellipse(-3, 0, 14, 4.2, 0, 0, TAU); g.fill();
      g.fillStyle = '#52d6ff';
      g.beginPath();
      g.moveTo(10, 0); g.lineTo(-10, -2.6); g.lineTo(-14, 0); g.lineTo(-10, 2.6);
      g.closePath(); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(0, 0, 7.5, 1.2, 0, 0, TAU); g.fill();
    } else if (b.wpn === 'S' || b.col === '#ff6b57') {
      // S — Fiery crimson-orange crescent flare with bright white core!
      g.translate(bx, by);
      g.rotate(ang);
      g.fillStyle = 'rgba(255,104,68,0.38)';
      g.beginPath(); g.arc(0, 0, r * 1.9, 0, TAU); g.fill();
      // Fiery crescent head
      g.fillStyle = '#ff5744';
      g.beginPath();
      g.arc(0, 0, r * 1.32, -1.35, 1.35);
      g.quadraticCurveTo(-r * 0.4, 0, Math.cos(-1.35) * r * 1.32, Math.sin(-1.35) * r * 1.32);
      g.closePath(); g.fill();
      g.fillStyle = '#fff5b8';
      g.beginPath(); g.arc(1.2, 0, r * 0.65, 0, TAU); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(1.6, 0, r * 0.34, 0, TAU); g.fill();
    } else {
      // N — Gleaming golden fish-shaped plasma bolt with motion streak!
      g.translate(bx, by);
      g.rotate(ang);
      // Motion streak
      g.fillStyle = 'rgba(255,210,102,0.35)';
      g.beginPath();
      g.moveTo(-4, -3); g.lineTo(-16, 0); g.lineTo(-4, 3);
      g.closePath(); g.fill();
      // Fish-shaped plasma bolt
      g.fillStyle = b.col || '#ffd266';
      g.beginPath();
      g.moveTo(-4, 0); g.lineTo(-9, -3.5); g.lineTo(-7.5, 0); g.lineTo(-9, 3.5);
      g.closePath(); g.fill();
      g.beginPath();
      g.ellipse(1.5, 0, 6.2, 3.3, 0, 0, TAU);
      g.fill();
      // Bright white core
      g.fillStyle = b.core || '#ffffff';
      g.beginPath();
      g.ellipse(2.2, 0, 3.4, 1.6, 0, 0, TAU);
      g.fill();
    }

    g.restore();
  }

  /* ==========================================================================
   * 6. CAPSULES, PICKUPS, SHELLS, EXPLOSIONS, RINGS, SMOKE & VFX
   * ========================================================================== */
  function badgeColors(kind) {
    if (kind === 'S') return { bg: '#e63e45', rim: '#ff9688', glow: 'rgba(255,96,88,0.48)' };
    if (kind === 'R') return { bg: '#2d92f0', rim: '#8ce0ff', glow: 'rgba(82,200,255,0.48)' };
    if (kind === 'L') return { bg: '#e0a214', rim: '#fff08a', glow: 'rgba(255,224,92,0.52)' };
    if (kind === 'H') return { bg: '#00b4cc', rim: '#ff86cc', glow: 'rgba(255,126,204,0.52)' };
    return { bg: '#e84f86', rim: '#ffb8d4', glow: 'rgba(255,118,172,0.52)' };
  }

  function drawCapsulesAndPickups(g, G) {
    const t = num(G.t, 0);

    // Winged gleaming metallic power-up capsules
    const caps = Array.isArray(G.caps) ? G.caps : [];
    for (let i = 0; i < caps.length; i++) {
      const c = caps[i];
      if (!c) continue;
      const cx = num(c.x, 0), cy = num(c.y, 0);
      const bc = badgeColors(c.kind);
      const flap = Math.sin(t * 15 + num(c.t, 0) * 10 + i) * 0.45;

      g.save();
      g.translate(cx, cy);

      // Soft pulsing halo
      g.fillStyle = bc.glow;
      g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill();

      // Fluttering mechanical wings (left & right)
      for (let side = -1; side <= 1; side += 2) {
        g.save();
        g.translate(side * 10, -1);
        g.rotate(side * (-0.35 + flap));
        g.fillStyle = '#c8d6eb';
        g.strokeStyle = INK;
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(side * 10, -7);
        g.lineTo(side * 12, -1);
        g.lineTo(side * 7, 3);
        g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = '#ffffff';
        g.fillRect(side > 0 ? 2 : -7, -3.5, 5, 1.4);
        g.restore();
      }

      // Gleaming metallic pod shell
      const podG = g.createLinearGradient(0, -10, 0, 10);
      podG.addColorStop(0, '#fff7dc');
      podG.addColorStop(0.45, bc.rim);
      podG.addColorStop(1, '#5c4e66');
      g.fillStyle = podG;
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, 0, 14, 10, 0, 0, TAU);
      g.fill(); g.stroke();

      // Inner colored emblem badge
      g.fillStyle = bc.bg;
      g.beginPath(); g.ellipse(0, 0, 9.5, 7, 0, 0, TAU); g.fill();

      // Specular gleam
      g.fillStyle = 'rgba(255,255,255,0.48)';
      g.beginPath(); g.ellipse(-2.5, -4, 4.5, 1.8, -0.2, 0, TAU); g.fill();

      // Crisp badge letter
      g.fillStyle = '#ffffff';
      g.font = '900 10.5px system-ui,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(c.kind === 'HP' ? '♥' : String(c.kind || 'S'), 0, 0.8);
      g.restore();
    }

    // Spinning glowing diamond-framed arcade medal pickups
    const pickups = Array.isArray(G.pickups) ? G.pickups : [];
    for (let i = 0; i < pickups.length; i++) {
      const pk = pickups[i];
      if (!pk) continue;
      const px = num(pk.x, 0), py = num(pk.y, 0);
      const bc = badgeColors(pk.kind);
      const spinX = 0.72 + 0.28 * Math.cos(t * 7.5 + i * 1.3);
      const pulse = 1 + Math.sin(t * 9 + i) * 0.1;

      g.save();
      g.translate(px, py);

      // Pulsing radial aura halo
      const halo = g.createRadialGradient(0, 0, 3, 0, 0, 20 * pulse);
      halo.addColorStop(0, bc.glow);
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = halo;
      g.beginPath(); g.arc(0, 0, 20 * pulse, 0, TAU); g.fill();

      // Diamond arcade medal frame with subtle 3D spin
      g.scale(spinX, 1);
      g.fillStyle = '#fff3c4';
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, -14); g.lineTo(14, 0); g.lineTo(0, 14); g.lineTo(-14, 0);
      g.closePath();
      g.fill(); g.stroke();

      // Inner jewel diamond
      g.fillStyle = bc.bg;
      g.beginPath();
      g.moveTo(0, -10.5); g.lineTo(10.5, 0); g.lineTo(0, 10.5); g.lineTo(-10.5, 0);
      g.closePath();
      g.fill();

      // Top highlight facet
      g.fillStyle = 'rgba(255,255,255,0.34)';
      g.beginPath();
      g.moveTo(0, -10.5); g.lineTo(7, -3.5); g.lineTo(0, 0); g.lineTo(-7, -3.5);
      g.closePath();
      g.fill();

      // Crisp emblem letter
      g.fillStyle = '#ffffff';
      g.font = '900 11.5px system-ui,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(pk.kind === 'HP' ? '♥' : String(pk.kind || 'S'), 0, 0.8);
      g.restore();
    }
  }

  function drawMetalSlugExplosion(g, ex) {
    const maxL = Math.max(0.001, num(ex.max, 0.45));
    const life = clamp(num(ex.life, 0), 0, maxL);
    const prog = 1 - life / maxL;
    const baseR = num(ex.r, 10);
    const maxR = Math.max(baseR, num(ex.maxR, baseR * 2.4));
    const rad = maxR > baseR ? baseR + (maxR - baseR) * Math.pow(prog, 0.55) : Math.max(6, baseR);
    const seed = num(ex.seed, 1.23);
    const cx = num(ex.x, 0);
    const cy = num(ex.y, 0);
    const alpha = smoothstep(1, 0.62, prog);

    g.save();
    g.globalAlpha = clamp(alpha, 0, 1);

    // Layer 1: Dark billowing smoke silhouette ring (Metal Slug iconic framing)
    const lobes = 6;
    g.fillStyle = '#241824';
    for (let i = 0; i < lobes; i++) {
      const a = seed * 3.7 + (i / lobes) * TAU + prog * 0.4;
      const dist = rad * (0.34 + 0.16 * Math.sin(seed * 9 + i * 2.1)) * (0.55 + prog * 0.55);
      const lr = rad * (0.42 + 0.12 * Math.cos(seed * 5 + i));
      g.beginPath();
      g.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist - prog * 5, lr, 0, TAU);
      g.fill();
    }

    // Layer 2: Fiery crimson-orange puffs
    if (prog < 0.88) {
      g.fillStyle = ex.col || '#ff5e36';
      const fScale = 1 - prog * 0.25;
      for (let i = 0; i < lobes; i++) {
        const a = seed * 2.1 + (i / lobes) * TAU - prog * 0.3;
        const dist = rad * 0.30 * (0.4 + prog * 0.5);
        const lr = rad * 0.40 * fScale;
        g.beginPath();
        g.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, Math.max(1, lr), 0, TAU);
        g.fill();
      }
      g.beginPath();
      g.arc(cx, cy, Math.max(1, rad * 0.58 * fScale), 0, TAU);
      g.fill();
    }

    // Layer 3: Bright golden-yellow inner billows
    if (prog < 0.72) {
      g.fillStyle = '#ffe052';
      const yScale = 1 - prog / 0.78;
      for (let i = 0; i < 4; i++) {
        const a = seed * 5.3 + (i / 4) * TAU;
        const dist = rad * 0.18 * (0.5 + prog);
        g.beginPath();
        g.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, Math.max(1, rad * 0.34 * yScale), 0, TAU);
        g.fill();
      }
    }

    // Layer 4: Blinding white-hot core flash
    if (prog < 0.48) {
      const wScale = 1 - prog / 0.48;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(cx, cy, Math.max(1, rad * 0.42 * wScale), 0, TAU);
      g.fill();
    }

    g.restore();
  }

  function drawVfx(g, G) {
    if (!g || !G) return;

    // 1. Rising soft smoke puffs
    const smoke = Array.isArray(G.smoke) ? G.smoke : [];
    for (let i = 0; i < smoke.length; i++) {
      const sm = smoke[i];
      if (!sm) continue;
      const maxL = Math.max(0.001, num(sm.max, 0.6));
      const life = clamp(num(sm.life, 0), 0, maxL);
      const prog = 1 - life / maxL;
      const a = (1 - prog) * 0.44;
      if (a <= 0.01) continue;
      const r = Math.max(1.5, num(sm.r, 6) * (0.75 + prog * 0.85));
      g.save();
      g.globalAlpha = a;
      g.fillStyle = sm.col || '#b8b2c4';
      g.beginPath();
      g.arc(num(sm.x, 0), num(sm.y, 0), r, 0, TAU);
      g.fill();
      g.restore();
    }

    // 2. Bouncing brass shell casings
    const shells = Array.isArray(G.shells) ? G.shells : [];
    for (let i = 0; i < shells.length; i++) {
      const sh = shells[i];
      if (!sh) continue;
      const maxL = Math.max(0.001, num(sh.max, 0.8));
      const life = clamp(num(sh.life, 0), 0, maxL);
      const a = clamp(life / Math.min(0.25, maxL), 0, 1);
      g.save();
      g.globalAlpha = a;
      g.translate(num(sh.x, 0), num(sh.y, 0));
      g.rotate(num(sh.a, 0));
      g.fillStyle = sh.col || '#f0c048';
      g.fillRect(-2.4, -1.1, 4.8, 2.2);
      g.fillStyle = '#fff6c4';
      g.fillRect(-1.8, -0.9, 2.6, 0.9);
      g.restore();
    }

    // 3. Metal-Slug layered multi-puff explosions
    const explosions = Array.isArray(G.explosions) ? G.explosions : [];
    for (let i = 0; i < explosions.length; i++) {
      if (explosions[i]) drawMetalSlugExplosion(g, explosions[i]);
    }

    // 4. Expanding shockwave rings
    const rings = Array.isArray(G.rings) ? G.rings : [];
    for (let i = 0; i < rings.length; i++) {
      const rg = rings[i];
      if (!rg) continue;
      const maxL = Math.max(0.001, num(rg.max, 0.35));
      const life = clamp(num(rg.life, 0), 0, maxL);
      const frac = life / maxL;
      const prog = 1 - frac;
      const r0 = num(rg.r, 6);
      const maxR = Math.max(r0, num(rg.maxR, r0));
      const rad = maxR > r0 ? r0 + (maxR - r0) * (1 - (1 - prog) * (1 - prog)) : Math.max(2, r0);
      const lw = Math.max(1, num(rg.lw, 3.5) * frac);
      g.save();
      g.globalAlpha = clamp(frac * 0.92, 0, 1);
      g.strokeStyle = rg.col || '#ffe878';
      g.lineWidth = lw;
      g.beginPath();
      g.arc(num(rg.x, 0), num(rg.y, 0), rad, 0, TAU);
      g.stroke();
      // Bright inner flash edge
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(0.8, lw * 0.38);
      g.beginPath();
      g.arc(num(rg.x, 0), num(rg.y, 0), Math.max(1, rad - lw * 0.35), 0, TAU);
      g.stroke();
      g.restore();
    }

    // 5. Crisp glowing impact sparks & particles
    const parts = Array.isArray(G.parts) ? G.parts : [];
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i];
      if (!q) continue;
      const maxL = Math.max(0.001, num(q.max, 0.4));
      const a = clamp(num(q.life, 0) / maxL, 0, 1);
      if (a <= 0.01) continue;
      const sz = Math.max(1.2, num(q.sz, 3));
      const qx = num(q.x, 0), qy = num(q.y, 0);
      g.save();
      g.globalAlpha = a;
      g.fillStyle = q.col || '#ffe266';
      if (Number.isFinite(q.vx) && Number.isFinite(q.vy) && Math.hypot(q.vx, q.vy) > 85) {
        g.translate(qx, qy);
        g.rotate(Math.atan2(q.vy, q.vx));
        g.fillRect(-sz * 1.4, -sz * 0.42, sz * 2.4, sz * 0.84);
      } else {
        g.fillRect(qx - sz * 0.5, qy - sz * 0.5, sz, sz);
      }
      g.restore();
    }

    // 6. Floating damage / combo popups
    const floats = Array.isArray(G.floats) ? G.floats : [];
    if (floats.length > 0) {
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '800 13px system-ui,sans-serif';
      for (let i = 0; i < floats.length; i++) {
        const f = floats[i];
        if (!f) continue;
        const a = clamp(num(f.life, 0) / 0.35, 0, 1);
        g.globalAlpha = a;
        const fx = num(f.x, 0), fy = num(f.y, 0);
        g.strokeStyle = 'rgba(14,7,22,0.92)';
        g.lineWidth = 3.2;
        g.strokeText(String(f.txt || ''), fx, fy);
        g.fillStyle = f.col || '#fff2a8';
        g.fillText(String(f.txt || ''), fx, fy);
      }
      g.restore();
    }
  }

  /* ==========================================================================
   * Standalone Safe Fallbacks (if STCT_BOSS_GFX is not loaded yet)
   * ========================================================================== */
  function drawHazardsFallback(g, G) {
    const t = num(G.t, 0);
    const floorY = num(G.floorY, 316);
    const geysers = Array.isArray(G.geysers) ? G.geysers : [];
    for (let i = 0; i < geysers.length; i++) {
      const gy = geysers[i];
      if (!gy) continue;
      if (num(gy.tele, 0) > 0) {
        const a = 0.4 + 0.5 * Math.abs(Math.sin(t * 16));
        g.fillStyle = 'rgba(78,230,255,' + a.toFixed(2) + ')';
        g.fillRect(gy.x - gy.w * 0.5, floorY - 8, gy.w, 8);
      } else {
        g.fillStyle = 'rgba(46,204,255,0.68)';
        g.fillRect(gy.x - gy.w * 0.5, 64, gy.w, floorY - 64);
        g.fillStyle = 'rgba(232,252,255,0.88)';
        g.fillRect(gy.x - gy.w * 0.22, 64, gy.w * 0.44, floorY - 64);
      }
    }
    const meteors = Array.isArray(G.meteors) ? G.meteors : [];
    for (let i = 0; i < meteors.length; i++) {
      const mt = meteors[i];
      if (!mt) continue;
      if (num(mt.tele, 0) > 0) {
        g.save();
        const a = 0.4 + 0.45 * Math.abs(Math.sin(t * 18));
        g.strokeStyle = 'rgba(255,86,104,' + a.toFixed(2) + ')';
        if (g.setLineDash) g.setLineDash([8, 6]);
        g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(mt.x, 0); g.lineTo(mt.x, floorY); g.stroke();
        g.restore();
      } else {
        g.fillStyle = '#ff4d5a';
        g.beginPath(); g.arc(mt.x, mt.y, num(mt.r, 12), 0, TAU); g.fill();
        g.fillStyle = '#ffe896';
        g.beginPath(); g.arc(mt.x, mt.y, num(mt.r, 12) * 0.52, 0, TAU); g.fill();
      }
    }
  }

  function drawUltFxFallback(g, G) {
    const floorY = num(G.floorY, 316);
    const list = Array.isArray(G.ultFx) ? G.ultFx : [];
    for (let i = 0; i < list.length; i++) {
      const fx = list[i];
      if (!fx) continue;
      if (fx.kind === 'wave') {
        const wg = g.createLinearGradient(fx.x, 0, fx.x + fx.w, 0);
        wg.addColorStop(0, 'rgba(24,148,220,0.18)');
        wg.addColorStop(0.55, 'rgba(56,220,255,0.82)');
        wg.addColorStop(1, 'rgba(235,253,255,0.96)');
        g.fillStyle = wg;
        g.beginPath();
        g.moveTo(fx.x, floorY);
        g.quadraticCurveTo(fx.x + fx.w * 0.35, 40, fx.x + fx.w, 28);
        g.quadraticCurveTo(fx.x + fx.w + 18, floorY * 0.55, fx.x + fx.w - 4, floorY);
        g.closePath();
        g.fill();
      } else if (fx.kind === 'bolt') {
        const a = clamp(num(fx.life, 0) / Math.max(0.001, num(fx.max, 0.58)), 0, 1);
        g.save();
        g.globalAlpha = a;
        const drawBoltPath = function () {
          g.beginPath();
          g.moveTo(fx.x, 0);
          g.lineTo(fx.x - 10, 95);
          g.lineTo(fx.x + 12, 195);
          g.lineTo(fx.x - 6, floorY);
          g.stroke();
        };
        g.strokeStyle = '#4ee6ff'; g.lineWidth = 14; drawBoltPath();
        g.strokeStyle = '#ffe875'; g.lineWidth = 6;  drawBoltPath();
        g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; drawBoltPath();
        g.restore();
      }
    }
  }

  function drawBossDeathFallback(g, G, bd) {
    const maxT = Math.max(0.001, num(bd.max, 1.4));
    const prog = 1 - clamp(num(bd.t, 0) / maxT, 0, 1);
    const cx = num(bd.x, 0);
    const cy = num(bd.y, 240) - num(bd.h, 80) * 0.5;
    const w = num(bd.w, 90), h = num(bd.h, 80);
    // Cascading chain-reaction blasts across boss hull
    for (let i = 0; i < 4; i++) {
      const ph = mod(prog * 3.2 + i * 0.27, 1);
      const ex = cx + Math.sin(i * 4.3 + Math.floor(prog * 6)) * w * 0.36;
      const ey = cy + Math.cos(i * 5.7 + Math.floor(prog * 6)) * h * 0.34;
      drawMetalSlugExplosion(g, {
        x: ex, y: ey, r: 10, maxR: 34, col: '#ff6638',
        life: 1 - ph, max: 1, seed: i * 1.9 + 0.7,
      });
    }
  }

  /* ==========================================================================
   * 7. ANIME ULTIMATE CUT-IN & POLISHED CANVAS HUD — drawHud(g, G)
   * ========================================================================== */
  function drawCutInHeroBadge(g, cx, cy, r, heroId, accentCol) {
    const pal = DEF_PAL[heroId] || DEF_PAL.xoai;
    const isCao = heroId === 'cao';
    g.save();
    g.translate(cx, cy);

    // Glowing badge outer medallion
    g.fillStyle = '#140b24';
    g.strokeStyle = accentCol || pal.band;
    g.lineWidth = 2.6;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();

    // Inner starburst highlight
    g.fillStyle = 'rgba(255,255,255,0.12)';
    drawStarburst(g, 0, 0, r * 0.9, r * 0.45, 8, 0.3);
    g.fill();

    // Mini illustrated cat/fox hero face portrait
    g.fillStyle = pal.fur;
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    // Ears
    g.beginPath();
    g.moveTo(-11, -3); g.lineTo(-12, isCao ? -17 : -14); g.lineTo(-3, -9);
    g.moveTo(3, -9);   g.lineTo(12, isCao ? -17 : -14);  g.lineTo(11, -3);
    g.fill(); g.stroke();
    // Face oval
    g.beginPath(); g.ellipse(0, 1, 11.5, 9.5, 0, 0, TAU); g.fill(); g.stroke();
    // Headband
    g.fillStyle = pal.band;
    g.fillRect(-11, -5.5, 22, 4);
    if (isCao) {
      g.fillStyle = '#f2c14e';
      g.fillRect(-11, -5.5, 22, 1);
      g.fillRect(-11, -2.5, 22, 1);
    } else if (heroId === 'muop') {
      g.strokeStyle = INK;
      g.lineWidth = 1;
      for (const gx of [-4.5, 4.5]) {
        g.fillStyle = '#c98828';
        g.beginPath(); g.arc(gx, -4.5, 3.5, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#70f0ff';
        g.beginPath(); g.arc(gx, -4.5, 2.2, 0, TAU); g.fill();
      }
    }
    // Fierce glowing eyes
    g.fillStyle = pal.eye;
    g.beginPath();
    g.ellipse(-4.5, 1.5, 2.8, 2.2, 0, 0, TAU);
    g.ellipse(4.5, 1.5, 2.8, 2.2, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#160a1c';
    g.beginPath();
    g.arc(-4.0, 1.5, 1.2, 0, TAU);
    g.arc(5.0, 1.5, 1.2, 0, TAU);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(-5.2, 0.7, 0.8, 0, TAU);
    g.arc(3.8, 0.7, 0.8, 0, TAU);
    g.fill();

    g.restore();
  }

  function drawUltCutIn(g, G) {
    const u = G.ultCutIn;
    if (!u || num(u.t, 0) <= 0) return;

    const maxT = Math.max(0.001, num(u.max, 0.75));
    const prog = 1 - clamp(num(u.t, 0) / maxT, 0, 1);
    const inEnv = smoothstep(0, 0.16, prog);
    const outEnv = smoothstep(1, 0.74, prog);
    const env = clamp(inEnv * outEnv, 0, 1);
    if (env <= 0.01) return;

    const col = u.col || '#ffe266';
    const bandY = 122;
    const bandH = 62 * (0.28 + 0.72 * env);
    const t = num(G.t, 0);

    g.save();
    g.globalAlpha = env;

    // Subtle upper-screen dramatic dim
    g.fillStyle = 'rgba(8,4,18,0.28)';
    g.fillRect(0, 0, W, H);

    // Diagonal dark obsidian cut-in band across upper-middle screen
    g.save();
    g.translate(W * 0.5, bandY);
    g.rotate(-0.042);

    const bw = W + 90;
    const halfH = bandH * 0.5;
    const bg = g.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
    bg.addColorStop(0, 'rgba(12,8,24,0.94)');
    bg.addColorStop(0.55, 'rgba(24,14,42,0.96)');
    bg.addColorStop(1, 'rgba(12,8,24,0.92)');
    g.fillStyle = bg;
    g.fillRect(-bw * 0.5, -halfH, bw, bandH);

    // Hero-colored glowing inner tint
    const tint = g.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
    tint.addColorStop(0, 'rgba(255,255,255,0)');
    tint.addColorStop(0.28, col);
    tint.addColorStop(1, 'rgba(255,255,255,0)');
    g.save();
    g.globalAlpha = env * 0.24;
    g.fillStyle = tint;
    g.fillRect(-bw * 0.5, -halfH, bw, bandH);
    g.restore();

    // Racing white & hero-colored anime speedlines!
    g.save();
    g.beginPath();
    g.rect(-bw * 0.5, -halfH, bw, bandH);
    g.clip();
    for (let i = 0; i < 16; i++) {
      const len = 70 + (i % 4) * 48;
      const sx = mod(i * 113 + t * 1450 + prog * 420, bw + len) - bw * 0.5 - len * 0.5;
      const sy = -halfH + 4 + ((i * 17) % Math.max(8, bandH - 8));
      g.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.52)' : 'rgba(255,245,190,0.28)';
      g.fillRect(sx, sy, len, i % 4 === 0 ? 2.4 : 1.3);
    }
    g.restore();

    // Glowing top & bottom hero-color accent rails
    g.fillStyle = col;
    g.fillRect(-bw * 0.5, -halfH, bw, 3.2);
    g.fillRect(-bw * 0.5, halfH - 3.2, bw, 3.2);
    g.fillStyle = '#ffffff';
    g.fillRect(-bw * 0.5, -halfH + 1, bw, 1);
    g.fillRect(-bw * 0.5, halfH - 2, bw, 1);

    // Slide-in motion for hero badge & bold skill title
    const slideX = (1 - inEnv) * -75 + (1 - outEnv) * 40;
    drawCutInHeroBadge(g, -182 + slideX, 0, 24, u.heroId || (G.hero && G.hero.id), col);

    // Eyebrow & Skill Name Typography
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    const tx = -142 + slideX * 0.7;

    g.font = '800 10.5px system-ui,sans-serif';
    g.fillStyle = col;
    g.fillText('⚡ TUYỆT CHIÊU · ' + String(u.heroName || (G.hero && G.hero.name) || 'MÈO').toUpperCase(), tx, -13);

    g.font = '900 22px system-ui,sans-serif';
    const title = String(u.ultName || (G.hero && G.hero.ultName) || 'TUYỆT CHIÊU').toUpperCase() + '!';
    g.strokeStyle = '#12081c';
    g.lineWidth = 4.5;
    g.strokeText(title, tx, 10);
    g.fillStyle = '#fff9df';
    g.fillText(title, tx, 10);

    g.restore();
    g.restore();
  }

  function drawAssistCutIn(g, G) {
    const a = G.assistCutIn;
    if (!a || num(a.t, 0) <= 0) return;
    const maxT = Math.max(0.1, num(a.max, 1.0));
    const prog = 1 - clamp(num(a.t, 0) / maxT, 0, 1);
    const inEnv = smoothstep(0, 0.16, prog);
    const outEnv = smoothstep(1, 0.78, prog);
    const env = clamp(inEnv * outEnv, 0, 1);
    if (env <= 0.02) return;

    const col = a.col || '#d49cff';
    const sx = -190 + env * 202;
    const sy = 48;
    const bw = 236, bh = 42;

    g.save();
    g.globalAlpha = env;
    g.translate(sx, sy);

    const bg = g.createLinearGradient(0, 0, bw, 0);
    bg.addColorStop(0, 'rgba(18,12,34,0.94)');
    bg.addColorStop(0.85, 'rgba(30,20,52,0.88)');
    bg.addColorStop(1, 'rgba(30,20,52,0)');
    g.fillStyle = bg;
    rrect(g, 0, 0, bw, bh, 8);
    g.fill();

    g.fillStyle = col;
    g.fillRect(4, 0, bw - 36, 2.2);
    g.fillRect(4, bh - 2.2, bw - 36, 2.2);

    drawCutInHeroBadge(g, 24, bh * 0.5, 17, a.heroId || 'nghe', col);

    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.font = '800 9px system-ui,sans-serif';
    g.fillStyle = col;
    g.fillText('🤝 ĐỒNG ĐỘI · ' + String(a.heroName || 'MÈO').toUpperCase(), 48, 13);

    g.font = '900 13.5px system-ui,sans-serif';
    g.strokeStyle = '#12081c';
    g.lineWidth = 3;
    const mv = String(a.moveName || 'CHI VIỆN').toUpperCase() + '!';
    g.strokeText(mv, 48, 29);
    g.fillStyle = '#fff9df';
    g.fillText(mv, 48, 29);

    g.restore();
  }

  function drawScrollingHazardTape(g, y, h, scrollPx) {
    const stride = 28;
    const shift = mod(scrollPx, stride);
    g.save();
    g.beginPath();
    g.rect(0, y, W, h);
    g.clip();
    g.fillStyle = '#140c12';
    g.fillRect(0, y, W, h);
    g.fillStyle = '#ffd238';
    for (let cx = -stride - h + shift; cx < W + stride + h; cx += stride) {
      g.beginPath();
      g.moveTo(cx, y + h);
      g.lineTo(cx + stride * 0.5, y + h);
      g.lineTo(cx + stride * 0.5 + h, y);
      g.lineTo(cx + h, y);
      g.closePath();
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(0, y, W, 1.5);
    g.fillRect(0, y + h - 1.5, W, 1.5);
    g.restore();
  }

  function drawHud(g, G) {
    if (!g || !G) return;
    const t = num(G.t, 0);
    const hasBoss = !!(G.boss && num(G.boss.hp, 0) > 0);
    const p = G.p || {};
    const hero = G.hero || { id: 'xoai', name: 'Xoài', ultName: 'Bão Cá Khô', col: '#ffe058' };

    g.save();

    // 1. Slow-mo crimson-gold clockwork edge tint (Lão Cáo) & Chrono-Shift cyan-gold ripple (Boss #8)
    if (num(G.slowT, 0) > 0) {
      const sa = clamp(G.slowT * 0.14, 0, 0.28);
      const vig = g.createRadialGradient(W * 0.5, H * 0.5, H * 0.32, W * 0.5, H * 0.5, W * 0.62);
      vig.addColorStop(0, 'rgba(186,34,62,0)');
      vig.addColorStop(1, 'rgba(186,34,62,' + (sa * 1.45).toFixed(2) + ')');
      g.fillStyle = vig;
      g.fillRect(0, 0, W, H);

      g.save();
      g.globalAlpha = clamp(sa * 1.4, 0.08, 0.34);
      drawGear(g, 22, 22, 36, 30, 12, t * 0.6, 'rgba(242,193,78,0.45)', '#ffe27a', '#fff0b0');
      drawGear(g, W - 22, H - 22, 42, 35, 14, -t * 0.5, 'rgba(242,193,78,0.45)', '#ffe27a', '#fff0b0');
      g.restore();

      g.strokeStyle = 'rgba(255,214,102,' + clamp(sa * 2.5, 0, 0.72).toFixed(2) + ')';
      g.lineWidth = 3.5;
      g.strokeRect(2, 2, W - 4, H - 4);
    }
    if (num(G.chronoShift, 0) > 0) {
      const ca = clamp(G.chronoShift * 0.18, 0, 0.3);
      const cvig = g.createRadialGradient(W * 0.5, H * 0.5, H * 0.34, W * 0.5, H * 0.5, W * 0.62);
      cvig.addColorStop(0, 'rgba(102,240,255,0)');
      cvig.addColorStop(1, 'rgba(102,240,255,' + ca.toFixed(2) + ')');
      g.fillStyle = cvig;
      g.fillRect(0, 0, W, H);
      g.save();
      g.globalAlpha = clamp(ca * 1.4, 0.1, 0.36);
      drawGear(g, W - 26, 26, 34, 28, 12, -t * 1.4, 'rgba(255,214,98,0.4)', '#66f0ff', '#fff0a8');
      g.restore();
    }

    // 2. Mega Man X Style WARNING!! BOSS APPROACHING / Beveled Boss HP Bar / Stage Progress
    if (G.state === 'boss_warn') {
      const pulse = 0.5 + 0.5 * Math.sin(t * 13);
      const warnMax = Math.max(0.2, num(G.warnMax, 2.1));
      const warnPct = clamp(num(G.warnT, 0) / warnMax, 0, 1);

      // Soft pulsing crimson danger glow along both vertical edges
      const lg = g.createLinearGradient(0, 0, 72, 0);
      lg.addColorStop(0, 'rgba(255,34,62,' + (0.42 * pulse + 0.14).toFixed(2) + ')');
      lg.addColorStop(1, 'rgba(255,34,62,0)');
      g.fillStyle = lg;
      g.fillRect(0, 0, 72, H);
      const rg = g.createLinearGradient(W, 0, W - 72, 0);
      rg.addColorStop(0, 'rgba(255,34,62,' + (0.42 * pulse + 0.14).toFixed(2) + ')');
      rg.addColorStop(1, 'rgba(255,34,62,0)');
      g.fillStyle = rg;
      g.fillRect(W - 72, 0, 72, H);

      // Top & bottom opposite-scrolling black-yellow diagonal hazard tapes!
      drawScrollingHazardTape(g, 8, 18, -t * 95);
      drawScrollingHazardTape(g, H - 26, 18, t * 95);

      // Central bold WARNING!! card (non-blocking transparent feel so player still sees arena!)
      const wy = 116, wh = 96;
      const cg = g.createLinearGradient(0, wy, 0, wy + wh);
      cg.addColorStop(0, 'rgba(32,6,16,0.82)');
      cg.addColorStop(0.5, 'rgba(135,12,32,' + (0.58 + 0.24 * pulse).toFixed(2) + ')');
      cg.addColorStop(1, 'rgba(32,6,16,0.82)');
      g.fillStyle = cg;
      g.fillRect(0, wy, W, wh);

      g.fillStyle = '#ffd238';
      g.fillRect(0, wy, W, 3);
      g.fillRect(0, wy + wh - 3, W, 3);

      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '900 30px system-ui,sans-serif';
      g.strokeStyle = '#14040a';
      g.lineWidth = 5.5;
      const wTitle = '⚠ WARNING!!';
      g.strokeText(wTitle, W * 0.5, wy + 31);
      g.fillStyle = pulse > 0.5 ? '#ffe65c' : '#ff6878';
      g.fillText(wTitle, W * 0.5, wy + 31);

      g.font = '800 10.5px system-ui,sans-serif';
      g.fillStyle = '#ffd0d8';
      g.fillText('BOSS APPROACHING', W * 0.5, wy + 54);

      g.font = '900 19px system-ui,sans-serif';
      const bossName = String((G.cfg && G.cfg.boss) || 'BOSS').toUpperCase();
      g.strokeStyle = '#180610';
      g.lineWidth = 4;
      g.strokeText(bossName, W * 0.5, wy + 76);
      g.fillStyle = '#fff5cc';
      g.fillText(bossName, W * 0.5, wy + 76);

      // Countdown progress rail along bottom of central banner
      g.fillStyle = '#66f0ff';
      g.fillRect(W * 0.5 - 110 * warnPct, wy + wh - 6, 220 * warnPct, 3);
    } else if (hasBoss) {
      const b = G.boss;
      const bw = 384;
      const bx = (W - bw) * 0.5;
      const by = 10;
      const ph = num(b.phase, 1);
      const isP3 = ph >= 3;
      const isP2 = ph === 2;
      const totalPh = Math.max(num(b.phases, 1), b.idx === 8 ? 3 : b.idx >= 3 ? 2 : 1);
      const accent = b.idx === 8
        ? (isP3 ? '#ffe45e' : isP2 ? '#d88cff' : '#ffb84d')
        : b.idx === 7 ? '#66f0ff' : b.idx === 5 ? '#4ee6ff' : b.idx === 6 ? '#ff708c' : isP2 ? '#ff4a68' : '#ffb85c';

      // Dark beveled metallic housing
      g.fillStyle = 'rgba(12,8,24,0.88)';
      rrect(g, bx - 8, by - 2, bw + 16, 33, 6);
      g.fill();
      g.strokeStyle = accent;
      g.lineWidth = 1.6;
      g.stroke();

      // Boss title & Phase 2/3 badge
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.font = '800 11px system-ui,sans-serif';
      g.fillStyle = isP3 ? '#fff3a8' : '#fff2d8';
      const phLbl = isP3 ? '  [PHASE 3 ★]' : isP2 ? '  [PHASE 2]' : '';
      const title = '💀 ' + String(b.name || 'BOSS') + phLbl;
      g.fillText(title, bx, by + 8.5);

      // Numeric HP on right
      const curHp = Math.max(0, Math.ceil(num(b.hp, 0)));
      const maxHp = Math.max(1, Math.ceil(num(b.maxHp, 1)));
      g.textAlign = 'right';
      g.font = '800 10px system-ui,sans-serif';
      g.fillStyle = '#ffdcb8';
      g.fillText(curHp + ' / ' + maxHp, bx + bw, by + 8.5);

      // HP bar track
      const barY = by + 16;
      const barH = 10;
      g.fillStyle = '#2a1829';
      rrect(g, bx, barY, bw, barH, 3);
      g.fill();

      // HP gradient fill
      const pct = clamp(num(b.hp, 0) / Math.max(1, num(b.maxHp, 1)), 0, 1);
      if (pct > 0) {
        const fg = g.createLinearGradient(bx, barY, bx, barY + barH);
        if (isP3) {
          fg.addColorStop(0, '#fff4a0');
          fg.addColorStop(0.45, '#ffaa28');
          fg.addColorStop(1, '#c81c44');
        } else if (isP2 && b.idx === 8) {
          fg.addColorStop(0, '#f2c0ff');
          fg.addColorStop(0.5, '#a844ff');
          fg.addColorStop(1, '#58168e');
        } else if (isP2) {
          fg.addColorStop(0, b.idx === 5 ? '#96f6ff' : '#ff8aa0');
          fg.addColorStop(0.5, b.idx === 5 ? '#36d4f5' : '#ff3a5c');
          fg.addColorStop(1, b.idx === 5 ? '#127a9c' : '#a81430');
        } else {
          fg.addColorStop(0, '#ffe278');
          fg.addColorStop(0.5, '#f59c36');
          fg.addColorStop(1, '#b84c1c');
        }
        g.fillStyle = fg;
        rrect(g, bx, barY, Math.max(4, bw * pct), barH, 3);
        g.fill();
        // Top specular shine
        g.fillStyle = 'rgba(255,255,255,0.34)';
        g.fillRect(bx + 2, barY + 1.2, Math.max(0, bw * pct - 4), 2.4);
      }

      // Phase notch ticks (2 notches at 33% & 66% for 3-Phase Boss #9, 1 notch at 50% for 2-Phase bosses)
      if (totalPh >= 3) {
        for (const frac of [1 / 3, 2 / 3]) {
          const nx = bx + bw * frac;
          g.fillStyle = '#12081a';
          g.fillRect(nx - 1.5, barY - 1, 3, barH + 2);
          g.fillStyle = '#ffe878';
          g.fillRect(nx - 0.6, barY - 2, 1.2, barH + 4);
        }
      } else if (totalPh >= 2) {
        const nx = bx + bw * 0.5;
        g.fillStyle = '#12081a';
        g.fillRect(nx - 1.5, barY - 1, 3, barH + 2);
        g.fillStyle = '#fff0a8';
        g.fillRect(nx - 0.6, barY - 2, 1.2, barH + 4);
      }

      // Crisp HP track frame
      g.strokeStyle = 'rgba(255,255,255,0.22)';
      g.lineWidth = 1;
      rrect(g, bx, barY, bw, barH, 3);
      g.stroke();
    } else if (G.state === 'play') {
      const pct = clamp(num(G.camX, 0) / Math.max(1, num(G.arenaX, 840)), 0, 1);
      g.fillStyle = 'rgba(12,10,26,0.78)';
      rrect(g, 12, 11, 186, 20, 5);
      g.fill();
      g.strokeStyle = 'rgba(255,210,102,0.52)';
      g.lineWidth = 1.2;
      g.stroke();
      const fw = 180 * pct;
      if (fw > 1) {
        const pg = g.createLinearGradient(15, 0, 195, 0);
        pg.addColorStop(0, '#f29e38');
        pg.addColorStop(1, '#ffe468');
        g.fillStyle = pg;
        rrect(g, 15, 14, fw, 14, 3);
        g.fill();
      }
      g.fillStyle = '#ffffff';
      g.font = '800 10px system-ui,sans-serif';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.strokeStyle = 'rgba(12,6,20,0.85)';
      g.lineWidth = 2.5;
      const txt = '▶ Tiến tới Boss: ' + Math.round(pct * 100) + '%';
      g.strokeText(txt, 21, 21.5);
      g.fillText(txt, 21, 21.5);
    }

    // 3. Non-overlapping Endless Wave Pill (shifts neatly below Boss HP bar when Boss is alive!)
    if (G.state === 'endless') {
      const enemiesLen = Array.isArray(G.enemies) ? G.enemies.length : 0;
      const rem = enemiesLen + (hasBoss ? 1 : 0);
      const wy = hasBoss ? 48 : 11;
      const wTxt = '♾️ SÓNG ' + num(G.wave, 1) + ' · ' + rem + ' địch';
      g.font = '800 10.5px system-ui,sans-serif';
      const mw = g.measureText ? g.measureText(wTxt).width : wTxt.length * 6.5;
      const pw = Math.max(118, Math.ceil(mw + 18));
      g.fillStyle = 'rgba(10,18,38,0.84)';
      rrect(g, 12, wy, pw, 22, 5);
      g.fill();
      g.strokeStyle = 'rgba(92,238,255,0.72)';
      g.lineWidth = 1.3;
      g.stroke();
      g.fillStyle = '#dffaff';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(wTxt, 21, wy + 11.5);
    }

    // 4. Crisp SP Bar (bottom-left) + Non-overlapping Combo Badge (top-right, below Boss bar when Boss alive)
    if (G.state === 'play' || G.state === 'boss' || G.state === 'boss_warn' || G.state === 'endless') {
      const spVal = clamp(num(p.sp, 0), 0, 100);
      const spP = spVal / 100;
      const ready = spP >= 1;
      const sx = 12, sy = H - 26, sw = 150, sh = 16;

      g.fillStyle = 'rgba(10,14,28,0.84)';
      rrect(g, sx, sy, sw, sh, 4);
      g.fill();
      g.strokeStyle = ready ? '#ffe45e' : 'rgba(92,210,255,0.62)';
      g.lineWidth = ready ? 1.6 : 1.2;
      g.stroke();

      if (spP > 0) {
        const spG = g.createLinearGradient(sx, sy, sx + sw, sy);
        if (ready) {
          spG.addColorStop(0, '#ffae38');
          spG.addColorStop(0.5, '#ffe868');
          spG.addColorStop(1, '#fff6b8');
        } else {
          spG.addColorStop(0, '#2888e8');
          spG.addColorStop(1, '#58e2ff');
        }
        g.fillStyle = spG;
        rrect(g, sx + 2, sy + 2, Math.max(3, (sw - 4) * spP), sh - 4, 2.5);
        g.fill();
        // Animated shine sweep when Ult is READY!
        if (ready) {
          const sweepX = sx + 2 + mod(t * 140, sw + 24) - 18;
          g.save();
          rrect(g, sx + 2, sy + 2, sw - 4, sh - 4, 2.5);
          g.clip();
          g.fillStyle = 'rgba(255,255,255,0.42)';
          g.fillRect(sweepX, sy, 14, sh);
          g.restore();
        }
      }

      g.font = '800 9.5px system-ui,sans-serif';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillStyle = ready ? '#241200' : '#ffffff';
      const spLabel = ready ? ('⚡ [Q] ' + String(hero.ultName || 'ULT')) : ('SP ' + Math.floor(spVal) + '%');
      g.fillText(spLabel, sx + 7, sy + sh * 0.5 + 0.5);

      // Weapon Lv.2 / MAX badge + Assist [C] pill right next to SP bar!
      let rx = sx + sw + 6;
      const wpnLv = clamp(num(p.wpnLv, 1) | 0, 1, 3);
      if (wpnLv >= 2) {
        const lvTxt = wpnLv >= 3 ? '🔥 MAX' : '⚡ LV.2';
        const lw = wpnLv >= 3 ? 52 : 48;
        g.fillStyle = wpnLv >= 3 ? 'rgba(220,86,28,0.88)' : 'rgba(180,132,26,0.86)';
        rrect(g, rx, sy, lw, sh, 4);
        g.fill();
        g.strokeStyle = wpnLv >= 3 ? '#ffe878' : '#ffd86b';
        g.lineWidth = 1.2;
        g.stroke();
        g.fillStyle = '#fff9de';
        g.textAlign = 'center';
        g.font = '900 9px system-ui,sans-serif';
        g.fillText(lvTxt, rx + lw * 0.5, sy + sh * 0.5 + 0.5);
        rx += lw + 6;
      }
      const acd = Math.max(0, num(p.assistCd, 0));
      const aReady = acd <= 0;
      const ptName = (G.partner && G.partner.name) ? G.partner.name : 'Đồng đội';
      const aTxt = aReady ? ('🤝 [C] ' + ptName) : ('🤝 [C] ' + Math.ceil(acd) + 's');
      g.font = '800 9px system-ui,sans-serif';
      const aw = Math.max(72, Math.ceil((g.measureText ? g.measureText(aTxt).width : aTxt.length * 6) + 14));
      g.fillStyle = aReady ? 'rgba(92,48,148,0.86)' : 'rgba(20,16,34,0.78)';
      rrect(g, rx, sy, aw, sh, 4);
      g.fill();
      g.strokeStyle = aReady ? '#d8a8ff' : 'rgba(180,160,210,0.4)';
      g.lineWidth = 1.2;
      g.stroke();
      g.fillStyle = aReady ? '#f8ecff' : '#b8aac8';
      g.textAlign = 'center';
      g.fillText(aTxt, rx + aw * 0.5, sy + sh * 0.5 + 0.5);

      // Combo Badge (top-right, cleanly below Boss HP bar when Boss alive!)
      const combo = num(G.combo, 0);
      if (combo >= 2) {
        const mul = comboMul(combo);
        const cyC = hasBoss ? 58 : 26;
        const cTxt = '🔥 ' + combo + ' COMBO' + (mul > 1 ? ' (x' + mul + ')' : '');
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.font = '900 15px system-ui,sans-serif';
        g.strokeStyle = 'rgba(12,6,22,0.92)';
        g.lineWidth = 3.6;
        g.strokeText(cTxt, W - 14, cyC);
        g.fillStyle = mul >= 10 ? '#ffe45e' : mul >= 5 ? '#e298ff' : mul >= 2 ? '#ff9d42' : '#ffe0a8';
        g.fillText(cTxt, W - 14, cyC);
      }
    }

    // 5. Anime Ultimate Cut-In & Partner Assist Cut-In Banner!
    if (G.assistCutIn && num(G.assistCutIn.t, 0) > 0) {
      drawAssistCutIn(g, G);
    }
    if (G.ultCutIn && num(G.ultCutIn.t, 0) > 0) {
      drawUltCutIn(g, G);
    }

    // 6. General Event Banner (skip overlap if ultCutIn currently occupying mid-screen)
    if (G.banner && num(G.banner.t, 0) > 0 && !(G.ultCutIn && num(G.ultCutIn.t, 0) > 0)) {
      const a = clamp(num(G.banner.t, 0) / 0.25, 0, 1);
      g.save();
      g.globalAlpha = a;
      const by = hasBoss ? 52 : 56;
      g.fillStyle = 'rgba(12,8,24,0.86)';
      g.fillRect(0, by, W, 32);
      g.fillStyle = G.banner.col || '#ffe266';
      g.fillRect(0, by, W, 2.2);
      g.fillRect(0, by + 30, W, 2.2);
      g.fillStyle = '#fff8e2';
      g.font = '900 14.5px system-ui,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(G.banner.txt || ''), W * 0.5, by + 16.5);
      g.restore();
    }

    // 7. Screen Flash
    if (num(G.flash, 0) > 0) {
      g.fillStyle = 'rgba(255,244,212,' + clamp(G.flash * 1.35, 0, 0.85).toFixed(2) + ')';
      g.fillRect(0, 0, W, H);
    }

    g.restore();
  }

  /* ==========================================================================
   * 8. MASTER RENDER ENTRYPOINT — render(g, G)
   * ========================================================================== */
  function render(g, G) {
    if (!g || !G) return;

    const bossGfx = (typeof STCT_BOSS_GFX !== 'undefined' && STCT_BOSS_GFX) ? STCT_BOSS_GFX : null;

    g.save();
    // Screen shake offset
    const sh = num(G.shake, 0);
    if (sh > 0) {
      g.translate((Math.random() - 0.5) * 10 * sh, (Math.random() - 0.5) * 10 * sh);
    }

    // 1. Multi-layer parallax background (screen space)
    drawBg(g, G);

    // 2. World-space gameplay layer
    g.save();
    g.translate(-Math.round(num(G.camX, 0)), 0);

    // Ground & beveled platforms
    drawPlatforms(g, G);

    // Boss & environmental hazards (delegated safely to STCT_BOSS_GFX)
    if (bossGfx && typeof bossGfx.drawHazards === 'function') {
      bossGfx.drawHazards(g, G);
    } else {
      drawHazardsFallback(g, G);
    }

    // Winged power-up capsules & diamond arcade medal pickups
    drawCapsulesAndPickups(g, G);

    // 6 Illustrated animated enemies
    const enemies = Array.isArray(G.enemies) ? G.enemies : [];
    for (let i = 0; i < enemies.length; i++) {
      drawEnemy(g, G, enemies[i]);
    }

    // Boss & Boss Death sequence (delegated safely to STCT_BOSS_GFX)
    if (G.boss && num(G.boss.hp, 0) > 0) {
      if (bossGfx && typeof bossGfx.drawBoss === 'function') {
        bossGfx.drawBoss(g, G, G.boss);
      }
    }
    if (G.bossDeath) {
      if (bossGfx && typeof bossGfx.drawBossDeath === 'function') {
        bossGfx.drawBossDeath(g, G, G.bossDeath);
      } else {
        drawBossDeathFallback(g, G, G.bossDeath);
      }
    }

    // Articulated animated cat hero + Tag-Team Assist partner + Parry Claw Slashes
    drawAssistUnit(g, G);
    drawHero(g, G, G.p);
    drawSlashes(g, G);

    // Ultimate field effects (delegated safely to STCT_BOSS_GFX)
    if (bossGfx && typeof bossGfx.drawUltFx === 'function') {
      bossGfx.drawUltFx(g, G);
    } else {
      drawUltFxFallback(g, G);
    }

    // Player & Enemy Projectiles
    const pBullets = Array.isArray(G.pBullets) ? G.pBullets : [];
    for (let i = 0; i < pBullets.length; i++) {
      drawBullet(g, G, pBullets[i], false);
    }
    const eBullets = Array.isArray(G.eBullets) ? G.eBullets : [];
    for (let i = 0; i < eBullets.length; i++) {
      drawBullet(g, G, eBullets[i], true);
    }

    // Smoke, shells, layered Metal-Slug explosions, shockwave rings, particles & floats
    drawVfx(g, G);

    g.restore();

    // 3. Screen-space HUD, Anime Cut-In, Slow-mo clockwork tint & flash
    drawHud(g, G);

    g.restore();
  }

  return {
    render,
    drawBg,
    drawPlatforms,
    drawHero,
    drawEnemy,
    drawBullet,
    drawVfx,
    drawHud,
  };
})();

if (typeof window !== 'undefined') {
  window.STCT_GFX = STCT_GFX;
}
