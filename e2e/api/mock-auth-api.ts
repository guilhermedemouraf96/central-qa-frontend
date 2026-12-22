import type { Page, Route } from '@playwright/test';

interface EmailRequest {
  email: string;
}

export class MockAuthApi {
  readonly existingEmails = new Set<string>();
  loginStatus = 200;
  passwordChangeStatus = 200;
  passwordChangeMessage = '';
  readonly passwordChangeRequests: { oldPassword: string; newPassword: string }[] = [];
  readonly passwordChangeAuthorizationHeaders: string[] = [];

  constructor(private readonly page: Page) {}

  async install(): Promise<void> {
    await this.page.route('**/jobs/list', (route) =>
      this.fulfillJson(route, 200, {
        response: { status: true },
        data: [{ id: 1, name: 'QA Engineer', description: 'Quality assurance' }]
      })
    );

    await this.page.route('**/auth/users/check-email', async (route) => {
      const { email } = route.request().postDataJSON() as EmailRequest;
      const exists = this.existingEmails.has(email.toLowerCase());

      await this.fulfillJson(route, 200, { available: !exists, exists });
    });

    await this.page.route('**/auth/users/create', (route) =>
      this.fulfillJson(route, 200, { response: { status: true, id: 1 } })
    );

    await this.page.route('**/auth/users/login', async (route) => {
      if (this.loginStatus !== 200) {
        await this.fulfillJson(route, this.loginStatus, {
          error: 'Não autorizado',
          message: 'Credenciais inválidas'
        });
        return;
      }

      await this.fulfillJson(route, 200, {
        accessToken: 'test-access-token',
        tokenType: 'Bearer',
        expiresIn: 3600
      });
    });

    await this.page.route('**/auth/users/change-password', async (route) => {
      this.passwordChangeAuthorizationHeaders.push(route.request().headers()['authorization'] ?? '');
      this.passwordChangeRequests.push(route.request().postDataJSON() as {
        oldPassword: string;
        newPassword: string;
      });
      if (this.passwordChangeStatus !== 200) {
        await this.fulfillJson(route, this.passwordChangeStatus, {
          error: 'Requisição inválida',
          message: this.passwordChangeMessage
        });
        return;
      }

      await this.fulfillJson(route, 200, { response: { status: true } });
    });
  }

  private async fulfillJson(route: Route, status: number, body: object): Promise<void> {
    await route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body)
    });
  }
}
