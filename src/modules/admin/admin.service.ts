import { Injectable } from '@nestjs/common';
import { TransfersService } from '../transfers/transfers.service';
import { TransactionsService } from '../transactions/transactions.service';
import { CurrenciesService } from '../currencies/currencies.service';
import { UsersService } from '../users/users.service';
import { UpdateTransactionStatusDto } from './dto/update-transaction-status.dto';
import { UpdateTransferFeeDto } from './dto/update-transfer-fee.dto';
import { CreateTransferFeeDto } from '../currencies/dto/create-transfer-fee.dto';
import { ListTransactionsDto } from '../transactions/dto/list-transactions.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly transfersService: TransfersService,
    private readonly transactionsService: TransactionsService,
    private readonly currenciesService: CurrenciesService,
    private readonly usersService: UsersService,
  ) {}

  getAllTransactions(dto: ListTransactionsDto) {
    return this.transactionsService.findAllForAdmin(dto);
  }

  getTransaction(id: string) {
    return this.transactionsService.findByIdForAdmin(id);
  }

  updateTransactionStatus(id: string, dto: UpdateTransactionStatusDto) {
    return this.transfersService.advanceStatus(id, dto.status, dto.failureReason);
  }

  getAllFees() {
    return this.currenciesService.findAllFees();
  }

  createFee(dto: CreateTransferFeeDto) {
    return this.currenciesService.createFee(dto);
  }

  updateFee(id: string, dto: UpdateTransferFeeDto) {
    return this.currenciesService.updateFee(id, dto);
  }

  getAllUsers(page: number, limit: number) {
    return this.usersService.findAll(page, limit);
  }
}
