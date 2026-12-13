import * as THREE from 'three';

export interface ProceduralTextureSet {
  metalBump: THREE.CanvasTexture;
  surfaceGrain: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  gamingRug: THREE.CanvasTexture;
  monitorCoding: THREE.CanvasTexture;
  monitorGaming: THREE.CanvasTexture;
  verticalMonitor: THREE.CanvasTexture;
  sideMonitor: THREE.CanvasTexture;
  nightWindow: THREE.CanvasTexture;
  wallPoster: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Tileable brushed anodized metal bump texture (linear)
  const metalCanvas = makeCanvas(256, 256);
  const mCtx = metalCanvas.getContext('2d')!;
  mCtx.fillStyle = '#808080';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const streak = 114 + Math.floor(Math.sin(y * 1.7) * 10 + ((y * 37) % 19));
    mCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    mCtx.fillRect(0, y, 256, 1);
  }
  const metalBump = new THREE.CanvasTexture(metalCanvas);
  metalBump.colorSpace = THREE.NoColorSpace;
  metalBump.wrapS = THREE.RepeatWrapping;
  metalBump.wrapT = THREE.RepeatWrapping;
  metalBump.repeat.set(3, 3);
  metalBump.anisotropy = maxAnisotropy;

  // 2. Tileable micro-grain bump texture (linear)
  const grainCanvas = makeCanvas(256, 256);
  const gCtx = grainCanvas.getContext('2d')!;
  gCtx.fillStyle = '#7c7c7c';
  gCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.08) * 14;
    const tone = Math.max(82, Math.min(165, Math.round(122 + wave + ((y * 53) % 17) - 8)));
    gCtx.fillStyle = `rgb(${tone},${tone},${tone})`;
    gCtx.fillRect(0, y, 256, 2);
  }
  const surfaceGrain = new THREE.CanvasTexture(grainCanvas);
  surfaceGrain.colorSpace = THREE.NoColorSpace;
  surfaceGrain.wrapS = THREE.RepeatWrapping;
  surfaceGrain.wrapT = THREE.RepeatWrapping;
  surfaceGrain.repeat.set(4, 2);
  surfaceGrain.anisotropy = maxAnisotropy;

  // 3. Dark espresso architectural hardwood plank floor (SRGBColorSpace)
  const floorCanvas = makeCanvas(512, 512);
  const fCtx = floorCanvas.getContext('2d')!;
  fCtx.fillStyle = '#241e1b';
  fCtx.fillRect(0, 0, 512, 512);
  const plankRows = 8;
  const plankH = 512 / plankRows;
  for (let r = 0; r < plankRows; r++) {
    const offset = (r % 2) * 128;
    for (let c = -1; c < 3; c++) {
      const px = c * 256 + offset;
      const py = r * plankH;
      const shade = ((r * 13 + (c + 2) * 29) % 18) - 9;
      fCtx.fillStyle = `rgb(${42 + shade}, ${34 + Math.round(shade * 0.8)}, ${30 + Math.round(shade * 0.7)})`;
      fCtx.fillRect(px + 2, py + 2, 252, plankH - 4);
      fCtx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let g = 0; g < 5; g++) {
        fCtx.fillRect(px + 6, py + 8 + g * 11, 244, 1.5);
      }
    }
    fCtx.fillStyle = '#120f0d';
    fCtx.fillRect(0, r * plankH, 512, 2);
  }
  const woodFloor = new THREE.CanvasTexture(floorCanvas);
  woodFloor.colorSpace = THREE.SRGBColorSpace;
  woodFloor.wrapS = THREE.RepeatWrapping;
  woodFloor.wrapT = THREE.RepeatWrapping;
  woodFloor.repeat.set(3, 3);
  woodFloor.anisotropy = maxAnisotropy;

  // 4. Cozy geometric cyber-minimalist woven gaming rug (SRGBColorSpace)
  const rugCanvas = makeCanvas(512, 512);
  const rCtx = rugCanvas.getContext('2d')!;
  rCtx.fillStyle = '#1c1f2e';
  rCtx.fillRect(0, 0, 512, 512);
  rCtx.strokeStyle = '#3b82f6';
  rCtx.lineWidth = 8;
  rCtx.strokeRect(22, 22, 468, 468);
  rCtx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  rCtx.lineWidth = 3;
  rCtx.strokeRect(46, 46, 420, 420);
  rCtx.strokeStyle = 'rgba(96, 165, 250, 0.18)';
  rCtx.lineWidth = 2;
  for (let y = 76; y < 440; y += 36) {
    rCtx.beginPath();
    for (let x = 64; x <= 448; x += 48) {
      const py = y + ((x / 48) % 2 === 0 ? -10 : 10);
      if (x === 64) rCtx.moveTo(x, py);
      else rCtx.lineTo(x, py);
    }
    rCtx.stroke();
  }
  const gamingRug = new THREE.CanvasTexture(rugCanvas);
  gamingRug.colorSpace = THREE.SRGBColorSpace;
  gamingRug.anisotropy = maxAnisotropy;

  // 5. Primary Monitor — CODING MODE (IDE + Live System Telemetry)
  const codeCanvas = makeCanvas(1024, 512);
  const sCtx = codeCanvas.getContext('2d')!;
  sCtx.fillStyle = '#090d16';
  sCtx.fillRect(0, 0, 1024, 512);
  sCtx.fillStyle = '#111827';
  sCtx.fillRect(0, 0, 1024, 42);
  sCtx.fillStyle = '#94a3b8';
  sCtx.font = '600 15px monospace';
  sCtx.fillText('zakiatha@jogja-rig ~/github.com/zakiatha/zakiatha-store', 26, 27);
  sCtx.fillStyle = '#38bdf8';
  sCtx.fillText('GITHUB LIVE · 13 REPOS · 9 VERCEL', 682, 27);

  const codeLines: { indent: number; segments: [string, string][] }[] = [
    { indent: 0, segments: [['export ', '#60a5fa'], ['async function ', '#c084fc'], ['syncGitHubProfile', '#f8fafc'], ['(user = "zakiatha") {', '#94a3b8']] },
    { indent: 1, segments: [['const ', '#60a5fa'], ['repos = ', '#e2e8f0'], ['await ', '#c084fc'], ['fetchRepos("github.com/zakiatha");', '#38bdf8']] },
    { indent: 1, segments: [['const ', '#60a5fa'], ['liveApps = ', '#e2e8f0'], ['repos.filter(r => r.vercelUrl);', '#34d399']] },
    { indent: 1, segments: [['return ', '#c084fc'], ['{ total: ', '#94a3b8'], ['13', '#fde047'], [', live: ', '#94a3b8'], ['liveApps.length', '#34d399'], [' };', '#94a3b8']] },
    { indent: 0, segments: [['}', '#94a3b8']] },
    { indent: 0, segments: [['', '#94a3b8']] },
    { indent: 0, segments: [['const ', '#60a5fa'], ['GITHUB_ZAKIATHA = {', '#f8fafc']] },
    { indent: 1, segments: [['url: ', '#94a3b8'], ['"https://github.com/zakiatha"', '#fde047'], [',', '#94a3b8']] },
    { indent: 1, segments: [['featured: ', '#94a3b8'], ['["zakiatha-store", "MONETA", "RAB-FATIKHA"]', '#38bdf8'], [',', '#94a3b8']] },
    { indent: 1, segments: [['stack: ', '#94a3b8'], ['["JS/TS", "Rust", "Python", "Supabase"]', '#f472b6'], [',', '#94a3b8']] },
    { indent: 1, segments: [['location: ', '#94a3b8'], ['"Yogyakarta, ID"', '#34d399']] },
    { indent: 0, segments: [['};', '#94a3b8']] },
  ];
  sCtx.font = '400 16px monospace';
  codeLines.forEach((line, idx) => {
    const y = 84 + idx * 31;
    sCtx.fillStyle = '#334155';
    sCtx.fillText(String(idx + 1).padStart(2, '0'), 22, y);
    let cx = 62 + line.indent * 22;
    line.segments.forEach(([txt, color]) => {
      sCtx.fillStyle = color;
      sCtx.fillText(txt, cx, y);
      cx += sCtx.measureText(txt).width;
    });
  });

  sCtx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  sCtx.lineWidth = 2;
  sCtx.strokeRect(610, 68, 384, 195);
  sCtx.strokeRect(610, 284, 384, 190);
  sCtx.fillStyle = '#94a3b8';
  sCtx.font = '600 13px monospace';
  sCtx.fillText('LIVE CLUSTER THROUGHPUT', 630, 96);
  sCtx.beginPath();
  for (let i = 0; i <= 34; i++) {
    const px = 630 + i * 10;
    const py = 198 - Math.sin(i * 0.42) * 32 - Math.cos(i * 0.2) * 20;
    if (i === 0) sCtx.moveTo(px, py);
    else sCtx.lineTo(px, py);
  }
  sCtx.strokeStyle = '#38bdf8';
  sCtx.lineWidth = 3;
  sCtx.stroke();

  sCtx.fillStyle = '#94a3b8';
  sCtx.fillText('BUILD PIPELINE · ALL GREEN', 630, 314);
  const bars = [0.88, 0.94, 0.72, 0.98, 0.85, 0.91, 0.96];
  bars.forEach((v, i) => {
    const bx = 636 + i * 48;
    const bh = Math.round(v * 110);
    sCtx.fillStyle = i % 2 === 0 ? '#3b82f6' : '#10b981';
    sCtx.fillRect(bx, 448 - bh, 28, bh);
  });

  const monitorCoding = new THREE.CanvasTexture(codeCanvas);
  monitorCoding.colorSpace = THREE.SRGBColorSpace;
  monitorCoding.anisotropy = maxAnisotropy;

  // 6. Primary Monitor — GAMING MODE (Cyber Arena 240 FPS HUD)
  const gameCanvas = makeCanvas(1024, 512);
  const gmCtx = gameCanvas.getContext('2d')!;
  const bgGrad = gmCtx.createLinearGradient(0, 0, 0, 512);
  bgGrad.addColorStop(0, '#0f0728');
  bgGrad.addColorStop(0.52, '#2d1054');
  bgGrad.addColorStop(0.54, '#090914');
  bgGrad.addColorStop(1, '#120829');
  gmCtx.fillStyle = bgGrad;
  gmCtx.fillRect(0, 0, 1024, 512);

  const sunGrad = gmCtx.createLinearGradient(512, 70, 512, 260);
  sunGrad.addColorStop(0, '#fde047');
  sunGrad.addColorStop(0.55, '#fb7185');
  sunGrad.addColorStop(1, '#c026d3');
  gmCtx.beginPath();
  gmCtx.arc(512, 185, 86, 0, Math.PI * 2);
  gmCtx.fillStyle = sunGrad;
  gmCtx.fill();

  gmCtx.strokeStyle = 'rgba(236, 72, 153, 0.65)';
  gmCtx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    gmCtx.beginPath();
    gmCtx.moveTo(512 + i * 26, 270);
    gmCtx.lineTo(512 + i * 165, 512);
    gmCtx.stroke();
  }
  for (let y = 285; y < 512; y += 28) {
    gmCtx.beginPath();
    gmCtx.moveTo(0, y);
    gmCtx.lineTo(1024, y);
    gmCtx.stroke();
  }

  gmCtx.strokeStyle = '#38bdf8';
  gmCtx.lineWidth = 3;
  gmCtx.beginPath();
  gmCtx.arc(512, 256, 36, 0, Math.PI * 2);
  gmCtx.stroke();
  gmCtx.beginPath();
  gmCtx.moveTo(462, 256);
  gmCtx.lineTo(494, 256);
  gmCtx.moveTo(530, 256);
  gmCtx.lineTo(562, 256);
  gmCtx.moveTo(512, 206);
  gmCtx.lineTo(512, 238);
  gmCtx.moveTo(512, 274);
  gmCtx.lineTo(512, 306);
  gmCtx.stroke();

  gmCtx.fillStyle = 'rgba(9, 9, 20, 0.72)';
  gmCtx.fillRect(24, 20, 230, 48);
  gmCtx.fillRect(760, 20, 240, 48);
  gmCtx.fillRect(24, 434, 290, 56);
  gmCtx.fillRect(710, 434, 290, 56);

  gmCtx.fillStyle = '#34d399';
  gmCtx.font = '700 20px monospace';
  gmCtx.fillText('240 FPS · 14ms', 40, 51);
  gmCtx.fillStyle = '#f472b6';
  gmCtx.fillText('RANKED · MATCH 12-9', 776, 51);
  gmCtx.fillStyle = '#38bdf8';
  gmCtx.fillText('SHIELD 100%', 40, 468);
  gmCtx.fillStyle = '#fde047';
  gmCtx.fillText('HYPER-BEAM  30/120', 730, 468);

  const monitorGaming = new THREE.CanvasTexture(gameCanvas);
  monitorGaming.colorSpace = THREE.SRGBColorSpace;
  monitorGaming.anisotropy = maxAnisotropy;

  // 7. Left Vertical Portrait Monitor (Terminal + Git Graph + Containers)
  const vertCanvas = makeCanvas(512, 1024);
  const vCtx = vertCanvas.getContext('2d')!;
  vCtx.fillStyle = '#080c14';
  vCtx.fillRect(0, 0, 512, 1024);
  vCtx.fillStyle = '#111827';
  vCtx.fillRect(0, 0, 512, 54);
  vCtx.fillStyle = '#34d399';
  vCtx.font = '700 20px monospace';
  vCtx.fillText('$ zsh — docker & git', 24, 34);

  const logs: [string, string][] = [
    ['[OK] postgres-primary    healthy', '#34d399'],
    ['[OK] redis-stream        healthy', '#34d399'],
    ['[OK] api-gateway-go      port:8080', '#38bdf8'],
    ['[OK] worker-settlement   4 pods', '#38bdf8'],
    ['', '#94a3b8'],
    ['* 9f4e2a (HEAD -> main) feat: 3d room', '#f472b6'],
    ['* 7c1b0d perf: zero-alloc loop', '#60a5fa'],
    ['* 4a8d91 test: 16/16 passing', '#34d399'],
    ['* 2e6f14 chore: tune PBR lights', '#cbd5e1'],
    ['', '#94a3b8'],
    ['CPU: 34%  ||||||||......', '#38bdf8'],
    ['GPU: 48%  |||||||||||...', '#ec4899'],
    ['RAM: 14.2 / 64 GB DDR5', '#a78bfa'],
    ['TEMP: 54°C LIQUID COOLED', '#34d399'],
  ];
  vCtx.font = '500 20px monospace';
  logs.forEach(([line, color], i) => {
    vCtx.fillStyle = color;
    vCtx.fillText(line, 24, 108 + i * 44);
  });
  vCtx.fillStyle = '#94a3b8';
  vCtx.fillText('GITHUB COMMITS (2026)', 24, 765);
  const heatColors = ['#1e293b', '#1d4ed8', '#3b82f6', '#38bdf8', '#34d399'];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const idx = (row * 7 + col * 5) % heatColors.length;
      vCtx.fillStyle = heatColors[idx];
      vCtx.fillRect(24 + col * 33, 792 + row * 34, 24, 24);
    }
  }
  const verticalMonitor = new THREE.CanvasTexture(vertCanvas);
  verticalMonitor.colorSpace = THREE.SRGBColorSpace;
  verticalMonitor.anisotropy = maxAnisotropy;

  // 8. Right Side Monitor (Lo-Fi Music Player & Equalizer + Squad Chat)
  const sideCanvas = makeCanvas(512, 512);
  const sdCtx = sideCanvas.getContext('2d')!;
  sdCtx.fillStyle = '#0c0a16';
  sdCtx.fillRect(0, 0, 512, 512);
  sdCtx.fillStyle = '#19142b';
  sdCtx.fillRect(24, 24, 464, 210);
  const artGrad = sdCtx.createLinearGradient(44, 44, 184, 184);
  artGrad.addColorStop(0, '#ec4899');
  artGrad.addColorStop(1, '#3b82f6');
  sdCtx.fillStyle = artGrad;
  sdCtx.fillRect(44, 44, 140, 140);
  sdCtx.fillStyle = '#f8fafc';
  sdCtx.font = '700 22px sans-serif';
  sdCtx.fillText('Midnight Lo-Fi', 206, 88);
  sdCtx.fillStyle = '#a78bfa';
  sdCtx.font = '500 17px monospace';
  sdCtx.fillText('Jogja Night Lo-Fi', 206, 122);
  sdCtx.fillStyle = '#38bdf8';
  sdCtx.fillRect(206, 154, 195, 8);
  sdCtx.fillStyle = '#334155';
  sdCtx.fillRect(401, 154, 65, 8);

  const eqHeights = [42, 92, 130, 74, 148, 110, 62, 135, 98, 56, 122, 80];
  eqHeights.forEach((h, i) => {
    sdCtx.fillStyle = i % 2 === 0 ? '#ec4899' : '#38bdf8';
    sdCtx.fillRect(36 + i * 37, 468 - h, 24, h);
  });
  sdCtx.fillStyle = '#94a3b8';
  sdCtx.font = '600 16px monospace';
  sdCtx.fillText('SQUAD VOICE · 3 ONLINE', 36, 288);
  const sideMonitor = new THREE.CanvasTexture(sideCanvas);
  sideMonitor.colorSpace = THREE.SRGBColorSpace;
  sideMonitor.anisotropy = maxAnisotropy;

  // 9. Night City Skyline Window Texture (SRGBColorSpace)
  const winCanvas = makeCanvas(512, 512);
  const wCtx = winCanvas.getContext('2d')!;
  const skyGrad = wCtx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, '#070b1e');
  skyGrad.addColorStop(0.65, '#131d42');
  skyGrad.addColorStop(1, '#271a4a');
  wCtx.fillStyle = skyGrad;
  wCtx.fillRect(0, 0, 512, 512);

  wCtx.fillStyle = '#e0f2fe';
  wCtx.beginPath();
  wCtx.arc(395, 95, 28, 0, Math.PI * 2);
  wCtx.fill();
  wCtx.fillStyle = '#0c1330';
  wCtx.beginPath();
  wCtx.arc(406, 88, 25, 0, Math.PI * 2);
  wCtx.fill();

  for (let i = 0; i < 36; i++) {
    wCtx.fillStyle = 'rgba(224, 242, 254, 0.7)';
    wCtx.fillRect((i * 89) % 490 + 10, (i * 53) % 210 + 15, 2, 2);
  }

  const buildings = [
    { x: 10, w: 72, h: 245, color: '#0c1124' },
    { x: 90, w: 88, h: 310, color: '#0f1630' },
    { x: 186, w: 68, h: 215, color: '#0b1022' },
    { x: 262, w: 96, h: 345, color: '#111938' },
    { x: 366, w: 66, h: 260, color: '#0d1329' },
    { x: 438, w: 66, h: 295, color: '#0a0f20' },
  ];
  buildings.forEach((b, bi) => {
    wCtx.fillStyle = b.color;
    wCtx.fillRect(b.x, 512 - b.h, b.w, b.h);
    for (let wy = 512 - b.h + 18; wy < 495; wy += 24) {
      for (let wx = b.x + 12; wx < b.x + b.w - 14; wx += 18) {
        if ((wx + wy + bi * 17) % 3 !== 0) {
          wCtx.fillStyle =
            (wx + wy) % 5 === 0
              ? '#38bdf8'
              : (wx + bi) % 4 === 0
                ? '#f472b6'
                : '#fde68a';
          wCtx.fillRect(wx, wy, 8, 12);
        }
      }
    }
  });
  const nightWindow = new THREE.CanvasTexture(winCanvas);
  nightWindow.colorSpace = THREE.SRGBColorSpace;
  nightWindow.anisotropy = maxAnisotropy;

  // 10. Framed Wall Poster (Minimalist Cyber-Architecture Graphic)
  const posterCanvas = makeCanvas(512, 512);
  const pCtx = posterCanvas.getContext('2d')!;
  pCtx.fillStyle = '#0e101c';
  pCtx.fillRect(0, 0, 512, 512);
  pCtx.strokeStyle = '#3b82f6';
  pCtx.lineWidth = 6;
  pCtx.strokeRect(26, 26, 460, 460);
  const ringGrad = pCtx.createLinearGradient(110, 110, 400, 400);
  ringGrad.addColorStop(0, '#38bdf8');
  ringGrad.addColorStop(1, '#ec4899');
  pCtx.strokeStyle = ringGrad;
  pCtx.lineWidth = 10;
  pCtx.beginPath();
  pCtx.arc(256, 224, 115, 0, Math.PI * 2);
  pCtx.stroke();
  pCtx.beginPath();
  pCtx.moveTo(156, 280);
  pCtx.lineTo(256, 118);
  pCtx.lineTo(356, 280);
  pCtx.closePath();
  pCtx.stroke();
  pCtx.fillStyle = '#f8fafc';
  pCtx.font = '700 32px monospace';
  pCtx.fillText('CODE // PLAY', 142, 412);
  pCtx.fillStyle = '#60a5fa';
  pCtx.font = '600 18px monospace';
  pCtx.fillText('JOGJA STUDIO · ZAKI', 142, 448);
  const wallPoster = new THREE.CanvasTexture(posterCanvas);
  wallPoster.colorSpace = THREE.SRGBColorSpace;
  wallPoster.anisotropy = maxAnisotropy;

  // 11. Soft radial contact shadow texture
  const shadowCanvas = makeCanvas(256, 256);
  const shCtx = shadowCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  return {
    metalBump,
    surfaceGrain,
    woodFloor,
    gamingRug,
    monitorCoding,
    monitorGaming,
    verticalMonitor,
    sideMonitor,
    nightWindow,
    wallPoster,
    contactShadow,
    dispose: () => {
      metalBump.dispose();
      surfaceGrain.dispose();
      woodFloor.dispose();
      gamingRug.dispose();
      monitorCoding.dispose();
      monitorGaming.dispose();
      verticalMonitor.dispose();
      sideMonitor.dispose();
      nightWindow.dispose();
      wallPoster.dispose();
      contactShadow.dispose();
    },
  };
}
