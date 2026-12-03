const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// ==================== НАСТРОЙКИ ====================
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'typeweb2026';
const ADMIN_PATH = '/admin-f438de4893-ss3'; // Секретный путь

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "default-src": ["'self'"],
        "connect-src": ["'self'", "https://formspree.io"], // Разрешаем fetch к Formspree
        "form-action": ["'self'", "https://formspree.io"], // Разрешаем отправку формы
        "script-src": ["'self'", "'unsafe-inline'"], // Разрешаем встроенные скрипты
      },
    },
  })
);
app.use(express.json());
app.use(express.static(__dirname));

// Rate limit (100 запросов за 15 минут)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

// Хранилище заявок (в памяти)
let orders = [];

// ==================== СТРАНИЦЫ ====================

// Главная страница (лендинг)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Секретная админ-панель
app.get(ADMIN_PATH, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// ==================== API ====================

// Проверка работы сервера
app.get('/api/products', (req, res) => {
    res.json({
        status: 'ok',
        count: 3,
        data: [
            { id: 1, name: 'Ноутбук', price: 75000 },
            { id: 2, name: 'Монитор', price: 25000 },
            { id: 3, name: 'Клавиатура', price: 3000 }
        ]
    });
});

// Информация о компании
app.get('/api/copyright', (req, res) => {
    try {
        const companyName = process.env.COMPANY_NAME || 'TypeWeb';
        const currentYear = new Date().getFullYear();
        res.json({ company: companyName, year: currentYear });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Принять заявку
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
    console.log('Новая заявка:', newOrder);
    res.json({ success: true, message: 'Заявка принята!' });
});

// Проверка пароля админа
function checkAdmin(req, res, next) {
    const password = req.query.password || req.headers['x-admin-password'];
    if (password === ADMIN_PASSWORD) {
        next();
    } else {
        res.status(401).json({ error: 'Доступ запрещен. Введите пароль.' });
    }
}

// Получить все заявки (только с паролем)
app.get('/api/orders', checkAdmin, (req, res) => {
    res.json({ count: orders.length, orders: orders });
});

// Удалить заявку (только с паролем)
app.delete('/api/orders/:id', checkAdmin, (req, res) => {
    const id = parseInt(req.params.id);
    orders = orders.filter(o => o.id !== id);
    res.json({ success: true });
});

// ==================== ЗАПУСК ====================
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Админка доступна по адресу: http://localhost:${port}${ADMIN_PATH}`);
});
