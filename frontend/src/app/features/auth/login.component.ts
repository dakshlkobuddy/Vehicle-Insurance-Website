import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="login-screen">
  <!-- LEFT PANEL -->
  <div class="login-left">
    <div class="login-left-grid"></div>
    <div class="login-left-content">
      <img src="/logo.jpg" alt="Company Logo" class="brand-logo-left" />
      <div class="login-left-logo">Transit<span>.</span></div>
      <div class="login-left-tag">Insure Your Ride</div>
      <div class="login-left-headline">Smarter Vehicle<br>Insurance Management</div>
      <div class="login-left-sub">
        A complete platform for managing vehicle insurance policies, underwriters, and coverage — built for speed and reliability.
      </div>
      <div class="login-features">
        <div class="feat-item"><div class="feat-icon">⚡</div><span>Instant policy creation & renewal</span></div>
        <div class="feat-item"><div class="feat-icon">🛡</div><span>Full & Third Party coverage types</span></div>
        <div class="feat-item"><div class="feat-icon">📊</div><span>Real-time dashboard analytics</span></div>
        <div class="feat-item"><div class="feat-icon">📋</div><span>Complete policy history & audit trail</span></div>
      </div>
    </div>
  </div>

  <!-- RIGHT PANEL -->
  <div class="login-right">
    <img src="/logo.jpg" alt="Company Logo" class="brand-logo-right" />
    <div class="lr-logo">Transit<span>.</span></div>
    <div class="lr-tag">Insurance Platform</div>

    @if (!selectedPortal()) {
      <div class="portal-cards fade-up">
        <div class="portal-card" (click)="selectPortal('ADMIN')">
          <div class="pc-icon admin">🏛</div>
          <div>
            <div class="pc-label">Admin Portal</div>
            <div class="pc-desc">Manage underwriters & system settings</div>
          </div>
          <div class="pc-arrow">›</div>
        </div>
        <div class="portal-card" (click)="selectPortal('UNDERWRITER')">
          <div class="pc-icon uw">📋</div>
          <div>
            <div class="pc-label">Underwriter Portal</div>
            <div class="pc-desc">Create and manage insurance policies</div>
          </div>
          <div class="pc-arrow">›</div>
        </div>
      </div>
    } @else {
      <div class="login-form-wrap fade-up">
        <div class="lf-head">
          <div class="lf-portal-badge" [class.admin]="selectedPortal()==='ADMIN'" [class.uw]="selectedPortal()==='UNDERWRITER'">
            {{ selectedPortal() === 'ADMIN' ? '🏛 Admin Portal' : '📋 Underwriter Portal' }}
          </div>
          <div class="lf-title">Sign in</div>
          <div class="lf-sub">Enter your credentials to continue</div>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
          <div class="lf-field">
            <label>{{ selectedPortal() === 'UNDERWRITER' ? 'Underwriter ID' : 'Username' }}</label>
            <input type="text" formControlName="username"
                    [placeholder]="selectedPortal() === 'UNDERWRITER' ? 'e.g. UW001' : 'Enter username'"
                    autocomplete="username"/>
        </div>
          <div class="lf-field">
            <label>Password</label>
            <div class="pw-wrap">
              <input [type]="showPw() ? 'text' : 'password'" formControlName="password"
                     placeholder="Enter password" autocomplete="current-password"/>
              <span class="pw-eye" (click)="showPw.set(!showPw())">
                @if (showPw()) {
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                } @else {
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                }
              </span>
            </div>
          </div>

          @if (error()) {
            <div class="alert a-err">{{ error() }}</div>
          }

          <button type="submit" class="btn-login" [disabled]="loading()">
            {{ loading() ? 'Signing in…' : 'Sign In' }}
          </button>
        </form>

        <div class="back-link" (click)="selectedPortal.set(null)">← Choose a different portal</div>
      </div>
    }
  </div>
</div>
  `,
  styles: [`
