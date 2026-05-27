import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { UnderwriterService } from '../../../core/services/api.service';
import { Underwriter } from '../../../core/models/models';

function alphanumericPw(c: AbstractControl): ValidationErrors | null {
  const v = c.value || '';
  if (v.length < 6) return { tooShort: true };
  if (!/[a-zA-Z]/.test(v)) return { noLetter: true };
  if (!/[0-9]/.test(v)) return { noNumber: true };
  return null;
}

@Component({
  selector: 'app-update-password',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule, RouterLink],
  template: `
<div class="fade-up">
  <a class="back-btn" routerLink="/admin/view-underwriters">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 12L6 8l4-4"/></svg>
    Back to All Underwriters
  </a>

  <div class="pg-banner">
    <div class="pg-banner-grid"></div>
    <div class="pg-banner-overlay">
      <div class="pg-banner-line"></div>
      <div>
        <div class="pg-banner-title">Update Password</div>
        <div class="pg-banner-sub">Search for underwriter then set a new password (6+ alphanumeric)</div>
      </div>
    </div>
  </div>

  <!-- SEARCH -->
  <div class="card fade-up-2">
    <div class="card-title"><div class="ct-dot"></div>Search by Underwriter Code</div>
    <div style="display:flex;gap:10px;align-items:flex-end;">
      <div class="field" style="flex:1;margin:0;">
        <label>Underwriter Code</label>
        <input type="text" [(ngModel)]="searchCode" [ngModelOptions]="{standalone:true}"
               placeholder="e.g. UW001" (keydown.enter)="search()"/>
      </div>
      <button class="btn-primary" (click)="search()">Search</button>
    </div>
    @if (searchErr()) {
      <div class="alert a-err">{{ searchErr() }}</div>
    }

    @if (found()) {
      <div class="result-box">
        <div class="result-row"><span class="rk">Code</span><span class="rv">{{ found()!.underwriterCode }}</span></div>
        <div class="result-row"><span class="rk">Name</span><span class="rv">{{ found()!.fullName }}</span></div>
        <div class="result-row"><span class="rk">Status</span><span class="rv"><span class="badge b-active">{{ found()!.status }}</span></span></div>
      </div>
      <div class="form-actions" style="margin-top:14px;">
        <button class="btn-primary" (click)="openModal()">Reset Password</button>
      </div>
    }
  </div>

  <!-- MODAL -->
  @if (showModal()) {
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div style="text-align:center;margin-bottom:16px;">
          <div style="font-family:'Syne',sans-serif;font-size:17px;font-weight:700;color:#fff;margin-bottom:4px;">Reset Password</div>
          <div style="font-size:12px;color:var(--t3);">For {{ found()!.fullName }} ({{ found()!.underwriterCode }})</div>
        </div>
        <div style="font-size:11px;color:#8ba3c7;margin-bottom:14px;padding:8px 12px;background:rgba(0,212,255,0.05);border-radius:8px;border:1px solid rgba(0,212,255,0.1);">
          Password must be 6+ characters and contain both letters and numbers.
        </div>

        <form [formGroup]="pwForm" (ngSubmit)="doUpdate()">
          <div class="field">
            <label>New Password</label>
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
            <div class="pw-bar" [style.width]="pwStrength() + '%'" [style.background]="pwColor()"></div>
            @if (pwHint()) {<div class="hint" [class.ok]="pwStrength()>=75" [class.err]="pwStrength()<50">{{ pwHint() }}</div>}
          </div>
          <div class="field">
            <label>Confirm Password</label>
            <div class="pw-wrap">
              <input [type]="showPw2() ? 'text' : 'password'" formControlName="confirm"
                     placeholder="Re-enter password"/>
              <span class="pw-eye" (click)="showPw2.set(!showPw2())">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </span>
            </div>
            @if (pwForm.get('confirm')?.value && pwForm.get('password')?.value !== pwForm.get('confirm')?.value) {
              <div class="hint err">✗ Passwords do not match</div>
            }
            @if (pwForm.get('confirm')?.value && pwForm.get('password')?.value === pwForm.get('confirm')?.value) {
              <div class="hint ok">✓ Passwords match</div>
            }
          </div>

          @if (modalErr()) { <div class="alert a-err">{{ modalErr() }}</div> }

          <div class="modal-footer">
            <button type="submit" class="btn-primary" [disabled]="loading()">{{ loading() ? 'Updating…' : 'Update Password' }}</button>
            <button type="button" class="btn-secondary" (click)="closeModal()">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  }

  @if (successMsg()) {
    <div class="card fade-up-2">
      <div class="success-wrap">
        <div class="success-check">✓</div>
        <div class="success-title">Password Updated</div>
        <div class="success-msg">{{ successMsg() }}</div>
        <button class="btn-primary" (click)="reset()">Reset Another</button>
      </div>
    </div>
  }
</div>
  `,
  styles: [`.back-btn{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;&:hover{color:var(--accent)}} .pw-bar{height:3px;border-radius:2px;margin-top:6px;transition:all .25s;}`]
})
export class UpdatePasswordComponent implements OnInit {
  searchCode = '';
  found = signal<Underwriter | null>(null);
  searchErr = signal('');
  showModal = signal(false);
  showPw = signal(false);
  showPw2 = signal(false);
  loading = signal(false);
  modalErr = signal('');
  successMsg = signal('');
  pwHint = signal('');
  pwStrength = signal(0);
  pwColor = signal('#ef4444');
  pwForm!: FormGroup;

