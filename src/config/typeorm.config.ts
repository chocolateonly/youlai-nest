import { registerAs } from "@nestjs/config";

// TypeORM 数据源配置
//
// 说明：
// - 仅负责 MySQL 连接参数，不包含业务开关
// - 所有参数都从环境变量读取，未配置时使用安全的本地默认值
// - `synchronize` 在生产环境必须为 false，避免自动改表结构

export default registerAs("typeorm", () => ({
  // 数据库类型，目前只支持 mysql
  type: "mysql",

  // 数据库主机
  host: process.env.MYSQL_HOST || "localhost",

  // 数据库端口
  port: Number(process.env.MYSQL_PORT) || 3306,

  // 数据库账号
  username: process.env.MYSQL_USER || "root",

  // 数据库密码
  password: process.env.MYSQL_PASSWORD || "123456",

  // 数据库名称，建议与 Java 版保持一致：youlai_admin
  database: process.env.MYSQL_DB || "youlai_admin",

  // 自动加载通过 TypeOrmModule.forFeature 注册的实体
  autoLoadEntities: true,

  // 禁止自动同步实体到数据库结构（生产环境必须为 false）
  synchronize: process.env.MYSQL_SYNCHRONIZE === "true" ? true : false,

  // 输出 SQL 日志，开发环境建议开启，生产可通过环境变量关闭
  logging: process.env.MYSQL_LOGGING === "false" ? false : true,
  
  // 启用BigInt支持，将bigint作为字符串处理以避免精度丢失
  supportBigNumbers: true,
  bigNumberStrings: true,
  
  // 指定使用的连接器包
  connectorPackage: "mysql2"
}));
