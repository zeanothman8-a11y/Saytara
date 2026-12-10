// ضع رابط الخادم على Render ومعرّف البوت ومعرّف AdsGram هنا
const SERVER_URL = 'https://saytara-i4sv.onrender.com';
const BOT_USERNAME = 'SaytaraothmanBot';
const ADSGRAM_BLOCK_ID = '64721';

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const tgUser = tg?.initDataUnsafe?.user || {
  id: 999999,
  first_name: 'قائد تجريبي',
  username: 'tester'
};

const socket = io(SERVER_URL);
let currentUser = null;
let currentRegions = [];
let selectedRegionId = null;

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 2800);
}

function updateUserUI(user) {
  if (!user) return;
  currentUser = user;
  document.getElementById('player-name').textContent = user.first_name || 'قائد';
  document.getElementById('gold').textContent = user.gold ?? 0;
  document.getElementById('energy').textContent = user.energy ?? 0;
  document.getElementById('max-energy').textContent = user.max_energy ?? 10;
  document.getElementById('catapults').textContent = user.free_catapults ?? 0;
  document.getElementById('stat-power').textContent = user.attack_power ?? 25;
  document.getElementById('cost-power').textContent = (user.attack_power || 25) * 4;
  document.getElementById('cost-energy').textContent = (user.max_energy || 10) * 15;

  const badge = document.getElementById('clan-badge');
  if (user.clan_id) {
    badge.textContent = `[${user.clan_tag}]`;
    badge.style.background = user.clan_color || '#3b82f6';
  } else {
    badge.textContent = 'بدون تحالف';
    badge.style.background = '#334155';
  }

  const boostBadge = document.getElementById('double-loot-badge');
  const hasBoost = user.double_loot_until && new Date(user.double_loot_until) > new Date();
  boostBadge.textContent = hasBoost ? '✨ غنائم مضاعفة 2x مفعّلة!' : '✨ غنائم مضاعفة: غير مفعّل';
  boostBadge.className = hasBoost ? 'boost-on' : 'boost-off';

  renderMyClanBox();
}

function getRegionGlyph(type) {
  if (type === 'throne') return '👑';
  if (type === 'mine') return '🪙';
  if (type === 'fort') return '🛡️';
  return '🏰';
}

function renderMap(regions, eventInfo = null) {
  currentRegions = regions;
  const pathsLayer = document.getElementById('map-paths');
  const nodesLayer = document.getElementById('map-nodes');
  pathsLayer.innerHTML = '';
  nodesLayer.innerHTML = '';

  const byId = new Map(regions.map((r) => [r.id, r]));
  const drawnEdges = new Set();

  regions.forEach((r) => {
    const neighbors = Array.isArray(r.neighbors) ? r.neighbors : [];
    neighbors.forEach((nId) => {
      const key = r.id < nId ? `${r.id}-${nId}` : `${nId}-${r.id}`;
      if (drawnEdges.has(key)) return;
      drawnEdges.add(key);
      const target = byId.get(nId);
      if (!target) return;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', r.pos_x);
      line.setAttribute('y1', r.pos_y);
      line.setAttribute('x2', target.pos_x);
      line.setAttribute('y2', target.pos_y);
      line.setAttribute('stroke', 'rgba(251,191,36,0.28)');
      line.setAttribute('stroke-width', '2.5');
      line.setAttribute('stroke-dasharray', '6 5');
      pathsLayer.appendChild(line);
    });
  });

  regions.forEach((r) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const isHit = eventInfo && eventInfo.region_id === r.id;
    g.setAttribute('class', `region-node ${isHit ? 'node-hit' : ''}`);
    g.onclick = () => openRegionModal(r.id);

    const color = r.clan_color || '#475569';
    const radius = r.type === 'throne' ? 30 : 23;
    const hpPct = Math.max(0, Math.min(100, (r.defense_power / (r.max_defense || 150)) * 100));

    g.innerHTML = `
      <circle cx="${r.pos_x}" cy="${r.pos_y}" r="${radius + 5}" fill="${color}" fill-opacity="0.22" />
      <circle cx="${r.pos_x}" cy="${r.pos_y}" r="${radius}" fill="#0f172a" stroke="${color}" stroke-width="3" />
      <text x="${r.pos_x}" y="${r.pos_y + 7}" text-anchor="middle" font-size="${r.type === 'throne' ? 24 : 18}">${getRegionGlyph(r.type)}</text>
      <rect x="${r.pos_x - 24}" y="${r.pos_y + radius + 5}" width="48" height="5" rx="2.5" fill="#1e293b" />
      <rect x="${r.pos_x - 24}" y="${r.pos_y + radius + 5}" width="${(48 * hpPct) / 100}" height="5" rx="2.5" fill="${color}" />
      <text x="${r.pos_x}" y="${r.pos_y + radius + 22}" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="bold">${r.name}</text>
      <text x="${r.pos_x}" y="${r.pos_y + radius + 34}" text-anchor="middle" fill="#94a3b8" font-size="9">${r.clan_tag ? `[${r.clan_tag}]` : 'غير محتلة'}</text>
    `;
    nodesLayer.appendChild(g);
  });

  if (selectedRegionId) openRegionModal(selectedRegionId, true);
}

