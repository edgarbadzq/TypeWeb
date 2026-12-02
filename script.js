document.getElementById('orderForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const project = document.getElementById('project').value;
    const messageDiv = document.getElementById('message');

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, project })
        });
        const data = await response.json();
        if (response.ok) {
            messageDiv.textContent = '✅ Заявка успешно отправлена! Мы свяжемся с вами.';
            messageDiv.className = 'message success';
            document.getElementById('orderForm').reset();
        } else {
            messageDiv.textContent = '❌ Ошибка: ' + (data.error || 'Попробуйте позже');
            messageDiv.className = 'message error';
        }
    } catch (error) {
        messageDiv.textContent = '❌ Ошибка соединения с сервером.';
        messageDiv.className = 'message error';
    }
});
