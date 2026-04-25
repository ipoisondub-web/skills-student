require('dotenv').config({ path: '.env.local' });

const { Telegraf } = require('telegraf');

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

if (!process.env.TELEGRAM_BOT_TOKEN) {
  console.error('❌ TELEGRAM_BOT_TOKEN не задан в .env.local');
  process.exit(1);
}

bot.start((ctx) => ctx.reply(
  "❄️ Привет! Я **Северный Бро** — твой наставник в Норильске.\n\n" +
  "Задай вопрос о практике, работе, северных надбавках, soft skills или жизни в Заполярье.\n" +
  "Я ищу ответ в базе знаний и постараюсь помочь!"
));

bot.on('text', async (ctx) => {
  const query = ctx.message.text;
  console.log(`[Bot] Вопрос: ${query}`);
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/rag`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    const data = await response.json();
    const answer = data.answer || 'Не удалось получить ответ.';
    await ctx.reply(answer);
  } catch (err) {
    console.error('Bot error:', err);
    await ctx.reply('😬 Ошибка на сервере. Попробуй позже.');
  }
});

bot.launch().then(() => {
  console.log('✅ Telegram бот запущен');
}).catch(err => {
  console.error('❌ Ошибка запуска бота:', err);
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