function openRegionModal(regionId, isRefresh = false) {
  const region = currentRegions.find((r) => r.id === regionId);
  if (!region) return;
  selectedRegionId = regionId;

  const isOwn = currentUser?.clan_id && region.owner_clan_id === currentUser.clan_id;
  const pct = Math.round((region.defense_power / (region.max_defense || 150)) * 100);

  document.getElementById('modal-body').innerHTML = `
    <h3>${getRegionGlyph(region.type)} ${region.name}</h3>
    <p style="font-size:12px; color:#94a3b8; margin-top:4px;">
      المالك: <strong>${region.clan_name ? `[${region.clan_tag}] ${region.clan_name}` : '🏳️ غير محتلة'}</strong> | العائد: +${region.gold_per_hour} 🪙/س
    </p>
    <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div></div>
    <p style="font-size:12px;">قوة الدفاع: <strong>${region.defense_power} / ${region.max_defense || 150}</strong></p>
    <div class="modal-actions">
      ${
        isOwn
          ? `<button class="btn btn-emerald" style="grid-column: span 2;" onclick="sendAttack(${region.id}, 'reinforce')">🛡️ تعزيز الأسوار (+60 دفاع بـ 40 🪙)</button>`
          : `
            <button class="btn btn-danger" onclick="sendAttack(${region.id}, 'light')">⚔️ هجوم سريع (1 ⚡)</button>
            <button class="btn btn-gold" onclick="sendAttack(${region.id}, 'catapult')">💣 منجنيق 2x (${currentUser?.free_catapults > 0 ? 'مجاني' : '60 🪙'})</button>
          `
      }
    </div>
  `;

  if (!isRefresh) document.getElementById('region-modal').classList.remove('hidden');
}

document.getElementById('close-modal').onclick = () => {
  selectedRegionId = null;
  document.getElementById('region-modal').classList.add('hidden');
};

window.sendAttack = function (regionId, attackType) {
  if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
  socket.emit('attack_region', { telegram_id: tgUser.id, region_id: regionId, attack_type: attackType });
};

function renderMyClanBox() {
  const box = document.getElementById('my-clan-box');
  const createBox = document.getElementById('create-clan-box');
  if (currentUser?.clan_id) {
    createBox.classList.add('hidden');
    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h3>🛡️ تحالفك: [${currentUser.clan_tag}] ${currentUser.clan_name}</h3>
          <p style="font-size:12px; color:#94a3b8; margin-top:4px;">دورك: ${currentUser.clan_role === 'leader' ? 'القائد' : 'عضو'}</p>
        </div>
        <button class="btn btn-muted" onclick="leaveClan()">مغادرة</button>
      </div>
    `;
  } else {
    createBox.classList.remove('hidden');
    box.innerHTML = `<p style="font-size:13px; color:#fbbf24;">انضم لتحالف أو أسّس تحالفك لتتمكن من احتلال القلاع وحصد الذهب الساعي!</p>`;
  }
}

async function loadClans() {
  const res = await fetch(`${SERVER_URL}/api/clans`);
  const clans = await res.json();
  const list = document.getElementById('clans-list');
  list.innerHTML = '';

  clans.forEach((c, idx) => {
    const row = document.createElement('div');
    row.className = 'clan-row';
    const isMine = currentUser?.clan_id === c.id;
    row.innerHTML = `
      <div>
        <h4>#${idx + 1} <span style="color:${c.color}">[${c.tag}]</span> ${c.name}</h4>
        <p>🏰 ${c.castles_count} قلاع | 👥 ${c.member_count} أعضاء | 🏆 ${c.total_points} نقطة</p>
      </div>
      ${isMine ? '<span class="clan-badge">تحالفك</span>' : `<button class="btn btn-primary" onclick="joinClan(${c.id})">انضمام</button>`}
    `;
    list.appendChild(row);
  });
}

document.getElementById('btn-create-clan').onclick = async () => {
  const name = document.getElementById('clan-name-input').value;
  const tag = document.getElementById('clan-tag-input').value;
  const color = document.getElementById('clan-color-input').value;
  const res = await fetch(`${SERVER_URL}/api/clans/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ telegram_id: tgUser.id, name, tag, color })
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error);
  updateUserUI(data.user);
  loadClans();
  showToast('تم تأسيس التحالف بنجاح!');
};

