import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import jwtConfig from "src/config/jwt.config";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { UserModule } from "../system/user/user.module";
import { RedisCacheModule } from "src/shared/cache/redis_cache.module";
import { ToolsService } from "src/common/utils/service/tools.service";
import { MemberModule } from "src/modules/member/member.module";
import { JwtStrategy } from "./jwt.strategy";
import { ConfigModule as SysConfigModule } from "../system/config/config.module"; // 导入系统配置模块

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [jwtConfig],
    }),
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        const config = configService.get("jwt");
        return {
          secret: config.secretKey,
          signOptions: { expiresIn: config.expiresIn },
        };
      },
      inject: [ConfigService],
    }),
    UserModule,
    RedisCacheModule,
    MemberModule,
    SysConfigModule, // 添加系统配置模块
  ],
  controllers: [AuthController],
  providers: [AuthService, ToolsService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}