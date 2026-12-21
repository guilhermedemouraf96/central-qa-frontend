import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css'
})
export class ProjectsComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  showCreateInfo = false;

  openCreateInfo(): void {
    this.showCreateInfo = true;
  }

  closeCreateInfo(): void {
    this.showCreateInfo = false;
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
