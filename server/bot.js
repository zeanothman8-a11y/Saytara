const { Bot, InlineKeyboard } = require('grammy');
const pool = require('./db');

const bot = new Bot(process.env.BOT_TOKEN);

bot.command('start', async (ctx) => {
  const user = ctx.from;
  const startPayload = ctx.match; // مثال: ref_123456789
  let referrerId = null;

  if (startPayload && startPayload.startsWith('ref_')) {
    const parsed = parseInt(startPayload.replace('ref_', ''), 10);
    if (!isNaN(parsed) && parsed !== user.id) {
      referrerId = parsed;
    }
  }

  try {
    const insertRes = await pool.query(
      `INSERT INTO users (telegram_id, username, first_name, referred_by)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (telegram_id) DO NOTHING
       RETURNING telegram_id`,
      [user.id, user.username || null, user.first_name || 'لاعب', referrerId]
    );

    // إذا كان لاعباً جديداً وجاء عبر دعوة، نكافئ الداعي بـ 50 ذهب
    if (insertRes.rowCount > 0 && referrerId) {
      await pool.query(
        `UPDATE users SET gold = gold + 50, referral_count = referral_count + 1 WHERE telegram_id = $1`,
        [referrerId]
      );
    }
  } catch (err) {
    console.error('Bot DB Error:', err);
  }

  const webAppUrl = process.env.WEBAPP_URL || 'https://example.com';
  const keyboard = new InlineKeyboard().webApp('⚔️ العب سيطرة الآن', webAppUrl);

  await ctx.reply(
    `أهلاً بك في **سيطرة** يا ${user.first_name}!\n\nابْنِ تحالفك، احتلّ القلاع على الخريطة الحية، وتصدّر الدوري الأسبوعي.`,
    { parse_mode: 'Markdown', reply_markup: keyboard }
  );
});

module.exports = bot;
    
