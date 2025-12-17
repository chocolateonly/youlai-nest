import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigController } from "./config.controller";
import { ConfigService } from "./config.service";
import { SysConfig } from "./entities/sys-config.entity";
import { RedisCacheModule } from "src/shared/cache/redis_cache.module";

@Module({
  imports: [TypeOrmModule.forFeature([SysConfig]), RedisCacheModule],
  controllers: [ConfigController],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}