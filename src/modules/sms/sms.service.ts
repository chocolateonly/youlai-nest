import { Injectable } from '@nestjs/common';

export interface BannerVO {
  id: number;
  title: string;
  url: string;
  redirectUrl: string;
  sort: number;
}

@Injectable()
export class SmsService {
  getBannerList(): BannerVO[] {
    // 返回一些示例数据，您可以根据实际需求修改
    return [
      {
        id: 1,
        title: 'banner1',
        url: 'https://oss.youlai.tech/default/2022/07/17/91765310d3d845999a8a55600ad9ccb3.png',
        redirectUrl: '',
        sort: 1,
      },
      {
        id: 2,
        title: 'banner2',
        url: 'https://oss.youlai.tech/default/2022/07/17/34f2b48e346a4726bbe5352a18d493fc.jpg',
        redirectUrl: '',
        sort: 2,
      },
      {
        id: 3,
        title: 'banner3',
        url: 'https://oss.youlai.tech/default/14d9b8fb471a43429334080124a9c65d.png',
        redirectUrl: '',
        sort: 3,
      },
    ];
  }
}