function roundedBlob(ctx, pts) {
  const n = pts.length;
  const mid = (p, q) => [(p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5];
  ctx.beginPath();
  const start = mid(pts[n - 1], pts[0]);
  ctx.moveTo(start[0], start[1]);
  for (let i = 0; i < n; i++) {
    const q = mid(pts[i], pts[(i + 1) % n]);
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]);
  }
  ctx.closePath();
}

/**
 * Dessine Le Général : même espèce gélatineuse que Slime (vert militaire),
 * silhouette légèrement plus haute et imposante, sans anatomie humaine.
 */
export function drawGeneralPortrait(ctx, width, height, tick, options = {}) {
  const expression = options.expression || 'serious';
  const speaking = !!options.speaking;
  const facing = options.facing === -1 ? -1 : 1;

  ctx.clearRect(0, 0, width, height);
  ctx.save();

  const scale = Math.min(width / 220, height / 210);
  const cx = width * 0.5;
  const baseY = height * 0.9;
  const breathe = Math.sin(tick * 0.065) * 0.025;
  const talkPulse = speaking ? Math.abs(Math.sin(tick * 0.28)) * 0.05 : 0;
  const sx = 1 + breathe - talkPulse * 0.55;
  const sy = 1 - breathe + talkPulse;

  ctx.translate(cx, baseY);
  ctx.scale(scale * facing, scale);

  // Ombre au sol sur le caillebotis
  ctx.fillStyle = 'rgba(10, 22, 16, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 72, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(sx, sy);

  // Silhouette blob plus large et plus haute que Slime
  const wobble = Math.sin(tick * 0.05) * 2.2;
  const bodyPts = [
    [-64, -4],
    [-70, -40],
    [-60, -90 + wobble * 0.4],
    [-34, -124],
    [0, -132 - wobble * 0.4],
    [36, -124],
    [60, -88 - wobble * 0.3],
    [70, -40],
    [64, -4],
    [32, 2],
    [0, 3],
    [-32, 2]
  ];

  const bodyGrad = ctx.createLinearGradient(-15, -135, 10, 4);
  bodyGrad.addColorStop(0, '#9cf07c');
  bodyGrad.addColorStop(0.32, '#5cc758');
  bodyGrad.addColorStop(0.75, '#2f8a3c');
  bodyGrad.addColorStop(1, '#1d5d2b');

  roundedBlob(ctx, bodyPts);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Reflets internes gélatineux & contour BD
  ctx.save();
  ctx.clip();

  // Halo supérieur droit
  ctx.fillStyle = 'rgba(218, 255, 198, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-26, -98, 22, 10, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(235, 255, 224, 0.48)';
  ctx.beginPath();
  ctx.ellipse(-42, -76, 7, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Noyau sombre et micro-bulles biologiques
  ctx.fillStyle = 'rgba(24, 72, 34, 0.25)';
  ctx.beginPath();
  ctx.ellipse(28, -28, 26, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(182, 255, 156, 0.32)';
  ctx.beginPath();
  ctx.arc(38, -74, 5, 0, Math.PI * 2);
  ctx.arc(-44, -30, 4.2, 0, Math.PI * 2);
  ctx.arc(20, -104, 3.3, 0, Math.PI * 2);
  ctx.fill();

  // Bandeau d'épaule / sangle militaire intégrée à la membrane
  ctx.fillStyle = '#3b4a2f';
  ctx.strokeStyle = '#182414';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-74, -22);
  ctx.quadraticCurveTo(0, -10, 74, -26);
  ctx.lineTo(74, -8);
  ctx.quadraticCurveTo(0, 6, -74, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chevrons de grade sur le côté droit (côté poitrine)
  ctx.strokeStyle = '#e8c96b';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const yy = -34 - i * 8;
    ctx.beginPath();
    ctx.moveTo(22, yy + 4);
    ctx.lineTo(31, yy - 1);
    ctx.lineTo(40, yy + 4);
    ctx.stroke();
  }

  // Petite cicatrice biologique sur le front gauche
  ctx.strokeStyle = '#1d5426';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-36, -102);
  ctx.lineTo(-27, -86);
  ctx.stroke();
  ctx.strokeStyle = '#b9f59d';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-35, -102);
  ctx.lineTo(-26, -86);
  ctx.stroke();

  ctx.restore();

  // Contour encré épais BD
  roundedBlob(ctx, bodyPts);
  ctx.strokeStyle = '#132e1a';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Visière / képi tactique posé de travers façon slime-officier (silhouetté)
  ctx.save();
  ctx.translate(-2, -124);
  ctx.rotate(-0.07);
  ctx.fillStyle = '#475938';
  ctx.strokeStyle = '#152212';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-40, 6);
  ctx.lineTo(-34, -22);
  ctx.quadraticCurveTo(0, -32, 36, -20);
  ctx.lineTo(40, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bande sombre + insigne doré
  ctx.fillStyle = '#25331d';
  ctx.fillRect(-37, -4, 74, 10);
  ctx.fillStyle = '#e8c96b';
  ctx.beginPath();
  ctx.moveTo(6, -19);
  ctx.lineTo(13, -12);
  ctx.lineTo(6, -5);
  ctx.lineTo(-1, -12);
  ctx.closePath();
  ctx.fill();

  // Visière rigide
  ctx.fillStyle = '#1b2615';
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.quadraticCurveTo(18, 2, 54, 12);
  ctx.quadraticCurveTo(22, 18, -22, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Yeux & expression selon le dialogue
  const ey = -74;
  const ex = 21;
  const faceX = 9;
  const blink = (tick % 190) > 183 ? 0.14 : 1;

  let leftLid = 0;
  let rightLid = 0;
  let browL = 0.22;
  let browR = -0.22;
  let pupilX = 3;
  let pupilY = 1;
  let eyeScale = 1;

  if (expression === 'annoyed') {
    browL = 0.42;
    browR = -0.42;
    leftLid = 0.3;
    rightLid = 0.3;
    pupilY = 2;
  } else if (expression === 'satisfied') {
    browL = -0.05;
    browR = 0.05;
    leftLid = 0.22;
    rightLid = 0.22;
    eyeScale = 0.94;
  } else if (expression === 'suspicious') {
    browL = 0.36;
    browR = -0.08;
    leftLid = 0.42;
    rightLid = 0.12;
    pupilX = 5;
  }

  for (const side of [-1, 1]) {
    const cxEye = faceX + side * ex;
    const rx = 13.5 * eyeScale;
    const ry = Math.max(2, 13 * eyeScale * blink);
    const lid = side === -1 ? leftLid : rightLid;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cxEye, ey, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f6fff0';
    ctx.fill();
    ctx.strokeStyle = '#132e1a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.clip();

    ctx.fillStyle = '#13281d';
    ctx.beginPath();
    ctx.ellipse(cxEye + pupilX, ey + pupilY, 6.2, 7.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eaffdf';
    ctx.beginPath();
    ctx.arc(cxEye + pupilX - 2.2, ey + pupilY - 2.8, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Paupière militaire supérieure
    if (lid > 0.01) {
      ctx.fillStyle = '#43a845';
      ctx.beginPath();
      ctx.rect(cxEye - rx - 2, ey - ry - 2, rx * 2 + 4, ry * 2 * lid + 2);
      ctx.fill();
      ctx.strokeStyle = '#132e1a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cxEye - rx - 2, ey - ry + ry * 2 * lid);
      ctx.lineTo(cxEye + rx + 2, ey - ry + ry * 2 * lid);
      ctx.stroke();
    }
    ctx.restore();

    // Sourcil épais expressif
    ctx.save();
    ctx.translate(cxEye, ey - 17);
    ctx.rotate(side === -1 ? browL : browR);
    ctx.strokeStyle = '#132e1a';
    ctx.lineWidth = 5.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Bouche animée selon speaking & expression
  const mouthY = -44;
  const mouthOpen = speaking ? 4 + Math.abs(Math.sin(tick * 0.34)) * 7 : 0;
  ctx.strokeStyle = '#132e1a';
  ctx.fillStyle = '#1c3b20';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';

  if (mouthOpen > 1.5) {
    ctx.beginPath();
    ctx.ellipse(faceX, mouthY + 2, 14, mouthOpen, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'satisfied') {
    ctx.beginPath();
    ctx.moveTo(faceX - 13, mouthY + 2);
    ctx.quadraticCurveTo(faceX + 2, mouthY + 9, faceX + 16, mouthY - 2);
    ctx.stroke();
  } else if (expression === 'annoyed') {
    ctx.beginPath();
    ctx.moveTo(faceX - 14, mouthY + 5);
    ctx.quadraticCurveTo(faceX, mouthY - 4, faceX + 15, mouthY + 4);
    ctx.stroke();
  } else if (expression === 'suspicious') {
    ctx.beginPath();
    ctx.moveTo(faceX - 12, mouthY + 3);
    ctx.lineTo(faceX + 14, mouthY - 1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(faceX - 13, mouthY + 2);
    ctx.quadraticCurveTo(faceX, mouthY + 1, faceX + 14, mouthY + 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Portrait autonome de Slime pour la scène de briefing QG (sans modifier Slime.js).
 * Conserve fidèlement son apparence cyan du jeu.
 */
export function drawBriefingSlimePortrait(ctx, width, height, tick, options = {}) {
  const expression = options.expression || 'insolent';
  const speaking = !!options.speaking;
  const facing = options.facing === -1 ? -1 : 1;

  ctx.clearRect(0, 0, width, height);
  ctx.save();

  const scale = Math.min(width / 200, height / 190);
  const cx = width * 0.5;
  const baseY = height * 0.9;
  const breathe = Math.sin(tick * 0.08 + 1.1) * 0.03;
  const talkPulse = speaking ? Math.abs(Math.sin(tick * 0.31)) * 0.06 : 0;
  const sx = 1 + breathe - talkPulse * 0.5;
  const sy = 1 - breathe + talkPulse;

  ctx.translate(cx, baseY);
  ctx.scale(scale * facing, scale);

  // Ombre au sol
  ctx.fillStyle = 'rgba(10, 22, 16, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(sx, sy);

  const wobble = Math.sin(tick * 0.07 + 0.5) * 2.5;
  const bodyPts = [
    [-46, -3],
    [-51, -30],
    [-42, -68 + wobble * 0.4],
    [-20, -90],
    [4, -95 - wobble * 0.4],
    [28, -88],
    [46, -64 - wobble * 0.3],
    [52, -30],
    [46, -3],
    [22, 2],
    [0, 3],
    [-22, 2]
  ];

  const g = ctx.createLinearGradient(-10, -96, 10, 4);
  g.addColorStop(0, '#b4fbff');
  g.addColorStop(0.35, '#40e8f3');
  g.addColorStop(0.78, '#19b6de');
  g.addColorStop(1, '#0c7cb2');

  roundedBlob(ctx, bodyPts);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-18, -72, 15, 7, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-30, -54, 4.8, 3.6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(11, 106, 166, 0.2)';
  ctx.beginPath();
  ctx.ellipse(22, -20, 18, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  roundedBlob(ctx, bodyPts);
  ctx.strokeStyle = '#0b6aa6';
  ctx.lineWidth = 4.4;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Visage expressif fidèle à SlimeRenderer
  const ey = -52;
  const ex = 15;
  const faceX = 5;
  const blink = ((tick + 60) % 165) > 159 ? 0.14 : 1;

  for (const side of [-1, 1]) {
    const cxEye = faceX + side * ex;
    if (expression === 'happy') {
      ctx.strokeStyle = '#0a2540';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cxEye - 10, ey + 4);
      ctx.quadraticCurveTo(cxEye, ey - 10, cxEye + 10, ey + 4);
      ctx.stroke();
      continue;
    }

    const rx = expression === 'surprised' ? 12.2 : 11;
    const ry = Math.max(2, (expression === 'surprised' ? 13.5 : 11.5) * blink);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cxEye, ey, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#0a2540';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.clip();

    const pScale = expression === 'surprised' ? 0.62 : 0.85;
    const pxOff = expression === 'sarcastic' ? 3 : 2;
    const pyOff = expression === 'worried' ? 2 : 0;
    ctx.fillStyle = '#0a2540';
    ctx.beginPath();
    ctx.ellipse(cxEye + pxOff, ey + pyOff, rx * 0.72 * pScale, ry * 0.78 * pScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cxEye + pxOff - 2.2, ey + pyOff - 2.8, 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (expression === 'sarcastic' || expression === 'insolent') {
      const lidH = expression === 'sarcastic' ? 0.44 : 0.25;
      ctx.fillStyle = '#40e8f3';
      ctx.fillRect(cxEye - rx - 1, ey - ry - 1, rx * 2 + 2, ry * 2 * lidH);
      ctx.strokeStyle = '#0a2540';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cxEye - rx - 1, ey - ry + ry * 2 * lidH);
      ctx.lineTo(cxEye + rx + 1, ey - ry + ry * 2 * lidH);
      ctx.stroke();
    }
    ctx.restore();

    if (expression === 'worried') {
      ctx.strokeStyle = '#0a2540';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cxEye - 8, ey - 13 + (side === -1 ? 3 : -2));
      ctx.lineTo(cxEye + 8, ey - 13 + (side === -1 ? -2 : 3));
      ctx.stroke();
    } else if (expression === 'insolent') {
      ctx.strokeStyle = '#0a2540';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cxEye - 7, ey - 14 + (side === -1 ? -1 : 2));
      ctx.lineTo(cxEye + 7, ey - 14 + (side === -1 ? 2 : -1));
      ctx.stroke();
    }
  }

  // Bouche
  const mouthY = -28;
  const mouthOpen = speaking ? 3.5 + Math.abs(Math.sin(tick * 0.36)) * 5.5 : 0;
  ctx.strokeStyle = '#0a2540';
  ctx.fillStyle = '#083358';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  if (mouthOpen > 1.2) {
    ctx.beginPath();
    ctx.ellipse(faceX, mouthY + 2, 9.5, mouthOpen, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'happy' || expression === 'insolent') {
    ctx.beginPath();
    ctx.moveTo(faceX - 8, mouthY);
    ctx.quadraticCurveTo(faceX + 2, mouthY + 8, faceX + 11, mouthY - 2);
    ctx.stroke();
  } else if (expression === 'worried') {
    ctx.beginPath();
    ctx.moveTo(faceX - 8, mouthY + 4);
    ctx.quadraticCurveTo(faceX, mouthY - 3, faceX + 8, mouthY + 4);
    ctx.stroke();
  } else if (expression === 'surprised') {
    ctx.beginPath();
    ctx.arc(faceX, mouthY + 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(faceX - 8, mouthY + 2);
    ctx.quadraticCurveTo(faceX + 2, mouthY + 1, faceX + 10, mouthY - 2);
    ctx.stroke();
  }

  ctx.restore();
}
