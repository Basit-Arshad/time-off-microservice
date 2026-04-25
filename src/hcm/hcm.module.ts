import { Module } from '@nestjs/common';
import { HcmService } from './hcm.service';
import { HcmMockController } from './hcm-mock.controller';

@Module({
  providers: [HcmService],
  controllers: [HcmMockController],
  exports: [HcmService],
})
export class HcmModule {}