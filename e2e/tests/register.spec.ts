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

  test('permite mostrar e ocultar as senhas no cadastro', async ({ registerPage }) => {
    await registerPage.goto();

    await registerPage.showPasswordButton.click();
    await expect(registerPage.password).toHaveAttribute('type', 'text');
    await registerPage.showConfirmPasswordButton.click();
    await expect(registerPage.confirmPassword).toHaveAttribute('type', 'text');
    await registerPage.showPasswordButton.click();
    await registerPage.showConfirmPasswordButton.click();
    await expect(registerPage.password).toHaveAttribute('type', 'password');
    await expect(registerPage.confirmPassword).toHaveAttribute('type', 'password');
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

  test('oferece seta para voltar ao login pelo cabeçalho do cadastro', async ({
    registerPage,
    page
  }) => {
    await registerPage.goto();
    await registerPage.backToLoginButton.click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Faça login na sua conta' })).toBeVisible();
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

  test('mantém os campos de nome alinhados quando apenas um exibe erro', async ({
    page,
    registerPage
  }) => {
    await registerPage.goto();
    await registerPage.fillCredentials('novo@example.com', credentials.validPassword);
    await registerPage.continueToProfile();

    const firstName = page.getByLabel('Nome *', { exact: true });
    const lastName = page.getByLabel('Sobrenome *', { exact: true });
    await firstName.fill('A');
    await lastName.click();

    await expect(page.getByText('Informe seu nome (mínimo 2 caracteres).')).toBeVisible();
    const firstNameBox = await firstName.boundingBox();
    const lastNameBox = await lastName.boundingBox();

    expect(firstNameBox).not.toBeNull();
    expect(lastNameBox).not.toBeNull();
    expect(firstNameBox!.y).toBe(lastNameBox!.y);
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
