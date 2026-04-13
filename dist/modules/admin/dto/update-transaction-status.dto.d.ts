import { TransactionStatus } from '../../transactions/enums/transaction-status.enum';
export declare class UpdateTransactionStatusDto {
    status: TransactionStatus;
    failureReason?: string;
}
