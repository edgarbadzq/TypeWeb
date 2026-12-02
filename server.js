const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const port = 3000;

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});

app.use(helmet());
app.use(limiter);

app.get('/api/products', (req, res) => {
    res.json({ message: "Products list" });
});

app.get('/api/copyright', (req, res) => {
    try {
        const companyName = process.env.COMPANY_NAME || 'ООО ТехноСофт';
        const currentYear = new Date().getFullYear();
        res.json({ company: companyName, year: currentYear });
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});