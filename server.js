const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// === Настройка Helmet ===
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                ...helmet.contentSecurityPolicy.getDefaultDirectives(),
                "script-src": ["'self'", "'unsafe-inline'", "https://www.google.com", "https://www.gstatic.com"],
                "frame-src": ["'self'", "https://www.google.com"],
                "connect-src": ["'self'", "https://formspree.io", "https://www.google.com"],
                "form-action": ["'self'", "https://formspree.io"],
                "img-src": ["'self'", "data:", "https://www.gstatic.com"],
            },
        },
    })
);

app.use(express.json());
app.use(express.static(__dirname));

// Rate limit
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use(limiter);

// Хранилище заявок (в памяти)
let orders = [];

// ==================== СТРАНИЦЫ ====================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin-f438de4893-ss3', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// ==================== API ====================
app.get('/api/copyright', (req, res) => {
    try {
        const companyName = process.env.COMPANY_NAME || 'TypeWeb';
        const currentYear = new Date().getFullYear();
        res.json({ company: companyName, year: currentYear });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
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
    console.log('Новая заявка:', newOrder);
    res.json({ success: true, message: 'Заявка принята!' });
});

app.get('/api/orders', (req, res) => {
    res.json({ count: orders.length, orders: orders });
});

app.delete('/api/orders/:id', (req, res) => {
    const id = parseInt(req.params.id);
    orders = orders.filter(o => o.id !== id);
    res.json({ success: true });
});

// ==================== ЗАПУСК ====================
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
