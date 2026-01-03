// src/migrations/1767027907013-SeedBanksData.ts
import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedBanksData1767027907013 implements MigrationInterface {
  name = 'SeedBanksData1767027907013';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Nigerian banks (focus on those supporting virtual accounts)
    const banks = [
      { code: '035', name: 'Wema Bank', slug: 'wema-bank', supports_virtual_account: true },
      { code: '058', name: 'Guaranty Trust Bank', slug: 'gtbank', supports_virtual_account: true },
      { code: '044', name: 'Access Bank', slug: 'access-bank', supports_virtual_account: true },
      { code: '070', name: 'Fidelity Bank', slug: 'fidelity-bank', supports_virtual_account: true },
      { code: '011', name: 'First Bank of Nigeria', slug: 'first-bank', supports_virtual_account: true },
      { code: '214', name: 'First City Monument Bank', slug: 'fcmb', supports_virtual_account: true },
      { code: '050', name: 'Ecobank Nigeria', slug: 'ecobank', supports_virtual_account: true },
      { code: '082', name: 'Keystone Bank', slug: 'keystone-bank', supports_virtual_account: true },
      { code: '076', name: 'Polaris Bank', slug: 'polaris-bank', supports_virtual_account: true },
      { code: '221', name: 'Stanbic IBTC Bank', slug: 'stanbic-ibtc', supports_virtual_account: true },
      { code: '068', name: 'Standard Chartered Bank', slug: 'standard-chartered', supports_virtual_account: true },
      { code: '232', name: 'Sterling Bank', slug: 'sterling-bank', supports_virtual_account: true },
      { code: '033', name: 'United Bank for Africa', slug: 'uba', supports_virtual_account: true },
      { code: '032', name: 'Union Bank of Nigeria', slug: 'union-bank', supports_virtual_account: true },
      { code: '215', name: 'Unity Bank', slug: 'unity-bank', supports_virtual_account: false },
      { code: '057', name: 'Zenith Bank', slug: 'zenith-bank', supports_virtual_account: true },
    ];

    for (const bank of banks) {
      await queryRunner.query(
        `INSERT INTO banks (code, name, slug, is_active, supports_virtual_account, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, NOW(), NOW()) 
         ON DUPLICATE KEY UPDATE 
           name = VALUES(name), 
           slug = VALUES(slug), 
           supports_virtual_account = VALUES(supports_virtual_account)`,
        [
          bank.code,
          bank.name,
          bank.slug,
          true,
          bank.supports_virtual_account,
        ],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM banks`);
  }
}