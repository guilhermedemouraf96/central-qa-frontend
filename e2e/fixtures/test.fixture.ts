import { test as base } from '@playwright/test';
import { AuthFlow } from '../flows/auth.flow';
import { MockAuthApi } from '../api/mock-auth-api';
import { LoginPage } from '../pages/login.page';
import { ProjectsPage } from '../pages/projects.page';
import { RegisterPage } from '../pages/register.page';

interface Fixtures {
  authApi: MockAuthApi;
  authFlow: AuthFlow;
  loginPage: LoginPage;
  projectsPage: ProjectsPage;
  registerPage: RegisterPage;
}

export const test = base.extend<Fixtures>({
  authApi: async ({ page }, use) => {
    const authApi = new MockAuthApi(page);
    await authApi.install();
    await use(authApi);
  },
  loginPage: async ({ page, authApi }, use) => {
    void authApi;
    await use(new LoginPage(page));
  },
  projectsPage: async ({ page, authApi }, use) => {
    void authApi;
    await use(new ProjectsPage(page));
  },
  registerPage: async ({ page, authApi }, use) => {
    void authApi;
    await use(new RegisterPage(page));
  },
  authFlow: async ({ loginPage, registerPage }, use) => {
    await use(new AuthFlow(loginPage, registerPage));
  }
});

export { expect } from '@playwright/test';
