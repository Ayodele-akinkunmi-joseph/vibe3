import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateBalanceTables1767027907007 implements MigrationInterface {
    name = 'CreateBalanceTables1767027907007'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`balances\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`amount\` decimal(10,2) NOT NULL DEFAULT '0.00', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_864b90e3b151018347577be4f9\` (\`user_id\`), UNIQUE INDEX \`REL_864b90e3b151018347577be4f9\` (\`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`transactions\` (\`id\` varchar(36) NOT NULL, \`user_id\` int NOT NULL, \`amount\` decimal(10,2) NOT NULL, \`type\` enum ('topup', 'withdrawal', 'payment', 'refund') NOT NULL DEFAULT 'topup', \`status\` enum ('pending', 'completed', 'failed', 'cancelled') NOT NULL DEFAULT 'pending', \`reference\` varchar(255) NULL, \`description\` varchar(255) NULL, \`metadata\` json NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX \`IDX_e9acc6efa76de013e8c1553ed2\` (\`user_id\`), INDEX \`IDX_dd85cc865e0c3d5d4be095d3f3\` (\`reference\`), INDEX \`IDX_450a5294dfde65588ff285fcff\` (\`created_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`balanceId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD UNIQUE INDEX \`IDX_ee0e324a6ec4891a73f04f5f77\` (\`balanceId\`)`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp\` \`otp\` varchar(6) NULL`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp_expiry\` \`otp_expiry\` datetime NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`REL_ee0e324a6ec4891a73f04f5f77\` ON \`users\` (\`balanceId\`)`);
        await queryRunner.query(`ALTER TABLE \`balances\` ADD CONSTRAINT \`FK_864b90e3b151018347577be4f97\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_ee0e324a6ec4891a73f04f5f77c\` FOREIGN KEY (\`balanceId\`) REFERENCES \`balances\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`transactions\` ADD CONSTRAINT \`FK_e9acc6efa76de013e8c1553ed2b\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`transactions\` DROP FOREIGN KEY \`FK_e9acc6efa76de013e8c1553ed2b\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_ee0e324a6ec4891a73f04f5f77c\``);
        await queryRunner.query(`ALTER TABLE \`balances\` DROP FOREIGN KEY \`FK_864b90e3b151018347577be4f97\``);
        await queryRunner.query(`DROP INDEX \`REL_ee0e324a6ec4891a73f04f5f77\` ON \`users\``);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp_expiry\` \`otp_expiry\` datetime NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp\` \`otp\` varchar(6) NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` DROP INDEX \`IDX_ee0e324a6ec4891a73f04f5f77\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`balanceId\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`updated_at\``);
        await queryRunner.query(`DROP INDEX \`IDX_450a5294dfde65588ff285fcff\` ON \`transactions\``);
        await queryRunner.query(`DROP INDEX \`IDX_dd85cc865e0c3d5d4be095d3f3\` ON \`transactions\``);
        await queryRunner.query(`DROP INDEX \`IDX_e9acc6efa76de013e8c1553ed2\` ON \`transactions\``);
        await queryRunner.query(`DROP TABLE \`transactions\``);
        await queryRunner.query(`DROP INDEX \`REL_864b90e3b151018347577be4f9\` ON \`balances\``);
        await queryRunner.query(`DROP INDEX \`IDX_864b90e3b151018347577be4f9\` ON \`balances\``);
        await queryRunner.query(`DROP TABLE \`balances\``);
    }

}
