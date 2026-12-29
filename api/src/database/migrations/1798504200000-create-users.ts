import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1798504200000 implements MigrationInterface {
  name = 'CreateUsers1798504200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`google_id\` varchar(255) NOT NULL,
        \`email\` varchar(320) NOT NULL,
        \`nickname\` varchar(30) NOT NULL,
        \`role\` enum ('user', 'admin') NOT NULL DEFAULT 'user',
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        UNIQUE INDEX \`uq_users_google_id\` (\`google_id\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `users`');
  }
}
