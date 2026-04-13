import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from '../transactions/entities/transaction.entity';
import { TransfersService } from './transfers.service';
import { TransfersController } from './transfers.controller';
import { CurrenciesModule } from '../currencies/currencies.module';
import { BeneficiariesModule } from '../beneficiaries/beneficiaries.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction]),
    CurrenciesModule,
    BeneficiariesModule,
    TransactionsModule,
    UsersModule,
  ],
  providers: [TransfersService],
  controllers: [TransfersController],
  exports: [TransfersService],
})
export class TransfersModule {}
