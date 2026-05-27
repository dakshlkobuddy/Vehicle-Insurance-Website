// ── Auth ──
export interface LoginRequest { username: string; password: string; role: string; }
export interface LoginResponse { id: number; username: string; role: string; email: string; }

// ── User ──
export interface User {
  id?: number; username: string; passwordHash?: string;
  role: string; email: string; status: string;
  createdAt?: string; updatedAt?: string;
}

// ── Underwriter ──
export interface Underwriter {
  id?: number; underwriterCode: string; userId?: number;
  fullName: string; dateOfBirth: string; joiningDate: string;
  status: string; createdAt?: string; updatedAt?: string;
  email?: string; vehicleCount?: number;
}

// ── VehiclePolicy ──
export interface VehiclePolicy {
  id?: number; policyNumber: string; underwriterId?: number;
  vehicleNumber: string; ownerName: string; ownerPhone: string;
  engineNumber: string; chassisNumber: string; vehicleType: string;
  purchaseDate: string; startDate?: string; policyType: string;
  expiryDate: string; status: string; premiumAmount?: number;
  createdAt?: string; updatedAt?: string;
}

// ── PolicyHistory ──
export interface PolicyHistory {
  id?: number; policyId?: number; policyNumber?: string;
  action: string; reason?: string; oldValue?: string; newValue?: string;
  performedBy?: number; performedByCode?: string; performedAt?: string;
}

// ── PolicyRenewal ──
export interface PolicyRenewal {
  id?: number; policyId?: number; oldExpiryDate?: string; newExpiryDate?: string;
  renewalYears?: number; premiumAmount?: number; renewedBy?: number; renewedAt?: string;
}

// ── Premium calculation ──
export interface PremiumCalc {
  base: number; discountRate: number; discount: number; total: number; years: number;
}
