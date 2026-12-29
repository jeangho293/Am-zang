import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateGymsAndVisits1798504900000 implements MigrationInterface {
  name = 'CreateGymsAndVisits1798504900000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`gyms\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(100) NOT NULL,
        \`region\` varchar(30) NOT NULL,
        \`address\` varchar(255) NOT NULL,
        \`phone\` varchar(30) NULL,
        \`map_url\` varchar(500) NULL,
        \`website_url\` varchar(500) NULL,
        \`parking_type\` enum ('free', 'paid', 'none', 'unknown') NOT NULL DEFAULT 'unknown',
        \`parking_memo\` varchar(500) NULL,
        \`closure_note\` varchar(500) NULL,
        \`status\` enum ('open', 'suspended', 'closed') NOT NULL DEFAULT 'open',
        \`verified_on\` date NOT NULL,
        \`needs_check\` json NOT NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await queryRunner.query(`
      CREATE TABLE \`gym_hours\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`gym_id\` int NOT NULL,
        \`weekday\` tinyint NOT NULL,
        \`closed\` tinyint NOT NULL DEFAULT 0,
        \`opens_at\` time NULL,
        \`closes_at\` time NULL,
        UNIQUE INDEX \`uq_gym_hours_gym_weekday\` (\`gym_id\`, \`weekday\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`fk_gym_hours_gym\` FOREIGN KEY (\`gym_id\`) REFERENCES \`gyms\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await queryRunner.query(`
      CREATE TABLE \`gym_prices\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`gym_id\` int NOT NULL,
        \`kind\` enum ('day', 'count', 'period', 'rental', 'other') NOT NULL,
        \`name\` varchar(50) NOT NULL,
        \`amount\` int NOT NULL,
        \`memo\` varchar(200) NULL,
        \`sort_order\` int NOT NULL,
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`fk_gym_prices_gym\` FOREIGN KEY (\`gym_id\`) REFERENCES \`gyms\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await queryRunner.query(`
      CREATE TABLE \`gym_grades\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`gym_id\` int NOT NULL,
        \`name\` varchar(30) NOT NULL,
        \`color\` char(7) NOT NULL,
        \`sort_order\` int NOT NULL,
        \`v_min\` varchar(4) NULL,
        \`v_max\` varchar(4) NULL,
        \`active\` tinyint NOT NULL DEFAULT 1,
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`fk_gym_grades_gym\` FOREIGN KEY (\`gym_id\`) REFERENCES \`gyms\` (\`id\`) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await queryRunner.query(`
      CREATE TABLE \`visits\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`user_id\` int NOT NULL,
        \`gym_id\` int NOT NULL,
        \`visited_on\` date NOT NULL,
        \`memo\` varchar(1000) NULL,
        \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        INDEX \`ix_visits_user_visited_on\` (\`user_id\`, \`visited_on\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`fk_visits_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`fk_visits_gym\` FOREIGN KEY (\`gym_id\`) REFERENCES \`gyms\` (\`id\`) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    await queryRunner.query(`
      CREATE TABLE \`climbs\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`visit_id\` int NOT NULL,
        \`grade_id\` int NOT NULL,
        \`grade_name\` varchar(30) NOT NULL,
        \`grade_color\` char(7) NOT NULL,
        \`completed\` tinyint NOT NULL,
        \`attempts\` int NULL,
        \`memo\` varchar(500) NULL,
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`fk_climbs_visit\` FOREIGN KEY (\`visit_id\`) REFERENCES \`visits\` (\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`fk_climbs_grade\` FOREIGN KEY (\`grade_id\`) REFERENCES \`gym_grades\` (\`id\`) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `climbs`');
    await queryRunner.query('DROP TABLE `visits`');
    await queryRunner.query('DROP TABLE `gym_grades`');
    await queryRunner.query('DROP TABLE `gym_prices`');
    await queryRunner.query('DROP TABLE `gym_hours`');
    await queryRunner.query('DROP TABLE `gyms`');
  }
}
