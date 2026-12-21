import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EMPTY, catchError, finalize, switchMap, tap } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { getApiErrorMessage } from '../../core/api-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rememberMe: [true]
  });

  errorMessage = '';
  isSubmitting = false;
  showPassword = false;
  checkingEmail = false;
  emailNotFound = false;
  passwordInvalid = false;
  readonly registered = this.route.snapshot.queryParamMap.get('registered') === 'true';

  submit(): void {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;
    this.checkingEmail = true;
    const { email, password, rememberMe } = this.form.getRawValue();
    const normalizedEmail = email.trim();

    this.auth.checkEmailAvailability(normalizedEmail).pipe(
      tap(() => {
        this.checkingEmail = false;
        this.changeDetector.markForCheck();
      }),
      switchMap(({ exists }) => {
        if (!exists) {
          this.emailNotFound = true;
          return EMPTY;
        }

        return this.auth.login(normalizedEmail, password, rememberMe);
      }),
      tap(() => void this.router.navigateByUrl('/projetos')),
      catchError((error: unknown) => {
        if (this.checkingEmail) {
          this.errorMessage = getApiErrorMessage(
            error,
            'Não foi possível verificar o e-mail. Tente novamente.'
          );
        } else if (error instanceof HttpErrorResponse && error.status === 401) {
          this.passwordInvalid = true;
        } else {
          this.errorMessage = getApiErrorMessage(
            error,
            'Não foi possível fazer login. Tente novamente.'
          );
        }
        return EMPTY;
      }),
      finalize(() => {
        this.isSubmitting = false;
        this.checkingEmail = false;
        this.changeDetector.markForCheck();
      })
    ).subscribe();
  }

  clearEmailError(): void {
    this.emailNotFound = false;
    this.passwordInvalid = false;
    this.errorMessage = '';
  }

  clearPasswordError(): void {
    this.passwordInvalid = false;
    this.errorMessage = '';
  }

}
