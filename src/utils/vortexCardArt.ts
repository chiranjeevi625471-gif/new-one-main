import type {VortexCampaign} from '../data/vortexData';

const W = 1024;
const H = 640;
const M = 30;
const FONT_FAMILY = '"Anybody", system-ui, sans-serif';

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function setFont(
  ctx: CanvasRenderingContext2D,
  weight: number,
  size: number,
  stretch: 'condensed' | 'extra-condensed' | 'normal' = 'condensed',
) {
  // Use CSS font-stretch property on CanvasRenderingContext2D where supported
  const anyCtx = ctx as CanvasRenderingContext2D & {fontStretch?: string};
  if ('fontStretch' in anyCtx) {
    anyCtx.fontStretch = stretch;
  }
  ctx.font = `${weight} ${size}px ${FONT_FAMILY}`;
}

function measureTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  letterSpacingPx: number,
): number {
  if (!text) return 0;
  const base = ctx.measureText(text).width;
  return base + Math.max(0, text.length - 1) * letterSpacingPx;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacingPx: number,
  align: 'left' | 'right' = 'left',
) {
  const totalW = measureTrackedText(ctx, text, letterSpacingPx);
  let cx = align === 'right' ? x - totalW : x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + letterSpacingPx;
  }
}

function fitLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  maxW: number,
  startSize: number,
  weight: number,
  stretch: 'condensed' | 'extra-condensed' | 'normal',
  letterSpacingPct: number,
  minSize = 24,
): number {
  let size = startSize;
  while (size > minSize) {
    setFont(ctx, weight, size, stretch);
    const ls = size * letterSpacingPct;
    const widest = Math.max(...lines.map((l) => measureTrackedText(ctx, l, ls)));
    if (widest <= maxW) break;
    size -= 2;
  }
  return size;
}

/**
 * Brand ring-dot label helper (Section 8):
 * outer circle radius = size * 0.36 in ink colour,
 * inner dot radius = outer * 0.42 in card colour.
 */
