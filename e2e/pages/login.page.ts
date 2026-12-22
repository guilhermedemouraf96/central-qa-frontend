import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submitButton: Locator;
  readonly forgotPasswordButton: Locator;
  readonly forgotPasswordDialog: Locator;
  readonly changePasswordHeading: Locator;
  readonly backToLoginButton: Locator;
  readonly oldPassword: Locator;
  readonly newPassword: Locator;
  readonly confirmNewPassword: Locator;
  readonly changePasswordButton: Locator;
  readonly showOldPasswordButton: Locator;
  readonly showNewPasswordButton: Locator;
  readonly showConfirmPasswordButton: Locator;
  readonly passwordChangedMessage: Locator;

  readonly invalidEmailMessage: Locator;
  readonly unregisteredEmailMessage: Locator;
  readonly invalidPasswordMessage: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('E-mail de trabalho');
    this.password = page.getByLabel('Senha', { exact: true });
    this.submitButton = page.getByRole('button', { name: 'Fazer login' });
    this.forgotPasswordButton = page.getByRole('button', { name: 'Esqueceu a senha?' });
    this.forgotPasswordDialog = page.getByRole('dialog', { name: 'Esqueceu sua senha?' });
    this.changePasswordHeading = page.getByRole('heading', { name: 'Altere sua senha' });
    this.backToLoginButton = page.getByRole('button', { name: 'Voltar para login' });
    this.oldPassword = page.getByRole('textbox', { name: 'Senha antiga', exact: true });
    this.newPassword = page.getByRole('textbox', { name: 'Nova senha', exact: true });
    this.confirmNewPassword = page.getByRole('textbox', { name: 'Confirmar nova senha', exact: true });
    this.changePasswordButton = page.getByRole('button', { name: 'Alterar senha' });
    this.showOldPasswordButton = page.getByRole('button', { name: /^(Mostrar|Ocultar) senha antiga$/ });
    this.showNewPasswordButton = page.getByRole('button', { name: /^(Mostrar|Ocultar) nova senha$/ });
    this.showConfirmPasswordButton = page.getByRole('button', { name: /^(Mostrar|Ocultar) confirmação de senha$/ });
    this.passwordChangedMessage = page.getByText('Senha alterada com sucesso. Faça login com sua nova senha.');
    this.invalidEmailMessage = page.getByText('Informe um e-mail válido.');
    this.unregisteredEmailMessage = page.getByText('Este e-mail não está cadastrado.');
    this.invalidPasswordMessage = page.getByText('Senha inválida.');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async submit(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitButton.click();
  }

  async changePassword(oldPassword: string, newPassword: string, confirmation = newPassword): Promise<void> {
    await this.oldPassword.fill(oldPassword);
    await this.newPassword.fill(newPassword);
    await this.confirmNewPassword.fill(confirmation);
    await this.changePasswordButton.click();
  }
}
