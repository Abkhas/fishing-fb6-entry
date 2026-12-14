// Painting a fish from its species' shape and colours: an ellipse for the body, a triangle
// tail, fins, a gill line, an eye. The same path is used small (the line's catch) and large
// (the catch card). All of it is drawn, nothing is loaded.

function bodyPath(ctx, length, depth) {
  ctx.beginPath();
  ctx.moveTo(-length / 2, 0);
  ctx.bezierCurveTo(-length * 0.28, -depth * 0.62, length * 0.2, -depth * 0.62, length / 2, 0);
  ctx.bezierCurveTo(length * 0.2, depth * 0.62, -length * 0.28, depth * 0.62, -length / 2, 0);
  ctx.closePath();
}

/**
 * Draw one fish centred at (x, y), `length` long and `length * depth` tall, facing right,
 * tinted `dark` (0..1) when it is only a shadow in the water.
 */
export function drawFishShape(ctx, fish, x, y, length, options = {}) {
  const species = fish.species;
  const art = species.body;
  const shape = species.shape;
  const depth = length * art.depth;
  const dark = options.dark ?? 0;
  const alpha = options.alpha ?? 1;
  ctx.save();
  ctx.translate(x, y);
  if (options.flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;

  // Tail.
  ctx.fillStyle = art.fin;
  ctx.beginPath();
  ctx.moveTo(-length / 2 + 1, 0);
  ctx.lineTo(-length / 2 - length * 0.16 * shape.tail, -depth * 0.5);
  ctx.lineTo(-length / 2 - length * 0.11 * shape.tail, 0);
  ctx.lineTo(-length / 2 - length * 0.16 * shape.tail, depth * 0.5);
  ctx.closePath();
  ctx.fill();

  // Body, with a lighter belly.
  bodyPath(ctx, length, depth);
  const body = ctx.createLinearGradient(0, -depth * 0.5, 0, depth * 0.5);
  body.addColorStop(0, art.top);
  body.addColorStop(0.55, art.side);
  body.addColorStop(1, art.bellyColor);
  ctx.fillStyle = body;
  ctx.fill();

  // Gill line.
  ctx.strokeStyle = art.fin;
  ctx.lineWidth = Math.max(1, length * 0.012);
  ctx.beginPath();
  ctx.arc(length * 0.26, 0, depth * 0.36, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();

  // Dorsal and pectoral fins.
  ctx.fillStyle = art.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.18, -depth * 0.46);
  ctx.quadraticCurveTo(-length * 0.02, -depth * (0.5 + 0.34 * shape.finSize), length * 0.14, -depth * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(length * 0.08, depth * 0.1);
  ctx.quadraticCurveTo(length * 0.18, depth * 0.34, length * 0.02, depth * 0.3);
  ctx.closePath();
  ctx.fill();

  // The bill, for the swordfish.
  if (shape.bill) {
    ctx.strokeStyle = art.top;
    ctx.lineWidth = Math.max(1.5, depth * 0.07);
    ctx.beginPath();
    ctx.moveTo(length * 0.47, -depth * 0.02);
    ctx.lineTo(length * (0.47 + shape.bill), -depth * 0.02);
    ctx.stroke();
  }

  // Eye.
  const eyeR = Math.max(1.4, depth * 0.13 * shape.eye);
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath();
  ctx.arc(length * 0.34, -depth * 0.08, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#101820';
  ctx.beginPath();
  ctx.arc(length * 0.35, -depth * 0.08, eyeR * 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Markings: a few stripes or spots, the same ones every time for a species.
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillStyle = art.fin;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(-length * 0.1 + i * length * 0.14, -depth * 0.16, length * 0.03, depth * 0.1, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (dark > 0) {
    ctx.globalAlpha = dark;
    ctx.fillStyle = '#04121c';
    bodyPath(ctx, length, depth);
    ctx.fill();
  }
  ctx.restore();
}

/** The fish as it hangs from the line: a silhouette at the float's depth, tilted a little. */
export function drawHookedFish(ctx, fish, x, y, length, wiggle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(wiggle);
  drawFishShape(ctx, fish, 0, 0, length, { dark: 0.42, alpha: 0.9, flip: true });
  ctx.restore();
}
