import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PolicyService, UnderwriterService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { VehiclePolicy, PolicyHistory, Underwriter } from '../../../core/models/models';

@Component({
  selector: 'app-delete-policy',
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
        <div class="pg-banner-title">Delete Policy</div>
        <div class="pg-banner-sub">Permanently remove a policy — reason is saved to policy history</div>
      </div>
    </div>
  </div>

  <div class="card fade-up-2">
    <div class="warn-box">⚠ This action is irreversible. The policy will be permanently deleted and the reason stored in the history database.</div>

    <div class="card-title"><div class="ct-dot"></div>Select Policy to Delete</div>
    <div style="display:flex;gap:10px;align-items:flex-end;margin-bottom:14px;">
      <div class="field" style="flex:1;margin:0;">
        <label>Search by Policy Number</label>
        <input type="text" [(ngModel)]="searchNum" placeholder="e.g. POL001" (keydown.enter)="searchPolicy()"/>
      </div>
      <button class="btn-primary" (click)="searchPolicy()">Search</button>
    </div>

    @if (searchErr()) { <div class="alert a-err">{{ searchErr() }}</div> }

    @if (found()) {
      <div class="result-box">
        <div class="result-row"><span class="rk">Policy Number</span><span class="rv">{{ found()!.policyNumber }}</span></div>
        <div class="result-row"><span class="rk">Vehicle</span><span class="rv">{{ found()!.vehicleNumber }}</span></div>
        <div class="result-row"><span class="rk">Owner</span><span class="rv">{{ found()!.ownerName }}</span></div>
        <div class="result-row"><span class="rk">Type</span><span class="rv"><span class="badge" [class.b-full]="found()!.policyType==='Full'" [class.b-third]="found()!.policyType!=='Full'">{{ found()!.policyType }}</span></span></div>
        <div class="result-row"><span class="rk">Status</span><span class="rv"><span class="badge" [class.b-active]="found()!.status==='Active'" [class.b-expired]="found()!.status!=='Active'">{{ found()!.status }}</span></span></div>
        <div class="result-row"><span class="rk">Expiry</span><span class="rv">{{ found()!.expiryDate }}</span></div>
        <div class="result-row"><span class="rk">Premium</span><span class="rv">₹{{ (found()!.premiumAmount || 0).toLocaleString('en-IN') }}</span></div>
      </div>

      <div class="field" style="margin-top:16px;">
        <label>Reason for Deletion <span style="color:#f87171;font-size:10px;">*</span></label>
        <textarea [(ngModel)]="reason" (ngModelChange)="onReasonChange($event)" placeholder="Enter the reason for deleting this policy (e.g. duplicate entry, vehicle sold, customer request, data correction…)"
                  rows="3" [class.field-err]="reasonErr()"></textarea>
        @if (reasonErr()) { <div class="hint err">{{ reasonErr() }}</div> }
        <div style="font-size:11px;color:var(--t3);margin-top:4px;">{{ reason.length }}/500 characters</div>
      </div>

      <div class="form-actions">
        <button class="btn-danger" (click)="openModal()">Delete Policy</button>
        <button class="btn-secondary" (click)="clear()">Cancel</button>
      </div>
    }

    @if (successMsg()) { <div class="alert a-ok" style="margin-top:12px;">{{ successMsg() }}</div> }
  </div>

  <!-- POLICY LIST (all policies) -->
  <div class="card fade-up-3">
    <div class="card-title"><div class="ct-dot"></div>All Policies — Click to Select</div>
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Policy#</th><th>Vehicle</th><th>Owner</th><th>Type</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          @for (p of policies(); track p.id) {
            <tr>
              <td class="tbl-name">{{ p.policyNumber }}</td>
              <td>{{ p.vehicleNumber }}</td>
              <td>{{ p.ownerName }}</td>
              <td><span class="badge" [class.b-full]="p.policyType==='Full'" [class.b-third]="p.policyType!=='Full'">{{ p.policyType }}</span></td>
              <td><span class="badge" [class.b-active]="p.status==='Active'" [class.b-expired]="p.status!=='Active'">{{ p.status }}</span></td>
              <td><span class="tbl-act del" (click)="selectPolicy(p)">Select</span></td>
            </tr>
          }
          @if (policies().length === 0) {
            <tr><td colspan="6" style="text-align:center;color:var(--t3);">No policies found.</td></tr>
          }
        </tbody>
      </table>
    </div>
  </div>

  <!-- CONFIRM MODAL -->
  @if (showModal()) {
    <div class="modal-overlay" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-icon danger" style="margin:0 auto 16px;">🗑️</div>
        <div class="modal-title" style="text-align:center;">Confirm Deletion</div>
        <div class="modal-sub" style="text-align:center;">This action cannot be undone.</div>

        <div style="margin:12px 0;padding:12px 14px;background:rgba(239,68,68,0.07);border:1px solid rgba(239,68,68,0.15);border-radius:8px;">
          <div style="font-size:13px;font-weight:600;color:#f87171;margin-bottom:6px;">{{ found()!.policyNumber }} — {{ found()!.vehicleNumber }}</div>
          <div style="font-size:12px;color:var(--t3);">Reason: <span style="color:var(--t2);">{{ reason }}</span></div>
        </div>

        @if (historyPreview().length > 0) {
          <div style="margin-top:12px;">
            <div style="font-size:11px;color:var(--t3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px;">Policy History</div>
            @for (h of historyPreview(); track h.id) {
              <div style="display:flex;justify-content:space-between;font-size:11px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.03);">
                <span class="history-action {{ h.action }}">{{ h.action }}</span>
                <span style="color:var(--t3);">{{ h.performedAt | date:'dd MMM yyyy' }}</span>
              </div>
            }
          </div>
        }

        <div class="modal-footer">
          <button class="btn-secondary" (click)="closeModal()" style="flex:1;">Cancel</button>
          <button class="btn-danger" (click)="doDelete()" [disabled]="loading()" style="flex:1;">
            {{ loading() ? 'Deleting…' : 'Confirm Delete' }}
          </button>
        </div>
      </div>
    </div>
  }
</div>
  `,
  styles: [
    `.back-btn{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;&:hover{color:var(--accent)}}`,
    `.field-err{border-color:#ef4444!important;}`
  ]
})
export class DeletePolicyComponent implements OnInit {
  policies = signal<VehiclePolicy[]>([]);
  found = signal<VehiclePolicy | null>(null);
  historyPreview = signal<PolicyHistory[]>([]);
  searchNum = '';
  reason = '';
  searchErr = signal('');
  reasonErr = signal('');
  showModal = signal(false);
  loading = signal(false);
  successMsg = signal('');
  private loggedUW: Underwriter | null = null;
  private allPolicies: VehiclePolicy[] = [];

