import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UnderwriterService } from '../../../core/services/api.service';
import { Underwriter } from '../../../core/models/models';

@Component({
  selector: 'app-delete-underwriter',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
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
        <div class="pg-banner-title">Delete Underwriter</div>
        <div class="pg-banner-sub">Permanently remove an underwriter account</div>
      </div>
    </div>
  </div>

  <div class="card fade-up-2">
    <div class="warn-box">⚠ This action is irreversible. The underwriter account will be permanently removed.</div>
    <div class="card-title"><div class="ct-dot"></div>Search by Underwriter Code</div>
    <div style="display:flex;gap:10px;align-items:flex-end;">
      <div class="field" style="flex:1;margin:0;">
        <label>Underwriter Code</label>
        <input type="text" [(ngModel)]="searchCode" placeholder="e.g. UW002" (keydown.enter)="search()"/>
      </div>
      <button class="btn-primary" (click)="search()">Search</button>
    </div>
    @if (searchErr()) { <div class="alert a-err">{{ searchErr() }}</div> }

    @if (found()) {
      <div class="result-box">
        <div class="result-row"><span class="rk">Code</span><span class="rv">{{ found()!.underwriterCode }}</span></div>
        <div class="result-row"><span class="rk">Name</span><span class="rv">{{ found()!.fullName }}</span></div>
        <div class="result-row"><span class="rk">Joined</span><span class="rv">{{ found()!.joiningDate }}</span></div>
        <div class="result-row"><span class="rk">Status</span><span class="rv"><span class="badge b-active">{{ found()!.status }}</span></span></div>
      </div>
      <div class="form-actions" style="margin-top:14px;">
        <button class="btn-danger" (click)="showModal.set(true)">Delete Account</button>
      </div>
    }
    @if (successMsg()) { <div class="alert a-ok">{{ successMsg() }}</div> }
  </div>

  @if (showModal()) {
    <div class="modal-overlay" (click)="showModal.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-icon danger" style="text-align:center;margin:0 auto 16px;">🗑️</div>
        <div class="modal-title" style="text-align:center;">Confirm Deletion</div>
        <div class="modal-sub" style="text-align:center;">You are about to permanently delete:</div>
        <div style="font-size:14px;font-weight:600;color:#f87171;text-align:center;margin:10px 0 16px;padding:8px 14px;background:rgba(239,68,68,0.07);border-radius:8px;border:1px solid rgba(239,68,68,0.15);">
          {{ found()!.fullName }} ({{ found()!.underwriterCode }})
        </div>
        <div style="font-size:12px;color:var(--t3);text-align:center;margin-bottom:20px;">This action cannot be undone.</div>
        <div class="modal-footer">
          <button class="btn-secondary" (click)="showModal.set(false)" style="flex:1;">Cancel</button>
          <button class="btn-danger" (click)="doDelete()" [disabled]="loading()" style="flex:1;">
            {{ loading() ? 'Deleting…' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  }
</div>
  `,
  styles: [`.back-btn{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--t3);cursor:pointer;margin-bottom:16px;text-decoration:none;transition:color .2s;&:hover{color:var(--accent)}}`]
})
export class DeleteUnderwriterComponent implements OnInit {
  searchCode = '';
  found = signal<Underwriter | null>(null);
  searchErr = signal('');
  showModal = signal(false);
  loading = signal(false);
  successMsg = signal('');
  private allUW: Underwriter[] = [];

  constructor(private uwSvc: UnderwriterService, private route: ActivatedRoute) {}

  ngOnInit(): void {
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
    if (!code) { this.searchErr.set('Please enter a code.'); return; }
    const uw = this.allUW.find(u => u.underwriterCode === code);
    if (uw) { this.found.set(uw); this.searchErr.set(''); this.successMsg.set(''); }
    else { this.found.set(null); this.searchErr.set(`No underwriter found with code "${code}".`); }
  }

  doDelete(): void {
    this.loading.set(true);
    this.uwSvc.deleteUnderwriter(this.found()!.id!).subscribe({
      next: () => {
        this.loading.set(false); this.showModal.set(false);
        this.successMsg.set(`${this.found()!.fullName} (${this.found()!.underwriterCode}) has been deleted.`);
        this.found.set(null); this.searchCode = '';
        this.allUW = this.allUW.filter(u => u.id !== this.found()?.id);
      },
      error: (e) => { this.loading.set(false); this.searchErr.set(e.error?.message || 'Delete failed.'); this.showModal.set(false); }
    });
  }
}
