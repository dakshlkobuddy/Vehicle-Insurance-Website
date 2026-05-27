import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PolicyService, UnderwriterService } from '../../../core/services/api.service';
import { VehiclePolicy, Underwriter } from '../../../core/models/models';

@Component({
  selector: 'app-view-policy-type',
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
        <div class="pg-banner-title">View All Policies</div>
        <div class="pg-banner-sub">Browse all policies or search by Policy ID</div>
      </div>
    </div>
  </div>

  <!-- SEARCH -->
  <div class="card fade-up-2">
    <div class="card-title"><div class="ct-dot"></div>Filter Policies</div>
    <div style="display:flex;gap:10px;align-items:flex-end;">
      <div class="field" style="flex:1;margin:0;">
        <label>Policy ID</label>
        <input type="text" [(ngModel)]="searchNum"
               placeholder="e.g. POL001"
               (keydown.enter)="search()"
               (ngModelChange)="onInputChange()"/>
      </div>
      <button class="btn-primary" (click)="search()">Search</button>
    </div>
    @if (searchErr()) {
      <div class="alert a-err">{{ searchErr() }}</div>
    }
  </div>

  <!-- RESULTS -->
  @if (searched()) {
    <div class="card fade-up-2">
      <div class="card-title">
        <div class="ct-dot"></div>
        Coverage Records ({{ displayed().length }})
      </div>

      <div class="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th>Policy ID</th>
              <th>Vehicle Number</th>
              <th>Owner Name</th>
              <th>Insurance Type</th>
              <th>Expiry Date</th>
              <th>Status</th>
              <th>Invoice</th>
            </tr>
          </thead>
          <tbody>
            @for (p of displayed(); track p.id) {
              <tr>
                <td class="tbl-name">{{ p.policyNumber }}</td>
                <td>{{ p.vehicleNumber }}</td>
                <td>{{ p.ownerName }}</td>
                <td>
                  <span class="badge"
                        [class.b-full]="p.policyType === 'Full'"
                        [class.b-third]="p.policyType !== 'Full'">
                    {{ p.policyType }}
                  </span>
                </td>
                <td>{{ p.expiryDate }}</td>
                <td>
                  <span class="badge"
                        [class.b-active]="p.status === 'Active'"
                        [class.b-expired]="p.status !== 'Active'">
                    {{ p.status }}
                  </span>
                </td>
                <td>
                  <button class="btn-invoice" type="button" (click)="downloadInvoice(p)" [disabled]="downloadingId() === p.id">
                    {{ downloadingId() === p.id ? 'Preparing...' : 'Download' }}
                  </button>
                </td>
              </tr>
            }
            @if (displayed().length === 0) {
              <tr>
                <td colspan="7" style="text-align:center;color:var(--t3);padding:20px;">
                  No policy found.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  }
</div>
  `,
  styles: [`
    .back-btn { display:inline-flex; align-items:center; gap:6px; font-size:12px;
      color:var(--t3); cursor:pointer; margin-bottom:16px; text-decoration:none;
      transition:color .2s; &:hover { color:var(--accent) } }
  `]
})
export class ViewPolicyTypeComponent implements OnInit {
  searchNum = '';
  displayed = signal<VehiclePolicy[]>([]);
  searchErr = signal('');
  searched = signal(false);
  downloadingId = signal<number | null>(null);
  private allPolicies: VehiclePolicy[] = [];

  constructor(private polSvc: PolicyService) {}

  ngOnInit(): void {
    this.polSvc.getPolicies().subscribe(pols => {
      this.allPolicies = pols;
      this.displayed.set(pols);
      this.searched.set(true);
    });
  }

  onInputChange(): void {
    // Clear error as user types
    if (this.searchErr()) this.searchErr.set('');
    // If input is cleared, show all policies
    if (!this.searchNum.trim()) {
      this.searched.set(true);
      this.displayed.set(this.allPolicies);
    }
  }

  search(): void {
    const num = this.searchNum.trim().toUpperCase();
    if (!num) {
      this.searchErr.set('');
      this.searched.set(true);
      this.displayed.set(this.allPolicies);
      return;
    }
    const match = this.allPolicies.find(
      p => p.policyNumber?.toUpperCase() === num
    );
    if (!match) {
      this.searchErr.set(`No policy found with ID "${num}".`);
      this.searched.set(true);
      this.displayed.set([]);
      return;
    }
    this.searchErr.set('');
    this.searched.set(true);
    this.displayed.set([match]);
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
        this.searchErr.set('Invoice download failed. Please try again.');
        this.downloadingId.set(null);
      }
    });
  }
}
