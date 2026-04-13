import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateUsersTable1700000001000 implements MigrationInterface {
  name = 'CreateUsersTable1700000001000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "user_role_enum" AS ENUM ('admin', 'sender')`);

    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true, generationStrategy: 'uuid', default: 'uuid_generate_v4()' },
          { name: 'email', type: 'varchar', isUnique: true },
          { name: 'passwordHash', type: 'varchar' },
          { name: 'role', type: 'user_role_enum', default: "'sender'" },
          { name: 'firstName', type: 'varchar' },
          { name: 'lastName', type: 'varchar' },
          { name: 'dateOfBirth', type: 'date' },
          { name: 'nationality', type: 'varchar' },
          { name: 'address', type: 'varchar' },
          { name: 'phoneNumber', type: 'varchar' },
          { name: 'idDocumentType', type: 'varchar', isNullable: true },
          { name: 'idDocumentNumber', type: 'varchar', isNullable: true },
          { name: 'idDocumentUrl', type: 'varchar', isNullable: true },
          { name: 'kycLevel', type: 'int', default: 0 },
          { name: 'kycApproved', type: 'boolean', default: false },
          { name: 'kycRejectionReason', type: 'varchar', isNullable: true },
          { name: 'isActive', type: 'boolean', default: true },
          { name: 'createdAt', type: 'timestamptz', default: 'now()' },
          { name: 'updatedAt', type: 'timestamptz', default: 'now()' },
        ],
      }),
      true,
    );

    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "users" ("email")`);
    await queryRunner.query(`CREATE INDEX "IDX_users_kycApproved" ON "users" ("kycApproved")`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
    await queryRunner.query(`DROP TYPE "user_role_enum"`);
  }
}
