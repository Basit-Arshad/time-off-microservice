import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Balance } from './balances/balance.entity';
import { TimeOffRequest } from './time-off/time-off-request.entity';
import { BalancesModule } from './balances/balances.module';
import { TimeOffModule } from './time-off/time-off.module';
import { HcmModule } from './hcm/hcm.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'timeoff.sqlite',
      entities: [Balance, TimeOffRequest],
      synchronize: true,
    }),
    HcmModule,
    BalancesModule,
    TimeOffModule,
  ],
})
export class AppModule {}