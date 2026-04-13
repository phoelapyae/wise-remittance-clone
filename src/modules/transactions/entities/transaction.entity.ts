import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Beneficiary } from '../../beneficiaries/entities/beneficiary.entity';
import { Currency } from '../../currencies/entities/currency.entity';
import { TransactionStatus } from '../enums/transaction-status.enum';

@Entity('transactions')
export class Transaction extends BaseEntity {
  @Column({ unique: true })
  referenceCode: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'senderId' })
  sender: User;

  @Column()
  senderId: string;

  @ManyToOne(() => Beneficiary, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'beneficiaryId' })
  beneficiary: Beneficiary;

  @Column()
  beneficiaryId: string;

  @ManyToOne(() => Currency, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sendCurrencyId' })
  sendCurrency: Currency;

  @Column()
  sendCurrencyId: string;

  @ManyToOne(() => Currency, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'receiveCurrencyId' })
  receiveCurrency: Currency;

  @Column()
  receiveCurrencyId: string;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  sendAmount: number;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  sendAmountUsd: number;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  receiveAmount: number;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  feeAmount: number;

  @Column({ type: 'decimal', precision: 18, scale: 6 })
  exchangeRate: number;

  @Column({ type: 'int', default: TransactionStatus.DRAFT })
  status: TransactionStatus;

  @Column({ nullable: true, length: 500 })
  purposeOfTransfer: string;

  @Column({ nullable: true, length: 200 })
  senderNote: string;

  @Column({ nullable: true })
  failureReason: string;
}
