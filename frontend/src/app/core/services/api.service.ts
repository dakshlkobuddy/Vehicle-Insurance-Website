import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Underwriter, User, VehiclePolicy, PolicyHistory, PolicyRenewal } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UnderwriterService {
  private readonly BASE = '/api';
  constructor(private http: HttpClient) {}

  // ── Users ──
  getUsers(): Observable<User[]> { return this.http.get<User[]>(`${this.BASE}/users`); }
  createUser(user: Partial<User>): Observable<User> { return this.http.post<User>(`${this.BASE}/users`, user); }
  updatePassword(userId: number, passwordHash: string): Observable<User> {
    return this.http.put<User>(`${this.BASE}/users/${userId}/password`, { passwordHash });
  }

  // ── Underwriters ──
  getUnderwriters(): Observable<Underwriter[]> { return this.http.get<Underwriter[]>(`${this.BASE}/underwriters`); }
  getUnderwriter(id: number): Observable<Underwriter> { return this.http.get<Underwriter>(`${this.BASE}/underwriters/${id}`); }
  createUnderwriter(uw: Partial<Underwriter>): Observable<Underwriter> { return this.http.post<Underwriter>(`${this.BASE}/underwriters`, uw); }
  updateUnderwriter(id: number, uw: Partial<Underwriter>): Observable<Underwriter> { return this.http.put<Underwriter>(`${this.BASE}/underwriters/${id}`, uw); }
  deleteUnderwriter(id: number): Observable<void> { return this.http.delete<void>(`${this.BASE}/underwriters/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class PolicyService {
  private readonly BASE = '/api/policies';
  constructor(private http: HttpClient) {}

  getPolicies(): Observable<VehiclePolicy[]> { return this.http.get<VehiclePolicy[]>(this.BASE); }
  getPolicy(id: number): Observable<VehiclePolicy> { return this.http.get<VehiclePolicy>(`${this.BASE}/${id}`); }
  createPolicy(p: Partial<VehiclePolicy>): Observable<VehiclePolicy> { return this.http.post<VehiclePolicy>(this.BASE, p); }
  updatePolicy(id: number, p: Partial<VehiclePolicy>): Observable<VehiclePolicy> { return this.http.put<VehiclePolicy>(`${this.BASE}/${id}`, p); }
  downloadInvoice(id: number): Observable<Blob> {
    return this.http.get(`${this.BASE}/${id}/invoice`, { responseType: 'blob' });
  }

  renewPolicy(id: number, renewalYears: number, premiumAmount: number, renewedBy: number): Observable<VehiclePolicy> {
    return this.http.put<VehiclePolicy>(`${this.BASE}/${id}/renew`, { renewalYears, premiumAmount, renewedBy });
  }

  deletePolicy(id: number, reason: string, deletedBy: number, deletedByCode: string): Observable<{message: string}> {
    return this.http.delete<{message: string}>(`${this.BASE}/${id}`, {
      body: { reason, deletedBy, deletedByCode }
    });
  }

  getPolicyHistory(id: number): Observable<PolicyHistory[]> {
    return this.http.get<PolicyHistory[]>(`${this.BASE}/${id}/history`);
  }
}
