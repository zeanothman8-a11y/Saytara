// Server URL, Bot Username, and AdsGram Block ID
// تأكد أن ADSGRAM_BLOCK_ID يطابق رقم البلوك الخاص بالمنصة الجديدة في لوحة تحكم AdsGram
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
  first_name: 'Commander',
  username: 'tester'
};

let currentLang = localStorage.getItem('saytara_lang') || 'en';

const I18N = {
  en: {
    lang_btn: '🌐 عربي',
    no_clan: 'No Clan',
    rush_banner: '🔥 <strong>Rush Hour Active!</strong> 2x Gold Loot now',
    map_title: '🗺️ Live Conquest Map',
    map_hint: 'Tap a castle to attack or reinforce',
    quick_ad_title: '⚡ Need Energy? (+5 ⚡)',
    quick_ad_sub: 'Watch a short rewarded ad for +5 Energy',
    watch_ad_btn: '🎬 Watch Ad',
    strike_power: 'Strike Power',
    boost_off: '✨ 2x Loot: Inactive',
    boost_on: '✨ 2x Loot: Active!',
    create_clan_title: '🛡️ Create Your Clan',
    clan_name_ph: 'Clan Name (e.g. Desert Hawks)',
    clan_tag_ph: 'Tag (HAWK)',
    banner_color: 'Banner Color:',
    create_clan_btn: 'Create Clan',
    leaderboard_title: '🏆 Weekly Clan Leaderboard',
    upgrades_title: '⚒️ Army & Power Upgrades',
    upg_power_title: '⚔️ Upgrade Weapon (+10 Damage)',
    upg_power_desc: 'Increases base damage against castle walls',
    upg_energy_title: '⚡ Expand Energy Cap (+2 Max)',
    upg_energy_desc: 'Store more energy for longer battles',
    upg_catapult_title: '💣 Fire Catapult (+1)',
    upg_catapult_desc: 'Deals 2x siege damage to any castle',
    upgrade_btn: 'Upgrade',
    craft_btn: 'Craft',
    supplies_title: '🎁 Free Battle Supplies (Ads)',
    sup_energy_title: '⚡ Instant Energy Refill (+5 ⚡)',
    sup_energy_desc: 'Watch an ad to recharge immediately',
    sup_catapult_title: '💣 Free Fire Catapult (+1 💣)',
    sup_catapult_desc: 'Watch an ad to get a 2x siege weapon',
    sup_loot_title: '✨ 2x Gold Loot (15 Mins)',
    sup_loot_desc: 'Double your gold rewards from every attack',
    invite_title: '👥 Invite a Commander (+75 🪙 +2 ⚡)',
    invite_desc: 'Share your clan invite link and earn together',
    invite_btn: 'Invite',
    tasks_title: '📜 Partner & Allied Missions',
    nav_map: 'Map',
    nav_clans: 'Clans',
    nav_upgrades: 'Upgrades',
    nav_supplies: 'Supplies',
    unclaimed: 'Unclaimed',
    owner: 'Owner',
    yield: 'Yield',
    defense: 'Defense',
    reinforce_btn: '🛡️ Reinforce Walls (+60 DEF for 40 🪙)',
    light_atk_btn: '⚔️ Quick Attack (1 ⚡)',
    catapult_btn: '💣 Catapult 2x',
    free: 'Free',
    your_clan: '🛡️ Your Clan',
    role_leader: 'Leader',
    role_member: 'Member',
    leave: 'Leave',
    join: 'Join',
    join_prompt: 'Join or create a clan to capture castles and earn hourly gold!',
    castles: 'castles',
    members: 'members',
    pts: 'pts',
    done: 'Done ✓',
    go: 'Open',
    loading_map: 'Loading battle map...',
    toast_clan_created: 'Clan created!',
    toast_clan_joined: 'Joined clan!',
    toast_upgraded: 'Upgrade complete!',
    toast_reward: 'Supply reward claimed!',
    toast_ad_incomplete: 'Finish the ad to claim your reward',
    toast_task_done: 'Mission reward claimed!',
    toast_conn_err: 'Unable to connect to server'
  },
  ar: {
    lang_btn: '🌐 EN',
    no_clan: 'بدون تحالف',
    rush_banner: '🔥 <strong>ساعة الذروة مفعّلة!</strong> غنائم الذهب مضاعفة 2x الآن',
    map_title: '🗺️ خريطة السيطرة الحية',
    map_hint: 'اضغط على أي قلعة للهجوم أو التعزيز',
    quick_ad_title: '⚡ تحتاج طاقة؟ (+5 ⚡)',
    quick_ad_sub: 'شاهد إعلاناً قصيراً واحصل على +5 طاقة فوراً',
    watch_ad_btn: '🎬 شاهد إعلاناً',
    strike_power: 'قوة الضربة',
    boost_off: '✨ غنائم مضاعفة: غير مفعّل',
    boost_on: '✨ غنائم مضاعفة 2x مفعّلة!',
    create_clan_title: '🛡️ أنشئ تحالفك الخاص',
    clan_name_ph: 'اسم التحالف (مثال: صقور الشام)',
    clan_tag_ph: 'الرمز (SYR)',
    banner_color: 'لون الراية:',
    create_clan_btn: 'تأسيس التحالف',
    leaderboard_title: '🏆 لوحة المتصدرين والتحالفات',
    upgrades_title: '⚒️ تطوير الجيش والقدرات',
    upg_power_title: '⚔️ تقوية السلاح (+10 ضرر)',
    upg_power_desc: 'يزيد الضرر الأساسي ضد أسوار القلاع',
    upg_energy_title: '⚡ توسيع مخزون الطاقة (+2 حد أقصى)',
    upg_energy_desc: 'يسمح بتخزين طاقة أكبر للمعارك المتواصلة',
    upg_catapult_title: '💣 تجهيز منجنيق ناري (+1)',
    upg_catapult_desc: 'يضرب القلعة بضعف الضرر (2x)',
    upgrade_btn: 'ترقية',
    craft_btn: 'تجهيز',
    supplies_title: '🎁 إمدادات المعركة المجانية (إعلانات)',
    sup_energy_title: '⚡ شحن طاقة فوري (+5 ⚡)',
    sup_energy_desc: 'تعبئة سريعة للعودة للمعركة فوراً',
    sup_catapult_title: '💣 منجنيق ناري مجاني (+1 💣)',
    sup_catapult_desc: 'وفّر ذهبك واحصل على ضربة مدمرة 2x',
    sup_loot_title: '✨ مضاعفة الغنائم 2x (15 دقيقة)',
    sup_loot_desc: 'ضاعف أرباح الذهب من كل هجوم تشنه',
    invite_title: '👥 ادعُ قائداً جديداً (+75 🪙 +2 ⚡)',
    invite_desc: 'شارك رابط تحالفك واربح مع كل صديق ينضم',
    invite_btn: 'دعوة',
    tasks_title: '📜 مهام الحلفاء والشركاء',
    nav_map: 'الخريطة',
    nav_clans: 'التحالفات',
    nav_upgrades: 'الترقيات',
    nav_supplies: 'الإمدادات',
    unclaimed: 'غير محتلة',
    owner: 'المالك',
    yield: 'العائد',
    defense: 'قوة الدفاع',
    reinforce_btn: '🛡️ تعزيز الأسوار (+60 دفاع بـ 40 🪙)',
    light_atk_btn: '⚔️ هجوم سريع (1 ⚡)',
    catapult_btn: '💣 منجنيق 2x',
    free: 'مجاني',
    your_clan: '🛡️ تحالفك',
    role_leader: 'القائد',
    role_member: 'عضو',
    leave: 'مغادرة',
    join: 'انضمام',
    join_prompt: 'انضم لتحالف أو أسّس تحالفك لتتمكن من احتلال القلاع وحصد الذهب الساعي!',
    castles: 'قلاع',
    members: 'أعضاء',
    pts: 'نقطة',
    done: 'مكتملة ✓',
    go: 'تنفيذ',
    loading_map: 'جاري تحميل خريطة المعركة...',
    toast_clan_created: 'تم تأسيس التحالف بنجاح!',
    toast_clan_joined: 'انضممت إلى التحالف!',
    toast_upgraded: 'تمت الترقية بنجاح!',
    toast_reward: 'تم تفعيل الإمداد بنجاح!',
    toast_ad_incomplete: 'أكمل الإعلان للحصول على الإمداد',
    toast_task_done: 'تم استلام مكافأة المهمة!',
    toast_conn_err: 'تعذر الاتصال بالخادم'
  }
};