.login-screen { display: flex; height: 100vh; }
.login-left {
  width: 58%; position: relative; overflow: hidden;
  background: linear-gradient(135deg, rgba(7,17,31,0.15), rgba(7,17,31,0.92)),
    radial-gradient(circle at 25% 30%, rgba(0,212,255,0.28), transparent 50%),
    linear-gradient(145deg, #1a1a42 45%, #07111f 70%);
}
.login-left-grid {
  position: absolute; inset: 0;
  /* background-image: linear-gradient(rgba(0,212,255,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.04) 1px,transparent 1px);
  background-size: 40px 40px; pointer-events: none;*/
}
.login-left-content { position: relative; z-index: 2; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; padding: 52px 52px 150px; }
.login-left-logo { font-family: 'Syne',sans-serif; font-size: 42px; font-weight: 800; color: #fff; letter-spacing: -1px; margin-bottom: 6px; span { color: var(--accent); } }
.login-left-tag { font-size: 13px; color: var(--accent); letter-spacing: .2em; text-transform: uppercase; font-weight: 500; margin-bottom: 28px; }
.login-left-headline { font-family: 'Syne',sans-serif; font-size: 28px; font-weight: 600; color: #fff; line-height: 1.3; margin-bottom: 16px; }
.login-left-sub { font-size: 13px; color: var(--t2); line-height: 1.8; max-width: 380px; margin-bottom: 28px; }
.login-features { display: flex; flex-direction: column; gap: 10px; }
.feat-item { display: flex; align-items: center; gap: 12px; font-size: 13px; color: var(--t2); }
.feat-icon { width: 28px; height: 28px; border-radius: 8px; background: rgba(0,212,255,0.1); border: 1px solid var(--border2); display: flex; align-items: center; justify-content: center; font-size: 13px; flex-shrink: 0; }

.brand-logo-left { height: 56px; width: auto; object-fit: contain; margin-bottom: 14px; align-self: flex-start; }
.brand-logo-right { height: 44px; width: auto; object-fit: contain; margin-bottom: 10px; }

.login-right {
  width: 42%; display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 48px 44px; background: var(--bg2); position: relative; overflow-y: auto;
}
.lr-logo { font-family: 'Syne',sans-serif; font-size: 28px; font-weight: 800; color: #fff; letter-spacing: -.5px; margin-bottom: 4px; text-align: center; span { color: var(--accent); } }
.lr-tag { font-size: 11px; color: var(--t3); letter-spacing: .18em; text-transform: uppercase; margin-bottom: 36px; text-align: center; }

.brand-logo-lg { height: 52px; object-fit: contain; margin-bottom: 6px; }
.brand-logo-sm { height: 36px; object-fit: contain; margin-bottom: 4px; }

.portal-cards { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 340px; }
.portal-card {
  background: var(--card); border: 1px solid var(--border); border-radius: var(--r);
  padding: 16px 18px; cursor: pointer; display: flex; align-items: center; gap: 14px; transition: all .25s;
  &:hover { border-color: var(--border2); transform: translateY(-1px); }
}
.pc-icon { width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 19px; flex-shrink: 0; }
.pc-icon.admin { background: rgba(240,180,41,0.12); border: 1px solid rgba(240,180,41,0.2); }
.pc-icon.uw { background: rgba(0,212,255,0.1); border: 1px solid var(--border2); }
.pc-label { font-family: 'Syne',sans-serif; font-size: 14px; font-weight: 600; color: var(--t1); }
.pc-desc { font-size: 11px; color: var(--t3); margin-top: 2px; }
.pc-arrow { margin-left: auto; color: var(--t3); font-size: 22px; }

.login-form-wrap { width: 100%; max-width: 340px; display: flex; flex-direction: column; }
.lf-portal-badge {
  display: inline-block; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px;
  margin-bottom: 12px; font-family: 'Syne',sans-serif; letter-spacing: .05em;
  &.admin { background: rgba(240,180,41,0.12); color: var(--gold2); border: 1px solid rgba(240,180,41,0.25); }
  &.uw { background: rgba(0,212,255,0.1); color: var(--accent); border: 1px solid var(--border2); }
}
.lf-title { font-family: 'Syne',sans-serif; font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 4px; }
.lf-sub { font-size: 12px; color: var(--t3); margin-bottom: 20px; }
.lf-field { margin-bottom: 14px; }
.lf-field label { display: block; font-size: 11px; color: var(--t3); margin-bottom: 6px; text-transform: uppercase; letter-spacing: .08em; }
.lf-field input { width: 100%; background: var(--card); border: 1px solid var(--border); border-radius: var(--r2); padding: 10px 14px; color: var(--t1); font-size: 13px; font-family: inherit; outline: none; transition: border-color .2s; &:focus { border-color: var(--accent); } &::placeholder { color: var(--t3); } }
.btn-login { width: 100%; background: var(--accent); color: var(--bg); border: none; border-radius: var(--r2); padding: 11px; font-size: 14px; font-weight: 700; font-family: 'Syne',sans-serif; cursor: pointer; margin-top: 4px; transition: all .2s; &:hover { background: #00b8e0; } &:disabled { opacity: .6; cursor: not-allowed; } }
.back-link { font-size: 12px; color: var(--t3); cursor: pointer; text-align: center; margin-top: 14px; transition: color .2s; &:hover { color: var(--accent); } }
  `]
})
export class LoginComponent {
  selectedPortal = signal<string | null>(null);
  showPw = signal(false);
  loading = signal(false);
  error = signal('');

  loginForm: FormGroup;

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  selectPortal(portal: string): void {
    this.selectedPortal.set(portal);
    this.error.set('');
    this.loginForm.reset();
  }

  onLogin(): void {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { username, password } = this.loginForm.value;
    this.auth.login({ username, password, role: this.selectedPortal()! }).subscribe({
      next: (user) => {
        this.loading.set(false);
        this.router.navigate([user.role === 'ADMIN' ? '/admin' : '/underwriter']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Invalid username or password.');
      }
    });
  }
}
