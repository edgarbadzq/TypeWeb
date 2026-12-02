const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const port = process.env.PORT || 3000;

// Защита от DDoS и брутфорса
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 100 // 100 запросов с одного IP
});

app.use(helmet());
app.use(limiter);

// Эндпоинт для проверки работы сервера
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

// Эндпоинт для проверки названия компании
app.get('/api/copyright', (req, res) => {
    try {
        const companyName = process.env.COMPANY_NAME || 'TypeWeb';
        const currentYear = new Date().getFullYear();
        res.json({ company: companyName, year: currentYear });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Главная страница (чтобы не было ошибки Cannot GET /)
app.get('/', (req, res) => {
    res.send('<h1>Сервер TypeWeb успешно работает!</h1><p>Перейдите по адресу <a href="/api/copyright">/api/copyright</a>, чтобы увидеть данные.</p>');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
