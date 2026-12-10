const { Bot, InlineKeyboard } = require('grammy');
const pool = require('./db');

const bot = new Bot(process.env.BOT_TOKEN || 'dummy_token');
const alertCooldowns = new Map();

bot.command('start', async (ctx) => {
  const user = ctx.from;
  const startPayload = ctx.match;
  let referrerId = null;

  if (startPayload && startPayload.startsWith('ref_')) {
    const parsed = parseInt(startPayload.replace('ref_', ''), 10);
    if (!isNaN(parsed) && parsed !== user.id) {
      referrerId = parsed;
    }
  }

  try {
    let validReferrer = null;
    if (referrerId) {
      const refCheck = await pool.query('SELECT telegram_id FROM users WHERE telegram_id = $1', [referrerId]);
      if (refCheck.rowCount > 0) validReferrer = referrerId;
    }

    const insertRes = await pool.query(
      `INSERT INTO users (telegram_id, username, first_name, referred_by)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (telegram_id) DO NOTHING
       RETURNING telegram_id`,
      [user.id, user.username || null, user.first_name || 'قائد', validReferrer]
    );

    if (insertRes.rowCount > 0 && validReferrer) {
      await pool.query(
        `UPDATE users SET gold = gold + 75, energy = LEAST(max_energy, energy + 2), referral_count = referral_count + 1 WHERE telegram_id = $1`,
        [validReferrer]
      );
    }
  } catch (err) {
    console.error('Bot DB Error:', err);
  }

  const webAppUrl = process.env.WEBAPP_URL || 'https://example.com';
  const keyboard = new InlineKeyboard().webApp('⚔️ افتح خريطة المعركة', webAppUrl);

  await ctx.reply(
    `أهلاً بك في **سيطرة** أيها القائد ${user.first_name}!\n\n🗺️ احتل القلاع على الخريطة التكتيكية\n🛡️ شكّل تحالفك ونسّق الهجوم والدفاع الحي\n🏆 تصدّر الدوري الأسبوعي في ساعة الذروة`,
    { parse_mode: 'Markdown', reply_markup: keyboard }
  );
});

async function notifyClanUnderAttack(clanId, regionName, attackerName) {
  if (!process.env.BOT_TOKEN || !clanId) return;
  const key = `${clanId}:${regionName}`;
  const now = Date.now();
  if (alertCooldowns.get(key) && now - alertCooldowns.get(key) < 90000) return;
  alertCooldowns.set(key, now);

  try {
    const membersRes = await pool.query('SELECT user_id FROM clan_members WHERE clan_id = $1 LIMIT 15', [clanId]);
    const webAppUrl = process.env.WEBAPP_URL || 'https://example.com';
    const keyboard = new InlineKeyboard().webApp('🛡️ دافع عن القلعة الآن', webAppUrl);

    for (const row of membersRes.rows) {
      bot.api
        .sendMessage(
          row.user_id,
          `🚨 **تنبيه دفاعي!**\nالقائد **${attackerName}** يهاجم قلعتكم **${regionName}** الآن! ادخل لتعزيز الأسوار قبل سقوطها.`,
          { parse_mode: 'Markdown', reply_markup: keyboard }
        )
        .catch(() => {});
    }
  } catch (err) {
    console.error('Notify Clan Error:', err.message);
  }
}

module.exports = { bot, notifyClanUnderAttack };
