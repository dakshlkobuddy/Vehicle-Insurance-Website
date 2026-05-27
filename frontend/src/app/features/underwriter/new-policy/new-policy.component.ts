import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PolicyService, UnderwriterService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { PremiumService } from '../../../core/services/premium.service';
import { Underwriter, PremiumCalc } from '../../../core/models/models';

@Component({
  selector: 'app-new-policy',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
<div class="fade-up">
  <a class="back-btn" routerLink="/underwriter/dashboard">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 12L6 8l4-4"/></svg>
    Back to Dashboard
  </a>

  <div class="pg-banner">
    <div class="pg-banner-grid"></div>
    <div class="pg-banner-overlay">
      <div class="pg-banner-line"></div>
      <div>
        <div class="pg-banner-title">New Insurance</div>
        <div class="pg-banner-sub">Register a vehicle insurance policy</div>
      </div>
    </div>
  </div>

  @if (success()) {
    <div class="card fade-up-2">
      <div class="success-wrap">
        <div class="success-check">✓</div>
        <div class="success-title">Policy Created!</div>
        <div class="success-msg">{{ success() }}</div>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button class="btn-primary" (click)="resetForm()">New Policy</button>
          <a class="btn-secondary" routerLink="/underwriter/dashboard">Dashboard</a>
        </div>
      </div>
    </div>
  } @else {
    <div class="card fade-up-2">
      <div class="card-title"><div class="ct-dot"></div>Policy Details</div>
      <div class="auto-id-badge" style="margin-bottom:16px;">
        <span class="ib-label">Policy ID:</span><strong>{{ nextPolicyNumber }}</strong>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-row">

          <div class="field">
            <label>Vehicle Number <span class="required">*</span> <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="text" formControlName="vehicleNumber" placeholder="KL-01-AB-1234"
                   maxlength="13" (input)="formatVehicleNum($event)"/>
            @if (submitted() && f['vehicleNumber'].errors?.['required']) { <div class="hint err">Required</div> }
            @else if (f['vehicleNumber'].touched) {
              @if (f['vehicleNumber'].errors?.['pattern']) { <div class="hint err">Format: AA-00-AA-0000</div> }
              @else if (f['vehicleNumber'].valid) { <div class="hint ok">✓ Valid format</div> }
            }
          </div>

          <div class="field">
            <label>Owner Name <span class="required">*</span></label>
            <input type="text" formControlName="ownerName" placeholder="Owner full name"/>
            @if (submitted() && f['ownerName'].errors?.['required']) { <div class="hint err">Required</div> }
          </div>

          <div class="field">
            <label>Phone <span class="required">*</span> <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="text" formControlName="ownerPhone" placeholder="Enter 10-digit mobile number" maxlength="10"
                   (input)="digitsOnly($event, 'ownerPhone')"/>
            @if (submitted() && f['ownerPhone'].errors?.['required']) { <div class="hint err">Required</div> }
            @else if (f['ownerPhone'].touched) {
              @if (f['ownerPhone'].errors?.['pattern']) { <div class="hint err">Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.</div> }
            }
          </div>

          <div class="field">
            <label>Vehicle Type <span class="required">*</span></label>
            <select formControlName="vehicleType" (change)="onVTypeChange()">
              <option value="">Select vehicle type</option>
              <option value="Two Wheeler">Two Wheeler</option>
              <option value="Four Wheeler">Four Wheeler</option>
            </select>
            @if (submitted() && f['vehicleType'].errors?.['required']) { <div class="hint err">Required</div> }
          </div>

          <div class="field">
            <label>Engine Number <span class="required">*</span> <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="text" formControlName="engineNumber" placeholder="e.g. 859583495356060"
                   maxlength="15" (input)="digitsOnly($event, 'engineNumber')"/>
            @if (submitted() && f['engineNumber'].errors?.['required']) { <div class="hint err">Required</div> }
            @else if (f['engineNumber'].touched) {
              @if (f['engineNumber'].errors?.['pattern']) { <div class="hint err">Must be exactly 15-Digit code</div> }
              @else if (f['engineNumber'].valid) { <div class="hint ok">✓ Valid 15-Digit engine number</div> }
              @else { <div class="hint">{{ (f['engineNumber'].value || '').length }}/15</div> }
            }
        </div>

          <div class="field">
            <label>Chassis Number <span class="required">*</span> <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="text" formControlName="chassisNumber" placeholder="1HGBH41JXMN109186"
                   maxlength="17" (input)="toUpper($event, 'chassisNumber')"/>
            @if (submitted() && f['chassisNumber'].errors?.['required']) { <div class="hint err">Required</div> }
            @else if (f['chassisNumber'].touched) {
              @if (f['chassisNumber'].errors?.['pattern']) { <div class="hint err">Must be exactly 17 alphanumeric characters</div> }
              @else if (f['chassisNumber'].valid) { <div class="hint ok">✓ Valid 17-character chassis number</div> }
              @else { <div class="hint">{{ (f['chassisNumber'].value || '').length }}/17</div> }
            }
          </div>

          <div class="field">
            <label>Purchase Date <span class="required">*</span> <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="date" formControlName="purchaseDate" [max]="today" [min]="minPurchase"/>
            @if (submitted() && f['purchaseDate'].errors?.['required']) { <div class="hint err">Required</div> }
          </div>

          <div class="field">
            <label>Start Date <span class="required">*</span></label>
            <input type="date" formControlName="startDate" (change)="onStartDateChange()"/>
            @if (submitted() && f['startDate'].errors?.['required']) { <div class="hint err">Required</div> }
          </div>

          <div class="field">
            <label>Expiry Date <span style="color:#8ba3c7;font-size:10px;"></span></label>
            <input type="date" formControlName="expiryDate" readonly/>
          </div>

          <div class="field">
            <label>Policy Type</label>
            <select formControlName="policyType">
              <option value="Full">Full</option>
              <option value="Third Party">Third Party</option>
            </select>
          </div>

          <div class="field field-full">
            <label>Underwriter <span style="color:#8ba3c7;font-size:10px;">(auto-assigned)</span></label>
            <div class="auto-id-badge" style="width:100%;">
              <span class="ib-label">UW Code:</span>
              <strong>{{ loggedUW()?.underwriterCode || '—' }}</strong>
              <span style="color:var(--t2);margin-left:8px;">{{ loggedUW()?.fullName || 'Not detected' }}</span>
            </div>
          </div>

        </div>

        <!-- PREMIUM SECTION -->
        <div style="margin-top:4px;margin-bottom:16px;">
          <div style="font-size:11px;color:var(--t3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:10px;">Premium Amount</div>
          <div class="form-row">
            <div class="field" style="margin:0;">
              <label>Policy Duration (Years)</label>
              <select formControlName="years" (change)="onYearsChange()">
                <option value="1">1 Year</option>
                <option value="2">2 Years (10% off)</option>
                <option value="3">3 Years (20% off)</option>
                <option value="4">4 Years (30% off)</option>
                <option value="5">5 Years (40% off)</option>
              </select>
            </div>
            <div class="field" style="margin:0;">
              <label>Premium Amount (₹) <span style="color:#8ba3c7;font-size:10px;">Auto-calculated</span></label>
              <input type="text" [value]="premiumDisplay()" readonly/>
            </div>
          </div>
          @if (premium()) {
            <div class="premium-box">
              <div class="p-row"><span class="p-label">Base premium / year</span><span class="p-value">₹{{ premium()!.base.toLocaleString('en-IN') }}</span></div>
              <div class="p-row"><span class="p-label">Duration</span><span class="p-value">{{ premium()!.years }} year{{ premium()!.years > 1 ? 's' : '' }}
                @if (premium()!.discountRate > 0) {<span class="p-discount"> ({{ (premium()!.discountRate * 100) | number:'1.0-0' }}% multi-year discount)</span>}
              </span></div>
              @if (premium()!.discount > 0) {
                <div class="p-row"><span class="p-label">Discount</span><span class="p-discount">- ₹{{ premium()!.discount.toLocaleString('en-IN') }}</span></div>
              }
              <div class="p-total-row"><span class="p-total-label">Total Premium</span><span class="p-total-value">₹{{ premium()!.total.toLocaleString('en-IN') }}</span></div>
            </div>
          }
        </div>

        @if (error()) { <div class="alert a-err">{{ error() }}</div> }
        <div class="form-actions">
          <button type="submit" class="btn-primary" [disabled]="loading()">{{ loading() ? 'Creating…' : 'Create Policy' }}</button>
          <a class="btn-secondary" routerLink="/underwriter/dashboard">Cancel</a>
        </div>
      </form>
    </div>
  }
</div>
  `,
  styles: [`.back-btn{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;&:hover{color:var(--accent)}} .required{color:#ff7a7a;margin-left:4px;}`]
})
export class NewPolicyComponent implements OnInit {
  form!: FormGroup;
  nextPolicyNumber = 'POL001';
  today = new Date().toISOString().slice(0, 10);
  minPurchase = (() => { const d = new Date(); d.setFullYear(d.getFullYear() - 5); return d.toISOString().slice(0, 10); })();

  loggedUW = signal<Underwriter | null>(null);
  premium = signal<PremiumCalc | null>(null);
  premiumDisplay = signal('Select vehicle type');
  loading = signal(false);
  submitted = signal(false);
  error = signal('');
  success = signal('');

  constructor(
    private fb: FormBuilder,
    private polSvc: PolicyService,
    private uwSvc: UnderwriterService,
    private auth: AuthService,
    private premSvc: PremiumService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      vehicleNumber: ['', [Validators.required, Validators.pattern(/^[A-Z]{2}-\d{2}-[A-Z]{2}-\d{4}$/)]],
      ownerName: ['', Validators.required],
      ownerPhone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      vehicleType: ['', Validators.required],
      engineNumber: ['', [Validators.required, Validators.pattern(/^\d{15}$/)]],
      chassisNumber: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{17}$/)]],
      purchaseDate: ['', Validators.required],
      startDate: ['', Validators.required],
      expiryDate: [{ value: '', disabled: true }],
      policyType: ['Full'],
      years: ['1']
    });

    this.form.valueChanges.subscribe(() => {
      if (!this.submitted()) return;
      this.form.updateValueAndValidity({ emitEvent: false });
      this.error.set(this.form.invalid ? this.getFormErrorMessage() : '');
    });

    // Load next policy number
    this.polSvc.getPolicies().subscribe(pols => {
      const max = pols.reduce((m, p) => { const n = parseInt(p.policyNumber?.replace(/\D/g, '') || '0', 10); return isNaN(n) ? m : Math.max(m, n); }, 0);
      this.nextPolicyNumber = 'POL' + String(max + 1).padStart(3, '0');
    });

    // Resolve logged-in underwriter
    const userId = this.auth.currentUser?.id;
    if (userId) {
      this.uwSvc.getUnderwriters().subscribe(uws => {
        const uw = uws.find(u => u.userId === userId);
        if (uw) this.loggedUW.set(uw);
      });
    }
  }

  get f() { return this.form.controls; }

  formatVehicleNum(e: Event): void {
    const input = e.target as HTMLInputElement;
    let raw = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const segs = [2, 2, 2, 4]; let out = ''; let i = 0;
    for (let s = 0; s < segs.length && i < raw.length; s++) {
      if (s > 0) out += '-';
      out += raw.slice(i, i + segs[s]); i += segs[s];
    }
    this.form.patchValue({ vehicleNumber: out }, { emitEvent: false });
    input.value = out;
  }

  digitsOnly(e: Event, ctrl: string): void {
    const input = e.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '');
    this.form.patchValue({ [ctrl]: val }, { emitEvent: false });
    input.value = val;
  }

  toUpper(e: Event, ctrl: string): void {
    const input = e.target as HTMLInputElement;
    const val = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    this.form.patchValue({ [ctrl]: val }, { emitEvent: false });
    input.value = val;
  }

  onVTypeChange(): void { this.updatePremium(); }
  onYearsChange(): void { this.updatePremium(); this.updateExpiry(); }
  onStartDateChange(): void { this.updateExpiry(); }

  updateExpiry(): void {
    const start = this.f['startDate'].value;
    const years = parseInt(this.f['years'].value, 10) || 1;
    if (!start) return;
    const d = new Date(start); d.setFullYear(d.getFullYear() + years);
    this.form.patchValue({ expiryDate: d.toISOString().slice(0, 10) });
  }

  updatePremium(): void {
    const vtype = this.f['vehicleType'].value;
    const years = parseInt(this.f['years'].value, 10) || 1;
    if (!vtype) { this.premium.set(null); this.premiumDisplay.set('Select vehicle type'); return; }
    const p = this.premSvc.calc(vtype, years);
    this.premium.set(p);
    this.premiumDisplay.set('₹' + p.total.toLocaleString('en-IN'));
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (!this.loggedUW()) { this.error.set('No underwriter account linked to your login. Contact admin.'); return; }
    const raw = this.form.getRawValue();
    if (this.form.invalid) {
      this.error.set(this.getFormErrorMessage());
      return;
    }

    this.loading.set(true); this.error.set('');
    const years = parseInt(raw.years, 10) || 1;
    const prem = this.premSvc.calc(raw.vehicleType, years);

    this.polSvc.createPolicy({
      policyNumber: this.nextPolicyNumber,
      underwriterId: this.loggedUW()!.id,
      vehicleNumber: raw.vehicleNumber,
      ownerName: raw.ownerName,
      ownerPhone: raw.ownerPhone,
      engineNumber: raw.engineNumber,
      chassisNumber: raw.chassisNumber,
      vehicleType: raw.vehicleType,
      purchaseDate: raw.purchaseDate,
      startDate: raw.startDate,
      policyType: raw.policyType,
      expiryDate: raw.expiryDate,
      status: 'Active',
      premiumAmount: prem.total
    }).subscribe({
      next: (p) => {
        this.loading.set(false);
        this.success.set(`Policy ${p.policyNumber} created! Premium: ₹${prem.total.toLocaleString('en-IN')}`);
      },
      error: (e) => { this.loading.set(false); this.error.set(e.error?.message || 'Failed to create policy.'); }
    });
  }

  getFormErrorMessage(): string {
    const labels: Record<string, string> = {
      vehicleNumber: 'Vehicle number',
      ownerName: 'Owner name',
      ownerPhone: 'Owner phone',
      vehicleType: 'Vehicle type',
      engineNumber: 'Engine number',
      chassisNumber: 'Chassis number',
      purchaseDate: 'Purchase date',
      startDate: 'Start date'
    };

    const missing = Object.keys(this.f)
      .filter(key => this.f[key].errors?.['required'])
      .map(key => labels[key] || key);

    if (missing.length > 0) {
      return `Please fill the required fields: ${missing.join(', ')}.`;
    }

    const invalid = Object.keys(this.f)
      .filter(key => this.f[key].invalid && !this.f[key].errors?.['required'])
      .map(key => labels[key] || key);

    if (invalid.length > 0) {
      return `Please correct the values for: ${invalid.join(', ')}.`;
    }

    return 'Please fix all validation errors before submitting.';
  }

  resetForm(): void {
    this.success.set(''); this.error.set(''); this.form.reset({ policyType: 'Full', years: '1' });
    this.submitted.set(false);
    this.premium.set(null); this.premiumDisplay.set('Select vehicle type');
    this.polSvc.getPolicies().subscribe(pols => {
      const max = pols.reduce((m, p) => { const n = parseInt(p.policyNumber?.replace(/\D/g, '') || '0', 10); return isNaN(n) ? m : Math.max(m, n); }, 0);
      this.nextPolicyNumber = 'POL' + String(max + 1).padStart(3, '0');
    });
  }
}
