import { Body, Controller, Headers, Get, Post, Query, UploadedFile, UseInterceptors, Req, Delete } from "@nestjs/common";
import { OssService } from "./oss.service";
import { ApiTags, ApiConsumes, ApiBody } from "@nestjs/swagger";
import { Public } from "../../common/decorators/public.decorator";
import { FileInterceptor } from "@nestjs/platform-express";
import { FileUploadDto } from "./dto/file-upload.dto";

@ApiTags("oss模块")
@Controller("oss")
export class OssController {
  constructor(private oss: OssService) {}

  @Get("signature")
  getOssSignature() {
    return this.oss.getSignature();
  }
  
  @Get("staticsignature")
  getstaticOssSignature() {
    return this.oss.getstaticSignature();
  }
  
  @Get("download")
  @Public()
  async downloadPrivateFile(@Query("key") key: string) {
    const signedUrl = await this.oss.generateSignedUrl(key);
    return { url: signedUrl }; // 重定向到签名URL
  }

  @Get("getFileAsBlob")
  async getFileAsBlob(@Query("key") key: string) {
    const data = await this.oss.getFileAsBlob(key);
    return data;
  }

  @Post("result")
  @Public()
  getResult(@Headers("x-oss-pub-key-url") xOssPubKeyUrl: string, @Body() file: any) {
    return this.oss.getResult(xOssPubKeyUrl, file);
  }
  
  @Post("ORC")
  // @Public()
  async REDOR(@Body() Body: any) {
    const { url, type } = Body;
    return await this.oss.ORC(url, type);
  }

  @Post("upload")
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "文件上传",
    type: FileUploadDto,
  })
  @UseInterceptors(FileInterceptor("file"))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const result = await this.oss.uploadFile(file);
    return result.data;
  }


}