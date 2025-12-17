import { Injectable, Inject, HttpException, HttpStatus } from "@nestjs/common";

import * as Client from "ali-oss";
import * as dayjs from "dayjs";
import { ConfigType } from "@nestjs/config";
import ossConfig from "../../config/oss.config";
import OSS from "ali-oss";
import * as Minio from "minio";
import * as $OpenApi from "@alicloud/openapi-client";
import ocr_api20210707, * as $ocr_api20210707 from "@alicloud/ocr-api20210707";
import Util, * as $Util from "@alicloud/tea-util";
import { v4 as uuidv4 } from "uuid";
import { extname } from "path";
import { createWriteStream, existsSync, mkdirSync, unlinkSync } from "fs";
import { join } from "path";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class OssService {
  /** 当前 OSS 类型：aliyun | minio | local */
  private readonly ossType: "aliyun" | "minio" | "local";

  /** 阿里云 OSS 客户端及配置（当 ossType=aliyun 时启用） */
  private aliClient: any;
  private aliConfig: Record<string, any>;
  private staticClient: any;
  private staticConfig: Record<string, any>;

  /** MinIO 客户端及配置（当 ossType=minio 时启用） */
  private minioClient: Minio.Client | null = null;
  private minioBucket: string | null = null;
  private minioConfig: Record<string, any> = {};

  // OCR 身份证识别（阿里云）
  private ORCClient: ocr_api20210707 | null = null;
  private OCRConfig: Record<string, any> = {};

  constructor(
    @Inject(ossConfig.KEY)
    private readonly ossConf: ConfigType<typeof ossConfig>,
    private readonly configService: ConfigService
  ) {
    this.ossType = ossConf.type;

    // 阿里云 OSS 初始化
    if (this.ossType === "aliyun") {
      const ali = ossConf.aliyun;

      // 检查endpoint是否符合规范
      const endpoint = ali.endpoint || "oss-cn-hangzhou.aliyuncs.com";
      if (!endpoint.match(/^oss-cn-[a-z0-9-]+\.aliyuncs\.com$/)) {
        console.warn(`Warning: The endpoint "${endpoint}" may not conform to the specifications`);
      }

      this.aliConfig = {
        region: endpoint,
        accessKeyId: ali.accessKeyId || "your-access-key-id",
        accessKeySecret: ali.accessKeySecret || "your-access-key-secret",
        bucket: ali.bucketName || "default",
        callbackUrl: "http://localhost:3000/oss/result",
      };
      
      // 只有在配置了必要参数时才初始化客户端
      if (this.aliConfig.accessKeyId !== "your-access-key-id" && 
          this.aliConfig.accessKeySecret !== "your-access-key-secret") {
        try {
          this.aliClient = new Client(<OSS.Options>this.aliConfig);
        } catch (error) {
          console.error("Failed to initialize Aliyun OSS client:", error.message);
        }
      }

      this.staticConfig = {
        region: endpoint,
        accessKeyId: ali.accessKeyId || "your-access-key-id",
        accessKeySecret: ali.accessKeySecret || "your-access-key-secret",
        bucket: "staticolgstorage",
        callbackUrl: "http://localhost:3000/oss/result",
      };
      
      // 只有在配置了必要参数时才初始化静态客户端
      if (this.staticConfig.accessKeyId !== "your-access-key-id" && 
          this.staticConfig.accessKeySecret !== "your-access-key-secret") {
        try {
          this.staticClient = new Client(<OSS.Options>this.staticConfig);
        } catch (error) {
          console.error("Failed to initialize Aliyun Static OSS client:", error.message);
        }
      }

      this.OCRConfig = new $OpenApi.Config({
        accessKeyId: ali.accessKeyId || "your-access-key-id",
        accessKeySecret: ali.accessKeySecret || "your-access-key-secret",
      });
      this.OCRConfig.endpoint = endpoint;
      
      // 只有在配置了必要参数时才初始化OCR客户端
      if (this.OCRConfig.accessKeyId !== "your-access-key-id" && 
          this.OCRConfig.accessKeySecret !== "your-access-key-secret") {
        try {
          this.ORCClient = new ocr_api20210707(<any>this.OCRConfig);
        } catch (error) {
          console.error("Failed to initialize OCR client:", error.message);
        }
      }
    }

    // MinIO 初始化
    if (this.ossType === "minio") {
      const minio = ossConf.minio;

      // 解析 endpoint
      const url = new URL(minio.endpoint || "http://localhost:9000");
      const endPoint = url.hostname;
      const port = Number(url.port) || (url.protocol === "https:" ? 443 : 9000);
      const useSSL = url.protocol === "https:";

      this.minioConfig = {
        endPoint,
        port,
        useSSL,
        accessKey: minio.accessKey || "minioadmin",
        secretKey: minio.secretKey || "minioadmin",
      };

      this.minioClient = new Minio.Client(this.minioConfig as any);
      this.minioBucket = minio.bucketName || "youlai";
    }
  }

  //  定义两个存储桶连接
  //  想清楚
  async getSignature() {
    // 阿里云 OSS：保持原有签名行为
    if (this.ossType === "aliyun" && this.aliClient) {
      const date = new Date();
      date.setDate(date.getDate() + 1);

      const policy = {
        expiration: date.toISOString(),
        conditions: [["content-length-range", 0, 10485760000]],
      };

      const formData = await this.aliClient.calculatePostSignature(policy);
      const location = await this.aliClient.getBucketLocation(this.aliConfig.bucket);
      const host = `https://${this.aliConfig.bucket}.${location.location}.aliyuncs.com`;

      const callback = {
        callbackUrl: this.aliConfig.callbackUrl,
        callbackBody:
          "filename=${object}&size=${size}&mimeType=${mimeType}&height=${imageInfo.height}&width=${imageInfo.width}",
        callbackBodyType: "application/x-www-form-urlencoded",
      };

      return {
        expire: dayjs().add(1, "days").unix().toString(),
        policy: formData.policy,
        signature: formData.Signature,
        accessId: formData.OSSAccessKeyId,
        host,
        dir: this.aliConfig.dir,
        callback: Buffer.from(JSON.stringify(callback)).toString("base64"),
      };
    }

    // MinIO：返回预签名上传 URL（PUT），前端直接向该 URL 上传文件
    if (this.ossType === "minio" && this.minioClient && this.minioBucket) {
      const objectPrefix = `uploads/${dayjs().format("YYYY/MM/DD")}/`;
      const objectName = `${objectPrefix}`; // 前端需要自行替换为具体文件名

      // 预签名 URL 有效期（秒）
      const expires = 24 * 60 * 60;
      const uploadUrl = await this.minioClient.presignedPutObject(
        this.minioBucket,
        objectName,
        expires
      );

      return {
        type: "minio",
        bucket: this.minioBucket,
        objectPrefix,
        uploadUrl,
        expires,
      };
    }

    // 其他类型（local）暂不提供前端直传签名
    return {
      type: this.ossType,
      message: "current OSS type does not support direct upload signature",
    };
  }

  async getstaticSignature() {
    // 阿里云 OSS 静态签名
    if (this.ossType === "aliyun" && this.staticClient) {
      const date = new Date();
      // 时长加 1 天，作为签名的有限期
      date.setDate(date.getDate() + 1);

      const policy = {
        // 设置签名的有效期，格式为Unix时间戳
        expiration: date.toISOString(),
        conditions: [
          ["content-length-range", 0, 10485760000], // 设置上传文件的大小限制
        ],
      };

      // 生成签名，策略等信息
      const formData = await this.staticClient.calculatePostSignature(policy);

      // bucket域名，客户端将向此地址发送请求
      const location = await this.staticClient.getBucketLocation("staticolgstorage");
      const host = `https://${this.staticConfig.bucket}.${location.location}.aliyuncs.com`;

      // 上传回调。
      const callback = {
        // 设置回调请求的服务器地址
        callbackUrl: this.staticConfig.callbackUrl,
        // 设置回调的内容，${object} 等占位符会由 OSS 进行填充
        // ${object}表示文件的存储路径，${mimeType}表示资源类型，对于图片类型的文件，可以通过${imageInfo.height}等去设置宽高信息
        callbackBody:
          "filename=${object}&size=${size}&mimeType=${mimeType}&height=${imageInfo.height}&width=${imageInfo.width}",
        // 设置回调的内容类型，也支持 application/json
        callbackBodyType: "application/x-www-form-urlencoded",
      };

      // 响应给客户端的签名和策略等信息
      return {
        expire: dayjs().add(1, "days").unix().toString(),
        policy: formData.policy,
        signature: formData.Signature,
        accessId: formData.OSSAccessKeyId,
        host,
        dir: this.staticConfig.dir,
        // 传给客户端的回调参数，需要通过Buffer.from 对 JSON 进行 Base64 编码
        callback: Buffer.from(JSON.stringify(callback)).toString("base64"),
      };
    }

    // 其他类型暂不提供静态签名
    return {
      type: this.ossType,
      message: "current OSS type does not support static upload signature",
    };
  }

  async generateSignedUrl(key: string): Promise<string> {
    const expire = Math.floor(Date.now() / 1000) + 3600; // 有效期为1小时

    // 阿里云 OSS
    if (this.ossType === "aliyun" && this.aliClient) {
      const downloadUrl = this.aliClient.signatureUrl(key, {
        expires: expire,
      });
      return downloadUrl;
    }

    // MinIO
    if (this.ossType === "minio" && this.minioClient && this.minioBucket) {
      const url = await this.minioClient.presignedGetObject(this.minioBucket, key, 3600);
      return url;
    }

    // local 或未配置
    throw new Error("generateSignedUrl is not supported for current OSS type");
  }

  async getFileAsBlob(key: string): Promise<Buffer> {
    try {
      // 阿里云 OSS
      if (this.ossType === "aliyun" && this.aliClient) {
        const result = await this.aliClient.get(key);
        const buffer = Buffer.from(result.content, "base64");
        return buffer;
      }

      // MinIO
      if (this.ossType === "minio" && this.minioClient && this.minioBucket) {
        const stream = await this.minioClient.getObject(this.minioBucket, key);
        const chunks: Buffer[] = [];
        for await (const chunk of stream) {
          chunks.push(Buffer.from(chunk));
        }
        return Buffer.concat(chunks);
      }

      throw new Error("getFileAsBlob is not supported for current OSS type");
    } catch (error) {
      throw new Error(`Error getting file: ${error.message}`);
    }
  }

  async getResult(xOssPubKeyUrl: string, file: any) {
    // 通过 Base64 解码公钥地址
    const pubKeyAddr = Buffer.from(xOssPubKeyUrl, "base64").toString("ascii");

    //  判断请求头中的 x-oss-pub-key-url 是否来源于OSS服务器
    if (!pubKeyAddr.startsWith("https://gosspublic.alicdn.com/")) {
      // 如果不是来源于OSS服务器，则返回 “verify not ok”，表明回调失败
      return {
        status: "verify not ok",
      };
    }
    // 如果 x-oss-pub-key-url 来源于OSS服务器，则返回“Ok”和文件信息，表明回调成功
    return {
      status: "Ok",
      file,
    };
  }

  async ORC(url: string, type: string) {
    // 请确保代码运行环境设置了环境变量 ALIBABA_CLOUD_ACCESS_KEY_ID 和 ALIBABA_CLOUD_ACCESS_KEY_SECRET。
    // 工程代码泄露可能会导致 AccessKey 泄露，并威胁账号下所有资源的安全性。以下代码示例使用环境变量获取 AccessKey 的方式进行调用，仅供参考，建议使用更安全的 STS 方式，更多鉴权访问方式请参见：https://help.aliyun.com/document_detail/378664.html
    // let client = this.ORCClient();
    // 需要安装额外的依赖库，直接点击下载完整工程即可看到所有依赖。
    // const bodyStream = Stream.readFromFilePath('<your-file-path>');
    const recognizeIdcardRequest = new $ocr_api20210707.RecognizeAllTextRequest({
      // body: bodyStream,
      // outputFigure: true,
      // outputQualityInfo: true,
      url: url,
      type,
      // 'https://lgstorage.oss-cn-qingdao.aliyuncs.com/apartment/houseType/712f9305-651d-4b01-ba57-d26d719960e0323488274767.jpeg?OSSAccessKeyId=LTAI5tR4nrrdyY274G3cnx8V&Expires=3407512152&Signature=jGHaW5duhNbW6i93TfRg4TyeOsA%3D',
    });
    const runtime = new $Util.RuntimeOptions({});
    try {
      // 仅在阿里云 OSS / OCR 可用
      if (!this.ORCClient) {
        return {
          data: JSON.stringify({
            code: 400,
            message: "OCR is only supported when OSS_TYPE=aliyun",
          }),
        };
      }

      const res = await this.ORCClient.recognizeAllTextWithOptions(recognizeIdcardRequest, runtime);

      return res?.body?.data;
    } catch (error) {
      // 错误 message
      Util.assertAsString(error.message);
      if (error.message.indexOf("illegalImageContent") !== -1) {
        return {
          data: JSON.stringify({
            code: 400,
            message: "非法图像内容,请上传正确图片",
          }),
        };
      }
    }
  }

  // 上传文件到本地存储
  async uploadFileToLocal(file: Express.Multer.File): Promise<{ name: string; url: string }> {
    // 确保 uploads 目录存在
    const uploadDir = "./uploads";
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }

    // 生成唯一文件名
    const fileExtName = extname(file.originalname);
    const filename = `${uuidv4()}${fileExtName}`;

    // 写入文件
    const filePath = join(uploadDir, filename);
    const writeStream = createWriteStream(filePath);
    writeStream.write(file.buffer);
    writeStream.end();

    // 从配置服务获取服务器地址和端口
    const serverHost = this.configService.get<string>('SERVER_HOST', 'http://localhost');
    const serverPort = this.configService.get<number>('SERVER_PORT', 3000);
    const serverUrl = serverPort === 80 || serverPort === 443 
      ? serverHost 
      : `${serverHost}:${serverPort}`;

    return {
      name: filename,
      url: `${serverUrl}/uploads/${filename}`,
    };
  }

  // 上传文件到 MinIO
  async uploadFileToMinio(file: Express.Multer.File): Promise<{ name: string; url: string }> {
    if (!this.minioClient || !this.minioBucket) {
      throw new HttpException("MinIO 未正确配置", HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 生成文件名
    const fileExtName = extname(file.originalname);
    const filename = `${uuidv4()}${fileExtName}`;

    // 上传到 MinIO
    await this.minioClient.putObject(
      this.minioBucket,
      filename,
      file.buffer,
      file.size,
      { "Content-Type": file.mimetype }
    );

    // 生成访问 URL
    const url = await this.minioClient.presignedGetObject(this.minioBucket, filename, 24 * 60 * 60); // 24小时有效

    return {
      name: filename,
      url,
    };
  }

  // 上传文件到阿里云 OSS
  async uploadFileToOss(file: Express.Multer.File): Promise<{ name: string; url: string }> {
    if (!this.aliClient) {
      throw new HttpException("阿里云 OSS 未正确配置", HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // 生成文件名
    const fileExtName = extname(file.originalname);
    const filename = `${uuidv4()}${fileExtName}`;

    // 上传到阿里云 OSS
    await this.aliClient.put(filename, file.buffer);

    // 生成访问 URL
    const url = this.aliClient.signatureUrl(filename, { expires: 3600 }); // 1小时有效

    return {
      name: filename,
      url,
    };
  }

  // 通用文件上传方法
  async uploadFile(file: Express.Multer.File) {
    if (!file) {
      throw new HttpException("文件上传失败", HttpStatus.BAD_REQUEST);
    }

    let fileInfo: { name: string; url: string };

    switch (this.ossType) {
      case "local":
        fileInfo = await this.uploadFileToLocal(file);
        break;
      case "minio":
        fileInfo = await this.uploadFileToMinio(file);
        break;
      case "aliyun":
        if (this.aliClient) {
          fileInfo = await this.uploadFileToOss(file);
        } else {
          // 如果阿里云未正确配置，则回退到本地存储
          fileInfo = await this.uploadFileToLocal(file);
        }
        break;
      default:
        throw new HttpException(`不支持的存储类型: ${this.ossType}`, HttpStatus.BAD_REQUEST);
    }

    return {
      code: "00000",
      data: fileInfo,
      msg: "一切ok",
    };
  }

  // 删除本地文件
  async deleteLocalFile(filePath: string): Promise<boolean> {
    try {
      // 从 URL 中提取文件名
      const filename = filePath.split('/').pop();
      const fullPath = join("./uploads", filename);
      
      if (existsSync(fullPath)) {
        unlinkSync(fullPath);
        return true;
      }
      return false;
    } catch (error) {
      throw new HttpException(`删除文件失败: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 删除 MinIO 文件
  async deleteMinioFile(filePath: string): Promise<boolean> {
    if (!this.minioClient || !this.minioBucket) {
      throw new HttpException("MinIO 未正确配置", HttpStatus.INTERNAL_SERVER_ERROR);
    }

    try {
      // 从 URL 中提取文件名
      const urlObj = new URL(filePath);
      const pathname = urlObj.pathname;
      const filename = pathname.split('/').pop();

      await this.minioClient.removeObject(this.minioBucket, filename);
      return true;
    } catch (error) {
      throw new HttpException(`删除文件失败: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 删除阿里云 OSS 文件
  async deleteOssFile(filePath: string): Promise<boolean> {
    if (!this.aliClient) {
      throw new HttpException("阿里云 OSS 未正确配置", HttpStatus.INTERNAL_SERVER_ERROR);
    }

    try {
      // 从 URL 中提取文件名
      const urlObj = new URL(filePath);
      const pathname = urlObj.pathname;
      const filename = pathname.startsWith('/') ? pathname.substring(1) : pathname;

      await this.aliClient.delete(filename);
      return true;
    } catch (error) {
      throw new HttpException(`删除文件失败: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 通用文件删除方法
  async deleteFile(filePath: string) {
    if (!filePath) {
      throw new HttpException("文件路径不能为空", HttpStatus.BAD_REQUEST);
    }

    let result: boolean;

    switch (this.ossType) {
      case "local":
        result = await this.deleteLocalFile(filePath);
        break;
      case "minio":
        result = await this.deleteMinioFile(filePath);
        break;
      case "aliyun":
        if (this.aliClient) {
          result = await this.deleteOssFile(filePath);
        } else {
          // 如果阿里云未正确配置，则尝试删除本地文件
          result = await this.deleteLocalFile(filePath);
        }
        break;
      default:
        throw new HttpException(`不支持的存储类型: ${this.ossType}`, HttpStatus.BAD_REQUEST);
    }

    return {
      code: "00000",
      data: result,
      msg: result ? "文件删除成功" : "文件删除失败",
    };
  }
}