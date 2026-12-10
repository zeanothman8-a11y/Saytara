-- 1. جدول اللاعبين
CREATE TABLE IF NOT EXISTS users (
    telegram_id BIGINT PRIMARY KEY,
    username VARCHAR(100),
    first_name VARCHAR(100),
    gold INT DEFAULT 150,
    energy INT DEFAULT 10,
    max_energy INT DEFAULT 10,
    attack_power INT DEFAULT 25,
    free_catapults INT DEFAULT 1,
    double_loot_until TIMESTAMPTZ,
    shield_until TIMESTAMPTZ,
    referred_by BIGINT REFERENCES users(telegram_id) ON DELETE SET NULL,
    referral_count INT DEFAULT 0,
    last_energy_update TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. جدول التحالفات (العشائر)
CREATE TABLE IF NOT EXISTS clans (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    tag VARCHAR(6) UNIQUE NOT NULL,
    color VARCHAR(20) DEFAULT '#3b82f6',
    leader_id BIGINT REFERENCES users(telegram_id),
    total_points INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. أعضاء التحالفات
CREATE TABLE IF NOT EXISTS clan_members (
    clan_id INT REFERENCES clans(id) ON DELETE CASCADE,
    user_id BIGINT PRIMARY KEY REFERENCES users(telegram_id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member',
    joined_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. مناطق الخريطة (خريطة تكتيكية بمسارات متصلة)
CREATE TABLE IF NOT EXISTS regions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    type VARCHAR(20) DEFAULT 'castle',       -- castle, mine, fort, throne, treasure
    owner_clan_id INT REFERENCES clans(id) ON DELETE SET NULL,
    defense_power INT DEFAULT 150,
    max_defense INT DEFAULT 150,
    level INT DEFAULT 1,
    gold_per_hour INT DEFAULT 30,
    pos_x INT NOT NULL,
    pos_y INT NOT NULL,
    neighbors JSONB DEFAULT '[]'::jsonb,
    last_captured_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. سجل المعارك والهجمات
CREATE TABLE IF NOT EXISTS battles (
    id SERIAL PRIMARY KEY,
    region_id INT REFERENCES regions(id) ON DELETE CASCADE,
    attacker_user_id BIGINT REFERENCES users(telegram_id) ON DELETE SET NULL,
    attacker_clan_id INT REFERENCES clans(id) ON DELETE SET NULL,
    attack_type VARCHAR(20) DEFAULT 'light', -- light, catapult, reinforce
    damage_dealt INT NOT NULL,
    captured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. سجل المكافآت والإعلانات (AdsGram / الشركاء)
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    source VARCHAR(20) NOT NULL,             -- 'adsgram', 'sponsor_task', 'upgrade'
    item_id VARCHAR(50) NOT NULL,
    amount NUMERIC(10, 4) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'completed',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. جدول المهام والإمدادات (قنوات الشركاء / المهام الترويجية)
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(255),
    url TEXT NOT NULL,
    reward_gold INT DEFAULT 100,
    reward_energy INT DEFAULT 3,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS user_tasks (
    user_id BIGINT REFERENCES users(telegram_id) ON DELETE CASCADE,
    task_id INT REFERENCES tasks(id) ON DELETE CASCADE,
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, task_id)
);

-- إدخال 7 مناطق استراتيجية متصلة بمسارات (تؤدي إلى العرش المركزي)
INSERT INTO regions (id, name, type, defense_power, max_defense, gold_per_hour, pos_x, pos_y, neighbors) VALUES
(1, 'قلعة الشمال', 'castle', 150, 150, 30, 140, 90, '[2, 4, 7]'),
(2, 'وادي الذهب', 'mine', 220, 220, 60, 460, 90, '[1, 3, 7]'),
(3, 'الحصن الشرقي', 'fort', 180, 180, 35, 500, 230, '[2, 6, 7]'),
(4, 'معبر الغرب', 'fort', 180, 180, 35, 100, 230, '[1, 5, 7]'),
(5, 'بوابة الجنوب', 'castle', 160, 160, 30, 160, 360, '[4, 6, 7]'),
(6, 'منجم الجنوب', 'mine', 220, 220, 55, 440, 360, '[3, 5, 7]'),
(7, 'العرش المركزي', 'throne', 450, 450, 120, 300, 225, '[1, 2, 3, 4, 5, 6]')
ON CONFLICT (id) DO NOTHING;

SELECT setval('regions_id_seq', (SELECT COALESCE(MAX(id), 1) FROM regions));

-- مهام إمدادات مبدئية (يمكنك تعديل روابطها لقنواتك أو قنوات المعلنين)
INSERT INTO tasks (id, title, description, url, reward_gold, reward_energy) VALUES
(1, 'انضم لغرفة عمليات سيطرة', 'تابع نتائج الحروب اليومية وأكواد الهدايا', 'https://t.me/telegram', 120, 5),
(2, 'إمداد الحلفاء الاستراتيجي', 'تفقد قناة الشريك واحصل على دعم فوري لجيوشك', 'https://t.me/telegram', 150, 3)
ON CONFLICT (id) DO NOTHING;

SELECT setval('tasks_id_seq', (SELECT COALESCE(MAX(id), 1) FROM tasks));
