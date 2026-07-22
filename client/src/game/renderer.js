// renderer.js — drawing only. Every function reads from the game state and
// paints to the 2D canvas context. No physics, no Socket.IO.

import { game } from './state.js';
import { CANVAS_W, CANVAS_H, PADDLE_W, PADDLE_H, PADDLE_GAP, BALL_R } from './constants.js';

function drawBackground(ctx) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

// Dashed line across the middle of the court.
function drawCenterLine(ctx) {
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 14]);
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_H / 2);
  ctx.lineTo(CANVAS_W, CANVAS_H / 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

// Draw one paddle, tinting + labelling it so a student can instantly see which
// paddle they control ("YOU", cyan) vs the other side ("OPPONENT" / "AI").
function drawPaddle(ctx, index) {
  const isYou = index === game.paddleIndex;
  const x = game.paddleX[index] - PADDLE_W / 2;
  const y = index === 0 ? CANVAS_H - PADDLE_GAP - PADDLE_H : PADDLE_GAP;

  ctx.fillStyle = isYou ? '#22d3ee' : '#ffffff'; // your paddle glows cyan
  ctx.fillRect(x, y, PADDLE_W, PADDLE_H);

  ctx.fillStyle = isYou ? '#22d3ee' : 'rgba(255,255,255,0.65)';
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  // "YOU" for your paddle; the other side is the live OPPONENT, or "AI" in
  // single-player, or a neutral "…" while we're still waiting for someone.
  const label = isYou ? 'YOU' : game.multiplayer ? 'OPPONENT' : game.online ? '…' : 'AI';
  const labelY = index === 0 ? y - 8 : y + PADDLE_H + 16;
  ctx.fillText(label, game.paddleX[index], labelY);
}

function drawPaddles(ctx) {
  drawPaddle(ctx, 0); // bottom
  drawPaddle(ctx, 1); // top
}

function drawBall(ctx) {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(game.ballX, game.ballY, BALL_R, 0, Math.PI * 2);
  ctx.fill();
}

function drawScore(ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '32px monospace';
  ctx.textAlign = 'center';
  // top player's score in the upper half, bottom player's in the lower half
  ctx.fillText(String(game.scores[1]), CANVAS_W / 2, CANVAS_H / 2 - 30);
  ctx.fillText(String(game.scores[0]), CANVAS_W / 2, CANVAS_H / 2 + 55);
}

// Paint one full frame.
export function render() {
  const ctx = game.ctx;
  if (!ctx) return;
  drawBackground(ctx);
  drawCenterLine(ctx);
  drawScore(ctx);
  drawPaddles(ctx);
  drawBall(ctx);
}
