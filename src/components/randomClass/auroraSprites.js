// 오로라와 당첨 영역에서 같은 빛 번짐·십자 별빛을 사용함
export function makeAuroraSprite(color, cross = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.12, `rgba(${color},0.8)`);
  glow.addColorStop(0.42, `rgba(${color},0.18)`);
  glow.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  if (cross) {
    ctx.fillStyle = "#ffffed";
    ctx.beginPath();
    ctx.moveTo(32, 2);
    ctx.lineTo(35, 29);
    ctx.lineTo(62, 32);
    ctx.lineTo(35, 35);
    ctx.lineTo(32, 62);
    ctx.lineTo(29, 35);
    ctx.lineTo(2, 32);
    ctx.lineTo(29, 29);
    ctx.closePath();
    ctx.fill();
  }
  return canvas;
}
