// state.js — the single source of game data. No functions, no rendering,
// no networking here. Every other module reads from / writes to this object.

import { CANVAS_W, CANVAS_H, INIT_SPEED_X, INIT_SPEED_Y } from './constants.js';

export const game = {
  // canvas handles (filled in by the React component on mount)
  canvas: null,
  ctx: null,

  // paddle X centres. Index 0 = bottom paddle, index 1 = top paddle.
  paddleX: [CANVAS_W / 2, CANVAS_W / 2],

  // ball position + velocity
  ballX: CANVAS_W / 2,
  ballY: CANVAS_H / 2,
  speedX: INIT_SPEED_X,
  speedY: INIT_SPEED_Y,

  // scores. Index 0 = bottom player, index 1 = top player.
  scores: [0, 0],

  // ---- multiplayer bookkeeping (set from socket.js) ----
  // Which paddle THIS client controls: 0 = bottom, 1 = top.
  paddleIndex: 0,
  // Is this client the referee (the single source of truth for the ball)?
  isReferee: false,
  // Are we connected to a real server (waiting for / in an online match)?
  // false = local single-player vs AI.
  online: false,
  // Are we in a live 2-player match right now?
  multiplayer: false,

  // is the render loop running
  running: false,
};

// Put the ball back in the centre and send it off in a fresh direction.
// Called at kick-off and after every point.
export function ballReset() {
  game.ballX = game.canvas.width / 2;
  game.ballY = game.canvas.height / 2;
  game.speedX = INIT_SPEED_X * (Math.random() > 0.5 ? 1 : -1);
  game.speedY = INIT_SPEED_Y * (Math.random() > 0.5 ? 1 : -1);
}
