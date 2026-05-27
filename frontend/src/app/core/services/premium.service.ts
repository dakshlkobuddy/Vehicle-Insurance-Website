import { Injectable } from '@angular/core';
import { PremiumCalc } from '../models/models';

@Injectable({ providedIn: 'root' })
export class PremiumService {
  private readonly BASE: Record<string, number> = {
    'Four Wheeler': 4500,
    'Two Wheeler': 2500
  };

  calc(vehicleType: string, years: number): PremiumCalc {
    const base = this.BASE[vehicleType] || 0;
    if (!base || years < 1) return { base: 0, discountRate: 0, discount: 0, total: 0, years: 1 };
    const extraYears = years - 1;
    const discountRate = Math.min(extraYears * 0.10, 0.40);
    const perYearDiscounted = base * (1 - discountRate);
    const total = Math.round(perYearDiscounted * years);
    const discount = Math.round(base * years - total);
    return { base, discountRate, discount, total, years };
  }

  formatINR(amount: number): string {
    return '₹' + amount.toLocaleString('en-IN');
  }
}
