import fetch from "node-fetch";

export async function sendMessage(token, chatId, text, webAppUrl) {
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      reply_markup: {
        inline_keyboard: [[
          { text: "🎮 Play Bingo", web_app: { url: webAppUrl } }
        ]]
      }
    })
  });
}