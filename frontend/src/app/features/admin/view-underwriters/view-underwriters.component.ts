import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UnderwriterService, PolicyService } from '../../../core/services/api.service';
import { Underwriter, VehiclePolicy } from '../../../core/models/models';

@Component({
  selector: 'app-view-underwriters',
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
        <div class="pg-banner-title">All Underwriters</div>
        <div class="pg-banner-sub">Browse, search and manage registered underwriter accounts</div>
      </div>
    </div>
  </div>

  <!-- SEARCH BY UW CODE -->
  <div class="card fade-up-2">
    <div class="card-title"><div class="ct-dot"></div>Search Underwriter by ID</div>
    <div style="display:flex;gap:10px;align-items:flex-end;">
      <div class="field" style="flex:1;margin:0;">
        <label>Underwriter ID</label>
        <input type="text" [(ngModel)]="searchCode"
               placeholder="e.g. UW001"
               (keydown.enter)="searchUW()"
               (ngModelChange)="onSearchChange()"/>
      </div>
      <button class="btn-primary" (click)="searchUW()">Search</button>
      @if (foundUW()) {
        <button class="btn-secondary" (click)="clearSearch()">Clear</button>
      }
    </div>
    @if (searchErr()) {
      <div class="alert a-err">{{ searchErr() }}</div>
    }

    <!-- FOUND UW DETAIL CARD -->
    @if (foundUW()) {
      <div style="margin-top:16px;">
        <div style="font-size:11px;color:var(--t3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:10px;">Underwriter Details</div>
        <div class="result-box">
          <div class="result-row">
            <span class="rk">Underwriter ID</span>
            <span class="rv">{{ foundUW()!.underwriterCode }}</span>
          </div>
          <div class="result-row">
            <span class="rk">Full Name</span>
            <span class="rv">{{ foundUW()!.fullName }}</span>
          </div>
          <div class="result-row">
            <span class="rk">Date of Birth</span>
            <span class="rv">{{ foundUW()!.dateOfBirth }}</span>
          </div>
          <div class="result-row">
            <span class="rk">Joining Date</span>
            <span class="rv">{{ foundUW()!.joiningDate }}</span>
          </div>
          <div class="result-row">
            <span class="rk">Status</span>
            <span class="rv">
              <span class="badge b-active">{{ foundUW()!.status }}</span>
            </span>
          </div>
          <div class="result-row">
            <span class="rk">Total Policies</span>
            <span class="rv">
              <span style="font-family:'Syne',sans-serif;font-size:18px;font-weight:700;color:var(--accent);">
                {{ policyCountFor(foundUW()!.id!) }}
              </span>
              <span style="font-size:11px;color:var(--t3);margin-left:6px;">policies created</span>
            </span>
          </div>
        </div>

        <!-- POLICIES OF THIS UW -->
        @if (policyCountFor(foundUW()!.id!) > 0) {
          <div style="margin-top:14px;">
            <div style="font-size:11px;color:var(--t3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px;">
              Policies by {{ foundUW()!.fullName }}
            </div>
            <div class="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Policy ID</th>
                    <th>Vehicle</th>
                    <th>Owner</th>
                    <th>Type</th>
                    <th>Expiry</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of policiesFor(foundUW()!.id!); track p.id) {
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
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <div class="form-actions" style="margin-top:14px;">
          <a class="btn-primary" routerLink="/admin/update-password"
             [queryParams]="{id: foundUW()!.id}">Reset Password</a>
          <a class="btn-danger" routerLink="/admin/delete-underwriter"
             [queryParams]="{id: foundUW()!.id}">Delete</a>
        </div>
      </div>
    }
  </div>

  <!-- ALL UNDERWRITERS TABLE — visible by default, hidden only when search result is shown -->
  @if (!foundUW()) {
    <div class="card fade-up-3">
    <div class="card-title">
      <div class="ct-dot"></div>
      Registered Underwriters ({{ underwriters().length }})
    </div>
    <div class="tbl-wrap">
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>DOB</th>
            <th>Joined</th>
            <th>Status</th>
            <th>Policies</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (uw of underwriters(); track uw.id) {
            <tr>
              <td class="tbl-name">{{ uw.underwriterCode }}</td>
              <td>{{ uw.fullName }}</td>
              <td>{{ uw.dateOfBirth }}</td>
              <td>{{ uw.joiningDate }}</td>
              <td>
                <span class="badge b-active">{{ uw.status }}</span>
              </td>
              <td>
                <span class="policy-count">{{ policyCountFor(uw.id!) }}</span>
              </td>
              <td>
                <a class="tbl-act" routerLink="/admin/update-password"
                   [queryParams]="{id: uw.id}">Password</a>
                <a class="tbl-act del" routerLink="/admin/delete-underwriter"
                   [queryParams]="{id: uw.id}">Delete</a>
              </td>
            </tr>
          }
          @if (underwriters().length === 0) {
            <tr>
              <td colspan="7" style="text-align:center;color:var(--t3);padding:20px;">
                No underwriters found.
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
    .policy-count {
      display:inline-flex; align-items:center; justify-content:center;
      min-width:28px; height:22px; padding:0 8px;
      background:rgba(0,212,255,0.1); border:1px solid rgba(0,212,255,0.2);
      border-radius:20px; font-size:12px; font-weight:700;
      color:var(--accent); font-family:'Syne',sans-serif;
    }
  `]
})
export class ViewUnderwritersComponent implements OnInit {
  underwriters = signal<Underwriter[]>([]);
  allPolicies: VehiclePolicy[] = [];

  searchCode = '';
  foundUW = signal<Underwriter | null>(null);
  searchErr = signal('');

  constructor(
    private uwSvc: UnderwriterService,
    private polSvc: PolicyService
  ) {}

  ngOnInit(): void {
    this.uwSvc.getUnderwriters().subscribe(uws => this.underwriters.set(uws));
    this.polSvc.getPolicies().subscribe(pols => this.allPolicies = pols);
  }

  onSearchChange(): void {
    if (this.searchErr()) this.searchErr.set('');
    if (!this.searchNum.trim()) this.foundUW.set(null);
  }

  // getter so template can use searchCode trimmed check
  get searchNum(): string { return this.searchCode; }

  searchUW(): void {
    const code = this.searchCode.trim().toUpperCase();
    if (!code) { this.searchErr.set('Please enter an underwriter ID.'); return; }
    const uw = this.underwriters().find(u => u.underwriterCode === code);
    if (!uw) {
      this.foundUW.set(null);
      this.searchErr.set(`No underwriter found with ID "${code}".`);
      return;
    }
    this.searchErr.set('');
    this.foundUW.set(uw);
  }

  clearSearch(): void {
    this.searchCode = '';
    this.foundUW.set(null);
    this.searchErr.set('');
  }

  policyCountFor(uwId: number): number {
    return this.allPolicies.filter(p => p.underwriterId === uwId).length;
  }

  policiesFor(uwId: number): VehiclePolicy[] {
    return this.allPolicies.filter(p => p.underwriterId === uwId);
  }
}