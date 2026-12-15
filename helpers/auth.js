export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', {
    data: credentials,
    timeout: 40_000,
  });

  if (!response.ok()) {
    throw new Error(`Ошибка входа через API: ${response.status()}`);
  }

  const auth = await response.json();

  if (!auth.token || !auth.user) {
    throw new Error('Ответ входа через API не содержит токен или пользователя');
  }

  return auth;
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ token, user }) => {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
  }, auth);
}
