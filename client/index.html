require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const pool = require('./db');
const { bot, notifyClanUnderAttack } = require('./bot');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const ENERGY_REGEN_MS = 3 * 60 * 1000; // +1 طاقة كل 3 دقائق

const SERVER_MESSAGES = {
  en: {
    reload: 'Please reload the game',
    not_found: 'Region not found',
    reinforce_own_only: 'You can only reinforce your own clan castles!',
    need_gold_reinforce: 'You need 40 gold to reinforce walls',
    already_owned: 'Your clan already controls this castle!',
    throne_clan_req: 'Join or create a clan and capture a neighboring castle before attacking the Central Throne!',
    throne_neighbor_req: 'Capture a neighboring castle before attacking the Central Throne!',
    no_energy: 'Out of energy! Refill in Supplies or wait for auto-regen.',
    no_catapult: 'No catapults left! Get a free one in Supplies.',
    solo_raid_bonus: 'Castle walls breached! +20 bonus gold (Join a clan to capture castles)',
    attack_error: 'Error executing attack'
  },
  ar: {
    reload: 'يرجى إعادة تحميل اللعبة',
    not_found: 'المنطقة غير موجودة',
    reinforce_own_only: 'يمكنك فقط تعزيز قلاع تحالفك!',
    need_gold_reinforce: 'تحتاج 40 ذهب لتعزيز الأسوار',
    already_owned: 'هذه القلعة تحت سيطرة تحالفك بالفعل!',
    throne_clan_req: 'انضم لتحالف واحتل قلعة مجاورة قبل مهاجمة العرش المركزي!',
    throne_neighbor_req: 'لا يمكنك مهاجمة العرش المركزي قبل السيطرة على قلعة مجاورة له!',
    no_energy: 'طاقتك نفدت! اشحنها مجاناً من الإمدادات أو انتظر التجدد التلقائي.',
    no_catapult: 'لا تملك منجنيقاً! احصل على منجنيق مجاني من الإمدادات.',
    solo_raid_bonus: 'تم اختراق الأسوار! +20 ذهب إضافي (انضم لتحالف لاحتلال القلاع)',
    attack_error: 'حدث خطأ أثناء تنفيذ الهجوم'
  }
};

function msg(lang, key) {
  const l = lang === 'ar' ? 'ar' : 'en';
  return SERVER_MESSAGES[l][key] || SERVER_MESSAGES.en[key];
}

function isRushHour() {
  const rushHour = parseInt(process.env.RUSH_HOUR_UTC || '18', 10);
  const currentHour = new Date().getUTCHours();
  return currentHour === rushHour;
}

async function syncUserEnergy(telegramId) {
  const res = await pool.query('SELECT * FROM users WHERE telegram_id = $1', [telegramId]);
  if (res.rowCount === 0) return null;
  const user = res.rows[0];
  const now = Date.now();
  const lastUpdate = new Date(user.last_energy_update).getTime();
  const elapsed = Math.max(0, now - lastUpdate);
  const gained = Math.floor(elapsed / ENERGY_REGEN_MS);

  if (gained > 0 && user.energy < user.max_energy) {
    const newEnergy = Math.min(user.max_energy, user.energy + gained);
    const remainderMs = elapsed % ENERGY_REGEN_MS;
    const newTimestamp = new Date(now - remainderMs);
    const updated = await pool.query(
      'UPDATE users SET energy = $1, last_energy_update = $2 WHERE telegram_id = $3 RETURNING *',
      [newEnergy, newTimestamp, telegramId]
    );
    return updated.rows[0];
  }
  return user;
}

async function getFullUser(telegramId) {
  await syncUserEnergy(telegramId);
  const userRes = await pool.query(
    `SELECT u.*, cm.clan_id, cm.role AS clan_role, c.name AS clan_name, c.tag AS clan_tag, c.color AS clan_color
     FROM users u
     LEFT JOIN clan_members cm ON u.telegram_id = cm.user_id
     LEFT JOIN clans c ON cm.clan_id = c.id
     WHERE u.telegram_id = $1`,
    [telegramId]
  );
  return userRes.rows[0];
}

async function getMapRows() {
  const result = await pool.query(`
    SELECT r.*, c.name AS clan_name, c.tag AS clan_tag, c.color AS clan_color
    FROM regions r
    LEFT JOIN clans c ON r.owner_clan_id = c.id
    ORDER BY r.id ASC
  `);
  return result.rows;
}

app.get('/', (req, res) => {
  res.json({ status: 'ok', game: 'Saytara Alliance War', rush_hour: isRushHour() });
});

