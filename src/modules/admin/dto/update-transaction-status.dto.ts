import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { TransactionStatus } from '../../transactions/enums/transaction-status.enum';

export class UpdateTransactionStatusDto {
  @IsEnum(TransactionStatus)
  status: TransactionStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  failureReason?: string;
}
