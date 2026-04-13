export enum TransactionStatus {
  DRAFT = 0,
  PENDING = 1,
  PROCESSING = 2,
  RECEIVED = 3,
  FINISHED = 4,
  FAILED = 5,
}

export const TRANSACTION_STATUS_LABEL: Record<TransactionStatus, string> = {
  [TransactionStatus.DRAFT]: 'Draft',
  [TransactionStatus.PENDING]: 'Pending',
  [TransactionStatus.PROCESSING]: 'Processing',
  [TransactionStatus.RECEIVED]: 'Received',
  [TransactionStatus.FINISHED]: 'Finished',
  [TransactionStatus.FAILED]: 'Failed',
};

export const ALLOWED_STATUS_TRANSITIONS: Record<TransactionStatus, TransactionStatus[]> = {
  [TransactionStatus.DRAFT]: [TransactionStatus.PENDING, TransactionStatus.FAILED],
  [TransactionStatus.PENDING]: [TransactionStatus.PROCESSING, TransactionStatus.FAILED],
  [TransactionStatus.PROCESSING]: [TransactionStatus.RECEIVED, TransactionStatus.FAILED],
  [TransactionStatus.RECEIVED]: [TransactionStatus.FINISHED],
  [TransactionStatus.FINISHED]: [],
  [TransactionStatus.FAILED]: [],
};