app.get('/api/map', async (req, res) => {
  try {
    const regions = await getMapRows();
    res.json({ regions, rush_hour: isRushHour() });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/user/sync', async (req, res) => {
  const { telegram_id, username, first_name } = req.body;
  if (!telegram_id) return res.status(400).json({ error: 'Missing telegram_id' });

  try {
    await pool.query(
      `INSERT INTO users (telegram_id, username, first_name)
       VALUES ($1, $2, $3)
       ON CONFLICT (telegram_id) DO UPDATE SET username = EXCLUDED.username, first_name = EXCLUDED.first_name`,
      [telegram_id, username || null, first_name || 'Commander']
    );
    const user = await getFullUser(telegram_id);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Sync failed' });
  }
});

// التحالفات ولوحة المتصدرين
app.get('/api/clans', async (req, res) => {
  try {
    const clansRes = await pool.query(`
      SELECT c.*,
        COUNT(DISTINCT cm.user_id)::int AS member_count,
        COUNT(DISTINCT r.id)::int AS castles_count
      FROM clans c
      LEFT JOIN clan_members cm ON c.id = cm.clan_id
      LEFT JOIN regions r ON c.id = r.owner_clan_id
      GROUP BY c.id
      ORDER BY c.total_points DESC, castles_count DESC
      LIMIT 30
    `);
    res.json(clansRes.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load clans' });
  }
});

app.post('/api/clans/create', async (req, res) => {
  const { telegram_id, name, tag, color } = req.body;
  if (!telegram_id || !name || !tag) return res.status(400).json({ error: 'الاسم والرمز مطلوبان' });

  const cleanTag = String(tag).toUpperCase().replace(/[^A-Z0-9\u0600-\u06FF]/g, '').slice(0, 5);
  if (cleanTag.length < 2) return res.status(400).json({ error: 'رمز التحالف يجب أن يكون حرفين على الأقل' });

  try {
    const existing = await pool.query('SELECT clan_id FROM clan_members WHERE user_id = $1', [telegram_id]);
    if (existing.rowCount > 0) return res.status(400).json({ error: 'أنت منضم بالفعل لتحالف، غادره أولاً' });

    const clanRes = await pool.query(
      'INSERT INTO clans (name, tag, color, leader_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [name.trim().slice(0, 40), cleanTag, color || '#3b82f6', telegram_id]
    );
    const clan = clanRes.rows[0];
    await pool.query("INSERT INTO clan_members (clan_id, user_id, role) VALUES ($1, $2, 'leader')", [clan.id, telegram_id]);
    const user = await getFullUser(telegram_id);
    res.json({ clan, user });
  } catch (err) {
    res.status(400).json({ error: 'اسم التحالف أو رمزه مستخدم بالفعل' });
  }
});

app.post('/api/clans/join', async (req, res) => {
  const { telegram_id, clan_id } = req.body;
  try {
    await pool.query('DELETE FROM clan_members WHERE user_id = $1', [telegram_id]);
    await pool.query("INSERT INTO clan_members (clan_id, user_id, role) VALUES ($1, $2, 'member')", [clan_id, telegram_id]);
    const user = await getFullUser(telegram_id);
    res.json({ user });
  } catch (err) {
    res.status(400).json({ error: 'تعذر الانضمام للتحالف' });
  }
});

app.post('/api/clans/leave', async (req, res) => {
  const { telegram_id } = req.body;
  try {
    await pool.query('DELETE FROM clan_members WHERE user_id = $1', [telegram_id]);
    const user = await getFullUser(telegram_id);
    res.json({ user });
  } catch (err) {
    res.status(400).json({ error: 'تعذر مغادرة التحالف' });
  }
});

// الترقيات بالذهب
app.post('/api/shop/upgrade', async (req, res) => {
  const { telegram_id, item } = req.body;
  try {
    const user = await syncUserEnergy(telegram_id);
    if (!user) return res.status(404).json({ error: 'اللاعب غير موجود' });

    if (item === 'attack_power') {
      const cost = user.attack_power * 4;
      if (user.gold < cost) return res.status(400).json({ error: `تحتاج ${cost} ذهب للترقية` });
      await pool.query('UPDATE users SET gold = gold - $1, attack_power = attack_power + 10 WHERE telegram_id = $2', [cost, telegram_id]);
    } else if (item === 'max_energy') {
      const cost = user.max_energy * 15;
      if (user.gold < cost) return res.status(400).json({ error: `تحتاج ${cost} ذهب للترقية` });
      await pool.query('UPDATE users SET gold = gold - $1, max_energy = max_energy + 2, energy = energy + 2 WHERE telegram_id = $2', [cost, telegram_id]);
    } else if (item === 'buy_catapult') {
      const cost = 80;
      if (user.gold < cost) return res.status(400).json({ error: `تحتاج ${cost} ذهب للمنجنيق` });
      await pool.query('UPDATE users SET gold = gold - $1, free_catapults = free_catapults + 1 WHERE telegram_id = $2', [cost, telegram_id]);
    } else {
      return res.status(400).json({ error: 'ترقية غير معروفة' });
    }

    const updated = await getFullUser(telegram_id);
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: 'فشلت الترقية' });
  }
});

