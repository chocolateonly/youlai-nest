import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SmsService, BannerVO } from './sms.service';

@ApiTags('App-营销广告')
@Controller('/mall-sms/app-api/v1/adverts')
export class AdvertController {
  constructor(private readonly smsService: SmsService) {}

  @ApiOperation({ summary: 'APP首页广告横幅列表' })
  @Get('/banners')
  getBannerList(): BannerVO[] {
    return this.smsService.getBannerList();
  }
}