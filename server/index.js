require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const pool = require('./db');
const bot = require('./bot');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// فحص عمل الخادم
app.get('/', (req, res) => {
  res.send('Saytara Server is running!');
});

// جلب حالة الخريطة الحالية
app.get('/api/map', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, c.name AS clan_name, c.tag AS clan_tag
      FROM regions r
      LEFT JOIN clans c ON r.owner_clan_id = c.id
      ORDER BY r.id ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

// جلب بيانات اللاعب أو تسجيله
app.post('/api/user/sync', async (req, res) => {
  const { telegram_id, username, first_name } = req.body;
  if (!telegram_id) return res.status(400).json({ error: 'Missing telegram_id' });

  try {
    await pool.query(
      `INSERT INTO users (telegram_id, username, first_name)
       VALUES ($1, $2, $3)
       ON CONFLICT (telegram_id) DO UPDATE SET username = EXCLUDED.username`,
      [telegram_id, username || null, first_name || 'لاعب']
    );

    const userRes = await pool.query(
      `SELECT u.*, cm.clan_id, c.name AS clan_name, c.tag AS clan_tag
       FROM users u
       LEFT JOIN clan_members cm ON u.telegram_id = cm.user_id
       LEFT JOIN clans c ON cm.clan_id = c.id
       WHERE u.telegram_id = $1`,
      [telegram_id]
    );
    res.json(userRes.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Sync failed' });
  }
});

// منطق الهجوم اللحظي عبر Socket.io
io.on('connection', (socket) => {
  socket.on('attack_region', async ({ telegram_id, region_id }) => {
    try {
      const userRes = await pool.query('SELECT * FROM users WHERE telegram_id = $1', [telegram_id]);
      const user = userRes.rows[0];
      if (!user || user.energy < 1) {
        return socket.emit('action_error', { message: 'طاقتك غير كافية للهجوم!' });
      }

      const damage = 25;
      await pool.query('UPDATE users SET energy = energy - 1, gold = gold + 5 WHERE telegram_id = $1', [telegram_id]);

      const regRes = await pool.query(
        'UPDATE regions SET defense_power = GREATEST(0, defense_power - $1) WHERE id = $2 RETURNING *',
        [damage, region_id]
      );
      const region = regRes.rows[0];

      let captured = false;
      if (region && region.defense_power === 0) {
        captured = true;
        const clanRes = await pool.query('SELECT clan_id FROM clan_members WHERE user_id = $1', [telegram_id]);
        const clanId = clanRes.rows[0]?.clan_id || null;
        await pool.query(
          'UPDATE regions SET owner_clan_id = $1, defense_power = 150, last_captured_at = NOW() WHERE id = $2',
          [clanId, region_id]
        );
      }

      await pool.query(
        'INSERT INTO battles (region_id, attacker_user_id, damage_dealt, captured) VALUES ($1, $2, $3, $4)',
        [region_id, telegram_id, damage, captured]
      );

      // إرسال الخريطة المحدثة للجميع فوراً
      const updatedMap = await pool.query(`
        SELECT r.*, c.name AS clan_name, c.tag AS clan_tag
        FROM regions r LEFT JOIN clans c ON r.owner_clan_id = c.id ORDER BY r.id ASC
      `);
      io.emit('map_updated', updatedMap.rows);
      socket.emit('user_updated', { energy: user.energy - 1, gold: user.gold + 5 });
    } catch (err) {
      console.error('Attack Error:', err);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  if (process.env.BOT_TOKEN) {
    bot.start().catch((e) => console.error('Bot start error:', e));
  }
});
        
