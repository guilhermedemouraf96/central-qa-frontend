import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { getApiErrorMessage } from '../../core/api-error';
import { Job, JobsService } from '../../core/jobs.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly auth = inject(AuthService);
  private readonly jobsService = inject(JobsService);
  private readonly router = inject(Router);
  private readonly passwordsMatch: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
    control.get('password')?.value === control.get('confirmPassword')?.value
      ? null
      : { passwordsMismatch: true };

  readonly credentialsForm = this.formBuilder.nonNullable.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: [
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

  readonly profileForm = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(49)]],
    lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(49)]],
    jobId: [{ value: 0, disabled: true }, [Validators.required, Validators.min(1)]]
  });

  jobs: Job[] = [];
  isLoadingJobs = true;
  jobsError = '';
  step = 1;
  errorMessage = '';
  isSubmitting = false;
  showPassword = false;
  showConfirmPassword = false;
  isCheckingEmail = false;
  emailCheckError = '';

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.isLoadingJobs = true;
    this.jobsError = '';
    this.profileForm.controls.jobId.setValue(0);
    this.profileForm.controls.jobId.disable();

    this.jobsService.listJobs().subscribe({
      next: (jobs) => {
        this.jobs = jobs;
        this.isLoadingJobs = false;
        if (jobs.length > 0) {
          this.profileForm.controls.jobId.enable();
        }
      },
      error: (error: unknown) => {
        this.jobsError =
          error instanceof HttpErrorResponse && error.status === 422
            ? 'Ainda não há cargos cadastrados. Tente novamente mais tarde.'
            : getApiErrorMessage(error, 'Não foi possível carregar os cargos. Tente novamente.');
        this.isLoadingJobs = false;
      }
    });
  }

  get passwordValue(): string {
    return this.credentialsForm.controls.password.value;
  }

  get passwordStrength(): 'empty' | 'weak' | 'strong' {
    if (!this.passwordValue) {
      return 'empty';
    }

    return this.credentialsForm.controls.password.valid ? 'strong' : 'weak';
  }

  continueToProfile(): void {
    this.credentialsForm.markAllAsTouched();
    if (this.credentialsForm.invalid || this.isCheckingEmail) {
      return;
    }

    this.errorMessage = '';
    this.emailCheckError = '';
    this.isCheckingEmail = true;
    const emailControl = this.credentialsForm.controls.email;
    const email = emailControl.value.trim();

    this.auth.checkEmailAvailability(email).subscribe({
      next: ({ available }) => {
        this.isCheckingEmail = false;
        if (emailControl.value.trim() !== email) {
          this.changeDetector.markForCheck();
          return;
        }

        if (!available) {
          emailControl.setErrors({ ...emailControl.errors, emailTaken: true });
          emailControl.markAsTouched();
          this.changeDetector.markForCheck();
          return;
        }

        this.step = 2;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.emailCheckError = getApiErrorMessage(
          error,
          'Não foi possível verificar este e-mail. Tente novamente.'
        );
        this.isCheckingEmail = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  clearEmailCheckError(): void {
    this.emailCheckError = '';
    const emailControl = this.credentialsForm.controls.email;
    if (emailControl.hasError('emailTaken')) {
      const errors = { ...emailControl.errors };
      delete errors['emailTaken'];
      emailControl.setErrors(Object.keys(errors).length > 0 ? errors : null);
    }
  }

  backToCredentials(): void {
    this.errorMessage = '';
    this.step = 1;
  }

  submit(): void {
    this.profileForm.markAllAsTouched();
    if (this.profileForm.invalid || this.isSubmitting) {
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;
    const credentials = this.credentialsForm.getRawValue();
    const profile = this.profileForm.getRawValue();
    const request = {
      name: `${profile.firstName.trim()} ${profile.lastName.trim()}`,
      email: credentials.email.trim(),
      password: credentials.password,
      jobId: profile.jobId
    };

    this.auth.register(request).subscribe({
      next: () => this.loginAfterRegistration(request.email, request.password),
      error: (error: unknown) => {
        this.errorMessage = getApiErrorMessage(error, 'Não foi possível criar sua conta. Confira os dados e tente novamente.');
        this.isSubmitting = false;
      }
    });
  }

  private loginAfterRegistration(email: string, password: string): void {
    this.auth.login(email, password, true).subscribe({
      next: () => void this.router.navigateByUrl('/projetos'),
      error: () => {
        this.errorMessage = 'Conta criada, mas não foi possível iniciar sua sessão. Entre pela tela de login.';
        this.isSubmitting = false;
      }
    });
  }
}