window.joinClan = async (clanId) => {
  const res = await fetch(`${SERVER_URL}/api/clans/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ telegram_id: tgUser.id, clan_id: clanId })
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error);
  updateUserUI(data.user);
  loadClans();
  showToast('انضممت إلى التحالف!');
};

window.leaveClan = async () => {
  const res = await fetch(`${SERVER_URL}/api/clans/leave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ telegram_id: tgUser.id })
  });
  const data = await res.json();
  if (res.ok) {
    updateUserUI(data.user);
    loadClans();
  }
};

window.buyUpgrade = async (item) => {
  const res = await fetch(`${SERVER_URL}/api/shop/upgrade`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ telegram_id: tgUser.id, item })
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error);
  updateUserUI(data.user);
  showToast('تمت الترقية بنجاح!');
};

window.claimAdReward = async (rewardType) => {
  try {
    if (window.Adsgram && ADSGRAM_BLOCK_ID !== 'YOUR_ADSGRAM_BLOCK_ID') {
      const AdController = window.Adsgram.init({ blockId: ADSGRAM_BLOCK_ID });
      await AdController.show();
    }
    const res = await fetch(`${SERVER_URL}/api/rewards/adsgram`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telegram_id: tgUser.id, reward_type: rewardType })
    });
    const data = await res.json();
    if (!res.ok) return showToast(data.error);
    updateUserUI(data.user);
    showToast('تم تفعيل الإمداد بنجاح!');
  } catch (e) {
    showToast('أكمل الإعلان للحصول على الإمداد');
  }
};

async function loadTasks() {
  const res = await fetch(`${SERVER_URL}/api/tasks?telegram_id=${tgUser.id}`);
  const tasks = await res.json();
  const list = document.getElementById('tasks-list');
  list.innerHTML = '';

  tasks.forEach((t) => {
    const card = document.createElement('div');
    card.className = 'supply-card';
    card.innerHTML = `
      <div>
        <h4>${t.title}</h4>
        <p>${t.description} (+${t.reward_gold} 🪙, +${t.reward_energy} ⚡)</p>
      </div>
      ${
        t.completed
          ? '<span class="clan-badge">مكتملة ✓</span>'
          : `<button class="btn btn-primary" onclick="completeTask(${t.id}, '${t.url}')">تنفيذ</button>`
      }
    `;
    list.appendChild(card);
  });
}

window.completeTask = async (taskId, url) => {
  if (tg) tg.openTelegramLink(url);
  else window.open(url, '_blank');

  setTimeout(async () => {
    const res = await fetch(`${SERVER_URL}/api/tasks/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telegram_id: tgUser.id, task_id: taskId })
    });
    const data = await res.json();
    if (res.ok) {
      updateUserUI(data.user);
      loadTasks();
      showToast('تم استلام مكافأة المهمة!');
    }
  }, 2000);
};

document.getElementById('btn-invite').addEventListener('click', () => {
  const inviteLink = `https://t.me/${BOT_USERNAME}?start=ref_${tgUser.id}`;
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent('انضم لتحالفي في لعبة سيطرة واحصل على ذهب مجاني!')}`;
  if (tg) tg.openTelegramLink(shareUrl);
  else window.open(shareUrl, '_blank');
});

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'tab-clans') loadClans();
    if (btn.dataset.tab === 'tab-supplies') loadTasks();
  });
});

socket.on('map_updated', (payload) => {
  const regions = Array.isArray(payload) ? payload : payload.regions;
  renderMap(regions, payload.event || null);
});

socket.on('user_updated', (user) => updateUserUI(user));
socket.on('action_error', (err) => showToast(err.message));

async function initGame() {
  try {
    const userRes = await fetch(`${SERVER_URL}/api/user/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        telegram_id: tgUser.id,
        username: tgUser.username,
        first_name: tgUser.first_name
      })
    });
    updateUserUI(await userRes.json());

    const mapRes = await fetch(`${SERVER_URL}/api/map`);
    const mapData = await mapRes.json();
    renderMap(mapData.regions || mapData);
    if (mapData.rush_hour) document.getElementById('rush-banner').classList.remove('hidden');
  } catch (err) {
    showToast('تعذر الاتصال بالخادم');
  }
}

initGame();
