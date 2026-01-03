// src/migrations/1767027907012-CreateBankingTables.ts
import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateBankingTables1767027907012 implements MigrationInterface {
  name = 'CreateBankingTables1767027907012';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create banks table
    await queryRunner.createTable(
      new Table({
        name: 'banks',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'code',
            type: 'varchar',
            length: '10',
            isUnique: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'slug',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
          {
            name: 'supports_virtual_account',
            type: 'boolean',
            default: true,
          },
          {
            name: 'metadata',
            type: 'json',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // 2. Create virtual_accounts table
    await queryRunner.createTable(
      new Table({
        name: 'virtual_accounts',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'user_id',
            type: 'int',
            isUnique: true,
          },
          {
            name: 'account_number',
            type: 'varchar',
            length: '10',
            isUnique: true,
          },
          {
            name: 'bank_code',
            type: 'varchar',
            length: '10',
          },
          {
            name: 'bank_name',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'account_name',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'status',
            type: 'varchar',
            length: '20',
            default: "'active'",
          },
          {
            name: 'metadata',
            type: 'json',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for virtual_accounts
    await queryRunner.createForeignKey(
      'virtual_accounts',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create indexes
    await queryRunner.createIndex(
      'virtual_accounts',
      new TableIndex({
        name: 'IDX_VIRTUAL_ACCOUNTS_USER_ID',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createIndex(
      'virtual_accounts',
      new TableIndex({
        name: 'IDX_VIRTUAL_ACCOUNTS_ACCOUNT_NUMBER',
        columnNames: ['account_number'],
      }),
    );

    await queryRunner.createIndex(
      'virtual_accounts',
      new TableIndex({
        name: 'IDX_VIRTUAL_ACCOUNTS_BANK_CODE',
        columnNames: ['bank_code'],
      }),
    );

    await queryRunner.createIndex(
      'banks',
      new TableIndex({
        name: 'IDX_BANKS_CODE',
        columnNames: ['code'],
      }),
    );

    await queryRunner.createIndex(
      'banks',
      new TableIndex({
        name: 'IDX_BANKS_SLUG',
        columnNames: ['slug'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    const indexes = [
      'IDX_BANKS_SLUG',
      'IDX_BANKS_CODE',
      'IDX_VIRTUAL_ACCOUNTS_BANK_CODE',
      'IDX_VIRTUAL_ACCOUNTS_ACCOUNT_NUMBER',
      'IDX_VIRTUAL_ACCOUNTS_USER_ID',
    ];

    for (const indexName of indexes) {
      const table = indexName.includes('BANKS') ? 'banks' : 'virtual_accounts';
      const tableObj = await queryRunner.getTable(table);
      if (tableObj?.indices.some(idx => idx.name === indexName)) {
        await queryRunner.dropIndex(table, indexName);
      }
    }

    // Drop foreign keys
    const virtualAccountsTable = await queryRunner.getTable('virtual_accounts');
    if (virtualAccountsTable) {
      for (const foreignKey of virtualAccountsTable.foreignKeys) {
        await queryRunner.dropForeignKey('virtual_accounts', foreignKey);
      }
    }

    // Drop tables
    await queryRunner.dropTable('virtual_accounts');
    await queryRunner.dropTable('banks');
  }
}