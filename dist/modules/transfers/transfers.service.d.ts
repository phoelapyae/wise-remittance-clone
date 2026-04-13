import { Repository } from 'typeorm';
import { Transaction } from '../transactions/entities/transaction.entity';
import { CurrenciesService } from '../currencies/currencies.service';
import { BeneficiariesService } from '../beneficiaries/beneficiaries.service';
import { TransactionsService } from '../transactions/transactions.service';
import { UsersService } from '../users/users.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { CalculateQuoteDto } from './dto/calculate-quote.dto';
import { TransactionStatus } from '../transactions/enums/transaction-status.enum';
import { User } from '../users/entities/user.entity';
export interface QuoteResult {
    sendCurrencyCode: string;
    receiveCurrencyCode: string;
    sendAmount: number;
    feeAmount: number;
    receiveAmount: number;
    exchangeRate: number;
    feePercent: number;
    fixedFeeUsd: number;
    rateValidUntil: string;
}
export declare class TransfersService {
    private readonly transactionsRepository;
    private readonly currenciesService;
    private readonly beneficiariesService;
    private readonly transactionsService;
    private readonly usersService;
    constructor(transactionsRepository: Repository<Transaction>, currenciesService: CurrenciesService, beneficiariesService: BeneficiariesService, transactionsService: TransactionsService, usersService: UsersService);
    calculateQuote(dto: CalculateQuoteDto): Promise<QuoteResult>;
    createTransfer(user: User, dto: CreateTransferDto): Promise<Transaction>;
    confirmTransfer(id: string, userId: string): Promise<Transaction>;
    cancelTransfer(id: string, userId: string): Promise<Transaction>;
    getTransferDetail(id: string, userId: string): Promise<Transaction>;
    advanceStatus(id: string, newStatus: TransactionStatus, failureReason?: string): Promise<Transaction>;
    private evaluateKycUpgrade;
    private findOwnedTransaction;
    private generateReferenceCode;
}
