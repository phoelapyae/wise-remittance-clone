"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTransactionsTable1700000004000 = void 0;
const typeorm_1 = require("typeorm");
class CreateTransactionsTable1700000004000 {
    constructor() {
        this.name = 'CreateTransactionsTable1700000004000';
    }
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'transactions',
            columns: [
                { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
                { name: 'referenceCode', type: 'varchar', isUnique: true },
                { name: 'senderId', type: 'uuid' },
                { name: 'beneficiaryId', type: 'uuid' },
                { name: 'sendCurrencyId', type: 'uuid' },
                { name: 'receiveCurrencyId', type: 'uuid' },
                { name: 'sendAmount', type: 'decimal', precision: 18, scale: 2 },
                { name: 'sendAmountUsd', type: 'decimal', precision: 18, scale: 2 },
                { name: 'receiveAmount', type: 'decimal', precision: 18, scale: 2 },
                { name: 'feeAmount', type: 'decimal', precision: 18, scale: 2 },
                { name: 'exchangeRate', type: 'decimal', precision: 18, scale: 6 },
                { name: 'status', type: 'int', default: 0 },
                { name: 'purposeOfTransfer', type: 'varchar', length: '500', isNullable: true },
                { name: 'senderNote', type: 'varchar', length: '200', isNullable: true },
                { name: 'failureReason', type: 'varchar', isNullable: true },
                { name: 'createdAt', type: 'timestamptz', default: 'now()' },
                { name: 'updatedAt', type: 'timestamptz', default: 'now()' },
            ],
        }), true);
        await queryRunner.createForeignKey('transactions', new typeorm_1.TableForeignKey({ columnNames: ['senderId'], referencedTableName: 'users', referencedColumnNames: ['id'], onDelete: 'RESTRICT' }));
        await queryRunner.createForeignKey('transactions', new typeorm_1.TableForeignKey({ columnNames: ['beneficiaryId'], referencedTableName: 'beneficiaries', referencedColumnNames: ['id'], onDelete: 'RESTRICT' }));
        await queryRunner.createForeignKey('transactions', new typeorm_1.TableForeignKey({ columnNames: ['sendCurrencyId'], referencedTableName: 'currencies', referencedColumnNames: ['id'], onDelete: 'RESTRICT' }));
        await queryRunner.createForeignKey('transactions', new typeorm_1.TableForeignKey({ columnNames: ['receiveCurrencyId'], referencedTableName: 'currencies', referencedColumnNames: ['id'], onDelete: 'RESTRICT' }));
        await queryRunner.query(`CREATE INDEX "IDX_transactions_senderId" ON "transactions" ("senderId")`);
        await queryRunner.query(`CREATE INDEX "IDX_transactions_status" ON "transactions" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_transactions_referenceCode" ON "transactions" ("referenceCode")`);
        await queryRunner.query(`CREATE INDEX "IDX_transactions_createdAt" ON "transactions" ("createdAt" DESC)`);
    }
    async down(queryRunner) {
        await queryRunner.dropTable('transactions');
    }
}
exports.CreateTransactionsTable1700000004000 = CreateTransactionsTable1700000004000;
//# sourceMappingURL=1700000004000-CreateTransactionsTable.js.map