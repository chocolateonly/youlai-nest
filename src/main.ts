import { NestFactory, Reflector } from "@nestjs/core";
import { AppModule } from "./app.module";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { NestInterceptor } from "@nestjs/common";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { ConfigService } from "@nestjs/config";
import * as session from "express-session";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";
import { join } from "path";
import { NestExpressApplication } from "@nestjs/platform-express";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  // 静态资源服务 - 提供上传文件访问
  app.useStaticAssets(join(__dirname, "..", "uploads"), {
    prefix: "/uploads/",
  });

  // 全局前缀
  // app.setGlobalPrefix("/api/v1");

  // 跨域设置
  app.enableCors({
    origin: true,
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    credentials: true,
  });

  // 全局过滤器
  app.useGlobalFilters(new HttpExceptionFilter());

  // 全局拦截器
  app.useGlobalInterceptors(new ResponseInterceptor());

  // 注意：我们移除了全局的 ValidationPipe，改为在控制器中手动处理

  // Swagger 配置
  const config = new DocumentBuilder()
    .setTitle("有来技术")
    .setDescription("有来技术接口文档")
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api-docs", app, document);

  // Session 配置
  app.use(
    session({
      secret: configService.get("JWT_SECRET_KEY"),
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7天
      },
    })
  );

  const port = configService.get("SERVER_PORT", 8000);
  await app.listen(port);
  console.log(`应用已启动: http://localhost:${port}`);
  console.log(`接口文档: http://localhost:${port}/api-docs`);
}

bootstrap();