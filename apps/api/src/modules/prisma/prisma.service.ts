import { INestApplication, Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Deprecated: enableShutdownHooks is no longer needed in newer Prisma versions
  // async enableShutdownHooks(app: INestApplication) {
  //   this.$on("beforeExit", async () => {
  //     await app.close();
  //   });
  // }
}

