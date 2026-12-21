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
});
