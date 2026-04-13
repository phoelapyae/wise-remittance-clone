import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Transaction } from '../transactions/entities/transaction.entity';
import { CurrenciesService } from '../currencies/currencies.service';
import { BeneficiariesService } from '../beneficiaries/beneficiaries.service';
import { TransactionsService } from '../transactions/transactions.service';
import { UsersService } from '../users/users.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { CalculateQuoteDto } from './dto/calculate-quote.dto';
import { TransactionStatus, ALLOWED_STATUS_TRANSITIONS } from '../transactions/enums/transaction-status.enum';
import { KycLevel } from '../users/enums/kyc-level.enum';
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

@Injectable()
export class TransfersService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
    private readonly currenciesService: CurrenciesService,
    private readonly beneficiariesService: BeneficiariesService,
    private readonly transactionsService: TransactionsService,
    private readonly usersService: UsersService,
  ) {}

  async calculateQuote(dto: CalculateQuoteDto): Promise<QuoteResult> {
    const { sendCurrencyCode, receiveCurrencyCode, sendAmount } = dto;

    const [sendCurrency, receiveCurrency] = await Promise.all([
      this.currenciesService.findByCode(sendCurrencyCode),
      this.currenciesService.findByCode(receiveCurrencyCode),
    ]);

    const fee = await this.currenciesService.findFee(sendCurrency.id, receiveCurrency.id);

    const feePercent = fee ? Number(fee.feePercent) : 1.5;
    const fixedFeeUsd = fee ? Number(fee.fixedFeeUsd) : 0;
    const feeAmount = parseFloat(
      ((sendAmount * feePercent) / 100 + fixedFeeUsd).toFixed(2),
    );

    if (feeAmount >= sendAmount) {
      throw new BadRequestException('Send amount is too small to cover the transfer fee');
    }

    const exchangeRate = parseFloat(
      (Number(sendCurrency.rateToUsd) / Number(receiveCurrency.rateToUsd)).toFixed(6),
    );

    const receiveAmount = parseFloat(
      ((sendAmount - feeAmount) * exchangeRate).toFixed(2),
    );

    const rateValidUntil = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    return {
      sendCurrencyCode: sendCurrency.code,
      receiveCurrencyCode: receiveCurrency.code,
      sendAmount,
      feeAmount,
      receiveAmount,
      exchangeRate,
      feePercent,
      fixedFeeUsd,
      rateValidUntil,
    };
  }

  async createTransfer(user: User, dto: CreateTransferDto): Promise<Transaction> {
    if (!user.kycApproved) {
      throw new ForbiddenException('KYC not approved. Please complete verification.');
    }

    const beneficiary = await this.beneficiariesService.findOne(dto.beneficiaryId, user.id);

    if (!beneficiary.isActive) {
      throw new BadRequestException('Beneficiary is not active');
    }

    const quote = await this.calculateQuote({
      sendCurrencyCode: dto.sendCurrencyCode,
      receiveCurrencyCode: dto.receiveCurrencyCode,
      sendAmount: dto.sendAmount,
    });

    const sendCurrency = await this.currenciesService.findByCode(dto.sendCurrencyCode);
    const receiveCurrency = await this.currenciesService.findByCode(dto.receiveCurrencyCode);

    const sendAmountUsd = parseFloat(
      (dto.sendAmount * Number(sendCurrency.rateToUsd)).toFixed(2),
    );

    const referenceCode = this.generateReferenceCode();

    const transaction = this.transactionsRepository.create({
      referenceCode,
      senderId: user.id,
      beneficiaryId: beneficiary.id,
      sendCurrencyId: sendCurrency.id,
      receiveCurrencyId: receiveCurrency.id,
      sendAmount: dto.sendAmount,
      sendAmountUsd,
      receiveAmount: quote.receiveAmount,
      feeAmount: quote.feeAmount,
      exchangeRate: quote.exchangeRate,
      purposeOfTransfer: dto.purposeOfTransfer,
      senderNote: dto.senderNote,
      status: TransactionStatus.DRAFT,
    });

    return this.transactionsRepository.save(transaction);
  }

  async confirmTransfer(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.findOwnedTransaction(id, userId);

    if (transaction.status !== TransactionStatus.DRAFT) {
      throw new BadRequestException(
        `Only DRAFT transactions can be confirmed. Current status: ${transaction.status}`,
      );
    }

    transaction.status = TransactionStatus.PENDING;
    return this.transactionsRepository.save(transaction);
  }

  async cancelTransfer(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.findOwnedTransaction(id, userId);

    const cancellable = [TransactionStatus.DRAFT, TransactionStatus.PENDING];
    if (!cancellable.includes(transaction.status)) {
      throw new BadRequestException(
        'Only DRAFT or PENDING transactions can be cancelled',
      );
    }

    transaction.status = TransactionStatus.FAILED;
    transaction.failureReason = 'Cancelled by sender';
    return this.transactionsRepository.save(transaction);
  }

  async getTransferDetail(id: string, userId: string): Promise<Transaction> {
    return this.findOwnedTransaction(id, userId);
  }

  async advanceStatus(
    id: string,
    newStatus: TransactionStatus,
    failureReason?: string,
  ): Promise<Transaction> {
    const transaction = await this.transactionsService.findByIdForAdmin(id);

    const allowed = ALLOWED_STATUS_TRANSITIONS[transaction.status];
    if (!allowed.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${transaction.status} to ${newStatus}`,
      );
    }

    transaction.status = newStatus;
    if (newStatus === TransactionStatus.FAILED && failureReason) {
      transaction.failureReason = failureReason;
    }

    const saved = await this.transactionsRepository.save(transaction);

    if (newStatus === TransactionStatus.FINISHED) {
      this.evaluateKycUpgrade(transaction.senderId).catch((err) =>
        console.error('KYC upgrade evaluation failed:', err),
      );
    }

    return saved;
  }

  private async evaluateKycUpgrade(userId: string): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user || user.kycLevel >= KycLevel.LEVEL_3) return;

    const hasBigSingle = await this.transactionsService.hasFinishedSingleOver10k(userId);
    if (hasBigSingle) {
      user.kycLevel = KycLevel.LEVEL_3;
      await this.usersService.save(user);
      return;
    }

    const total48h = await this.transactionsService.getSumFinishedUsdLast48h(userId);
    if (total48h > 10000 && user.kycLevel < KycLevel.LEVEL_2) {
      user.kycLevel = KycLevel.LEVEL_2;
      await this.usersService.save(user);
    }
  }

  private async findOwnedTransaction(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id, senderId: userId },
      relations: ['beneficiary', 'sendCurrency', 'receiveCurrency'],
    });
    if (!transaction) throw new NotFoundException(`Transaction ${id} not found`);
    return transaction;
  }

  private generateReferenceCode(): string {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `WR-${ts}-${rand}`;
  }
}
