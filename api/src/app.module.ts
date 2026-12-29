import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { validateEnv } from './config/env';
import { databaseOptions } from './database/database-options';
import { GymsModule } from './gyms/gyms.module';
import { HealthController } from './health/health.controller';
import { VisitsModule } from './visits/visits.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({ useFactory: databaseOptions }),
    AuthModule,
    GymsModule,
    VisitsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
