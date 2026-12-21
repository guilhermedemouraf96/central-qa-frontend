import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submitButton: Locator;

  readonly invalidEmailMessage: Locator;
  readonly unregisteredEmailMessage: Locator;
  readonly invalidPasswordMessage: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('E-mail de trabalho');
    this.password = page.getByLabel('Senha', { exact: true });
    this.submitButton = page.getByRole('button', { name: 'Fazer login' });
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
}
