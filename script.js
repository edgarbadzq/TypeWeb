const GOOGLE_SCRIPT_URL = 'ВСТАВЬТЕ_СЮДА_ВАШУ_ССЫЛКУ_ИЗ_GOOGLE';

document.getElementById('orderForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const project = document.getElementById('project').value;
    const messageDiv = document.getElementById('message');

    // Показываем статус отправки
    messageDiv.textContent = '⏳ Отправка заявки...';
    messageDiv.className = 'message';

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Необходимо для отправки в Google Apps Script без ошибок браузера
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, project })
        });

        // При mode: 'no-cors' браузер не читает ответ, но если запрос прошел без сетевой ошибки — данные доставлены
        messageDiv.textContent = '✅ Заявка успешно отправлена! Мы свяжемся с вами.';
        messageDiv.className = 'message success';
        document.getElementById('orderForm').reset();

    } catch (error) {
        messageDiv.textContent = '❌ Ошибка соединения. Проверьте интернет и попробуйте снова.';
        messageDiv.className = 'message error';
    }
});
