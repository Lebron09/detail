import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-yet';

@Global()
@Module({
  imports: [
    NestCacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const redisUrl = configService.get<string>('REDIS_URL');
        if (!redisUrl) {
          // Fallback to in-memory cache if no Redis
          return { ttl: 60 * 1000 };
        }
        const store = await redisStore({
          url: redisUrl,
          ttl: 60 * 1000, // 1 minute default
        });

        if (store.client) {
          store.client.on('error', (err: any) => {
            console.error('Redis Cache Client Error:', err.message);
          });
        }

        return {
          store,
        };
      },
    }),
  ],
  exports: [NestCacheModule],
})
export class CacheModule {}
