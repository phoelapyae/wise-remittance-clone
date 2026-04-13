export declare enum TransactionStatus {
    DRAFT = 0,
    PENDING = 1,
    PROCESSING = 2,
    RECEIVED = 3,
    FINISHED = 4,
    FAILED = 5
}
export declare const TRANSACTION_STATUS_LABEL: Record<TransactionStatus, string>;
export declare const ALLOWED_STATUS_TRANSITIONS: Record<TransactionStatus, TransactionStatus[]>;
