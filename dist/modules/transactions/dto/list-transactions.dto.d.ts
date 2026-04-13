import { TransactionStatus } from '../enums/transaction-status.enum';
export declare class ListTransactionsDto {
    page?: number;
    limit?: number;
    status?: TransactionStatus;
}
