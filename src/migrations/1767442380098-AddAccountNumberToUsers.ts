import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAccountNumberToUsers1767442380098 implements MigrationInterface {
    name = 'AddAccountNumberToUsers1767442380098'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_ee0e324a6ec4891a73f04f5f77c\``);
        await queryRunner.query(`ALTER TABLE \`balances\` DROP FOREIGN KEY \`FK_864b90e3b151018347577be4f97\``);
        await queryRunner.query(`ALTER TABLE \`transactions\` DROP FOREIGN KEY \`fk_transactions_balance\``);
        await queryRunner.query(`DROP INDEX \`IDX_ee0e324a6ec4891a73f04f5f77\` ON \`users\``);
        await queryRunner.query(`DROP INDEX \`REL_ee0e324a6ec4891a73f04f5f77\` ON \`users\``);
        await queryRunner.query(`DROP INDEX \`REL_864b90e3b151018347577be4f9\` ON \`balances\``);
        await queryRunner.query(`DROP INDEX \`idx_transactions_balance_id\` ON \`transactions\``);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`balanceId\` \`accountNumber\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`accountNumber\``);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`accountNumber\` varchar(10) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD UNIQUE INDEX \`IDX_7fa878708339fe1fb34707db45\` (\`accountNumber\`)`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp\` \`otp\` varchar(6) NULL`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp_expiry\` \`otp_expiry\` datetime NULL`);
        await queryRunner.query(`ALTER TABLE \`transactions\` CHANGE \`balance_id\` \`balance_id\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`transactions\` CHANGE \`reference\` \`reference\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`transactions\` CHANGE \`description\` \`description\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`transactions\` DROP COLUMN \`metadata\``);
        await queryRunner.query(`ALTER TABLE \`transactions\` ADD \`metadata\` json NULL`);
        await queryRunner.query(`CREATE INDEX \`IDX_4a398f15df49ecd6d6b5f65e5b\` ON \`transactions\` (\`balance_id\`)`);
        await queryRunner.query(`ALTER TABLE \`transactions\` ADD CONSTRAINT \`FK_4a398f15df49ecd6d6b5f65e5b2\` FOREIGN KEY (\`balance_id\`) REFERENCES \`balances\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`transactions\` DROP FOREIGN KEY \`FK_4a398f15df49ecd6d6b5f65e5b2\``);
        await queryRunner.query(`DROP INDEX \`IDX_4a398f15df49ecd6d6b5f65e5b\` ON \`transactions\``);
        await queryRunner.query(`ALTER TABLE \`transactions\` DROP COLUMN \`metadata\``);
        await queryRunner.query(`ALTER TABLE \`transactions\` ADD \`metadata\` longtext COLLATE "utf8mb4_bin" NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`transactions\` CHANGE \`description\` \`description\` varchar(255) NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`transactions\` CHANGE \`reference\` \`reference\` varchar(255) NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`transactions\` CHANGE \`balance_id\` \`balance_id\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp_expiry\` \`otp_expiry\` datetime NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp\` \`otp\` varchar(6) NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` DROP INDEX \`IDX_7fa878708339fe1fb34707db45\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`accountNumber\``);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`accountNumber\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`accountNumber\` \`balanceId\` int NULL DEFAULT 'NULL'`);
        await queryRunner.query(`CREATE INDEX \`idx_transactions_balance_id\` ON \`transactions\` (\`balance_id\`)`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`REL_864b90e3b151018347577be4f9\` ON \`balances\` (\`user_id\`)`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`REL_ee0e324a6ec4891a73f04f5f77\` ON \`users\` (\`balanceId\`)`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_ee0e324a6ec4891a73f04f5f77\` ON \`users\` (\`balanceId\`)`);
        await queryRunner.query(`ALTER TABLE \`transactions\` ADD CONSTRAINT \`fk_transactions_balance\` FOREIGN KEY (\`balance_id\`) REFERENCES \`balances\`(\`id\`) ON DELETE CASCADE ON UPDATE RESTRICT`);
        await queryRunner.query(`ALTER TABLE \`balances\` ADD CONSTRAINT \`FK_864b90e3b151018347577be4f97\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_ee0e324a6ec4891a73f04f5f77c\` FOREIGN KEY (\`balanceId\`) REFERENCES \`balances\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