  constructor(
    private polSvc: PolicyService,
    private uwSvc: UnderwriterService,
    private auth: AuthService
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
    this.polSvc.getPolicies().subscribe(pols => {
      this.allPolicies = pols;
      this.policies.set(pols);
    });
  }

  searchPolicy(): void {
    const num = this.searchNum.trim().toUpperCase();
    if (!num) { this.searchErr.set('Enter a policy number.'); return; }
    const p = this.allPolicies.find(x => x.policyNumber?.toUpperCase() === num);
    if (p) { this.selectPolicy(p); }
    else { this.found.set(null); this.searchErr.set(`No policy found with number "${num}".`); }
  }

  selectPolicy(p: VehiclePolicy): void {
    this.found.set(p);
    this.searchNum = p.policyNumber;
    this.reason = '';
    this.reasonErr.set('');
    this.searchErr.set('');
    this.successMsg.set('');
    // Load history preview
    this.polSvc.getPolicyHistory(p.id!).subscribe({
      next: h => this.historyPreview.set(h),
      error: () => this.historyPreview.set([])
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openModal(): void {
    this.reasonErr.set('');
    if (!this.reason.trim()) {
      this.reasonErr.set('A reason is required before deleting.');
      setTimeout(() => {
        const el = document.querySelector('textarea');
        if (el && (el as HTMLElement).focus) { (el as HTMLElement).focus(); }
      }, 0);
      return;
    }
    if (this.reason.trim().length < 5) {
      this.reasonErr.set('Please provide a more descriptive reason (min 5 characters).');
      setTimeout(() => {
        const el = document.querySelector('textarea');
        if (el && (el as HTMLElement).focus) { (el as HTMLElement).focus(); }
      }, 0);
      return;
    }
    this.showModal.set(true);
  }

  closeModal(): void { this.showModal.set(false); }

  onReasonChange(value: string): void {
    this.reason = value;
    if (value.trim()) this.reasonErr.set('');
  }

  doDelete(): void {
    const p = this.found();
    if (!p) return;
    this.loading.set(true);
    this.polSvc.deletePolicy(
      p.id!,
      this.reason.trim(),
      this.loggedUW?.id || 0,
      this.loggedUW?.underwriterCode || ''
    ).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.showModal.set(false);
        this.successMsg.set(res.message || `Policy ${p.policyNumber} deleted successfully. Reason saved to history.`);
        this.found.set(null);
        this.reason = '';
        this.searchNum = '';
        // Remove from list
        this.allPolicies = this.allPolicies.filter(x => x.id !== p.id);
        this.policies.set([...this.allPolicies]);
      },
      error: (e) => {
        this.loading.set(false);
        this.showModal.set(false);
        this.searchErr.set(e.error?.message || 'Failed to delete policy.');
      }
    });
  }

  clear(): void {
    this.found.set(null); this.reason = ''; this.searchNum = '';
    this.searchErr.set(''); this.reasonErr.set(''); this.successMsg.set('');
  }
}
