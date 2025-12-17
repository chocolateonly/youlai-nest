import { Module } from "@nestjs/common";
import { OssService } from "./oss.service";
import { OssController } from "./oss.controller";
import { YoulaiSystemController } from "./youlai-system.controller";
import { ConfigModule } from "@nestjs/config";
import ossConfig from "../../config/oss.config";

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [ossConfig],
      isGlobal: true,
    }),
  ],
  providers: [OssService],
  controllers: [OssController, YoulaiSystemController],
  exports: [OssService],
})
export class OssModule {}