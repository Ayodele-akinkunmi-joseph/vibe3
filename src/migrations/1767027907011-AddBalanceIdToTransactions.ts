// src/migrations/1767027907011-AddBalanceIdToTransactions.ts
import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey, TableIndex } from 'typeorm';

export class AddBalanceIdToTransactions1767027907011 implements MigrationInterface {
  name = 'AddBalanceIdToTransactions1767027907011';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add balance_id column (will fail gracefully if exists in some DBs)
    await queryRunner.query(`
      ALTER TABLE transactions 
      ADD COLUMN IF NOT EXISTS balance_id INT NULL
    `).catch(() => {
      console.log('Column might already exist or table does not exist');
    });

    // Add foreign key constraint
    await queryRunner.query(`
      ALTER TABLE transactions 
      ADD CONSTRAINT fk_transactions_balance 
      FOREIGN KEY IF NOT EXISTS (balance_id) 
      REFERENCES balances(id) 
      ON DELETE CASCADE
    `).catch(() => {
      console.log('Foreign key might already exist');
    });

    // Create index
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_transactions_balance_id 
      ON transactions(balance_id)
    `).catch(() => {
      console.log('Index might already exist');
    });
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_transactions_balance_id ON transactions
    `);

    // Drop foreign key
    await queryRunner.query(`
      ALTER TABLE transactions 
      DROP FOREIGN KEY IF EXISTS fk_transactions_balance
    `);

    // Drop column
    await queryRunner.query(`
      ALTER TABLE transactions 
      DROP COLUMN IF EXISTS balance_id
    `);
  }
}