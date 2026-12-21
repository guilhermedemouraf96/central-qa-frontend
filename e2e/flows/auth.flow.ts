import type { LoginPage } from '../pages/login.page';
import type { ProjectsPage } from '../pages/projects.page';
import type { RegisterPage } from '../pages/register.page';

export class AuthFlow {
  constructor(
    private readonly loginPage: LoginPage,
    private readonly registerPage: RegisterPage
  ) {}

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ): Promise<void> {
    await this.registerPage.goto();
    await this.registerPage.fillCredentials(email, password);
    await this.registerPage.continueToProfile();
    await this.registerPage.fillProfile(firstName, lastName);
    await this.registerPage.createAccount();
  }

  async login(email: string, password: string, projectsPage: ProjectsPage): Promise<void> {
    await this.loginPage.goto();
    await this.loginPage.submit(email, password);
    await projectsPage.heading.waitFor({ state: 'visible' });
  }
}
