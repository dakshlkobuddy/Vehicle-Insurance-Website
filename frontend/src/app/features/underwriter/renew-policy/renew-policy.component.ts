import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PolicyService, UnderwriterService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { PremiumService } from '../../../core/services/premium.service';
import { VehiclePolicy, PremiumCalc, Underwriter } from '../../../core/models/models';

@Component({
  selector: 'app-renew-policy',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, DecimalPipe],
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
        <div class="pg-banner-title">Renew Insurance</div>
        <div class="pg-banner-sub">Extend policy validity — multi-year discounts available</div>
      </div>
    </div>
  </div>

  <div class="card fade-up-2">
    <div class="card-title"><div class="ct-dot"></div>Policies</div>
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Policy#</th><th>Vehicle</th><th>Owner</th><th>Expiry</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          @for (p of policies(); track p.id) {
            <tr [id]="'row-' + p.id">
              <td class="tbl-name">{{ p.policyNumber }}</td>
              <td>{{ p.vehicleNumber }}</td>
              <td>{{ p.ownerName }}</td>
              <td [id]="'expiry-' + p.id">{{ p.expiryDate }}</td>
              <td [id]="'status-' + p.id">
                <span class="badge" [class.b-active]="p.status==='Active'" [class.b-expired]="p.status!=='Active'">{{ p.status }}</span>
              </td>
              <td>
                <button class="btn-renew" (click)="openConfirm(p)">Renew</button>
              </td>
            </tr>
          }
          @if (policies().length === 0) {
            <tr><td colspan="6" style="text-align:center;color:var(--t3);">No policies available.</td></tr>
          }
        </tbody>
      </table>
    </div>
    @if (alert()) {
      <div class="alert" [class.a-ok]="alertType()==='ok'" [class.a-err]="alertType()==='err'">{{ alert() }}</div>
    }
  </div>

  <!-- RENEWAL CONFIRMATION MODAL -->
  @if (confirmPolicy()) {
    <div class="modal-overlay" (click)="closeConfirm()">
      <div class="modal" (click)="$event.stopPropagation()" style="max-width:480px;">
        <div class="modal-icon info" style="margin:0 auto 16px;">↺</div>
        <div class="modal-title" style="text-align:center;">Confirm Renewal</div>
        <div class="modal-sub" style="text-align:center;">Do you really want to renew this policy?</div>
        <div style="font-size:13px;font-weight:600;color:var(--accent);text-align:center;margin-bottom:14px;padding:8px 14px;background:rgba(0,212,255,0.07);border-radius:8px;border:1px solid rgba(0,212,255,0.15);">
          {{ confirmPolicy()!.policyNumber }} — {{ confirmPolicy()!.vehicleNumber }} ({{ confirmPolicy()!.ownerName }})
        </div>

        <div class="field">
          <label>Renewal Duration</label>
          <select [(ngModel)]="renewYears" (change)="onRenewYearsChange()">
            <option value="1">1 Year</option>
            <option value="2">2 Years (10% off)</option>
            <option value="3">3 Years (20% off)</option>
            <option value="4">4 Years (30% off)</option>
            <option value="5">5 Years (40% off)</option>
          </select>
        </div>

        @if (renewPremium()) {
          <div class="premium-box">
            <div class="p-row"><span class="p-label">Base premium / year</span><span class="p-value">₹{{ renewPremium()!.base.toLocaleString('en-IN') }}</span></div>
            <div class="p-row">
              <span class="p-label">Duration</span>
              <span class="p-value">{{ renewPremium()!.years }} year{{ renewPremium()!.years > 1 ? 's' : '' }}
                @if (renewPremium()!.discountRate > 0) {<span class="p-discount"> ({{ (renewPremium()!.discountRate * 100) | number:'1.0-0' }}% discount)</span>}
              </span>
            </div>
            @if (renewPremium()!.discount > 0) {
              <div class="p-row"><span class="p-label">Discount</span><span class="p-discount">- ₹{{ renewPremium()!.discount.toLocaleString('en-IN') }}</span></div>
            }
            <div class="p-total-row"><span class="p-total-label">Total Premium</span><span class="p-total-value">₹{{ renewPremium()!.total.toLocaleString('en-IN') }}</span></div>
          </div>
          @if (!confirmPolicy()!.vehicleType) {
            <div style="font-size:11px;color:var(--t3);text-align:center;margin-top:6px;">Vehicle type unknown — premium not available for this policy.</div>
          }
        }

        <div style="font-size:12px;color:var(--t3);text-align:center;margin:12px 0;">Discount applies for renewals longer than 1 year (10% per additional year, max 40%).</div>

        <div class="modal-footer">
          <button class="btn-secondary" (click)="closeConfirm()" style="flex:1;">Cancel</button>
          <button class="btn-primary" (click)="executeRenew()" [disabled]="loading()" style="flex:1;">
            {{ loading() ? 'Renewing…' : 'Yes, Renew' }}
          </button>
        </div>
      </div>
    </div>
  }