// مكافآت AdsGram الاختيارية
app.post('/api/rewards/adsgram', async (req, res) => {
  const { telegram_id, reward_type } = req.body;
  try {
    const user = await syncUserEnergy(telegram_id);
    if (!user) return res.status(404).json({ error: 'اللاعب غير موجود' });

    if (reward_type === 'energy_refill') {
      await pool.query('UPDATE users SET energy = LEAST(max_energy, energy + 5) WHERE telegram_id = $1', [telegram_id]);
    } else if (reward_type === 'free_catapult') {
      await pool.query('UPDATE users SET free_catapults = free_catapults + 1 WHERE telegram_id = $1', [telegram_id]);
    } else if (reward_type === 'double_loot') {
      await pool.query("UPDATE users SET double_loot_until = NOW() + INTERVAL '15 minutes' WHERE telegram_id = $1", [telegram_id]);
    } else {
      return res.status(400).json({ error: 'نوع مكافأة غير صالح' });
    }

    await pool.query(
      "INSERT INTO transactions (user_id, source, item_id, amount) VALUES ($1, 'adsgram', $2, 0.01)",
      [telegram_id, reward_type]
    );

    const updated = await getFullUser(telegram_id);
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: 'تعذر منح المكافأة' });
  }
});

// المهام الترويجية وقنوات الشركاء
app.get('/api/tasks', async (req, res) => {
  const telegramId = req.query.telegram_id;
  try {
    const tasksRes = await pool.query(
      `SELECT t.*, (ut.user_id IS NOT NULL) AS completed
       FROM tasks t
       LEFT JOIN user_tasks ut ON t.id = ut.task_id AND ut.user_id = $1
       WHERE t.is_active = TRUE
       ORDER BY t.id ASC`,
      [telegramId || 0]
    );
    res.json(tasksRes.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load tasks' });
  }
});

app.post('/api/tasks/complete', async (req, res) => {
  const { telegram_id, task_id } = req.body;
  try {
    const taskRes = await pool.query('SELECT * FROM tasks WHERE id = $1 AND is_active = TRUE', [task_id]);
    if (taskRes.rowCount === 0) return res.status(404).json({ error: 'المهمة غير متاحة' });
    const task = taskRes.rows[0];

    const insertRes = await pool.query(
      'INSERT INTO user_tasks (user_id, task_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING task_id',
      [telegram_id, task_id]
    );
    if (insertRes.rowCount === 0) return res.status(400).json({ error: 'تم استلام مكافأة هذه المهمة مسبقاً' });

    await pool.query(
      'UPDATE users SET gold = gold + $1, energy = LEAST(max_energy, energy + $2) WHERE telegram_id = $3',
      [task.reward_gold, task.reward_energy, telegram_id]
    );
    await pool.query(
      "INSERT INTO transactions (user_id, source, item_id, amount) VALUES ($1, 'sponsor_task', $2, 0.05)",
      [telegram_id, `task_${task_id}`]
    );

    const updated = await getFullUser(telegram_id);
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: 'تعذر إتمام المهمة' });
  }
});

