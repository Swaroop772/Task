import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      errorFormat: 'minimal',
      log: [{ emit: 'event', level: 'query' }, 'error', 'warn'],
    });
    this.$on('query' as never, (e: { duration?: number }) => {
      this.logger.log(`Query successfully executed (${e.duration ?? 0}ms)`);
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot clean database in production');
    }
    // @ts-ignore
    return Promise.all(
      Object.keys(this)
        .filter(
          (key) => typeof key === 'string' && !key.startsWith('_') && !key.startsWith('$'),
        )
        .map((model) => {
          // @ts-ignore
          const modelInstance = this[model];
          if (modelInstance && typeof modelInstance.deleteMany === 'function') {
            // @ts-ignore
            return modelInstance.deleteMany();
          }
        }),
    );
  }
}