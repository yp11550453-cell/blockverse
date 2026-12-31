# BLOCKVERSE — browser multiplayer voxel sandbox

A small Minecraft-inspired 3D browser game. Players in the same room can see each other, chat, place blocks and break blocks in a shared world.

## Run locally

1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm install`
4. Run `npm start`
5. Open `http://localhost:3000` in your browser. For a quick local test, open a second browser/incognito window and join the same room code.

## Publish online (Render)

1. Upload this project folder to a GitHub repository.
2. Create a new **Web Service** on https://render.com and connect the repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Deploy. Share the generated `https://....onrender.com` URL with classmates.
6. Everyone enters the exact same room code (for example `classroom`).

The world is stored in server memory, so blocks reset when the server restarts or sleeps. This starter has no account system or moderation; use a room code that you only share with classmates. Three.js and Socket.IO are loaded from CDNs, so the browser needs internet access.
