document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const msg = document.getElementById('msg');
  const email = form.email.value.trim();
  const password = form.password.value;

  if (!email.includes('@')) {
    msg.style.color = '#fca5a5';
    msg.textContent = '请输入有效的邮箱地址';
    return;
  }
  if (password.length < 6) {
    msg.style.color = '#fca5a5';
    msg.textContent = '密码至少 6 位';
    return;
  }

  const btn = form.querySelector('.submit');
  btn.disabled = true;
  btn.textContent = '登录中…';
  // 模拟登录请求
  setTimeout(() => {
    btn.disabled = false;
    btn.textContent = '登 录';
    msg.style.color = '#6ee7b7';
    msg.textContent = '登录成功（演示）';
  }, 900);
});
