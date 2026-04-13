import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { ListTransactionsDto } from './dto/list-transactions.dto';
import { TransactionStatus } from './enums/transaction-status.enum';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionsRepository: Repository<Transaction>,
  ) {}

  async findAllBySender(
    senderId: string,
    dto: ListTransactionsDto,
  ): Promise<{ data: Transaction[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, status } = dto;

    const qb = this.transactionsRepository
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.beneficiary', 'beneficiary')
      .leftJoinAndSelect('t.sendCurrency', 'sendCurrency')
      .leftJoinAndSelect('t.receiveCurrency', 'receiveCurrency')
      .where('t.senderId = :senderId', { senderId })
      .orderBy('t.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (status !== undefined) {
      qb.andWhere('t.status = :status', { status });
    }

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOneById(id: string, senderId: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id, senderId },
      relations: ['beneficiary', 'sendCurrency', 'receiveCurrency'],
    });
    if (!transaction) throw new NotFoundException(`Transaction ${id} not found`);
    return transaction;
  }

  async findByReference(referenceCode: string, senderId: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { referenceCode, senderId },
      relations: ['beneficiary', 'sendCurrency', 'receiveCurrency'],
    });
    if (!transaction)
      throw new NotFoundException(`Transaction with reference ${referenceCode} not found`);
    return transaction;
  }

  async findByIdForAdmin(id: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id },
      relations: ['sender', 'beneficiary', 'sendCurrency', 'receiveCurrency'],
    });
    if (!transaction) throw new NotFoundException(`Transaction ${id} not found`);
    return transaction;
  }

  async findAllForAdmin(
    dto: ListTransactionsDto,
  ): Promise<{ data: Transaction[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, status } = dto;

    const qb = this.transactionsRepository
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.sender', 'sender')
      .leftJoinAndSelect('t.beneficiary', 'beneficiary')
      .leftJoinAndSelect('t.sendCurrency', 'sendCurrency')
      .leftJoinAndSelect('t.receiveCurrency', 'receiveCurrency')
      .orderBy('t.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (status !== undefined) {
      qb.andWhere('t.status = :status', { status });
    }

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async save(transaction: Transaction): Promise<Transaction> {
    return this.transactionsRepository.save(transaction);
  }

  async getSumFinishedUsdLast48h(senderId: string): Promise<number> {
    const since = new Date(Date.now() - 48 * 60 * 60 * 1000);
    const { total } = await this.transactionsRepository
      .createQueryBuilder('t')
      .select('COALESCE(SUM(t.sendAmountUsd), 0)', 'total')
      .where('t.senderId = :senderId', { senderId })
      .andWhere('t.status = :status', { status: TransactionStatus.FINISHED })
      .andWhere('t.createdAt >= :since', { since })
      .getRawOne();
    return parseFloat(total);
  }

  async hasFinishedSingleOver10k(senderId: string): Promise<boolean> {
    const count = await this.transactionsRepository
      .createQueryBuilder('t')
      .where('t.senderId = :senderId', { senderId })
      .andWhere('t.status = :status', { status: TransactionStatus.FINISHED })
      .andWhere('t.sendAmountUsd > :amount', { amount: 10000 })
      .getCount();
    return count > 0;
  }
}