// منطق الهجوم والدفاع اللحظي (يدعم الهجوم الفردي فوراً بدون إجبار على التحالف)
io.on('connection', (socket) => {
  socket.on('attack_region', async ({ telegram_id, region_id, attack_type = 'light', lang = 'en' }) => {
    try {
      const user = await getFullUser(telegram_id);
      if (!user) return socket.emit('action_error', { message: msg(lang, 'reload') });

      const regRes = await pool.query('SELECT * FROM regions WHERE id = $1', [region_id]);
      const region = regRes.rows[0];
      if (!region) return socket.emit('action_error', { message: msg(lang, 'not_found') });

      // تعزيز الأسوار إذا كانت القلعة تابعة لتحالف اللاعب
      if (attack_type === 'reinforce') {
        if (!user.clan_id || region.owner_clan_id !== user.clan_id) {
          return socket.emit('action_error', { message: msg(lang, 'reinforce_own_only') });
        }
        if (user.gold < 40) return socket.emit('action_error', { message: msg(lang, 'need_gold_reinforce') });
        await pool.query('UPDATE users SET gold = gold - 40 WHERE telegram_id = $1', [telegram_id]);
        await pool.query(
          'UPDATE regions SET defense_power = LEAST(max_defense + 50, defense_power + 60) WHERE id = $1',
          [region_id]
        );
        const updatedUser = await getFullUser(telegram_id);
        io.emit('map_updated', { regions: await getMapRows(), event: { region_id, type: 'reinforce' } });
        return socket.emit('user_updated', updatedUser);
      }

      if (user.clan_id && region.owner_clan_id === user.clan_id) {
        return socket.emit('action_error', { message: msg(lang, 'already_owned') });
      }

      // شرط المسار الاستراتيجي للعرش المركزي
      if (region.type === 'throne') {
        if (!user.clan_id) {
          return socket.emit('action_error', { message: msg(lang, 'throne_clan_req') });
        }
        const neighbors = Array.isArray(region.neighbors) ? region.neighbors : [];
        const ownedNeighbor = await pool.query(
          'SELECT id FROM regions WHERE id = ANY($1::int[]) AND owner_clan_id = $2 LIMIT 1',
          [neighbors, user.clan_id]
        );
        if (ownedNeighbor.rowCount === 0) {
          return socket.emit('action_error', { message: msg(lang, 'throne_neighbor_req') });
        }
      }

      if (user.energy < 1) {
        return socket.emit('action_error', { message: msg(lang, 'no_energy') });
      }

      let damage = user.attack_power || 25;
      if (attack_type === 'catapult') {
        if (user.free_catapults > 0) {
          await pool.query('UPDATE users SET free_catapults = free_catapults - 1 WHERE telegram_id = $1', [telegram_id]);
        } else if (user.gold >= 60) {
          await pool.query('UPDATE users SET gold = gold - 60 WHERE telegram_id = $1', [telegram_id]);
        } else {
          return socket.emit('action_error', { message: msg(lang, 'no_catapult') });
        }
        damage = damage * 2;
      }

      const hasDoubleLoot = user.double_loot_until && new Date(user.double_loot_until) > new Date();
      const rushBonus = isRushHour() ? 2 : 1;
      const goldEarned = (attack_type === 'catapult' ? 15 : 8) * (hasDoubleLoot ? 2 : 1) * rushBonus;

      await pool.query(
        'UPDATE users SET energy = energy - 1, gold = gold + $1 WHERE telegram_id = $2',
        [goldEarned, telegram_id]
      );

      const newDef = Math.max(0, region.defense_power - damage);
      let captured = false;

      if (newDef === 0) {
        if (user.clan_id) {
          captured = true;
          await pool.query(
            'UPDATE regions SET owner_clan_id = $1, defense_power = max_defense, last_captured_at = NOW() WHERE id = $2',
            [user.clan_id, region_id]
          );
          await pool.query('UPDATE clans SET total_points = total_points + $1 WHERE id = $2', [region.type === 'throne' ? 100 : 30, user.clan_id]);
        } else {
          // اللاعب الفردي يحصل على مكافأة غارة عند كسر الأسوار
          await pool.query('UPDATE regions SET defense_power = max_defense WHERE id = $1', [region_id]);
          await pool.query('UPDATE users SET gold = gold + 20 WHERE telegram_id = $1', [telegram_id]);
          socket.emit('action_notice', { message: msg(lang, 'solo_raid_bonus') });
        }
      } else {
        await pool.query('UPDATE regions SET defense_power = $1 WHERE id = $2', [newDef, region_id]);
        if (region.owner_clan_id) {
          notifyClanUnderAttack(region.owner_clan_id, region.name, user.first_name || 'Commander');
        }
      }

      await pool.query(
        'INSERT INTO battles (region_id, attacker_user_id, attacker_clan_id, attack_type, damage_dealt, captured) VALUES ($1, $2, $3, $4, $5, $6)',
        [region_id, telegram_id, user.clan_id || null, attack_type, damage, captured]
      );

      const updatedUser = await getFullUser(telegram_id);
      io.emit('map_updated', {
        regions: await getMapRows(),
        event: { region_id, type: captured ? 'captured' : attack_type, damage }
      });
      socket.emit('user_updated', updatedUser);
    } catch (err) {
      console.error('Attack Error:', err);
      socket.emit('action_error', { message: msg(lang, 'attack_error') });
    }
  });
});

// توزيع عوائد القلاع كل 15 دقيقة تلقائياً
setInterval(async () => {
  try {
    await pool.query(`
      UPDATE users u
      SET gold = gold + sub.share
      FROM (
        SELECT cm.user_id, GREATEST(5, FLOOR(SUM(r.gold_per_hour) / 4 / GREATEST(1, COUNT(cm2.user_id))))::int AS share
        FROM regions r
        JOIN clan_members cm ON r.owner_clan_id = cm.clan_id
        JOIN clan_members cm2 ON r.owner_clan_id = cm2.clan_id
        GROUP BY cm.user_id
      ) sub
      WHERE u.telegram_id = sub.user_id
    `);
  } catch (err) {
    console.error('Hourly Gold Tick Error:', err.message);
  }
}, 15 * 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  if (process.env.BOT_TOKEN) {
    bot.start().catch((e) => console.error('Bot start error:', e));
  }
});
