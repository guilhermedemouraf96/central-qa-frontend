import type { Locator, Page } from '@playwright/test';

export class ProjectsPage {
  readonly heading: Locator;
  readonly emptyStateHeading: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: 'Seus projetos' });
    this.emptyStateHeading = page.getByRole('heading', { name: 'Você ainda não tem projetos' });
  }
}
