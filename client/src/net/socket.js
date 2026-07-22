// socket.js — ONLY Socket.IO code lives here (Part 1 + Part 2).
// It connects to the server, announces we're ready, works out whether we are
// the referee, and keeps the paddle + ball state in sync between both clients.

import { io } from 'socket.io-client';
import { game } from '../game/state.js';

// Connect to the SAME origin that served the page. In production the Express
// server serves both the app and Socket.IO on one port, so io('/') is all we
// need. In Vite dev, vite.config.js proxies '/socket.io' to the server.
const socket = io('/');

// A stable id for THIS tab. sessionStorage is unique per tab but survives a
// refresh — so refreshing reuses the same id (the server replaces our slot
// instead of counting us as a second player), while a brand-new tab gets a new
// id (a real second player).
function getClientId() {
  let id = sessionStorage.getItem('pong-client-id');
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem('pong-client-id', id);
  }
  return id;
}

/**
 * Wire up the client. `handlers` lets the UI stay in sync with the network:
 *   onConnect(id)     — we connected; here's our socket id
 *   onStart()         — the match is starting (two players ready)
 *   onOpponentLeft()  — the other player disconnected
 */
export function initNetwork(handlers = {}) {
  // TODO 1 (done): connect + report our unique socket id
  socket.on('connect', () => {
    // eslint-disable-next-line no-console
    console.log('Connected to server as', socket.id);
    game.online = true; // we're on a real server now (not single-player)
    handlers.onConnect && handlers.onConnect(socket.id);
  });

  // TODO 3 (done): the server tells everyone the match is starting and passes
  // the referee's id. If that id is ours, we are the referee.
  socket.on('startGame', (refereeId) => {
    game.isReferee = socket.id === refereeId;
    game.multiplayer = true;
    // Referee drives the bottom paddle (0); the other player the top (1).
    game.paddleIndex = game.isReferee ? 0 : 1;
    // eslint-disable-next-line no-console
    console.log('Match starting. Referee:', refereeId, '| I am referee:', game.isReferee);
    handlers.onStart && handlers.onStart();
  });

  // TODO 5 (done): receive the opponent's paddle position and apply it.
  socket.on('paddleMove', (data) => {
    const opponentIndex = 1 - game.paddleIndex;
    game.paddleX[opponentIndex] = data.x;
  });

  // Part 2 (done): non-referee receives the authoritative ball + score.
  socket.on('ballMove', (data) => {
    game.ballX = data.ballX;
    game.ballY = data.ballY;
    game.scores = data.score;
  });

  // The server tells us when our opponent disconnected.
  socket.on('opponentLeft', () => {
    handlers.onOpponentLeft && handlers.onOpponentLeft();
  });

  // TODO 2 (done): announce that we've loaded and are ready to play. We send
  // this tab's stable id so a refresh doesn't look like a second player.
  socket.emit('playerReady', { clientId: getClientId() });
}

// TODO 4 (done): send our paddle position whenever the mouse moves.
export function emitPaddleMove(x) {
  socket.emit('paddleMove', { x });
}

// Part 2 (done): the referee broadcasts the ball state every frame.
export function emitBallMove() {
  socket.emit('ballMove', {
    ballX: game.ballX,
    ballY: game.ballY,
    score: game.scores,
  });
}

export { socket };
