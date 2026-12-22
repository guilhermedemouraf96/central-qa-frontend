import { expect, test } from '../fixtures/test.fixture';
import { credentials } from '../rules/credentials';

test.describe('Login', () => {
  test('CT 01: rejeita e-mail inválido', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.email.fill('email-invalido');
    await loginPage.password.fill(credentials.validPassword);
    await loginPage.email.blur();

    await expect(loginPage.invalidEmailMessage).toBeVisible();
    await expect(loginPage.submitButton).toBeDisabled();
  });

  test('CT 02: informa quando o e-mail não está cadastrado', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.submit('nao-cadastrado@example.com', credentials.validPassword);

    await expect(loginPage.unregisteredEmailMessage).toBeVisible();
  });

  test('CT 03: informa senha inválida para e-mail cadastrado', async ({
    authApi,
    loginPage
  }) => {
    authApi.existingEmails.add('existente@example.com');
    authApi.loginStatus = 401;
    await loginPage.goto();
    await loginPage.submit('existente@example.com', 'SenhaErrada123!');

    await expect(loginPage.invalidPasswordMessage).toBeVisible();
  });

  test('CT 04: mantém o login inativo quando o e-mail está em branco', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.password.fill(credentials.validPassword);
    await loginPage.email.focus();
    await loginPage.email.blur();

    await expect(loginPage.invalidEmailMessage).toBeVisible();
    await expect(loginPage.submitButton).toBeDisabled();
  });

  test('CT 05: efetua login com sucesso e valida a tela de projetos', async ({
    authApi,
    authFlow,
    projectsPage
  }) => {
    authApi.existingEmails.add('usuario@example.com');

    await authFlow.login('usuario@example.com', credentials.validPassword, projectsPage);

    await expect(projectsPage.heading).toBeVisible();
    await expect(projectsPage.emptyStateHeading).toBeVisible();
  });

  test('CT 06: informa que o usuário deve contatar o administrador para recuperar a senha', async ({
    loginPage
  }) => {
    await loginPage.goto();
    await loginPage.forgotPasswordButton.click();

    await expect(loginPage.forgotPasswordDialog).toBeVisible();
    await expect(loginPage.forgotPasswordDialog).toContainText('Entre em contato com o administrador do projeto');
  });

  test('CT 07: login com senha temporária solicita a troca e retorna ao login após salvar', async ({
    authApi,
    page,
    loginPage
  }) => {
    authApi.existingEmails.add('usuario@example.com');
    await loginPage.goto();
    await loginPage.submit('usuario@example.com', 'NovaSenha@123');

    await expect(loginPage.changePasswordHeading).toBeVisible();
    await loginPage.changePassword('NovaSenha@123', credentials.validPassword);

    await expect(loginPage.passwordChangedMessage).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
    expect(authApi.passwordChangeRequests).toEqual([
      { oldPassword: 'NovaSenha@123', newPassword: credentials.validPassword }
    ]);
    expect(authApi.passwordChangeAuthorizationHeaders).toEqual(['Bearer test-access-token']);
    await expect.poll(() => page.evaluate(
      () => sessionStorage.getItem('central-qa-auth') ?? localStorage.getItem('central-qa-auth') ?? ''
    )).toBe('');
  });

  test('CT 11: permite mostrar e ocultar os campos de senha na troca', async ({
    authApi,
    loginPage
  }) => {
    authApi.existingEmails.add('usuario@example.com');
    await loginPage.goto();
    await loginPage.submit('usuario@example.com', 'NovaSenha@123');

    for (const [field, toggle] of [
      [loginPage.oldPassword, loginPage.showOldPasswordButton],
      [loginPage.newPassword, loginPage.showNewPasswordButton],
      [loginPage.confirmNewPassword, loginPage.showConfirmPasswordButton]
    ] as const) {
      await toggle.click();
      await expect(field).toHaveAttribute('type', 'text');
      await toggle.click();
      await expect(field).toHaveAttribute('type', 'password');
    }
  });

  test('permite voltar ao login a partir da troca de senha', async ({
    authApi,
    page,
    loginPage
  }) => {
    authApi.existingEmails.add('usuario@example.com');
    await loginPage.goto();
    await loginPage.submit('usuario@example.com', 'NovaSenha@123');
    await loginPage.backToLoginButton.click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Faça login na sua conta' })).toBeVisible();
    await expect(loginPage.submitButton).toBeVisible();
    await expect.poll(() => page.evaluate(
      () => sessionStorage.getItem('central-qa-auth') ?? localStorage.getItem('central-qa-auth') ?? ''
    )).toBe('');
  });

  test('CT 08: mostra senha antiga inválida no campo correspondente', async ({
    authApi,
    loginPage
  }) => {
    authApi.existingEmails.add('usuario@example.com');
    authApi.passwordChangeStatus = 403;
    authApi.passwordChangeMessage = 'Senha antiga incorreta ou nova senha é igual à antiga';
    await loginPage.goto();
    await loginPage.submit('usuario@example.com', 'NovaSenha@123');
    await loginPage.changePassword('SenhaErrada123!', credentials.validPassword);

    await expect(loginPage.oldPassword).toHaveAttribute('aria-invalid', 'true');
    await expect(
      loginPage.oldPassword.locator('xpath=../../small[@role="alert"]')
    ).toHaveText(authApi.passwordChangeMessage);
  });

  test('CT 09: mostra erro de senha igual à antiga na nova senha', async ({
    authApi,
    loginPage
  }) => {
    authApi.existingEmails.add('usuario@example.com');
    authApi.passwordChangeStatus = 403;
    authApi.passwordChangeMessage = 'Senha antiga incorreta ou nova senha é igual à antiga';
    await loginPage.goto();
    await loginPage.submit('usuario@example.com', 'NovaSenha@123');
    await loginPage.changePassword('NovaSenha@123', 'NovaSenha@123');

    await expect(
      loginPage.newPassword.locator('xpath=../../small[@role="alert"]')
    ).toHaveText('Senha antiga incorreta ou nova senha é igual à antiga');
  });

  test('CT 10: mostra erro de padrão da senha nova no campo correspondente', async ({
    authApi,
    loginPage
  }) => {
    authApi.existingEmails.add('usuario@example.com');
    authApi.passwordChangeStatus = 400;
    authApi.passwordChangeMessage = 'A senha deve conter pelo menos uma letra maiúscula, uma letra minúscula, um número e um caractere especial';
    await loginPage.goto();
    await loginPage.submit('usuario@example.com', 'NovaSenha@123');
    await loginPage.changePassword('NovaSenha@123', credentials.validPassword);

    await expect(
      loginPage.newPassword.locator('xpath=../../small[@role="alert"]')
    ).toHaveText(authApi.passwordChangeMessage);
  });
});