  private allUW: Underwriter[] = [];

  constructor(private fb: FormBuilder, private uwSvc: UnderwriterService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.pwForm = this.fb.group({ password: ['', [Validators.required, alphanumericPw]], confirm: ['', Validators.required] });
    this.uwSvc.getUnderwriters().subscribe(uws => {
      this.allUW = uws;
      this.route.queryParams.subscribe(params => {
        if (params['id']) {
          const uw = uws.find(u => u.id === +params['id']);
          if (uw) { this.found.set(uw); this.searchCode = uw.underwriterCode; }
        }
      });
    });
  }

  search(): void {
    const code = this.searchCode.trim().toUpperCase();
    if (!code) { this.searchErr.set('Please enter an underwriter code.'); return; }
    const uw = this.allUW.find(u => u.underwriterCode === code);
    if (uw) { this.found.set(uw); this.searchErr.set(''); }
    else { this.found.set(null); this.searchErr.set(`No underwriter found with code "${code}".`); }
  }

  openModal(): void { this.pwForm.reset(); this.modalErr.set(''); this.pwHint.set(''); this.pwStrength.set(0); this.showModal.set(true); }
  closeModal(): void { this.showModal.set(false); }

  onPwInput(): void {
    const pw = this.pwForm.get('password')?.value || '';
    if (!pw) { this.pwHint.set(''); this.pwStrength.set(0); return; }
    const hasL = /[a-zA-Z]/.test(pw), hasN = /[0-9]/.test(pw), long = pw.length >= 6;
    if (!long) { this.pwHint.set('Too short (min 6 chars)'); this.pwStrength.set(15); this.pwColor.set('#ef4444'); return; }
    if (!hasL || !hasN) { this.pwHint.set('Must contain letters & numbers'); this.pwStrength.set(25); this.pwColor.set('#f59e0b'); return; }
    const s = pw.length >= 12 ? 100 : pw.length >= 10 ? 75 : pw.length >= 8 ? 50 : 30;
    const c = s >= 75 ? '#00d4ff' : s >= 50 ? '#10b981' : '#f59e0b';
    const l = s >= 75 ? 'Strong' : s >= 50 ? 'Good' : 'Fair';
    this.pwStrength.set(s); this.pwColor.set(c); this.pwHint.set(l);
  }

  doUpdate(): void {
    const pw = this.pwForm.get('password')?.value || '';
    const cpw = this.pwForm.get('confirm')?.value || '';
    if (!pw) { this.modalErr.set('Enter a new password.'); return; }
    if (pw.length < 6) { this.modalErr.set('Password must be at least 6 characters.'); return; }
    if (!/[a-zA-Z]/.test(pw)) { this.modalErr.set('Password must contain at least one letter.'); return; }
    if (!/[0-9]/.test(pw)) { this.modalErr.set('Password must contain at least one number.'); return; }
    if (pw !== cpw) { this.modalErr.set('Passwords do not match.'); return; }

    this.loading.set(true); this.modalErr.set('');
    this.uwSvc.updatePassword(this.found()!.userId!, pw).subscribe({
      next: () => {
        this.loading.set(false); this.showModal.set(false);
        this.successMsg.set(`Password for ${this.found()!.fullName} (${this.found()!.underwriterCode}) updated successfully.`);
      },
      error: (e) => { this.loading.set(false); this.modalErr.set(e.error?.message || 'Failed to update password.'); }
    });
  }

  reset(): void { this.successMsg.set(''); this.found.set(null); this.searchCode = ''; }
}
