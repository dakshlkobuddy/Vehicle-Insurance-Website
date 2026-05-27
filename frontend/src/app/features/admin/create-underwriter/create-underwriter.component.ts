import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UnderwriterService } from '../../../core/services/api.service';

function alphanumericPassword(control: AbstractControl): ValidationErrors | null {
  const v = control.value || '';
  if (v.length < 6) return { tooShort: true };
  if (!/[a-zA-Z]/.test(v)) return { noLetter: true };
  if (!/[0-9]/.test(v)) return { noNumber: true };
  return null;
}

@Component({
  selector: 'app-create-underwriter',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
<div class="fade-up">
  <a class="back-btn" routerLink="/admin/dashboard">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 12L6 8l4-4"/></svg>
    Back to Dashboard
  </a>

  <div class="pg-banner">
    <div class="pg-banner-grid"></div>
    <div class="pg-banner-overlay">
      <div class="pg-banner-line"></div>
      <div>
        <div class="pg-banner-title">Create Underwriter Account</div>
        <div class="pg-banner-sub">Register a new underwriter — ID and joining date are auto-generated</div>
      </div>
    </div>
  </div>

  @if (success()) {
    <div class="card fade-up-2">
      <div class="success-wrap">
        <div class="success-check">✓</div>
        <div class="success-title">Account Created!</div>
        <div class="success-msg">{{ success() }}</div>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button class="btn-primary" (click)="resetForm()">Create Another</button>
          <a class="btn-secondary" routerLink="/admin/view-underwriters">View All</a>
        </div>
      </div>
    </div>
  } @else {
    <div class="card fade-up-2">
      <div class="card-title"><div class="ct-dot"></div>Account Details</div>

      <div class="auto-id-badge" style="margin-bottom:16px;">
        <span class="ib-label">Auto ID:</span>
        <strong>{{ nextCode }}</strong>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-row">
          <div class="field field-full">
            <label>Full Name <span class="required">*</span></label>
            <input type="text" formControlName="fullName" placeholder="Enter full name"/>
            @if (f['fullName'].touched && f['fullName'].errors?.['required']) {
              <div class="hint err">Full name is required</div>
            }
            @if (f['fullName'].touched && f['fullName'].errors?.['pattern']) {
              <div class="hint err">Full name can only contain letters and spaces</div>
            }
          </div>

          <div class="field">
            <label>Date of Birth <span class="required">*</span> <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="date" formControlName="dateOfBirth" (change)="onDobChange()"/>
            @if (ageError()) {
              <div class="hint err">{{ ageError() }}</div>
            }
          </div>

          <div class="field">
            <label>Joining Date <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="date" formControlName="joiningDate" readonly/>
          </div>

          <div class="field field-full">
            <label>Password <span class="required">*</span> <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <div class="pw-wrap">
              <input [type]="showPw() ? 'text' : 'password'" formControlName="password"
                     placeholder="e.g. abc123" (input)="onPwInput()"/>
              <span class="pw-eye" (click)="showPw.set(!showPw())">
                @if (showPw()) {
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                } @else {
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                }
              </span>
            </div>
            @if (pwHint()) {
              <div class="hint" [class.ok]="pwValid()" [class.err]="!pwValid()">{{ pwHint() }}</div>
            }
          </div>
        </div>

        @if (error()) {
          <div class="alert a-err">{{ error() }}</div>
        }

        <div class="form-actions">
          <button type="submit" class="btn-primary" [disabled]="loading()">
            {{ loading() ? 'Creating…' : 'Create Account' }}
          </button>
          <a class="btn-secondary" routerLink="/admin/dashboard">Cancel</a>
        </div>
      </form>
    </div>
  }
</div>
  `,
  styles: [`.back-btn { display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;&:hover{color:var(--accent)} } .required { color: #ff7a7a; margin-left: 4px; }`]
})
export class CreateUnderwriterComponent implements OnInit {
  form!: FormGroup;
  nextCode = 'UW001';
  showPw = signal(false);
  loading = signal(false);
  error = signal('');
  success = signal('');
  ageError = signal('');
  pwHint = signal('');
  pwValid = signal(false);

  constructor(private fb: FormBuilder, private uwSvc: UnderwriterService) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.pattern(/^[A-Za-z ]+$/)]],
      dateOfBirth: ['', Validators.required],
      joiningDate: [{ value: '', disabled: true }],
      password: ['', [Validators.required, alphanumericPassword]]
    });
    this.loadNextCode();
  }

  get f() { return this.form.controls; }

  loadNextCode(): void {
    this.uwSvc.getUnderwriters().subscribe(uws => {
      const max = uws.reduce((m, u) => {
        const n = parseInt(u.underwriterCode.replace(/\D/g, ''), 10);
        return isNaN(n) ? m : Math.max(m, n);
      }, 0);
      this.nextCode = 'UW' + String(max + 1).padStart(3, '0');
    });
  }

  onDobChange(): void {
    const dob = this.f['dateOfBirth'].value;
    if (!dob) { this.ageError.set(''); return; }
    const age = this.calcAge(dob);
    if (age < 18) {
      this.ageError.set('Underwriter must be at least 18 years old.');
      this.form.patchValue({ joiningDate: '' });
    } else {
      this.ageError.set('');
      this.form.patchValue({ joiningDate: new Date().toISOString().slice(0, 10) });
    }
  }

  calcAge(dob: string): number {
    const d = new Date(dob); const today = new Date();
    let age = today.getFullYear() - d.getFullYear();
    if (today < new Date(today.getFullYear(), d.getMonth(), d.getDate())) age--;
    return age;
  }

  onPwInput(): void {
    const pw = this.f['password'].value || '';
    if (!pw) { this.pwHint.set(''); this.pwValid.set(false); return; }
    if (pw.length < 6) { this.pwHint.set('✗ Must be at least 6 characters'); this.pwValid.set(false); return; }
    if (!/[a-zA-Z]/.test(pw)) { this.pwHint.set('✗ Must contain at least one letter'); this.pwValid.set(false); return; }
    if (!/[0-9]/.test(pw)) { this.pwHint.set('✗ Must contain at least one number'); this.pwValid.set(false); return; }
    this.pwHint.set('✓ Password is valid'); this.pwValid.set(true);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.ageError()) { this.error.set(this.ageError()); return; }
    const dob = this.f['dateOfBirth'].value;
    if (dob && this.calcAge(dob) < 18) { this.error.set('Underwriter must be at least 18 years old.'); return; }
    if (this.form.invalid) { this.error.set(this.getFormErrorMessage()); return; }

    this.loading.set(true); this.error.set('');
    const today = new Date().toISOString().slice(0, 10);
    const username = this.f['fullName'].value.trim().toLowerCase().replace(/\s+/g, '.');
    const email = username + '@transit.in';

    // Step 1: create user account
    this.uwSvc.createUser({
      username, passwordHash: this.f['password'].value,
      role: 'UNDERWRITER', email, status: 'Active'
    }).subscribe({
      next: (user) => {
        // Step 2: create underwriter record
        this.uwSvc.createUnderwriter({
          underwriterCode: this.nextCode,
          userId: user.id,
          fullName: this.f['fullName'].value.trim(),
          dateOfBirth: this.f['dateOfBirth'].value,
          joiningDate: today,
          status: 'Active'
        }).subscribe({
          next: (uw) => {
            this.loading.set(false);
            this.success.set(`Underwriter ${uw.underwriterCode} — ${uw.fullName} created successfully.`);
          },
          error: (e) => { this.loading.set(false); this.error.set(e.error?.message || 'Failed to create underwriter.'); }
        });
      },
      error: (e) => { this.loading.set(false); this.error.set(e.error?.message || 'Failed to create user account.'); }
    });
  }

  getFormErrorMessage(): string {
    const labels: Record<string, string> = {
      fullName: 'Full name',
      dateOfBirth: 'Date of birth',
      password: 'Password'
    };

    const required = Object.keys(this.f)
      .filter(key => this.f[key].errors?.['required'])
      .map(key => labels[key] || key);

    if (required.length > 0) {
      return `Please fill in the required fields: ${required.join(', ')}.`;
    }

    const invalid = Object.keys(this.f)
      .filter(key => this.f[key].invalid && !this.f[key].errors?.['required'])
      .map(key => labels[key] || key);

    if (invalid.length > 0) {
      return `Please correct the values for: ${invalid.join(', ')}.`;
    }

    return 'Please fix all errors before submitting.';
  }

  resetForm(): void {
    this.success.set(''); this.error.set(''); this.ageError.set('');
    this.form.reset(); this.loadNextCode();
  }
}
