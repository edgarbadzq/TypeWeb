const GOOGLE_SCRIPT_URL = 'ВСТАВЬТЕ_СЮДА_ВАШУ_ССЫЛКУ_ИЗ_GOOGLE';

document.getElementById('orderForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const project = document.getElementById('project').value;
    const messageDiv = document.getElementById('message');

    messageDiv.textContent = '⏳ Отправка заявки...';
    messageDiv.className = 'message';

    // Формируем данные в стандартном формате формы
    const formData = new URLSearchParams();
    formData.append('name', name);
    formData.append('phone', phone);
    formData.append('project', project);

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            body: formData
        });

        messageDiv.textContent = '✅ Заявка успешно отправлена! Мы свяжемся с вами.';
        messageDiv.className = 'message success';
        document.getElementById('orderForm').reset();
    } catch (error) {
        messageDiv.textContent = '❌ Ошибка соединения.';
        messageDiv.className = 'message error';
    }
});