const REGION_EN_NAMES = {
  1: 'North Citadel',
  2: 'Gold Valley',
  3: 'East Bastion',
  4: 'West Gate',
  5: 'South Fortress',
  6: 'South Mine',
  7: 'Central Throne'
};

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function getRegionName(r) {
  if (currentLang === 'en' && REGION_EN_NAMES[r.id]) return REGION_EN_NAMES[r.id];
  return r.name;
}

function showMapLoading() {
  const nodesLayer = document.getElementById('map-nodes');
  if (nodesLayer && !currentRegions.length) {
    nodesLayer.innerHTML = `<text x="300" y="220" text-anchor="middle" fill="#94a3b8" font-size="14">${t('loading_map')}</text>`;
  }
}

function applyLanguage() {
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('btn-lang').textContent = t('lang_btn');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key === 'rush_banner') el.innerHTML = t(key);
    else el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
  });

  if (currentUser) updateUserUI(currentUser);
  if (currentRegions.length) renderMap(currentRegions);
  else showMapLoading();
  if (document.getElementById('tab-clans').classList.contains('active')) loadClans();
  if (document.getElementById('tab-supplies').classList.contains('active')) loadTasks();
}

window.toggleLang = function () {
  currentLang = currentLang === 'en' ? 'ar' : 'en';
  localStorage.setItem('saytara_lang', currentLang);
  applyLanguage();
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

async function fetchWithRetry(url, options = {}, retries = 4, delayMs = 4000) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return res;
      if (res.status < 500) return res;
    } catch (err) {
      if (i === retries - 1) throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  throw new Error('Server unreachable');
}

