import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UnderwriterService, PolicyService } from '../../../core/services/api.service';
import { Underwriter, VehiclePolicy } from '../../../core/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
<div class="fade-up">
  <div class="pg-banner">
    <div class="pg-banner-grid"></div>
    <div class="pg-banner-overlay">
      <div class="pg-banner-line"></div>
      <div>
        <div class="pg-banner-title">Admin Dashboard</div>
        <div class="pg-banner-sub">System-wide overview of underwriters and insurance operations</div>
      </div>
    </div>
  </div>

  <div class="stats-grid fade-up-2">
    <div class="stat-card sc-blue">
      <div class="stat-lbl">Total Underwriters</div>
      <div class="stat-val">{{ underwriters().length }}</div>
      <div class="stat-badge">Registered accounts</div>
      <div class="stat-glow"></div>
    </div>
    <div class="stat-card sc-green">
      <div class="stat-lbl">Active Policies</div>
      <div class="stat-val">{{ activePolicies() }}</div>
      <div class="stat-badge">Currently valid</div>
      <div class="stat-glow"></div>
    </div>
    <div class="stat-card sc-gold">
      <div class="stat-lbl">Vehicles Insured</div>
      <div class="stat-val">{{ policies().length }}</div>
      <div class="stat-badge">All registrations</div>
      <div class="stat-glow"></div>
    </div>
    <div class="stat-card sc-red">
      <div class="stat-lbl">Expired Policies</div>
      <div class="stat-val">{{ expiredPolicies() }}</div>
      <div class="stat-badge">Need renewal</div>
      <div class="stat-glow"></div>
    </div>
  </div>

  <div class="card fade-up-3">
    <div class="card-title"><div class="ct-dot"></div>Quick Actions</div>
    <div class="action-grid">
      <div class="action-btn" routerLink="/admin/create-underwriter">
        <div class="ab-icon">＋</div>
        <div><div class="ab-label">Create Underwriter</div><div class="ab-sub">Add a new underwriter account</div></div>
      </div>
      <div class="action-btn" routerLink="/admin/view-underwriters">
        <div class="ab-icon">☰</div>
        <div><div class="ab-label">View All Underwriters</div><div class="ab-sub">Browse registered accounts</div></div>
      </div>
      <div class="action-btn" routerLink="/admin/update-password">
        <div class="ab-icon">🔑</div>
        <div><div class="ab-label">Update Password</div><div class="ab-sub">Reset underwriter credentials</div></div>
      </div>
      <div class="action-btn" routerLink="/admin/view-vehicles">
        <div class="ab-icon">🚗</div>
        <div><div class="ab-label">Vehicle Lookup</div><div class="ab-sub">View vehicles by underwriter ID</div></div>
      </div>
    </div>
  </div>

  <div class="card fade-up-3">
    <div class="card-title"><div class="ct-dot"></div>Recent Underwriters</div>
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Code</th><th>Name</th><th>Joining Date</th><th>Status</th></tr></thead>
        <tbody>
          @for (uw of underwriters().slice(0,5); track uw.id) {
            <tr>
              <td class="tbl-name">{{ uw.underwriterCode }}</td>
              <td>{{ uw.fullName }}</td>
              <td>{{ uw.joiningDate }}</td>
              <td><span class="badge b-active">{{ uw.status }}</span></td>
            </tr>
          }
          @if (underwriters().length === 0) {
            <tr><td colspan="4" style="text-align:center;color:var(--t3);">No underwriters found</td></tr>
          }
        </tbody>
      </table>
    </div>
  </div>
</div>
  `
})
export class DashboardComponent implements OnInit {
  underwriters = signal<Underwriter[]>([]);
  policies = signal<VehiclePolicy[]>([]);
  activePolicies = signal(0);
  expiredPolicies = signal(0);

  constructor(private uwSvc: UnderwriterService, private polSvc: PolicyService) {}

  ngOnInit(): void {
    this.uwSvc.getUnderwriters().subscribe(uws => this.underwriters.set(uws));
    this.polSvc.getPolicies().subscribe(pols => {
      this.policies.set(pols);
      this.activePolicies.set(pols.filter(p => p.status === 'Active').length);
      this.expiredPolicies.set(pols.filter(p => p.status === 'Expired').length);
    });
  }
}
