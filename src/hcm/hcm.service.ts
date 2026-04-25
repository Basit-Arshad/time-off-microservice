import { Injectable, BadRequestException } from '@nestjs/common';

type HcmBalanceKey = string;

@Injectable()
export class HcmService {
  private balances = new Map<HcmBalanceKey, number>();

  constructor() {
    this.setBalance('EMP001', 'LOC001', 10);
    this.setBalance('EMP002', 'LOC001', 5);
  }

  private key(employeeId: string, locationId: string): string {
    return `${employeeId}:${locationId}`;
  }

  setBalance(employeeId: string, locationId: string, days: number) {
    this.balances.set(this.key(employeeId, locationId), days);
  }

  getBalance(employeeId: string, locationId: string): number {
    const balance = this.balances.get(this.key(employeeId, locationId));

    if (balance === undefined) {
      throw new BadRequestException('Invalid employee/location combination in HCM');
    }

    return balance;
  }

  deductBalance(employeeId: string, locationId: string, days: number): number {
    const currentBalance = this.getBalance(employeeId, locationId);

    if (currentBalance < days) {
      throw new BadRequestException('Insufficient balance in HCM');
    }

    const updatedBalance = currentBalance - days;
    this.setBalance(employeeId, locationId, updatedBalance);

    return updatedBalance;
  }

  batchSync() {
    return [
      {
        employeeId: 'EMP001',
        locationId: 'LOC001',
        availableDays: this.getBalance('EMP001', 'LOC001'),
      },
      {
        employeeId: 'EMP002',
        locationId: 'LOC001',
        availableDays: this.getBalance('EMP002', 'LOC001'),
      },
    ];
  }
}