function updateUserUI(user) {
  if (!user) return;
  currentUser = user;
  document.getElementById('player-name').textContent = user.first_name || 'Commander';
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
    badge.textContent = t('no_clan');
    badge.style.background = '#334155';
  }

  const boostBadge = document.getElementById('double-loot-badge');
  const hasBoost = user.double_loot_until && new Date(user.double_loot_until) > new Date();
  boostBadge.textContent = hasBoost ? t('boost_on') : t('boost_off');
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
      <text x="${r.pos_x}" y="${r.pos_y + radius + 22}" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="bold">${getRegionName(r)}</text>
      <text x="${r.pos_x}" y="${r.pos_y + radius + 34}" text-anchor="middle" fill="#94a3b8" font-size="9">${r.clan_tag ? `[${r.clan_tag}]` : t('unclaimed')}</text>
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
    <h3>${getRegionGlyph(region.type)} ${getRegionName(region)}</h3>
    <p style="font-size:12px; color:#94a3b8; margin-top:4px;">
      ${t('owner')}: <strong>${region.clan_name ? `[${region.clan_tag}] ${region.clan_name}` : `🏳️ ${t('unclaimed')}`}</strong> | ${t('yield')}: +${region.gold_per_hour} 🪙/h
    </p>
    <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div></div>
    <p style="font-size:12px;">${t('defense')}: <strong>${region.defense_power} / ${region.max_defense || 150}</strong></p>
    <div class="modal-actions">
      ${
        isOwn
          ? `<button class="btn btn-emerald" style="grid-column: span 2;" onclick="sendAttack(${region.id}, 'reinforce')">${t('reinforce_btn')}</button>`
          : `
            <button class="btn btn-danger" onclick="sendAttack(${region.id}, 'light')">${t('light_atk_btn')}</button>
            <button class="btn btn-gold" onclick="sendAttack(${region.id}, 'catapult')">${t('catapult_btn')} (${currentUser?.free_catapults > 0 ? t('free') : '60 🪙'})</button>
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
  socket.emit('attack_region', {
    telegram_id: tgUser.id,
    region_id: regionId,
    attack_type: attackType,
    lang: currentLang
  });
};

function renderMyClanBox() {
  const box = document.getElementById('my-clan-box');
  const createBox = document.getElementById('create-clan-box');
  if (currentUser?.clan_id) {
    createBox.classList.add('hidden');
    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h3>${t('your_clan')}: [${currentUser.clan_tag}] ${currentUser.clan_name}</h3>
          <p style="font-size:12px; color:#94a3b8; margin-top:4px;">${currentUser.clan_role === 'leader' ? t('role_leader') : t('role_member')}</p>
        </div>
        <button class="btn btn-muted" onclick="leaveClan()">${t('leave')}</button>
      </div>
    `;
  } else {
    createBox.classList.remove('hidden');
    box.innerHTML = `<p style="font-size:13px; color:#fbbf24;">${t('join_prompt')}</p>`;
  }
}

