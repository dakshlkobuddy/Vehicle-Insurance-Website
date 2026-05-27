import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
<div class="app-shell">
  <!-- TOP BAR -->
  <header class="topbar">
    <div class="tb-left">
      <img src="logo.jpg" alt="Logo" style="height:32px;width:auto;object-fit:contain;display:block;" />
      <span class="tb-tagline">Insure Your Ride</span>
    </div>
    <div class="tb-center">
      <span class="portal-pill pill-admin">Admin Portal</span>
    </div>
    <div class="tb-right">
      <span class="tb-user">{{ auth.currentUser?.email }}</span>
      <button class="logout-btn" (click)="logout()">Logout</button>
    </div>
  </header>

  <div class="app-body">
    <!-- SIDEBAR -->
    <nav class="sidebar">
      <div class="nav-sec">Overview</div>
      <a class="nav-item" routerLink="/admin/dashboard" routerLinkActive="active">
        <span class="nav-icon">⊞</span>Dashboard
      </a>
      <div class="nav-sec">Account Details</div>
      <a class="nav-item" routerLink="/admin/create-underwriter" routerLinkActive="active">
        <span class="nav-icon">＋</span>Create Underwriter
      </a>
      <a class="nav-item" routerLink="/admin/view-underwriters" routerLinkActive="active">
        <span class="nav-icon">☰</span>View All Underwriters
      </a>
      <a class="nav-item" routerLink="/admin/update-password" routerLinkActive="active">
        <span class="nav-icon">🔑</span>Update Password
      </a>
      <a class="nav-item" routerLink="/admin/delete-underwriter" routerLinkActive="active">
        <span class="nav-icon">🗑</span>Delete Underwriter
      </a>
      <div class="nav-sec">Vehicles by UW</div>
      <a class="nav-item" routerLink="/admin/view-vehicles" routerLinkActive="active">
        <span class="nav-icon">🚗</span>Vehicle Lookup
      </a>
    </nav>

    <!-- CONTENT -->
    <main class="content-area">
      <router-outlet />
    </main>
  </div>
</div>
  `,
  styles: [`
.app-shell { display: flex; flex-direction: column; height: 100vh; }
.topbar {
  height: 56px; background: var(--bg2); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between; padding: 0 22px; flex-shrink: 0; position: relative; z-index: 10;
  &::after { content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(0,212,255,0.3), transparent); }
}
.tb-left { display: flex; align-items: center; gap: 10px; }
.tb-logo { font-family: 'Syne',sans-serif; font-size: 20px; font-weight: 800; color: #fff; letter-spacing: -.5px; span { color: var(--accent); } }
.tb-tagline { font-size: 10px; color: var(--t3); letter-spacing: .15em; text-transform: uppercase; }
.tb-center { display: flex; align-items: center; }
.portal-pill { font-size: 10px; font-weight: 700; padding: 3px 10px; border-radius: 20px; letter-spacing: .08em; text-transform: uppercase; font-family: 'Syne',sans-serif; }
.pill-admin { background: rgba(240,180,41,0.12); color: var(--gold2); border: 1px solid rgba(240,180,41,0.25); }
.tb-right { display: flex; align-items: center; gap: 14px; }
.tb-user { font-size: 12px; color: var(--t3); }
.logout-btn { background: none; border: 1px solid var(--border); border-radius: var(--r2); padding: 5px 12px; font-size: 12px; color: var(--t2); cursor: pointer; font-family: inherit; transition: all .2s; &:hover { border-color: var(--border2); color: var(--accent); } }
.app-body { display: flex; flex: 1; overflow: hidden; }
.sidebar {
  width: 220px; background: var(--bg2); border-right: 1px solid var(--border);
  display: flex; flex-direction: column; padding: 14px 0; flex-shrink: 0; overflow-y: auto;
}
.nav-sec { font-size: 10px; font-weight: 700; color: var(--t3); letter-spacing: .12em; text-transform: uppercase; padding: 12px 16px 5px; font-family: 'Syne',sans-serif; }
.nav-item {
  display: flex; align-items: center; gap: 10px; padding: 8px 16px;
  cursor: pointer; font-size: 13px; color: var(--t2); transition: all .18s; text-decoration: none;
  &:hover { color: var(--t1); background: rgba(255,255,255,0.03); }
  &.active { color: var(--accent); background: rgba(0,212,255,0.06); border-left: 2px solid var(--accent); padding-left: 14px; }
}
.nav-icon { font-size: 14px; width: 20px; text-align: center; }
.content-area { flex: 1; overflow-y: auto; padding: 22px 24px; background: var(--bg); }
  `]
})
export class AdminShellComponent {
  constructor(public auth: AuthService, private router: Router) {}
  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
