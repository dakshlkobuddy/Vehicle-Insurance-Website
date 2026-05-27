import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PolicyService } from '../../../core/services/api.service';
import { VehiclePolicy } from '../../../core/models/models';

@Component({
  selector: 'app-update-policy-type',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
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
        <div class="pg-banner-title">Update Policy Type</div>
        <div class="pg-banner-sub">Search for a policy then switch coverage between Full and Third Party</div>
      </div>
    </div>
  </div>

  <!-- SEARCH -->
  <div class="card fade-up-2">
    <div class="card-title"><div class="ct-dot"></div>Search by Policy Number</div>
    <div style="display:flex;gap:10px;align-items:flex-end;">
      <div class="field" style="flex:1;margin:0;">
        <label>Policy Number</label>
        <input type="text" [(ngModel)]="searchNum" placeholder="e.g. POL001"
               (keydown.enter)="searchPolicy()" (ngModelChange)="onSearchChange()"/>
      </div>
      <button class="btn-primary" (click)="searchPolicy()">Search</button>
      @if (found()) {
        <button class="btn-secondary" (click)="clear()">Clear</button>
      }
    </div>
    @if (searchErr()) {
      <div class="alert a-err">{{ searchErr() }}</div>
    }
  </div>

  <!-- POLICY DETAILS + UPDATE -->
  @if (found()) {
    <div class="card fade-up-2">
      <div class="card-title"><div class="ct-dot"></div>Policy Details</div>

      <div class="result-box" style="margin-bottom:18px;">
        <div class="result-row">
          <span class="rk">Policy Number</span>
          <span class="rv">{{ found()!.policyNumber }}</span>
        </div>
        <div class="result-row">
          <span class="rk">Vehicle Number</span>
          <span class="rv">{{ found()!.vehicleNumber }}</span>
        </div>
        <div class="result-row">
          <span class="rk">Owner Name</span>
          <span class="rv">{{ found()!.ownerName }}</span>
        </div>
        <div class="result-row">
          <span class="rk">Vehicle Type</span>
          <span class="rv">{{ found()!.vehicleType }}</span>
        </div>
        <div class="result-row">
          <span class="rk">Start Date</span>
          <span class="rv">{{ found()!.startDate }}</span>
        </div>
        <div class="result-row">
          <span class="rk">Expiry Date</span>
          <span class="rv">{{ found()!.expiryDate }}</span>
        </div>
        <div class="result-row">
          <span class="rk">Status</span>
          <span class="rv">
            <span class="badge" [class.b-active]="found()!.status==='Active'"
                  [class.b-expired]="found()!.status!=='Active'">{{ found()!.status }}</span>
          </span>
        </div>
        <div class="result-row">
          <span class="rk">Current Policy Type</span>
          <span class="rv">
            <span class="badge" [class.b-full]="found()!.policyType==='Full'"
                  [class.b-third]="found()!.policyType!=='Full'">{{ found()!.policyType }}</span>
          </span>
        </div>
        <div class="result-row">
          <span class="rk">Premium Amount</span>
          <span class="rv">₹{{ (found()!.premiumAmount || 0).toLocaleString('en-IN') }}</span>
        </div>
      </div>

      @if (!updateSuccess()) {
        <!-- VALIDATION WARNING -->
        <div class="warn-box" style="margin-bottom:16px;">
          ⚠ Full Insurance can be downgraded to Third Party. Third Party Insurance
          <strong>cannot</strong> be upgraded to Full Insurance.
        </div>

        @if (typeBlocked()) {
          <div class="alert a-err" style="margin-bottom:14px;">
            ✗ This policy is already Third Party and cannot be converted to Full Insurance.
          </div>
        } @else {
          <div class="form-row">
            <div class="field">
              <label>New Policy Type</label>
              <select [(ngModel)]="newType">
                <option value="Full">Full</option>
                <option value="Third Party">Third Party</option>
              </select>
            </div>
            <div class="field" style="display:flex;align-items:flex-end;">
              <button class="btn-primary" style="width:100%;"
                      (click)="doUpdate()" [disabled]="loading()">
                {{ loading() ? 'Updating…' : 'Update Policy Type' }}
              </button>
            </div>
          </div>
        }
      }

      @if (alert()) {
        <div class="alert" [class.a-ok]="alertType()==='ok'"
             [class.a-err]="alertType()==='err'">{{ alert() }}</div>
      }
    </div>
  }
</div>
  `,
  styles: [`
    .back-btn { display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);
      cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;
      &:hover { color:var(--accent) } }
  `]
})
export class UpdatePolicyTypeComponent implements OnInit {
  searchNum = '';
  found = signal<VehiclePolicy | null>(null);
  newType = 'Full';
  typeBlocked = signal(false);
  loading = signal(false);
  searchErr = signal('');
  alert = signal('');
  alertType = signal<'ok' | 'err'>('ok');
  updateSuccess = signal(false);
  private allPolicies: VehiclePolicy[] = [];

  constructor(private polSvc: PolicyService) {}

  ngOnInit(): void {
    this.polSvc.getPolicies().subscribe(pols => this.allPolicies = pols);
  }

  onSearchChange(): void {
    // Clear error as user types
    if (this.searchErr()) this.searchErr.set('');
  }

  searchPolicy(): void {
    const num = this.searchNum.trim().toUpperCase();
    if (!num) { this.searchErr.set('Please enter a policy number.'); return; }
    const p = this.allPolicies.find(x => x.policyNumber?.toUpperCase() === num);
    if (!p) {
      this.found.set(null);
      this.searchErr.set(`No policy found with number "${num}".`);
      return;
    }
    this.searchErr.set('');
    this.alert.set('');
    this.updateSuccess.set(false);
    this.found.set(p);
    if (p.policyType === 'Third Party') {
      this.typeBlocked.set(true);
      this.newType = 'Third Party';
    } else {
      this.typeBlocked.set(false);
      this.newType = 'Full';
    }
  }

  doUpdate(): void {
    const p = this.found();
    if (!p) return;
    if (p.policyType === 'Third Party' && this.newType === 'Full') {
      this.alert.set('Third Party Insurance cannot be upgraded to Full Insurance.');
      this.alertType.set('err'); return;
    }
    if (p.policyType === this.newType) {
      this.alert.set(`Policy is already set to ${this.newType}.`);
      this.alertType.set('err'); return;
    }
    this.loading.set(true); this.alert.set('');
    this.polSvc.updatePolicy(p.id!, { ...p, policyType: this.newType }).subscribe({
      next: (updated) => {
        this.loading.set(false);
        this.alert.set(`Policy ${updated.policyNumber} successfully updated to ${updated.policyType}.`);
        this.alertType.set('ok');
        this.updateSuccess.set(true);
        // Update local list and found signal
        const idx = this.allPolicies.findIndex(x => x.id === updated.id);
        if (idx >= 0) this.allPolicies[idx] = updated;
        this.found.set(updated);
        this.newType = updated.policyType;
      },
      error: (e) => {
        this.loading.set(false);
        this.alert.set(e.error?.message || 'Failed to update policy type.');
        this.alertType.set('err');
      }
    });
  }

  clear(): void {
    this.found.set(null); this.searchNum = ''; this.newType = 'Full';
    this.typeBlocked.set(false); this.alert.set(''); this.searchErr.set('');
    this.updateSuccess.set(false);
  }
}