async function loadClans() {
  const res = await fetchWithRetry(`${SERVER_URL}/api/clans`);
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
        <p>🏰 ${c.castles_count} ${t('castles')} | 👥 ${c.member_count} ${t('members')} | 🏆 ${c.total_points} ${t('pts')}</p>
      </div>
      ${isMine ? `<span class="clan-badge">${t('your_clan')}</span>` : `<button class="btn btn-primary" onclick="joinClan(${c.id})">${t('join')}</button>`}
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
  showToast(t('toast_clan_created'));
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
  showToast(t('toast_clan_joined'));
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
  showToast(t('toast_upgraded'));
};

window.claimAdReward = async (rewardType) => {
  try {
    if (window.Adsgram && ADSGRAM_BLOCK_ID && ADSGRAM_BLOCK_ID !== 'YOUR_ADSGRAM_BLOCK_ID') {
      const AdController = window.Adsgram.init({ blockId: String(ADSGRAM_BLOCK_ID) });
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
    showToast(t('toast_reward'));
  } catch (e) {
    showToast(t('toast_ad_incomplete'));
  }
};

async function loadTasks() {
  const res = await fetchWithRetry(`${SERVER_URL}/api/tasks?telegram_id=${tgUser.id}`);
  const tasks = await res.json();
  const list = document.getElementById('tasks-list');
  list.innerHTML = '';

  tasks.forEach((task) => {
    const card = document.createElement('div');
    card.className = 'supply-card';
    card.innerHTML = `
      <div>
        <h4>${task.title}</h4>
        <p>${task.description} (+${task.reward_gold} 🪙, +${task.reward_energy} ⚡)</p>
      </div>
      ${
        task.completed
          ? `<span class="clan-badge">${t('done')}</span>`
          : `<button class="btn btn-primary" onclick="completeTask(${task.id}, '${task.url}')">${t('go')}</button>`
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
      showToast(t('toast_task_done'));
    }
  }, 2000);
};

document.getElementById('btn-invite').addEventListener('click', () => {
  const inviteLink = `https://t.me/${BOT_USERNAME}?start=ref_${tgUser.id}`;
  const shareText = currentLang === 'ar' ? 'انضم لتحالفي في لعبة سيطرة واحصل على ذهب مجاني!' : 'Join my clan in Saytara and earn free gold!';
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(shareText)}`;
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
socket.on('action_notice', (data) => showToast(data.message));

async function initGame() {
  applyLanguage();
  showMapLoading();
  try {
    const userRes = await fetchWithRetry(`${SERVER_URL}/api/user/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        telegram_id: tgUser.id,
        username: tgUser.username,
        first_name: tgUser.first_name
      })
    });
    updateUserUI(await userRes.json());

    const mapRes = await fetchWithRetry(`${SERVER_URL}/api/map`);
    const mapData = await mapRes.json();
    renderMap(mapData.regions || mapData);
    if (mapData.rush_hour) document.getElementById('rush-banner').classList.remove('hidden');
  } catch (err) {
    showToast(t('toast_conn_err'));
  }
}

initGame();
