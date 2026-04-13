import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('currencies')
export class Currency extends BaseEntity {
  @Column({ unique: true, length: 10 })
  code: string;

  @Column()
  name: string;

  @Column({ length: 10 })
  symbol: string;

  @Column({ type: 'decimal', precision: 18, scale: 6 })
  rateToUsd: number;

  @Column({ default: true })
  isActive: boolean;
}
