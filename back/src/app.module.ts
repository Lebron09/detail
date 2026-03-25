import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AddonsModule } from './addons/addons.module';
import { AmocrmModule } from './amocrm/amocrm.module';
import { AuthModule } from './auth/auth.module';
import { CacheModule } from './cache/cache.module';
import { CategoriesModule } from './categories/categories.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { EmailModule } from './email/email.module';
import { FilesModule } from './files/files.module';
import { HealthModule } from './health/health.module';
import { LoggerModule } from './logger/logger.module';
import { OrdersModule } from './orders/orders.module';
import { ParserModule } from './parser/parser.module';
import { WatermarkRemoverModule } from './watermark-remover/watermark-remover.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { PromosModule } from './promos/promos.module';
import { SettingsModule } from './settings/settings.module';
import { UsersModule } from './users/users.module';
import { ZoomosModule } from './zoomos/zoomos.module';
import { WarrantiesModule } from './warranties/warranties.module';
import { SpecsModule } from './specs/specs.module';
import { ShopmanagerModule } from './shopmanager/shopmanager.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule,
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 20,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 500,
      },
    ]),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          url: configService.get('REDIS_URL'),
          host: configService.get('REDIS_HOST') || 'localhost',
          port: configService.get('REDIS_PORT') ? Number(configService.get('REDIS_PORT')) : 6379,
        },
      }),
      inject: [ConfigService],
    }),
    CacheModule,
    PrismaModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    CategoriesModule,
    OrdersModule,
    CloudinaryModule,
    HealthModule,
    EmailModule,
    PromosModule,
    SettingsModule,
    AmocrmModule,
    FilesModule,
    ParserModule,
    WatermarkRemoverModule,
    ZoomosModule,
        AddonsModule,
        WarrantiesModule,
        SpecsModule,
        ShopmanagerModule,
    ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
