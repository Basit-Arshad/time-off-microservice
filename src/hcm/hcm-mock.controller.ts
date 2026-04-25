import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { HcmService } from './hcm.service';

@Controller('hcm/mock')
export class HcmMockController {
  constructor(private readonly hcmService: HcmService) {}

  @Get('balance/:employeeId/:locationId')
  getBalance(
    @Param('employeeId') employeeId: string,
    @Param('locationId') locationId: string,
  ) {
    return {
      employeeId,
      locationId,
      availableDays: this.hcmService.getBalance(employeeId, locationId),
    };
  }

  @Post('balance')
  setBalance(
    @Body()
    body: {
      employeeId: string;
      locationId: string;
      availableDays: number;
    },
  ) {
    this.hcmService.setBalance(
      body.employeeId,
      body.locationId,
      body.availableDays,
    );

    return {
      message: 'HCM mock balance updated',
      ...body,
    };
  }

  @Post('batch-sync')
  batchSync() {
    return this.hcmService.batchSync();
  }
}