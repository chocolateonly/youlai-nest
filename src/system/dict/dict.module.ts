import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DictService } from "./dict.service";
import { DictController } from "./dict.controller";
import { DictTypeController } from "./dict-type.controller";
import { SysDict } from "./entities/sys-dict.entity";
import { SysDictItem } from "./entities/sys-dict-item.entity";
import { SysDictType } from "./entities/sys-dict-type.entity";
import { RedisCacheModule } from "../../shared/cache/redis_cache.module";

@Module({
  imports: [TypeOrmModule.forFeature([SysDict, SysDictItem, SysDictType]), RedisCacheModule],
  controllers: [DictController, DictTypeController],
  providers: [DictService],
  exports: [DictService],
})
export class DictModule {}
