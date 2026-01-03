import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1767027068094 implements MigrationInterface {
    name = 'Init1767027068094'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp\` \`otp\` varchar(6) NULL`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp_expiry\` \`otp_expiry\` datetime NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp_expiry\` \`otp_expiry\` datetime NULL DEFAULT 'NULL'`);
        await queryRunner.query(`ALTER TABLE \`users\` CHANGE \`otp\` \`otp\` varchar(6) NULL DEFAULT 'NULL'`);
    }

}
