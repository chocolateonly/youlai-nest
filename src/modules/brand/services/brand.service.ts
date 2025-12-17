import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In, Like } from "typeorm";
import { Brand } from "../entities/brand.entity";

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>
  ) {}

  async getBrandPage(pageNum: number, pageSize: number, keywords?: string) {
    const queryBuilder = this.brandRepository.createQueryBuilder("brand");

    if (keywords) {
      queryBuilder.where("brand.name LIKE :keywords", {
        keywords: `%${keywords}%`,
      });
    }

    queryBuilder.orderBy("brand.sort", "ASC");
    
    const [list, total] = await queryBuilder
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total };
  }

  async getBrandList() {
    const queryBuilder = this.brandRepository.createQueryBuilder("brand");
    queryBuilder.orderBy("brand.sort", "ASC");
    const result = await queryBuilder.getMany();
    console.log('Brand list result:', result); // 添加日志以便调试
    return result;
  }

  async getBrandDetail(id: number) {
    return await this.brandRepository.findOne({
      where: { id }
    });
  }

  async createBrand(brandData: any) {
    const brand = this.brandRepository.create({
      ...brandData,
      createTime: new Date(),
      updateTime: new Date()
    });

    return await this.brandRepository.save(brand);
  }

  async updateBrand(id: number, brandData: any) {
    await this.brandRepository.update(id, {
      ...brandData,
      updateTime: new Date()
    });

    return await this.brandRepository.findOne({ where: { id } });
  }

  async deleteBrand(ids: string) {
    const idArray = ids.split(",").map(id => parseInt(id, 10));
    await this.brandRepository.update(
      { id: In(idArray) }, 
      { updateTime: new Date() }
    );
    
    return true;
  }
}