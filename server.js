const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname, 'public')));

// Shared in-memory world. Blocks are synchronized to everyone in the same room.
const rooms = new Map();
const players = new Map();
const key = (x,y,z) => `${x},${y},${z}`;
function roomState(room) {
  if (!rooms.has(room)) rooms.set(room, new Map());
  return rooms.get(room);
}
function publicPlayers(room) {
  return [...players.values()].filter(p => p.room === room).map(({id,name,x,y,z,color}) => ({id,name,x,y,z,color}));
}
io.on('connection', socket => {
  socket.on('join', ({name, room}) => {
    name = String(name || 'Player').slice(0,18);
    room = String(room || 'classroom').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,24) || 'classroom';
    socket.join(room);
    const palette = ['#55d6ff','#ffb84d','#b18cff','#70e1a1','#ff7897','#f2e66b'];
    const p = { id: socket.id, name, room, x: 0, y: 2, z: 5, color: palette[Math.floor(Math.random()*palette.length)] };
    players.set(socket.id, p);
    socket.emit('world', [...roomState(room).values()]);
    socket.emit('welcome', {id: socket.id, players: publicPlayers(room)});
    socket.to(room).emit('playerJoined', p);
    io.to(room).emit('roster', publicPlayers(room));
  });
  socket.on('move', pos => {
    const p = players.get(socket.id); if (!p) return;
    p.x = Number(pos.x)||0; p.y = Number(pos.y)||0; p.z = Number(pos.z)||0;
    socket.to(p.room).emit('playerMoved', {id:socket.id,x:p.x,y:p.y,z:p.z,rot:Number(pos.rot)||0});
  });
  socket.on('block', data => {
    const p = players.get(socket.id); if (!p) return;
    const {x,y,z,type,remove} = data || {};
    if (![x,y,z].every(Number.isInteger) || Math.abs(x)>48 || Math.abs(z)>48 || y<0 || y>32) return;
    const k = key(x,y,z), world = roomState(p.room);
    if (remove) world.delete(k);
    else world.set(k, {x,y,z,type:['grass','dirt','stone','wood','gold'].includes(type)?type:'grass'});
    io.to(p.room).emit('blockChanged', {x,y,z,type,remove:!!remove});
  });
  socket.on('chat', msg => {
    const p = players.get(socket.id); if (!p) return;
    msg = String(msg||'').trim().slice(0,180); if (!msg) return;
    io.to(p.room).emit('chat', {name:p.name, color:p.color, message:msg});
  });
  socket.on('disconnect', () => {
    const p = players.get(socket.id); if (!p) return;
    players.delete(socket.id); socket.to(p.room).emit('playerLeft', socket.id);
    io.to(p.room).emit('roster', publicPlayers(p.room));
  });
});
server.listen(PORT, () => console.log(`BlockVerse running on ${PORT}`));
