import type { Locator, Page } from '@playwright/test';

export class RegisterPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly continueButton: Locator;
  readonly loginLink: Locator;
  readonly backToLoginButton: Locator;
  readonly invalidEmailMessage: Locator;
  readonly weakPasswordMessage: Locator;
  readonly mismatchPasswordMessage: Locator;
  readonly duplicateEmailMessage: Locator;
  readonly showPasswordButton: Locator;
  readonly showConfirmPasswordButton: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('E-mail', { exact: true });
    this.password = page.locator('#password');
    this.confirmPassword = page.locator('#confirmPassword');
    this.continueButton = page.getByRole('button', { name: 'Continuar' });
    this.loginLink = page.getByRole('link', { name: 'Fazer login' });
    this.backToLoginButton = page.getByRole('link', { name: 'Voltar para login' });
    this.invalidEmailMessage = page.getByText('Informe um e-mail válido.');
    this.weakPasswordMessage = page.getByText(/Fraca: use 8 a 20 caracteres/);
    this.mismatchPasswordMessage = page.getByText('As senhas não coincidem.');
    this.duplicateEmailMessage = page.getByText('Este e-mail já está cadastrado.');
    this.showPasswordButton = page.getByRole('button', { name: /^(Mostrar|Ocultar) senha$/ });
    this.showConfirmPasswordButton = page.getByRole('button', { name: /^(Mostrar|Ocultar) confirmação de senha$/ });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cadastro');
  }

  async fillCredentials(email: string, password: string, confirmation = password): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.confirmPassword.fill(confirmation);
  }

  async continueToProfile(): Promise<void> {
    await this.continueButton.click();
  }

  async fillProfile(firstName: string, lastName: string): Promise<void> {
    await this.page.getByLabel('Nome *', { exact: true }).fill(firstName);
    await this.page.getByLabel('Sobrenome *', { exact: true }).fill(lastName);
    await this.page.getByLabel('Profissão / Cargo *').selectOption({ label: 'QA Engineer' });
  }

  async createAccount(): Promise<void> {
    await this.page.getByRole('button', { name: 'Criar conta' }).click();
  }
}
