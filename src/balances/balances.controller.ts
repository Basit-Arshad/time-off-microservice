import { Controller, Get, Param, Post } from '@nestjs/common';
import { BalancesService } from './balances.service';
import { HcmService } from '../hcm/hcm.service';
import { Balance } from './balance.entity';
@Controller('balances')
export class BalancesController {
  constructor(
    private readonly balancesService: BalancesService,
    private readonly hcmService: HcmService,
  ) {}

  @Get()
  findAll() {
    return this.balancesService.findAll();
  }

  @Get(':employeeId/:locationId')
  getBalance(
    @Param('employeeId') employeeId: string,
    @Param('locationId') locationId: string,
  ) {
    return this.balancesService.getBalance(employeeId, locationId);
  }

  
  @Post('sync-from-hcm')
async syncFromHcm() {
  const hcmBalances = this.hcmService.batchSync();

  const synced: Balance[] = [];

  for (const item of hcmBalances) {
    const balance = await this.balancesService.upsertBalance(
      item.employeeId,
      item.locationId,
      item.availableDays,
    );

    synced.push(balance);
  }

  return {
    message: 'Balances synced from HCM',
    synced,
  };
}
}