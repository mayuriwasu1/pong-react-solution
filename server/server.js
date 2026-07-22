// server.js — the "thin" Socket.IO server (Part 1 + Part 2).
// Its whole job is to forward messages between the two clients: it counts who
// is ready, starts the match (and names a referee), then relays paddle and ball
// updates. It never runs any game logic itself.

const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve the built React client so the whole app runs on ONE port.
// Build it first with:  cd ../client && npm run build
app.use(express.static(path.join(__dirname, '../client/dist')));

// Map of clientId -> socket.id for every player that is currently ready.
// Keying by the tab's stable clientId (not the socket id, which changes on
// every reconnect) is what makes a single-tab REFRESH safe: the refreshed tab
// re-uses its clientId and simply replaces its own entry, so the map size stays
// at 1 and no solo match starts. A genuinely new tab has a new clientId and
// becomes the real second player.
const readyPlayers = new Map();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Part 1 — a client tells us it has loaded and is ready to play.
  socket.on('playerReady', (data) => {
    const clientId = (data && data.clientId) || socket.id;
    socket.data.clientId = clientId;
    readyPlayers.set(clientId, socket.id); // add or replace this tab's slot
    console.log(`Ready players (${readyPlayers.size}):`, [...readyPlayers.keys()]);

    // Start once exactly TWO distinct tabs are ready. The second one to be
    // ready (this socket) becomes the referee.
    if (readyPlayers.size === 2) {
      io.emit('startGame', socket.id);
      console.log('startGame → referee is', socket.id);
    }
  });

  // Part 1 — relay a paddle position to everyone except the sender.
  socket.on('paddleMove', (data) => {
    socket.broadcast.emit('paddleMove', data);
  });

  // Part 2 — relay the referee's ball + score to everyone except the sender.
  socket.on('ballMove', (data) => {
    socket.broadcast.emit('ballMove', data);
  });

  socket.on('disconnect', (reason) => {
    // Only clear our slot if it still points at THIS socket. On a refresh the
    // new socket has already replaced the entry, so the stale disconnect must
    // not remove it (and must not tell the opponent we left).
    const clientId = socket.data.clientId;
    if (clientId && readyPlayers.get(clientId) === socket.id) {
      readyPlayers.delete(clientId);
      console.log(`Client ${socket.id} disconnected (${reason}). Ready now: ${readyPlayers.size}`);
      socket.broadcast.emit('opponentLeft');
    } else {
      console.log(`Client ${socket.id} disconnected (${reason}) — slot already replaced.`);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Pong server listening on http://localhost:${PORT}`);
});
