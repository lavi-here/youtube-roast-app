/**
 * Draw a downloadable Neo-Brutalist PNG summary card onto an HTML5 Canvas
 * so users can share their YouTube roast directly to Discord/Stories/X.
 */
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text || '').split(' ');
  let line = '';
  let lines = 0;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[i] + ' ';
      y += lineHeight;
      lines += 1;
      if (lines >= maxLines - 1) {
        const remaining = words.slice(i).join(' ');
        ctx.fillText(remaining.length > 72 ? remaining.slice(0, 72) + '...' : remaining, x, y);
        return y + lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, y);
  return y + lineHeight;
}

export function downloadRoastCardPng({ channelTitle, roast, intensity }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, 1080, 1080);

  // Subtle dot grid
  ctx.fillStyle = 'rgba(10,10,10,0.12)';
  for (let x = 24; x < 1080; x += 36) {
    for (let y = 24; y < 1080; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hard shadow card
  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(80, 80, 940, 940);
  ctx.fillStyle = '#CCFF00';
  ctx.fillRect(62, 62, 940, 940);
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#0A0A0A';
  ctx.strokeRect(62, 62, 940, 940);

  // Header badge
  ctx.fillStyle = '#FF2E97';
  ctx.fillRect(108, 108, 300, 62);
  ctx.strokeRect(108, 108, 300, 62);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('ROTCHECK.AI', 142, 150);

  // Intensity tag
  ctx.fillStyle = '#0A0A0A';
  ctx.fillRect(670, 108, 286, 62);
  ctx.fillStyle = '#FFE600';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`MODE: ${String(intensity || 'unhinged').toUpperCase()}`, 700, 149);

  // Channel label
  ctx.fillStyle = '#0A0A0A';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(String(channelTitle || 'YouTube User').toUpperCase().slice(0, 38), 108, 232);

  // Score block
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(108, 265, 848, 230);
  ctx.strokeRect(108, 265, 848, 230);

  ctx.fillStyle = '#0A0A0A';
  ctx.font = 'bold 140px sans-serif';
  ctx.fillText(`${roast.brainRotScore}`, 142, 422);

  ctx.font = 'bold 42px monospace';
  ctx.fillText('/100', 360, 422);

  ctx.fillStyle = '#FF2E97';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('BRAIN ROT SCORE', 520, 345);
  ctx.fillStyle = '#0A0A0A';
  ctx.font = 'bold 34px sans-serif';
  wrapText(ctx, roast.brainRotLabel, 520, 405, 400, 42, 2);

  // Headline + Quote block
  ctx.fillStyle = '#0A0A0A';
  ctx.font = 'bold 42px sans-serif';
  const nextY = wrapText(ctx, roast.headline, 108, 575, 848, 52, 2);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(108, nextY + 12, 848, 175);
  ctx.strokeRect(108, nextY + 12, 848, 175);
  ctx.fillStyle = '#0A0A0A';
  ctx.font = 'bold 28px sans-serif';
  wrapText(ctx, `"${roast.shareQuote}"`, 136, nextY + 68, 792, 38, 3);

  // Archetype footer
  ctx.fillStyle = '#00F0FF';
  ctx.fillRect(108, 865, 848, 92);
  ctx.strokeRect(108, 865, 848, 92);
  ctx.fillStyle = '#0A0A0A';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('DIAGNOSIS:', 136, 921);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(String(roast.diagnosis?.archetype || 'Algorithm Refugee').slice(0, 30), 320, 921);

  const link = document.createElement('a');
  link.download = `rotcheck-${roast.brainRotScore}-roast.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
