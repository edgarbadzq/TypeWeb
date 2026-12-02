const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwFD9jIEgWybJGwfV8o5LaaftyJBkhZK4WoeoScMsGG-jvedBtbTXlC-35tcUitwlYo/exec';

document.getElementById('orderForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const project = document.getElementById('project').value;
    const messageDiv = document.getElementById('message');

    messageDiv.textContent = '⏳ Отправка заявки...';
    messageDiv.className = 'message';

    const formData = new URLSearchParams();
    formData.append('name', name);
    formData.append('phone', phone);
    formData.append('project', project);

    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formData.toString()
    })
    .then(() => {
        messageDiv.textContent = '✅ Заявка успешно отправлена! Мы свяжемся с вами.';
        messageDiv.className = 'message success';
        document.getElementById('orderForm').reset();
    })
    .catch((error) => {
        messageDiv.textContent = '❌ Ошибка: ' + error.message;
        messageDiv.className = 'message error';
    });
});
