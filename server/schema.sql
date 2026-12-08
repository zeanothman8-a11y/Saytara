-- 1. جدول اللاعبين
CREATE TABLE users (
    telegram_id BIGINT PRIMARY KEY,          -- معرف المستخدم الرسمي في تلغرام
    username VARCHAR(100),                   -- اسم المستخدم
    first_name VARCHAR(100),
    gold INT DEFAULT 100,                    -- عملة اللعبة الأساسية
    energy INT DEFAULT 10,                   -- الطاقة المطلوبة للهجوم
    max_energy INT DEFAULT 10,
    shield_until TIMESTAMPTZ,                -- وقت انتهاء درع الحماية (من الإعلان أو الشراء)
    referred_by BIGINT REFERENCES users(telegram_id), -- من دعاه للعبة
    referral_count INT DEFAULT 0,            -- عدد الأصدقاء الذين دعاهم
    last_energy_update TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. جدول التحالفات (العشائر)
CREATE TABLE clans (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    tag VARCHAR(6) UNIQUE NOT NULL,          -- رمز التحالف مثل [SYR]
    leader_id BIGINT REFERENCES users(telegram_id),
    total_points INT DEFAULT 0,              -- نقاط الموسم الأسبوعي
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. أعضاء التحالفات
CREATE TABLE clan_members (
    clan_id INT REFERENCES clans(id) ON DELETE CASCADE,
    user_id BIGINT PRIMARY KEY REFERENCES users(telegram_id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member',       -- leader, officer, member
    joined_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. مناطق الخريطة (القلاع التي يتنافس عليها اللاعبون)
CREATE TABLE regions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    owner_clan_id INT REFERENCES clans(id) ON DELETE SET NULL,
    defense_power INT DEFAULT 100,           -- قوة الدفاع الحالية للمنطقة
    gold_per_hour INT DEFAULT 20,            -- العائد الساعي للتحالف المسيطر
    pos_x INT NOT NULL,                      -- إحداثي X على الخريطة
    pos_y INT NOT NULL,                      -- إحداثي Y على الخريطة
    last_captured_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. سجل المعارك والهجمات
CREATE TABLE battles (
    id SERIAL PRIMARY KEY,
    region_id INT REFERENCES regions(id),
    attacker_user_id BIGINT REFERENCES users(telegram_id),
    attacker_clan_id INT REFERENCES clans(id),
    damage_dealt INT NOT NULL,
    captured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. سجل الأرباح والمكافآت (نجوم تلغرام، TON، وإعلانات AdsGram)
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(telegram_id),
    source VARCHAR(20) NOT NULL,             -- 'stars', 'ton', 'adsgram'
    item_id VARCHAR(50) NOT NULL,            -- مثل: 'shield_2h' أو 'season_pass'
    amount NUMERIC(10, 4) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'completed',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- إدخال 5 مناطق مبدئية على الخريطة للاختبار
INSERT INTO regions (name, defense_power, gold_per_hour, pos_x, pos_y) VALUES
('قلعة الشمال', 150, 30, 150, 100),
('وادي الذهب', 250, 50, 300, 180),
('الحصن الشرقي', 150, 30, 450, 120),
('بوابة الجنوب', 180, 35, 280, 320),
('العرش المركزي', 400, 100, 300, 230);

