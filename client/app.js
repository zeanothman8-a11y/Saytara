// ضع هنا رابط الخادم بعد رفعه على Render، ومعرّف البوت بدون @
const SERVER_URL = 'https://ai-contract-auditor.onrender.com/';
const BOT_USERNAME = 'SaytaraothmanBot';

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const tgUser = tg?.initDataUnsafe?.user || {
  id: 999999,
  first_name: 'مختبر',
  username: 'tester'
};

const socket = io(SERVER_URL);

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 2500);
}

function renderMap(regions) {
  const container = document.getElementById('regions-list');
  container.innerHTML = '';

  regions.forEach((region) => {
    const card = document.createElement('div');
    card.className = 'region-card';
    const ownerText = region.clan_name ? `🛡️ ${region.clan_name}` : '🏳️ غير محتلة';

    card.innerHTML = `
      <div class="region-info">
        <h3>🏰 ${region.name}</h3>
        <div class="region-meta">${ownerText} | الدفاع: ${region.defense_power} | +${region.gold_per_hour} 🪙/س</div>
      </div>
      <button class="attack-btn" onclick="attackRegion(${region.id})">⚔️ هجوم</button>
    `;
    container.appendChild(card);
  });
}

window.attackRegion = function (regionId) {
  if (tg?.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
  socket.emit('attack_region', { telegram_id: tgUser.id, region_id: regionId });
};

async function initGame() {
  document.getElementById('player-name').textContent = tgUser.first_name;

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
    const userData = await userRes.json();
    document.getElementById('gold').textContent = userData.gold ?? 100;
    document.getElementById('energy').textContent = userData.energy ?? 10;

    const mapRes = await fetch(`${SERVER_URL}/api/map`);
    const regions = await mapRes.json();
    renderMap(regions);
  } catch (err) {
    showToast('تعذر الاتصال بالخادم');
  }
}

socket.on('map_updated', (regions) => renderMap(regions));

socket.on('user_updated', (data) => {
  document.getElementById('energy').textContent = data.energy;
  document.getElementById('gold').textContent = data.gold;
});

socket.on('action_error', (err) => showToast(err.message));

// زر دعوة الأصدقاء (المحرك الفيروسي)
document.getElementById('btn-invite').addEventListener('click', () => {
  const inviteLink = `https://t.me/${BOT_USERNAME}?start=ref_${tgUser.id}`;
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent('انضم معي في لعبة سيطرة لنحتل القلاع معاً!')}`;
  if (tg) tg.openTelegramLink(shareUrl);
  else window.open(shareUrl, '_blank');
});

// زر الإعلان (سنربطه بـ AdsGram في الخطوة القادمة)
document.getElementById('btn-ad').addEventListener('click', () => {
  showToast('سيتم تفعيل إعلانات AdsGram هنا بعد النشر!');
});

initGame();
        
