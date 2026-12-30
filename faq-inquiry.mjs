export function formatQuestion(value) {
  return '您好我有一個問題（' + String(value).trim() + '）';
}

const form = typeof document !== 'undefined' ? document.getElementById('faq-inquiry-form') : null;
if (form) {
  const question = form.querySelector('#faq-inquiry-question');
  const submit = form.querySelector('#faq-inquiry-submit');
  question.addEventListener('input', () => question.setCustomValidity(''));
  form.addEventListener('submit', event => {
    const text = question.value.trim();
    if (!text || text.length > 2000) {
      event.preventDefault();
      question.setCustomValidity('請輸入 1～2000 字的問題。');
      question.reportValidity();
      return;
    }
    submit.disabled = true;
    submit.textContent = '傳送中…';
  });
  form.addEventListener('formdata', event => {
    event.formData.set('message', formatQuestion(question.value));
  });
  window.addEventListener('pageshow', () => {
    submit.disabled = false;
    submit.textContent = '送出問題';
  });
}
