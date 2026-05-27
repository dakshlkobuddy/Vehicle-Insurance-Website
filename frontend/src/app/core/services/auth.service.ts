import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = '/api/auth';
  private _user = new BehaviorSubject<LoginResponse | null>(this.loadUser());

  user$ = this._user.asObservable();

  constructor(private http: HttpClient) {}

  login(req: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API}/login`, req).pipe(
      tap(user => {
        sessionStorage.setItem('vi_user', JSON.stringify(user));
        this._user.next(user);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('vi_user');
    this._user.next(null);
  }

  get currentUser(): LoginResponse | null { return this._user.value; }
  get isLoggedIn(): boolean { return !!this._user.value; }
  get isAdmin(): boolean { return this._user.value?.role === 'ADMIN'; }
  get isUnderwriter(): boolean { return this._user.value?.role === 'UNDERWRITER'; }

  private loadUser(): LoginResponse | null {
    try { return JSON.parse(sessionStorage.getItem('vi_user') || 'null'); }
    catch { return null; }
  }
}
