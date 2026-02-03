import express from "express";
import cors from "cors";
import { generateCard, checkBingo } from "./bingo.js";
import { sendMessage } from "./telegram.js";

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = "PUT_YOUR_BOT_TOKEN";
const WEBAPP_URL = "PUT_YOUR_WEBAPP_URL";

const rooms = {};
const balances = {};
const deposits = [];
const withdrawals = [];

// Telegram webhook
app.post("/telegram", async (req, res) => {
  const msg = req.body.message;
  if (!msg) return res.sendStatus(200);

  const chatId = msg.chat.id;
  const text = msg.text;

  if (text === "/start") {
    await sendMessage(
      BOT_TOKEN,
      chatId,
      "🎉 Welcome to YosefBingo\n\n/play to start",
      WEBAPP_URL
    );
  }

  if (text === "/deposit") {
    await sendMessage(
      BOT_TOKEN,
      chatId,
      "💰 Send Birr to 0993664768 (YosefBingo)\nThen send Telebirr TX ID",
      WEBAPP_URL
    );
  }

  res.sendStatus(200);
});

// Join room
app.post("/room/join", (req, res) => {
  const { roomId, userId } = req.body;
  if (!rooms[roomId]) rooms[roomId] = { drawn: [], players: {} };

  if (!rooms[roomId].players[userId]) {
    rooms[roomId].players[userId] = {
      card: generateCard(),
      marked: []
    };
  }

  res.json(rooms[roomId].players[userId].card);
});

// Draw number
app.post("/room/draw", (req, res) => {
  const { roomId } = req.body;
  let n;
  do {
    n = Math.floor(Math.random() * 75) + 1;
  } while (rooms[roomId].drawn.includes(n));
  rooms[roomId].drawn.push(n);
  res.json({ number: n });
});

// Mark number
app.post("/room/mark", (req, res) => {
  const { roomId, userId, number } = req.body;
  const room = rooms[roomId];
  const player = room.players[userId];

  if (!room.drawn.includes(number)) return res.status(400).json({ error: "Not drawn" });
  if (!player.card.includes(number)) return res.status(400).json({ error: "Not on card" });

  player.marked.push(number);
  res.json({ ok: true });
});

// Bingo check
app.post("/room/bingo", (req, res) => {
  const { roomId, userId } = req.body;
  const player = rooms[roomId].players[userId];
  res.json({ win: checkBingo(player.card, player.marked) });
});

app.listen(3000, () => console.log("Backend running on 3000"));