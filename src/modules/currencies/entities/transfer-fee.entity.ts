import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Currency } from './currency.entity';

@Entity('transfer_fees')
export class TransferFee extends BaseEntity {
  @ManyToOne(() => Currency)
  @JoinColumn({ name: 'fromCurrencyId' })
  fromCurrency: Currency;

  @Column()
  fromCurrencyId: string;

  @ManyToOne(() => Currency)
  @JoinColumn({ name: 'toCurrencyId' })
  toCurrency: Currency;

  @Column()
  toCurrencyId: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 1.5 })
  feePercent: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  fixedFeeUsd: number;

  @Column({ default: true })
  isActive: boolean;
}
