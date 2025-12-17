import { Controller, Post, Delete, Query, UploadedFile, UseInterceptors } from "@nestjs/common";
import { OssService } from "./oss.service";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller("/youlai-system/api/v1")
export class YoulaiSystemController {
  constructor(private oss: OssService) {}

  // 处理文件上传
  @Post("files")
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const result = await this.oss.uploadFile(file);
    return result.data;
  }

  // 处理文件删除
  @Delete("files")
  async deleteFile(@Query('filePath') filePath: string) {
    return await this.oss.deleteFile(filePath);
  }
}