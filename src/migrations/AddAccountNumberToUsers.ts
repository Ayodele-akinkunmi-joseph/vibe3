// src/migrations/[timestamp]-AddAccountNumberToUsers.ts
import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddAccountNumberToUsers implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'users',
      new TableColumn({
        name: 'accountNumber',
        type: 'varchar',
        length: '10',
        isUnique: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('users', 'accountNumber');
  }
}