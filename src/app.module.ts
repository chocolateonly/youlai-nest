import {
  MiddlewareConsumer,
  Module,
  NestModule,
  OnModuleInit,
  RequestMethod,
} from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

import * as winston from "winston";
import "winston-daily-rotate-file";
import { WinstonModule } from "nest-winston";
import { RedisModule } from "@liaoliaots/nestjs-redis";

// Import configuration files
import typeormConfig from "./config/typeorm.config";
import redisConfig from "./config/redis.config";

// Import modules
import { AuthModule } from "./auth/auth.module";

// 系统模块
import { DictModule } from "./system/dict/dict.module";
import { MenuModule } from "./system/menu/menu.module";
import { UserModule } from "./system/user/user.module";
import { RoleModule } from "./system/role/role.module";
import { DeptModule } from "./system/dept/dept.module";
import { LogModule } from "./system/log/log.module";
import { NoticeModule } from "./system/notice/notice.module";
import { ConfigModule as SystemConfigModule } from "./system/config/config.module";

// 业务模块
import { ProductModule } from "./modules/product/product.module";
import { CategoryModule } from "./modules/category/category.module";
import { BrandModule } from "./modules/brand/brand.module";
import { OrderModule } from "./modules/order/order.module";
import { CartModule } from "./modules/cart/cart.module";
import { CouponModule } from "./modules/coupon/coupon.module";
import { MemberModule } from "./modules/member/member.module";
import { SmsModule } from "./modules/sms/sms.module";

// 平台模块
import { OssModule } from "./shared/oss/oss.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [typeormConfig, redisConfig], // Load configuration files
    }),
    // 系统基础模块
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => {
        const typeormConfig = config.get("typeorm");
        console.log("TypeORM Config:", typeormConfig); // 调试信息
        return {
          ...typeormConfig,
        };
      },
      inject: [ConfigService],
    }),
    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        return {
          level: configService.get("LOG_LEVEL") || "info",
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.errors({ stack: true }),
            winston.format.json()
          ),
          defaultMeta: { service: "youlai-nest" },
          transports: [
            new winston.transports.Console({
              format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
              ),
            }),
            new winston.transports.DailyRotateFile({
              filename: "logs/application-%DATE%.log",
              datePattern: "YYYY-MM-DD-HH",
              zippedArchive: true,
              maxSize: "20m",
              maxFiles: "14d",
            }),
          ],
        };
      },
      inject: [ConfigService],
    }),
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => ({
        ...config.get("redis"),
      }),
      inject: [ConfigService],
    }),
    // 系统模块
    DictModule,
    MenuModule,
    UserModule,
    RoleModule,
    DeptModule,
    LogModule,
    NoticeModule,
    SystemConfigModule,
    // 业务模块
    AuthModule,
    ProductModule,
    CategoryModule,
    BrandModule,
    OrderModule,
    CartModule,
    CouponModule,
    MemberModule,
    SmsModule,
    // 平台模块
    OssModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule, OnModuleInit {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply()
      .forRoutes({ path: "youlai-admin/api/*", method: RequestMethod.ALL });
  }

  async onModuleInit() {
    // 模块初始化逻辑
  }
}