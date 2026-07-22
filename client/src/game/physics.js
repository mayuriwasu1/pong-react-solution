// physics.js — all of the single-player Pong logic: moving the ball,
// bouncing off walls and paddles, scoring, and the computer AI.
// Pure game logic only — no drawing, no Socket.IO.

import { game, ballReset } from './state.js';
import {
  CANVAS_W, CANVAS_H, PADDLE_W, PADDLE_H, PADDLE_GAP,
  BALL_R, SPEED_UP, MAX_SPEED, COMPUTER_SPEED,
} from './constants.js';

// Advance the ball by its current velocity.
export function ballMove() {
  game.ballX += game.speedX;
  game.ballY += game.speedY;
}

// Keep the ball speed within a sane maximum after speeding up.
function capSpeed() {
  const s = Math.hypot(game.speedX, game.speedY);
  if (s > MAX_SPEED) {
    game.speedX = (game.speedX / s) * MAX_SPEED;
    game.speedY = (game.speedY / s) * MAX_SPEED;
  }
}

// Check every collision + scoring condition. This is where most of the
// classic Pong logic lives.
export function ballBoundaries() {
  // --- left / right walls: the ball simply bounces ---
  if (game.ballX - BALL_R <= 0) {
    game.ballX = BALL_R;
    game.speedX = Math.abs(game.speedX);
  }
  if (game.ballX + BALL_R >= CANVAS_W) {
    game.ballX = CANVAS_W - BALL_R;
    game.speedX = -Math.abs(game.speedX);
  }

  const bottomPaddleY = CANVAS_H - PADDLE_GAP - PADDLE_H; // top edge of bottom paddle
  const topPaddleY = PADDLE_GAP + PADDLE_H;               // bottom edge of top paddle

  // --- bottom paddle (index 0, the local player / referee) ---
  if (game.ballY + BALL_R >= bottomPaddleY) {
    const withinPaddle =
      game.ballX >= game.paddleX[0] - PADDLE_W / 2 &&
      game.ballX <= game.paddleX[0] + PADDLE_W / 2;
    if (withinPaddle) {
      game.ballY = bottomPaddleY - BALL_R;
      game.speedY = -Math.abs(game.speedY) * SPEED_UP;
      // deflect based on where it hit the paddle
      game.speedX = ((game.ballX - game.paddleX[0]) / (PADDLE_W / 2)) * 5;
      capSpeed();
    } else if (game.ballY - BALL_R > CANVAS_H) {
      // missed → top player scores
      game.scores[1] += 1;
      ballReset();
    }
  }

  // --- top paddle (index 1, the opponent) ---
  if (game.ballY - BALL_R <= topPaddleY) {
    const withinPaddle =
      game.ballX >= game.paddleX[1] - PADDLE_W / 2 &&
      game.ballX <= game.paddleX[1] + PADDLE_W / 2;
    if (withinPaddle) {
      game.ballY = topPaddleY + BALL_R;
      game.speedY = Math.abs(game.speedY) * SPEED_UP;
      game.speedX = ((game.ballX - game.paddleX[1]) / (PADDLE_W / 2)) * 5;
      capSpeed();
    } else if (game.ballY + BALL_R < 0) {
      // missed → bottom player scores
      game.scores[0] += 1;
      ballReset();
    }
  }
}

// computerAI — moves the top paddle toward the ball at a limited speed.
// Kept in the game so the single-player build is playable; in a real
// 2-player match the opponent paddle comes from the network instead.
export function computerAI() {
  const target = game.ballX;
  const current = game.paddleX[1];
  if (current < target - COMPUTER_SPEED) game.paddleX[1] += COMPUTER_SPEED;
  else if (current > target + COMPUTER_SPEED) game.paddleX[1] -= COMPUTER_SPEED;
  game.paddleX[1] = Math.max(PADDLE_W / 2, Math.min(CANVAS_W - PADDLE_W / 2, game.paddleX[1]));
}
