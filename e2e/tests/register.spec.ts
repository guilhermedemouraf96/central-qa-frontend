import { expect, test } from '../fixtures/test.fixture';
import { credentials } from '../rules/credentials';

test.describe('Cadastro', () => {
  test('CT 01: mantém o botão inativo quando nenhum campo está preenchido', async ({
    registerPage
  }) => {
    await registerPage.goto();

    await expect(registerPage.continueButton).toBeDisabled();
  });

  test('CT 02: rejeita e-mail inválido', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.fillCredentials('email-invalido', credentials.validPassword);
    await registerPage.email.blur();

    await expect(registerPage.invalidEmailMessage).toBeVisible();
    await expect(registerPage.continueButton).toBeDisabled();
  });

  test('CT 03: rejeita senha abaixo dos requisitos mínimos', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.fillCredentials('novo@example.com', credentials.weakPassword);

    await expect(registerPage.weakPasswordMessage).toBeVisible();
    await expect(registerPage.continueButton).toBeDisabled();
  });

  test('CT 04: rejeita confirmação de senha diferente', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.fillCredentials('novo@example.com', credentials.validPassword, 'Outra123!');
    await registerPage.confirmPassword.blur();

    await expect(registerPage.mismatchPasswordMessage).toBeVisible();
    await expect(registerPage.continueButton).toBeDisabled();
  });

  test('CT 05: disponibiliza link para a tela de login', async ({ registerPage, page }) => {
    await registerPage.goto();
    await registerPage.loginLink.click();

    await expect(page).toHaveURL(/\/login$/);
  });

  test('CT 06: informa quando o e-mail já está cadastrado', async ({
    authApi,
    registerPage
  }) => {
    const existingEmail = 'existente@example.com';
    authApi.existingEmails.add(existingEmail);
    await registerPage.goto();
    await registerPage.fillCredentials(existingEmail, credentials.validPassword);
    await registerPage.continueToProfile();

    await expect(registerPage.duplicateEmailMessage).toBeVisible();
    await expect(registerPage.continueButton).toBeDisabled();
  });

  test('CT 07: cadastra usuário e valida a tela de projetos', async ({
    authFlow,
    projectsPage
  }) => {
    await authFlow.register(
      'novo@example.com',
      credentials.validPassword,
      'Pessoa',
      'QA'
    );

    await expect(projectsPage.heading).toBeVisible();
    await expect(projectsPage.emptyStateHeading).toBeVisible();
  });
});
