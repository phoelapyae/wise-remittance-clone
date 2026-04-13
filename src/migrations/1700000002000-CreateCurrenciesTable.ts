import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateCurrenciesTable1700000002000 implements MigrationInterface {
  name = 'CreateCurrenciesTable1700000002000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'currencies',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
          { name: 'code', type: 'varchar', length: '10', isUnique: true },
          { name: 'name', type: 'varchar' },
          { name: 'symbol', type: 'varchar', length: '10' },
          { name: 'rateToUsd', type: 'decimal', precision: 18, scale: 6 },
          { name: 'isActive', type: 'boolean', default: true },
          { name: 'createdAt', type: 'timestamptz', default: 'now()' },
          { name: 'updatedAt', type: 'timestamptz', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: 'transfer_fees',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
          { name: 'fromCurrencyId', type: 'uuid' },
          { name: 'toCurrencyId', type: 'uuid' },
          { name: 'feePercent', type: 'decimal', precision: 5, scale: 2, default: 1.5 },
          { name: 'fixedFeeUsd', type: 'decimal', precision: 10, scale: 2, default: 0 },
          { name: 'isActive', type: 'boolean', default: true },
          { name: 'createdAt', type: 'timestamptz', default: 'now()' },
          { name: 'updatedAt', type: 'timestamptz', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'transfer_fees',
      new TableForeignKey({ columnNames: ['fromCurrencyId'], referencedTableName: 'currencies', referencedColumnNames: ['id'], onDelete: 'RESTRICT' }),
    );
    await queryRunner.createForeignKey(
      'transfer_fees',
      new TableForeignKey({ columnNames: ['toCurrencyId'], referencedTableName: 'currencies', referencedColumnNames: ['id'], onDelete: 'RESTRICT' }),
    );

    await queryRunner.query(`CREATE INDEX "IDX_currencies_code" ON "currencies" ("code")`);
    await queryRunner.query(`CREATE INDEX "IDX_transfer_fees_pair" ON "transfer_fees" ("fromCurrencyId", "toCurrencyId")`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('transfer_fees');
    await queryRunner.dropTable('currencies');
  }
}
