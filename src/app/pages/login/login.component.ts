import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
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
  private readonly temporaryPassword = 'NovaSenha@123';
  private readonly passwordsMatch: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
    control.get('newPassword')?.value === control.get('confirmPassword')?.value
      ? null
      : { passwordsMismatch: true };

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rememberMe: [true]
  });

  readonly changePasswordForm = this.formBuilder.nonNullable.group(
    {
      oldPassword: ['', Validators.required],
      newPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(20),
          Validators.pattern(/^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?~`]).{8,20}$/)
        ]
      ],
      confirmPassword: ['', Validators.required]
    },
    { validators: this.passwordsMatch }
  );

  errorMessage = '';
  isSubmitting = false;
  showPassword = false;
  showOldPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;
  checkingEmail = false;
  emailNotFound = false;
  passwordInvalid = false;
  showChangePassword = false;
  showForgotPasswordInfo = false;
  passwordChanged = false;
  oldPasswordError = '';
  newPasswordError = '';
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
      tap(() => {
        if (password === this.temporaryPassword) {
          this.showChangePassword = true;
          this.passwordChanged = false;
        } else {
          void this.router.navigateByUrl('/projetos');
        }
      }),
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

  changePassword(): void {
    this.changePasswordForm.markAllAsTouched();
    if (this.changePasswordForm.invalid || this.isSubmitting) {
      return;
    }

    this.errorMessage = '';
    this.oldPasswordError = '';
    this.newPasswordError = '';
    this.isSubmitting = true;
    const { oldPassword, newPassword } = this.changePasswordForm.getRawValue();

    this.auth.changePassword(oldPassword, newPassword).pipe(
      tap(() => {
        this.auth.logout();
        this.showChangePassword = false;
        this.passwordChanged = true;
        this.form.controls.password.reset();
        this.changePasswordForm.reset();
      }),
      catchError((error: unknown) => {
        this.showPasswordChangeError(error, oldPassword === newPassword);
        return EMPTY;
      }),
      finalize(() => {
        this.isSubmitting = false;
        this.changeDetector.markForCheck();
      })
    ).subscribe();
  }

  clearEmailError(): void {
    this.emailNotFound = false;
    this.passwordInvalid = false;
    this.errorMessage = '';
    this.passwordChanged = false;
  }

  clearPasswordError(): void {
    this.passwordInvalid = false;
    this.errorMessage = '';
  }

  clearOldPasswordError(): void {
    this.oldPasswordError = '';
  }

  clearNewPasswordError(): void {
    this.newPasswordError = '';
  }

  backToLogin(): void {
    this.auth.logout();
    this.showChangePassword = false;
    this.changePasswordForm.reset();
    this.form.controls.password.reset();
    this.errorMessage = '';
    this.oldPasswordError = '';
    this.newPasswordError = '';
    this.showOldPassword = false;
    this.showNewPassword = false;
    this.showConfirmPassword = false;
  }

  openForgotPasswordInfo(): void {
    this.showForgotPasswordInfo = true;
  }

  closeForgotPasswordInfo(): void {
    this.showForgotPasswordInfo = false;
  }

  private showPasswordChangeError(error: unknown, passwordsMatch: boolean): void {
    const fallback = 'Não foi possível alterar a senha. Tente novamente.';
    const message = error instanceof HttpErrorResponse
      ? getApiErrorMessage(error, fallback)
      : error instanceof Error ? error.message : fallback;
    const normalizedMessage = message.toLocaleLowerCase('pt-BR');
    const isCombinedPasswordError =
      normalizedMessage.includes('ou') &&
      normalizedMessage.includes('igual') &&
      (normalizedMessage.includes('senha antiga') || normalizedMessage.includes('senha atual'));

    if (isCombinedPasswordError) {
      if (passwordsMatch) {
        this.newPasswordError = message;
      } else {
        this.oldPasswordError = message;
      }
    } else if (
      normalizedMessage.includes('senha antiga') ||
      normalizedMessage.includes('senha atual') ||
      normalizedMessage.includes('old password')
    ) {
      this.oldPasswordError = message;
    } else if (normalizedMessage.includes('senha') || normalizedMessage.includes('password')) {
      this.newPasswordError = message;
    } else {
      this.errorMessage = message;
    }
  }

}
