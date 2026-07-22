// PongGame.jsx — hosts the canvas, wires input, runs the game loop, and shows a
// small status panel so it's always clear who you are and what the match is
// doing. It "bootstraps" the game (the role main.js plays in a plain-JS build).

import { useEffect, useRef, useState } from 'react';
import { game } from '../game/state.js';
import { CANVAS_W, CANVAS_H, PADDLE_W } from '../game/constants.js';
import { ballMove, ballBoundaries, computerAI } from '../game/physics.js';
import { render } from '../game/renderer.js';
import { initNetwork, emitPaddleMove, emitBallMove } from '../net/socket.js';

export default function PongGame() {
  const canvasRef = useRef(null);
  const frameRef = useRef(0);
  const lastScores = useRef([0, 0]);

  // phase: 'waiting' (for an opponent) | 'playing' | 'opponentLeft'
  const [hud, setHud] = useState({
    phase: 'waiting',
    socketId: '',
    youSlot: 0,     // 0 = bottom paddle, 1 = top paddle
    isReferee: false,
    multiplayer: false,
  });
  const [scores, setScores] = useState([0, 0]);

  useEffect(() => {
    // --- loadGame(): set up as soon as the page loads ---
    const canvas = canvasRef.current;
    game.canvas = canvas;
    game.ctx = canvas.getContext('2d');
    render(); // paint the initial court immediately

    function gameLoop() {
      // Only the referee simulates the ball in a real match; in single-player
      // (multiplayer === false) this client simulates it too.
      if (game.isReferee || !game.multiplayer) {
        ballMove();
        ballBoundaries();
        if (game.multiplayer) emitBallMove();
      }
      // The AI only stands in for a missing second human (single-player).
      if (!game.multiplayer) computerAI();

      render();

      // Mirror the score into React only when it actually changes.
      if (game.scores[0] !== lastScores.current[0] || game.scores[1] !== lastScores.current[1]) {
        lastScores.current = [...game.scores];
        setScores([...game.scores]);
      }

      frameRef.current = requestAnimationFrame(gameLoop);
    }

    // --- startGame(): begin the loop once the server says "go" ---
    function startGame() {
      setHud((h) => ({
        ...h,
        phase: 'playing',
        youSlot: game.paddleIndex,
        isReferee: game.isReferee,
        multiplayer: game.multiplayer,
      }));
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(gameLoop);
    }

    function handleMouseMove(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      let x = (e.clientX - rect.left) * scaleX;
      x = Math.max(PADDLE_W / 2, Math.min(CANVAS_W - PADDLE_W / 2, x));
      game.paddleX[game.paddleIndex] = x;
      if (game.multiplayer) emitPaddleMove(x);
    }
    canvas.addEventListener('mousemove', handleMouseMove);

    // Connect. The handlers keep the status panel in sync with the network.
    initNetwork({
      onConnect: (id) => setHud((h) => ({ ...h, socketId: id })),
      onStart: startGame,
      onOpponentLeft: () => setHud((h) => ({ ...h, phase: 'opponentLeft' })),
    });

    return () => {
      cancelAnimationFrame(frameRef.current);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const youLabel = hud.youSlot === 0 ? 'BOTTOM paddle' : 'TOP paddle';
  const roleLabel = hud.phase === 'waiting'
    ? 'Waiting for an opponent to join'
    : !hud.multiplayer
      ? 'Single-player vs AI'
      : hud.isReferee
        ? 'Referee — you own the ball'
        : 'Player 2 — you follow the referee';
  const phaseLabel = {
    waiting: 'Waiting for opponent',
    playing: 'Playing',
    opponentLeft: 'Opponent left',
  }[hud.phase];

  return (
    <div className="stage">
      <h1>Multiplayer Pong</h1>

      {/* Status panel — always tells you who you are + what's happening */}
      <div className="hud">
        <span><b>You</b> <em className="you">{youLabel}</em></span>
        <span><b>ID</b> {hud.socketId ? hud.socketId.slice(0, 6) : '—'}</span>
        <span><b>Role</b> {roleLabel}</span>
        <span className={`phase ${hud.phase}`}>{phaseLabel}</span>
      </div>

      <div className="court">
        <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} />

        {hud.phase === 'waiting' && (
          <div className="overlay">
            <p>Waiting for an opponent…</p>
            <span>Open this page in a second tab to start the match.</span>
          </div>
        )}

        {hud.phase === 'opponentLeft' && (
          <div className="overlay">
            <p>Your opponent left</p>
            <span>Refresh both tabs to start a new match.</span>
          </div>
        )}
      </div>

      <p className="hint">
        Your paddle is <em className="you">cyan</em>. Move your mouse over the
        canvas to control it. Score {scores[1]} (top) · {scores[0]} (bottom).
      </p>
    </div>
  );
}
