import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UnderwriterService, PolicyService } from '../../../core/services/api.service';
import { Underwriter, VehiclePolicy } from '../../../core/models/models';

@Component({
  selector: 'app-view-vehicles',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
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
        <div class="pg-banner-title">Vehicle Lookup</div>
        <div class="pg-banner-sub">View insurance policies by Underwriter ID</div>
      </div>
    </div>
  </div>

  <div class="card fade-up-2">
    <div class="card-title"><div class="ct-dot"></div>Search by Underwriter Code</div>
    <div style="display:flex;gap:10px;align-items:flex-end;">
      <div class="field" style="flex:1;margin:0;">
        <label>Underwriter Code</label>
        <input type="text" [(ngModel)]="searchCode" placeholder="e.g. UW001" (keydown.enter)="search()"/>
      </div>
      <button class="btn-primary" (click)="search()">View Vehicles</button>
    </div>
    @if (error()) { <div class="alert a-err">{{ error() }}</div> }

    @if (foundUW()) {
      <div class="result-box">
        <div class="result-row"><span class="rk">Underwriter</span><span class="rv">{{ foundUW()!.fullName }} ({{ foundUW()!.underwriterCode }})</span></div>
        <div class="result-row"><span class="rk">Policies found</span><span class="rv">{{ filteredPolicies().length }}</span></div>
      </div>
      <div class="tbl-wrap" style="margin-top:14px;">
        <table>
          <thead><tr><th>Policy#</th><th>Vehicle</th><th>Owner</th><th>Type</th><th>Expiry</th><th>Status</th><th>Invoice</th></tr></thead>
          <tbody>
            @for (p of filteredPolicies(); track p.id) {
              <tr>
                <td class="tbl-name">{{ p.policyNumber }}</td>
                <td>{{ p.vehicleNumber }}</td>
                <td>{{ p.ownerName }}</td>
                <td><span class="badge" [class.b-full]="p.policyType==='Full'" [class.b-third]="p.policyType!=='Full'">{{ p.policyType }}</span></td>
                <td>{{ p.expiryDate }}</td>
                <td><span class="badge" [class.b-active]="p.status==='Active'" [class.b-expired]="p.status!=='Active'">{{ p.status }}</span></td>
                <td>
                  <button class="btn-invoice" type="button" (click)="downloadInvoice(p)" [disabled]="downloadingId() === p.id">
                    {{ downloadingId() === p.id ? 'Preparing...' : 'Download' }}
                  </button>
                </td>
              </tr>
            }
            @if (filteredPolicies().length === 0) {
              <tr><td colspan="7" style="text-align:center;color:var(--t3);">No vehicle policies for this underwriter.</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  </div>
</div>
  `,
  styles: [`.back-btn{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;&:hover{color:var(--accent)}}`]
})
export class ViewVehiclesComponent implements OnInit {
  searchCode = '';
  foundUW = signal<Underwriter | null>(null);
  filteredPolicies = signal<VehiclePolicy[]>([]);
  error = signal('');
  downloadingId = signal<number | null>(null);
  private allUW: Underwriter[] = [];
  private allPolicies: VehiclePolicy[] = [];

  constructor(private uwSvc: UnderwriterService, private polSvc: PolicyService) {}

  ngOnInit(): void {
    this.uwSvc.getUnderwriters().subscribe(uws => this.allUW = uws);
    this.polSvc.getPolicies().subscribe(pols => this.allPolicies = pols);
  }

  search(): void {
    const code = this.searchCode.trim().toUpperCase();
    if (!code) { this.error.set('Please enter an underwriter code.'); return; }
    const uw = this.allUW.find(u => u.underwriterCode === code);
    if (!uw) { this.foundUW.set(null); this.error.set(`No underwriter found with code "${code}".`); return; }
    this.error.set('');
    this.foundUW.set(uw);
    this.filteredPolicies.set(this.allPolicies.filter(p => p.underwriterId === uw.id));
  }

  downloadInvoice(policy: VehiclePolicy): void {
    if (!policy.id) return;
    this.downloadingId.set(policy.id);
    this.polSvc.downloadInvoice(policy.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `invoice-${policy.policyNumber || policy.id}.html`;
        link.click();
        URL.revokeObjectURL(url);
        this.downloadingId.set(null);
      },
      error: () => {
        this.error.set('Invoice download failed. Please try again.');
        this.downloadingId.set(null);
      }
    });
  }
}