function drawBrandLabel(
  ctx: CanvasRenderingContext2D,
  name: string,
  rightX: number,
  centerY: number,
  size: number,
  inkColor: string,
  innerDotColor: string,
) {
  setFont(ctx, 800, size, 'condensed');
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const ls = size * -0.02;
  const textW = measureTrackedText(ctx, name, ls);
  const outerR = size * 0.36;
  const gap = size * 0.28;
  const startX = rightX - textW;
  const dotCx = startX - gap - outerR;

  ctx.fillStyle = inkColor;
  ctx.beginPath();
  ctx.arc(dotCx, centerY - size * 0.03, outerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = innerDotColor;
  ctx.beginPath();
  ctx.arc(dotCx, centerY - size * 0.03, outerR * 0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = inkColor;
  drawTrackedText(ctx, name, startX, centerY, ls, 'left');
}

/**
 * Bespoke studio editorial artwork rendered inside each card's clipped visual window.
 * Crisp, dark-studio lighting, architectural UI / data / cinema graphics tailored
 * to Chiranjeevi C. L's exact Services & Projects.
 */
function drawEditorialVisual(
  ctx: CanvasRenderingContext2D,
  campaign: VortexCampaign,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const {accent, badge, metric, sub} = campaign.artMeta;

  // 1. Deep obsidian cinematic studio backdrop
  const baseGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  baseGrad.addColorStop(0, '#090708');
  baseGrad.addColorStop(0.52, '#130c0e');
  baseGrad.addColorStop(1, '#070506');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(x, y, w, h);

  // 2. Atmospheric studio light bloom tinted by campaign accent
  const glowX = x + w * 0.72;
  const glowY = y + h * (0.28 + campaign.fy * 0.25);
  const rad1 = ctx.createRadialGradient(
    glowX,
    glowY,
    12,
    glowX,
    glowY,
    Math.max(w, h) * 0.75,
  );
  rad1.addColorStop(0, `${accent}78`);
  rad1.addColorStop(0.38, `${campaign.color}36`);
  rad1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad1;
  ctx.fillRect(x, y, w, h);

  // Secondary rim bloom
  const rad2 = ctx.createRadialGradient(
    x + w * 0.16,
    y + h * 0.85,
    10,
    x + w * 0.16,
    y + h * 0.85,
    w * 0.52,
  );
  rad2.addColorStop(0, `${campaign.color}38`);
  rad2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad2;
  ctx.fillRect(x, y, w, h);

  // 3. Subtle technical studio grid
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  const step = 44;
  for (let gx = x + (step - (x % step)); gx < x + w; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y + (step - (y % step)); gy < y + h; gy += step) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // 4. Bespoke visual centerpiece per campaign theme
  const cx = x + w * 0.56;
  const cy = y + h * 0.5;

  switch (campaign.artTheme) {
    case 'fullstack':
    case 'softwarework':
    case 'engstack': {
      // Sleek layered architectural browser / application dashboard frame
      const fw = w * 0.72;
      const fh = h * 0.64;
      const fx = x + w * 0.14;
      const fy = y + h * 0.17;

      // Glass window
      roundedRectPath(ctx, fx, fy, fw, fh, 16);
      ctx.fillStyle = 'rgba(18, 13, 15, 0.84)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Header bar
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(fx + 1, fy + 1, fw - 2, 34);
      for (let d = 0; d < 3; d++) {
        ctx.fillStyle = d === 0 ? accent : 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(fx + 22 + d * 15, fy + 18, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sidebar + metric tiles + code/chart columns
      const bodyY = fy + 48;
      const bodyH = fh - 64;
      roundedRectPath(ctx, fx + 18, bodyY, fw * 0.24, bodyH, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fill();

      for (let r = 0; r < 5; r++) {
        ctx.fillStyle = r === 1 ? accent : 'rgba(255,255,255,0.16)';
        roundedRectPath(
          ctx,
          fx + 30,
          bodyY + 18 + r * 26,
          fw * 0.16 - (r % 2) * 18,
          9,
          4,
        );
        ctx.fill();
      }

      const mainX = fx + fw * 0.28 + 14;
      const mainW = fw * 0.72 - 32;
      // Top KPI cards
      for (let k = 0; k < 3; k++) {
        const kw = (mainW - 20) / 3;
        const kx = mainX + k * (kw + 10);
        roundedRectPath(ctx, kx, bodyY, kw, 62, 10);
        ctx.fillStyle =
          k === 0 ? `${accent}2c` : 'rgba(255,255,255,0.05)';
        ctx.fill();
        ctx.strokeStyle =
          k === 0 ? `${accent}80` : 'rgba(255,255,255,0.09)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.38)';
        roundedRectPath(ctx, kx + 12, bodyY + 14, kw * 0.45, 7, 3);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        roundedRectPath(ctx, kx + 12, bodyY + 32, kw * 0.65, 14, 5);
        ctx.fill();
      }

      // Bottom analytics wave / architecture graph
      const chartY = bodyY + 76;
      const chartH = bodyH - 76;
      roundedRectPath(ctx, mainX, chartY, mainW, chartH, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.stroke();

      ctx.beginPath();
      const pts = 9;
      for (let i = 0; i <= pts; i++) {
        const px = mainX + 16 + ((mainW - 32) * i) / pts;
        const wave =
          Math.sin(i * 0.85 + campaign.id.charCodeAt(1)) * 0.24 +
          0.62 -
          i * 0.045;
        const py = chartY + chartH * Math.max(0.18, Math.min(0.84, wave));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Glow dot on peak
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mainX + mainW - 22, chartY + chartH * 0.28, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'marketing':
    case 'marketingwork':
    case 'growthstack':
    case 'experience': {
      // Dynamic ascending growth trajectories + concentric radar rings
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(cx + w * 0.14, cy, r * Math.min(w, h) * 0.14, 0, Math.PI * 2);
        ctx.strokeStyle =
          r === 2 ? `${accent}66` : 'rgba(255,255,255,0.09)';
        ctx.lineWidth = r === 2 ? 2 : 1;
        ctx.stroke();
      }

      // Diagonal speed-beams
      for (let b = 0; b < 5; b++) {
        ctx.beginPath();
        ctx.moveTo(x + w * 0.06, y + h * (0.86 - b * 0.06));
        ctx.bezierCurveTo(
          x + w * 0.36,
          y + h * (0.76 - b * 0.08),
          x + w * 0.62,
          y + h * (0.48 - b * 0.06),
          x + w * 0.94,
          y + h * (0.16 + b * 0.04),
        );
        ctx.strokeStyle =
          b === 2 ? accent : `rgba(255,255,255,${0.08 + b * 0.04})`;
        ctx.lineWidth = b === 2 ? 4 : 1.5;
        ctx.stroke();
      }

      // Vertical performance bars
      const bars = 10;
      const barBaseY = y + h * 0.78;
      const barSpan = w * 0.56;
      const barStartX = x + w * 0.32;
      for (let i = 0; i < bars; i++) {
        const bw = (barSpan / bars) * 0.54;
        const bh = h * (0.14 + (i / bars) * 0.42 + ((i * 7) % 3) * 0.04);
        const bx = barStartX + (barSpan / bars) * i;
        roundedRectPath(ctx, bx, barBaseY - bh, bw, bh, 5);
        const bg = ctx.createLinearGradient(bx, barBaseY - bh, bx, barBaseY);
        bg.addColorStop(0, i >= 7 ? accent : 'rgba(255,255,255,0.42)');
        bg.addColorStop(1, 'rgba(255,255,255,0.04)');
        ctx.fillStyle = bg;
        ctx.fill();
      }
      break;
    }

    case 'video':
    case 'videowork':
    case 'whyme': {
      // Cinema frame viewfinder + multi-track NLE timeline + audio waveform
      const vfX = x + w * 0.1;
      const vfY = y + h * 0.14;
      const vfW = w * 0.8;
      const vfH = h * 0.44;
      roundedRectPath(ctx, vfX, vfY, vfW, vfH, 14);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Viewfinder corner brackets
      const br = 22;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      const corners = [
        [vfX + 14, vfY + 14, 1, 1],
        [vfX + vfW - 14, vfY + 14, -1, 1],
        [vfX + 14, vfY + vfH - 14, 1, -1],
        [vfX + vfW - 14, vfY + vfH - 14, -1, -1],
      ];
      for (const [px, py, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(px, py + dy * br);
        ctx.lineTo(px, py);
        ctx.lineTo(px + dx * br, py);
        ctx.stroke();
      }

      // Kinetic motion arcs inside viewfinder
      for (let a = 0; a < 4; a++) {
        ctx.beginPath();
        ctx.ellipse(
          vfX + vfW * 0.5,
          vfY + vfH * 0.5,
          vfW * (0.14 + a * 0.08),
          vfH * (0.2 + a * 0.07),
          -0.28 + a * 0.16,
          0,
          Math.PI * 2,
        );
        ctx.strokeStyle = a === 1 ? accent : 'rgba(255,255,255,0.16)';
        ctx.lineWidth = a === 1 ? 3 : 1.5;
        ctx.stroke();
      }

      // Play reticle
      ctx.beginPath();
      ctx.arc(vfX + vfW * 0.5, vfY + vfH * 0.5, 28, 0, Math.PI * 2);
      ctx.fillStyle = `${accent}cc`;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(vfX + vfW * 0.5 - 7, vfY + vfH * 0.5 - 11);
      ctx.lineTo(vfX + vfW * 0.5 + 12, vfY + vfH * 0.5);
      ctx.lineTo(vfX + vfW * 0.5 - 7, vfY + vfH * 0.5 + 11);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Multi-track timeline clips
      const tlY = vfY + vfH + 22;
      const tracks = [
        [0.0, 0.34, accent],
        [0.36, 0.28, 'rgba(255,255,255,0.22)'],
        [0.66, 0.34, `${accent}aa`],
      ] as const;
      for (const [s, len, col] of tracks) {
        roundedRectPath(ctx, vfX + vfW * s, tlY, vfW * len, 22, 6);
        ctx.fillStyle = col;
        ctx.fill();
      }
      // Audio waveform bars
      const waveY = tlY + 46;
      const waveCount = 54;
      for (let i = 0; i < waveCount; i++) {
        const amp =
          6 +
          Math.abs(Math.sin(i * 0.45) * Math.cos(i * 0.19)) * 28;
        const wx = vfX + (vfW * i) / waveCount;
        ctx.fillStyle = i < 32 ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.2)';
        ctx.fillRect(wx, waveY - amp / 2, 4, amp);
      }

      // Playhead line
      const phX = vfX + vfW * 0.59;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(phX, tlY - 10);
      ctx.lineTo(phX, waveY + 20);
      ctx.stroke();
      break;
    }

    case 'about':
    case 'mission':
    case 'design':
    case 'designwork': {
      // Sculptural layered editorial cards + topographic / poster geometry
      const cards = [
        {ox: -0.18, oy: 0.04, rot: -0.09, fill: 'rgba(255,255,255,0.06)'},
        {ox: 0.04, oy: -0.02, rot: 0.03, fill: 'rgba(20,14,15,0.86)'},
        {ox: 0.22, oy: 0.07, rot: 0.11, fill: `${accent}30`},
      ];
      for (const c of cards) {
        ctx.save();
        ctx.translate(cx + w * c.ox, cy + h * c.oy);
        ctx.rotate(c.rot);
        const cw = w * 0.34;
        const ch = h * 0.58;
        roundedRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 18);
        ctx.fillStyle = c.fill;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Inner compositional shapes
        ctx.beginPath();
        ctx.arc(0, -ch * 0.1, cw * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        roundedRectPath(ctx, -cw * 0.34, ch * 0.2, cw * 0.68, 10, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        roundedRectPath(ctx, -cw * 0.34, ch * 0.3, cw * 0.44, 8, 4);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
  }

  // 5. Crisp studio metadata badge inside visual window (top-left of visual)
  if (campaign.layout !== 'full') {
    const padX = 24;
    const padY = 24;
    setFont(ctx, 700, 14, 'normal');
    const bw = ctx.measureText(badge).width + 26;
    roundedRectPath(ctx, x + padX, y + padY, bw, 30, 15);
    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(badge, x + padX + 13, y + padY + 15);

    // Bottom-right subtle studio telemetry line
    setFont(ctx, 700, 18, 'condensed');
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(metric, x + w - 24, y + h - 38);

    setFont(ctx, 500, 12, 'normal');
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText(sub, x + w - 24, y + h - 20);
  } else {
    // For 'full' layout, place subtle telemetry badge at top-left (away from top-right brand pill & bottom-left headline)
    const padX = 44;
    const padY = 44;
    setFont(ctx, 700, 14, 'normal');
    const bw = ctx.measureText(badge).width + 28;
    roundedRectPath(ctx, x + padX, y + padY, bw, 32, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(badge, x + padX + 14, y + padY + 16);
  }

  ctx.restore();
}

export function renderCardCanvas(
  canvas: HTMLCanvasElement,
  campaign: VortexCampaign,
) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background = campaign colour
  ctx.fillStyle = campaign.color;
  ctx.fillRect(0, 0, W, H);

  if (campaign.layout === 'band') {
    // Photo in rounded rect (radius 20) from (30, 168) to bottom/right margins
    const rx = M;
    const ry = 168;
    const rw = W - M * 2;
    const rh = H - ry - M;
    ctx.save();
    roundedRectPath(ctx, rx, ry, rw, rh, 20);
    ctx.clip();
    drawEditorialVisual(ctx, campaign, rx, ry, rw, rh);
    ctx.restore();

    // Headline centred vertically in top 168px band, left 42px, maxW 640
    const lines = campaign.headline;
    const size = fitLines(ctx, lines, 640, 70, 800, 'condensed', -0.025);
    setFont(ctx, 800, size, 'condensed');
    const ls = size * -0.025;
    const lh = size * 0.94;
    const totalH = lh * lines.length;
    const startY = (168 - totalH) / 2 + size * 0.5;
    ctx.fillStyle = campaign.ink;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => {
      drawTrackedText(ctx, line, 42, startY + idx * lh, ls, 'left');
    });

    // Brand pill right-aligned at (1024 - 40, 64), size 38
    drawBrandLabel(
      ctx,
      campaign.brand,
      W - 40,
      64,
      38,
      campaign.ink,
      campaign.color,
    );
  } else if (campaign.layout === 'side') {
    // Photo fills x 250 -> right margin, full height inside margins (radius 20)
    const rx = 250;
    const ry = M;
    const rw = W - rx - M;
    const rh = H - M * 2;
    ctx.save();
    roundedRectPath(ctx, rx, ry, rw, rh, 20);
    ctx.clip();
    drawEditorialVisual(ctx, campaign, rx, ry, rw, rh);
    ctx.restore();

    // Headline upper-case, weight 900, extra-condensed, start 116px, rotated -90deg
    // running up the left strip from (38, 606), line-height 0.88
    const lines = campaign.headline.map((l) => l.toUpperCase());
    const maxStripLen = H - M * 2 - 12;
    const size = fitLines(
      ctx,
      lines,
      maxStripLen,
      116,
      900,
      'extra-condensed',
      -0.02,
      44,
    );
    ctx.save();
    ctx.translate(38, 606);
    ctx.rotate(-Math.PI / 2);
    setFont(ctx, 900, size, 'extra-condensed');
    const ls = size * -0.02;
    const lh = size * 0.88;
    ctx.fillStyle = campaign.ink;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => {
      drawTrackedText(ctx, line, 0, idx * lh, ls, 'left');
    });
    ctx.restore();

    // Pill: white text at (1024 - 56, 74), size 32
    drawBrandLabel(
      ctx,
      campaign.brand,
      W - 56,
      74,
      32,
      '#FFFFFF',
      campaign.color,
    );
  } else {
    // 'full' layout: photo fills card inside 18px (radius 22), gradient from 38% to bottom
    const pad = 18;
    const rx = pad;
    const ry = pad;
    const rw = W - pad * 2;
    const rh = H - pad * 2;
    ctx.save();
    roundedRectPath(ctx, rx, ry, rw, rh, 22);
    ctx.clip();
    drawEditorialVisual(ctx, campaign, rx, ry, rw, rh);

    const grad = ctx.createLinearGradient(0, ry + rh * 0.38, 0, ry + rh);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = grad;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.restore();

    // White headline bottom-left at x 58, last baseline 62px above bottom
    const lines = campaign.headline;
    const size = fitLines(ctx, lines, W - 120, 76, 800, 'condensed', -0.03);
    setFont(ctx, 800, size, 'condensed');
    const ls = size * -0.03;
    const lh = size * 0.92;
    const lastBaseline = H - 62;
    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => {
      const yPos = lastBaseline - (lines.length - 1 - idx) * lh;
      drawTrackedText(ctx, line, 58, yPos, ls, 'left');
    });

    // Solid pill in campaign colour (54px tall, radius 27, width = name + 70) at top right (top 40)
    const pillSize = 30;
    setFont(ctx, 800, pillSize, 'condensed');
    const pillTextW = measureTrackedText(ctx, campaign.brand, pillSize * -0.02);
    const pillW = pillTextW + 70;
    const pillH = 54;
    const pillX = W - 40 - pillW;
    const pillY = 40;
    roundedRectPath(ctx, pillX, pillY, pillW, pillH, 27);
    ctx.fillStyle = campaign.color;
    ctx.fill();

    drawBrandLabel(
      ctx,
      campaign.brand,
      pillX + pillW - 22,
      pillY + pillH / 2 + 1,
      pillSize,
      campaign.ink,
      campaign.color,
    );
  }
}
