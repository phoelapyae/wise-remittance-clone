import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateBeneficiariesTable1700000003000 implements MigrationInterface {
  name = 'CreateBeneficiariesTable1700000003000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'beneficiaries',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
          { name: 'userId', type: 'uuid' },
          { name: 'fullName', type: 'varchar' },
          { name: 'country', type: 'varchar' },
          { name: 'bankName', type: 'varchar' },
          { name: 'accountNumber', type: 'varchar' },
          { name: 'routingNumber', type: 'varchar', isNullable: true },
          { name: 'swiftCode', type: 'varchar', isNullable: true },
          { name: 'iban', type: 'varchar', isNullable: true },
          { name: 'phoneNumber', type: 'varchar', isNullable: true },
          { name: 'relationship', type: 'varchar', isNullable: true },
          { name: 'isActive', type: 'boolean', default: true },
          { name: 'createdAt', type: 'timestamptz', default: 'now()' },
          { name: 'updatedAt', type: 'timestamptz', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'beneficiaries',
      new TableForeignKey({ columnNames: ['userId'], referencedTableName: 'users', referencedColumnNames: ['id'], onDelete: 'CASCADE' }),
    );

    await queryRunner.query(`CREATE INDEX "IDX_beneficiaries_userId" ON "beneficiaries" ("userId")`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('beneficiaries');
  }
}
