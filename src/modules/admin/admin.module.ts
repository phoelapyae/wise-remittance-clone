import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { TransfersModule } from '../transfers/transfers.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { CurrenciesModule } from '../currencies/currencies.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TransfersModule, TransactionsModule, CurrenciesModule, UsersModule],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
