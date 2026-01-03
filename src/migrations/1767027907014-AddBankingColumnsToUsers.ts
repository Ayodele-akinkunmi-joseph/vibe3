// src/migrations/1767027907014-AddBankingColumnsToUsers.ts
import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddBankingColumnsToUsers1767027907014 implements MigrationInterface {
  name = 'AddBankingColumnsToUsers1767027907014';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const columns = [
      new TableColumn({
        name: 'account_number',
        type: 'varchar',
        length: '10',
        isNullable: true,
        isUnique: true,
      }),
      new TableColumn({
        name: 'bank_code',
        type: 'varchar',
        length: '10',
        isNullable: true,
      }),
      new TableColumn({
        name: 'bank_name',
        type: 'varchar',
        length: '100',
        isNullable: true,
      }),
      new TableColumn({
        name: 'account_name',
        type: 'varchar',
        length: '50',
        isNullable: true,
      }),
    ];

    for (const column of columns) {
      const table = await queryRunner.getTable('users');
      const columnExists = table?.columns.find(col => col.name === column.name);
      
      if (!columnExists) {
        await queryRunner.addColumn('users', column);
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const columns = ['account_name', 'bank_name', 'bank_code', 'account_number'];
    
    for (const columnName of columns) {
      const table = await queryRunner.getTable('users');
      const columnExists = table?.columns.find(col => col.name === columnName);
      
      if (columnExists) {
        await queryRunner.dropColumn('users', columnName);
      }
    }
  }
}