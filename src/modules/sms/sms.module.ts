import { Module } from '@nestjs/common';
import { SmsService } from './sms.service';
import { AdvertController } from './advert.controller';

@Module({
  controllers: [AdvertController],
  providers: [SmsService],
  exports: [SmsService],
})
export class SmsModule {}