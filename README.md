# Multiplayer Pong — React (Solution)

A two-player Pong game built with **React (Vite)** on the front end and
**Node + Express + Socket.IO** on the back end. This is the fully implemented
instructor solution for Part 1 and Part 2.

The court is a classic Pong table rotated 90°: paddles sit at the **top** and
**bottom**, you slide your paddle **left/right** with the mouse, and the ball
travels **up/down**.

## How the multiplayer works

- Each client connects and emits **`playerReady`**.
- When the server has an even number of ready players it emits **`startGame`**
  and names the **referee** (the second player of the pair).
- The referee controls the **bottom** paddle (index 0); the opponent controls
  the **top** paddle (index 1).
- Every mouse move emits **`paddleMove`**; the server relays it to the other
  player.
- Only the **referee** simulates the ball and emits **`ballMove`** (ball
  position + score) each frame. The non-referee client just renders what it
  receives — one source of truth, so both screens stay in sync.
- The server is "thin": it only forwards messages, it never runs game logic.

## Project structure

```
pong-react-solution/
├── client/                 # React (Vite) front end
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/PongGame.jsx   # hosts canvas, game loop, input
│       ├── game/
│       │   ├── constants.js
│       │   ├── state.js              # game data only
│       │   ├── physics.js            # ball movement, collisions, scoring, AI
│       │   └── renderer.js           # drawing only
│       └── net/socket.js             # ONLY Socket.IO code (fully implemented)
└── server/
    └── server.js                     # Express + Socket.IO (fully implemented)
```

## Run it (one port)

The Express server serves the built React app **and** Socket.IO on a single
port, so you only run one process.

```bash
# 1. build the React client
cd client
npm install
npm run build          # outputs client/dist

# 2. start the server (serves client/dist + Socket.IO)
cd ../server
npm install
npm start              # http://localhost:3000
```

Open <http://localhost:3000> in **two** browser tabs/windows. The match starts
as soon as the second tab loads. Move your mouse to control your paddle.

### Optional: live-reload dev mode

For hot-reloading while editing the client, run the server (`cd server && npm
start`) and, in another terminal, the Vite dev server:

```bash
cd client && npm run dev   # http://localhost:5173
```

Vite proxies `/socket.io` to the server on :3000, so `io('/')` works the same
in dev as in production.
# pong-react-solution
