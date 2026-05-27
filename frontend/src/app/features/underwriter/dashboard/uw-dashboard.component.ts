import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PolicyService } from '../../../core/services/api.service';
import { VehiclePolicy } from '../../../core/models/models';

@Component({
  selector: 'app-uw-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
<div class="fade-up">
  <div class="pg-banner">
    <div class="pg-banner-grid"></div>
    <div class="pg-banner-overlay">
      <div class="pg-banner-line"></div>
      <div>
        <div class="pg-banner-title">Underwriter Dashboard</div>
        <div class="pg-banner-sub">Policy creation, renewal, deletion and coverage management</div>
      </div>
    </div>
  </div>

  <div class="stats-grid fade-up-2">
    <div class="stat-card sc-blue"><div class="stat-lbl">Total Policies</div><div class="stat-val">{{ policies().length }}</div><div class="stat-badge">Managed records</div><div class="stat-glow"></div></div>
    <div class="stat-card sc-green"><div class="stat-lbl">Active</div><div class="stat-val">{{ active() }}</div><div class="stat-badge">Currently valid</div><div class="stat-glow"></div></div>
    <div class="stat-card sc-red"><div class="stat-lbl">Expired</div><div class="stat-val">{{ expired() }}</div><div class="stat-badge">Needs renewal</div><div class="stat-glow"></div></div>
    <div class="stat-card sc-gold"><div class="stat-lbl">Full / Third Party</div><div class="stat-val">{{ full() }}/{{ third() }}</div><div class="stat-badge">Coverage mix</div><div class="stat-glow"></div></div>
  </div>

  <div class="card fade-up-3">
    <div class="card-title"><div class="ct-dot"></div>Quick Actions</div>
    <div class="action-grid">
      <div class="action-btn" routerLink="/underwriter/new-policy"><div class="ab-icon">＋</div><div><div class="ab-label">New Insurance</div><div class="ab-sub">Register a new vehicle policy</div></div></div>
      <div class="action-btn" routerLink="/underwriter/renew-policy"><div class="ab-icon">↺</div><div><div class="ab-label">Renew Insurance</div><div class="ab-sub">Extend policy validity</div></div></div>
      <div class="action-btn" routerLink="/underwriter/update-policy-type"><div class="ab-icon">✎</div><div><div class="ab-label">Update Policy Type</div><div class="ab-sub">Change coverage type</div></div></div>
      <div class="action-btn" routerLink="/underwriter/delete-policy"><div class="ab-icon">🗑</div><div><div class="ab-label">Delete Policy</div><div class="ab-sub">Remove policy with reason</div></div></div>
    </div>
  </div>

  <div class="card fade-up-3">
    <div class="card-title"><div class="ct-dot"></div>Recent Policies</div>
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Policy#</th><th>Vehicle</th><th>Owner</th><th>Type</th><th>Expiry</th><th>Status</th></tr></thead>
        <tbody>
          @for (p of policies().slice(0,5); track p.id) {
            <tr>
              <td class="tbl-name">{{ p.policyNumber }}</td>
              <td>{{ p.vehicleNumber }}</td>
              <td>{{ p.ownerName }}</td>
              <td><span class="badge" [class.b-full]="p.policyType==='Full'" [class.b-third]="p.policyType!=='Full'">{{ p.policyType }}</span></td>
              <td>{{ p.expiryDate }}</td>
              <td><span class="badge" [class.b-active]="p.status==='Active'" [class.b-expired]="p.status!=='Active'">{{ p.status }}</span></td>
            </tr>
          }
          @if (policies().length === 0) {
            <tr><td colspan="6" style="text-align:center;color:var(--t3);">No policies found.</td></tr>
          }
        </tbody>
      </table>
    </div>
  </div>
</div>
  `
})
export class UwDashboardComponent implements OnInit {
  policies = signal<VehiclePolicy[]>([]);
  active = signal(0); expired = signal(0); full = signal(0); third = signal(0);

  constructor(private polSvc: PolicyService) {}
  ngOnInit(): void {
    this.polSvc.getPolicies().subscribe(pols => {
      this.policies.set(pols);
      this.active.set(pols.filter(p => p.status === 'Active').length);
      this.expired.set(pols.filter(p => p.status === 'Expired').length);
      this.full.set(pols.filter(p => p.policyType === 'Full').length);
      this.third.set(pols.filter(p => p.policyType === 'Third Party').length);
    });
  }
}