</div>
  `,
  styles: [`.back-btn{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;&:hover{color:var(--accent)}}`]
})
export class RenewPolicyComponent implements OnInit {
  policies = signal<VehiclePolicy[]>([]);
  confirmPolicy = signal<VehiclePolicy | null>(null);
  renewYears = '1';
  renewPremium = signal<PremiumCalc | null>(null);
  loading = signal(false);
  alert = signal('');
  alertType = signal<'ok' | 'err'>('ok');
  private loggedUW: Underwriter | null = null;

  constructor(
    private polSvc: PolicyService,
    private uwSvc: UnderwriterService,
    private auth: AuthService,
    private premSvc: PremiumService
  ) {}

  ngOnInit(): void {
    this.loadPolicies();
    const userId = this.auth.currentUser?.id;
    if (userId) {
      this.uwSvc.getUnderwriters().subscribe(uws => {
        this.loggedUW = uws.find(u => u.userId === userId) || null;
      });
    }
  }

  loadPolicies(): void {
    this.polSvc.getPolicies().subscribe(pols => this.policies.set(pols));
  }

  openConfirm(p: VehiclePolicy): void {
    this.confirmPolicy.set(p);
    this.renewYears = '1';
    this.onRenewYearsChange();
  }

  closeConfirm(): void { this.confirmPolicy.set(null); }

  onRenewYearsChange(): void {
    const p = this.confirmPolicy();
    if (!p) return;
    const years = parseInt(this.renewYears, 10) || 1;
    if (p.vehicleType) {
      this.renewPremium.set(this.premSvc.calc(p.vehicleType, years));
    } else {
      this.renewPremium.set(null);
    }
  }

  executeRenew(): void {
    const p = this.confirmPolicy();
    if (!p) return;
    const years = parseInt(this.renewYears, 10) || 1;
    const prem = this.renewPremium();
    this.loading.set(true);

    this.polSvc.renewPolicy(p.id!, years, prem?.total || 0, this.loggedUW?.id || 0).subscribe({
      next: (updated) => {
        this.loading.set(false);
        this.closeConfirm();
        // Update row in-place without page reload
        const idx = this.policies().findIndex(x => x.id === updated.id);
        if (idx >= 0) {
          const updated2 = [...this.policies()];
          updated2[idx] = { ...updated2[idx], expiryDate: updated.expiryDate, status: updated.status };
          this.policies.set(updated2);
        }
        const premStr = prem?.total ? ` | Premium: ₹${prem.total.toLocaleString('en-IN')}` : '';
        this.alert.set(`Policy ${p.policyNumber} renewed until ${updated.expiryDate} (${years} year${years > 1 ? 's' : ''})${premStr}.`);
        this.alertType.set('ok');
      },
      error: (e) => {
        this.loading.set(false); this.closeConfirm();
        this.alert.set(e.error?.message || 'Failed to renew policy.');
        this.alertType.set('err');
      }
    });
  }
}
