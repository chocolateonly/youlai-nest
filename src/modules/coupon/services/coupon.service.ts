import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like, In } from "typeorm";
import { Coupon } from "../entities/coupon.entity";

@Injectable()
export class CouponService {
  constructor(
    @InjectRepository(Coupon)
    private readonly couponRepository: Repository<Coupon>
  ) {}

  async getCouponPage(pageNum: number, pageSize: number, keywords?: string) {
    const queryBuilder = this.couponRepository.createQueryBuilder("coupon");
    queryBuilder.where("coupon.deleted = :deleted", { deleted: 0 });

    if (keywords) {
      queryBuilder.andWhere("coupon.name LIKE :keywords", {
        keywords: `%${keywords}%`,
      });
    }

    queryBuilder.orderBy("coupon.createTime", "DESC");
    
    const [list, total] = await queryBuilder
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total };
  }

  async getCouponById(id: number) {
    return await this.couponRepository.findOne({
      where: { id, deleted: 0 }
    });
  }

  async createCoupon(couponData: any) {
    const coupon = this.couponRepository.create({
      ...couponData,
      createTime: new Date(),
      updateTime: new Date()
    });

    return await this.couponRepository.save(coupon);
  }

  async updateCoupon(id: number, couponData: any) {
    await this.couponRepository.update(id, {
      ...couponData,
      updateTime: new Date()
    });

    return await this.couponRepository.findOne({ where: { id } });
  }

  async deleteCoupons(ids: string) {
    const idArray = ids.split(",").map(id => parseInt(id, 10));
    
    await this.couponRepository.update(
      { id: In(idArray) }, 
      { deleted: 1, updateTime: new Date() }
    );
    
    return true;
  }
}