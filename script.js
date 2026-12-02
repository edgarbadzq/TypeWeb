const ACCESS_KEY = 'f157043f-c9e8-4712-8d3f-0d91ab24733e';

document.getElementById('orderForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const project = document.getElementById('project').value;
    const messageDiv = document.getElementById('message');

    messageDiv.textContent = '⏳ Отправка заявки...';
    messageDiv.className = 'message';

    try {
        const response = await fetch('https://web3forms.com', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                access_key: ACCESS_KEY,
                subject: 'Новая заявка с сайта TypeWeb',
                Имя: name,
                Контакты: phone,
                Проект: project
            })
        });

        const result = await response.json();
        if (result.success) {
            messageDiv.textContent = '✅ Заявка успешно отправлена! Мы свяжемся с вами.';
            messageDiv.className = 'message success';
            document.getElementById('orderForm').reset();
        } else {
            messageDiv.textContent = '❌ Ошибка отправки: ' + result.message;
            messageDiv.className = 'message error';
        }
    } catch (error) {
        messageDiv.textContent = '❌ Ошибка соединения.';
        messageDiv.className = 'message error';
    }
});
