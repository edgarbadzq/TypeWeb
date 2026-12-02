const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(express.json());
app.use(express.static(__dirname)); // Раздача HTML, CSS, JS

// Rate limit (100 запросов за 15 минут)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

// Хранилище заявок (в памяти)
let orders = [];

// ==================== ЭНДПОИНТЫ ====================

// Главная страница (лендинг)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Админ-панель
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// API: проверка работы сервера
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

// API: информация о компании
app.get('/api/copyright', (req, res) => {
    try {
        const companyName = process.env.COMPANY_NAME || 'TypeWeb';
        const currentYear = new Date().getFullYear();
        res.json({ company: companyName, year: currentYear });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// API: принять заявку
app.post('/api/orders', (req, res) => {
    const { name, phone, project } = req.body;
    if (!name || !phone) {
        return res.status(400).json({ error: 'Имя и телефон обязательны' });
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

// API: получить все заявки
app.get('/api/orders', (req, res) => {
    res.json({ count: orders.length, orders: orders });
});

// API: удалить заявку
app.delete('/api/orders/:id', (req, res) => {
    const id = parseInt(req.params.id);
    orders = orders.filter(o => o.id !== id);
    res.json({ success: true });
});

// Запуск
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
