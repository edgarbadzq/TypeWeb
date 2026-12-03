const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 3000;

// Секретный пароль для генерации кодов отзывов (поменяй на свой!)
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'typeweb2026';
const DATA_FILE = path.join(__dirname, 'data.json');

// Загрузка и сохранение данных (коды и отзывы)
function loadData() {
    if (!fs.existsSync(DATA_FILE)) {
        return { codes: [], reviews: [] };
    }
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch {
        return { codes: [], reviews: [] };
    }
}

function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// === Настройка Helmet ===
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                ...helmet.contentSecurityPolicy.getDefaultDirectives(),
                "form-action": ["'self'", "https://formspree.io"],
                "connect-src": ["'self'", "https://formspree.io"],
                "script-src": ["'self'", "'unsafe-inline'"],
            },
        },
    })
);

app.use(express.json());
app.use(express.static(__dirname));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

let orders = [];

// ==================== СТРАНИЦЫ ====================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/services', (req, res) => {
    res.sendFile(path.join(__dirname, 'services.html'));
});

app.get('/reviews', (req, res) => {
    res.sendFile(path.join(__dirname, 'reviews.html'));
});

// ==================== API ОТЗЫВОВ И КОДОВ ====================

// Секретная ссылка для генерации кода: /api/generate-code?secret=typeweb2026
app.get('/api/generate-code', (req, res) => {
    if (req.query.secret !== ADMIN_SECRET) {
        return res.status(403).send('<h1>Ошибка 403: Неверный пароль</h1>');
    }
    const data = loadData();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newCode = `TW-${randomNum}`;
    
    data.codes.push({ code: newCode, used: false, createdAt: new Date().toLocaleString('ru-RU') });
    saveData(data);

    res.send(`
        <div style="font-family: sans-serif; background: #0a0a1a; color: #fff; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center;">
            <p style="color: #94a3b8;">Одноразовый код для клиента создан:</p>
            <h1 style="color: #38bdf8; font-size: 48px; letter-spacing: 2px;">${newCode}</h1>
            <p style="color: #64748b;">Скопируйте и отправьте клиенту после оплаты</p>
        </div>
    `);
});

// Получить все отзывы
app.get('/api/reviews', (req, res) => {
    const data = loadData();
    res.json(data.reviews);
});

// Добавить новый отзыв по коду
app.post('/api/reviews', (req, res) => {
    const { name, project, rating, text, code } = req.body;
    if (!name || !text || !code) {
        return res.status(400).json({ error: 'Заполните имя, отзыв и код заказа' });
    }

    const data = loadData();
    const cleanCode = code.trim().toUpperCase();
    const codeObj = data.codes.find(c => c.code === cleanCode);

    if (!codeObj) {
        return res.status(400).json({ error: 'Неверный код заказа! Проверьте правильность ввода.' });
    }
    if (codeObj.used) {
        return res.status(400).json({ error: 'По этому коду отзыв уже был оставлен.' });
    }

    // Помечаем код использованным и сохраняем отзыв
    codeObj.used = true;
    const newReview = {
        id: Date.now(),
        name: name.trim(),
        project: project ? project.trim() : 'Разработка сайта',
        rating: Math.min(5, Math.max(1, parseInt(rating) || 5)),
        text: text.trim(),
        date: new Date().toLocaleDateString('ru-RU')
    };

    data.reviews.unshift(newReview); // Добавляем в начало списка
    saveData(data);

    res.json({ success: true, message: 'Спасибо! Ваш отзыв опубликован.' });
});

// ==================== СТАРОЕ API ====================
app.get('/api/copyright', (req, res) => {
    const companyName = process.env.COMPANY_NAME || 'TypeWeb';
    res.json({ company: companyName, year: new Date().getFullYear() });
});

app.post('/api/orders', (req, res) => {
    const { name, phone, project } = req.body;
    if (!name || !phone) {
        return res.status(400).json({ error: 'Имя и контакт обязательны' });
    }
    const newOrder = {
        id: orders.length + 1,
        name,
        phone,
        project: project || 'Не указан',
        date: new Date().toLocaleString('ru-RU')
    };
    orders.push(newOrder);
    res.json({ success: true, message: 'Заявка принята!' });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
