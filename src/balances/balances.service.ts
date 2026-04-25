import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Balance } from './balance.entity';

@Injectable()
export class BalancesService {
  constructor(
    @InjectRepository(Balance)
    private readonly balanceRepository: Repository<Balance>,
  ) {}

  async getBalance(employeeId: string, locationId: string): Promise<Balance> {
    const balance = await this.balanceRepository.findOne({
      where: { employeeId, locationId },
    });

    if (!balance) {
      throw new NotFoundException('Local balance not found');
    }

    return balance;
  }

  async upsertBalance(
    employeeId: string,
    locationId: string,
    availableDays: number,
  ): Promise<Balance> {
    let balance = await this.balanceRepository.findOne({
      where: { employeeId, locationId },
    });

    if (!balance) {
      balance = this.balanceRepository.create({
        employeeId,
        locationId,
        availableDays,
      });
    } else {
      balance.availableDays = availableDays;
    }

    return this.balanceRepository.save(balance);
  }

  async deductBalance(
    employeeId: string,
    locationId: string,
    days: number,
  ): Promise<Balance> {
    const balance = await this.getBalance(employeeId, locationId);
    balance.availableDays -= days;
    return this.balanceRepository.save(balance);
  }

  async findAll(): Promise<Balance[]> {
    return this.balanceRepository.find();
  }
}