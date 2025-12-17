import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Member } from "./entities/member.entity";
import { Address } from "./entities/address.entity";
import { MemberService } from "./services/member.service";
import { MemberController } from "./controllers/member.controller";
import { AppMemberController } from "./controllers/app-member.controller";
import { AppAddressController } from "./controllers/app-address.controller";
import { MemberJwtStrategy } from "./member-jwt.strategy";
import { RedisCacheModule } from "../../shared/cache/redis_cache.module";

@Module({
  imports: [TypeOrmModule.forFeature([Member, Address]), RedisCacheModule],
  controllers: [MemberController, AppMemberController, AppAddressController],
  providers: [MemberService, MemberJwtStrategy],
  exports: [MemberService],
})
export class MemberModule {}