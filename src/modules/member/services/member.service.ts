import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like, In } from "typeorm";
import { Member } from "../entities/member.entity";
import { Address } from "../entities/address.entity";

@Injectable()
export class MemberService {
  constructor(
    @InjectRepository(Member)
    public readonly memberRepository: Repository<Member>,
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>
  ) {}

  async getMemberPage(pageNum: number, pageSize: number, nickName?: string) {
    const queryBuilder = this.memberRepository.createQueryBuilder("member");
    queryBuilder.where("member.deleted = :deleted", { deleted: 0 });

    if (nickName) {
      queryBuilder.andWhere("member.nickName LIKE :nickName", {
        nickName: `%${nickName}%`,
      });
    }

    queryBuilder.orderBy("member.createTime", "DESC");
    
    const [list, total] = await queryBuilder
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    // 为每个会员获取地址列表
    for (const member of list) {
      const addresses = await this.addressRepository.find({
        where: { memberId: member.id }
      });
      // 转换地址字段名以匹配前端期望的格式
      const transformedAddresses = addresses.map(address => ({
        id: address.id,
        memberId: address.memberId,
        name: address.consigneeName,
        mobile: address.consigneeMobile,
        province: address.province,
        city: address.city,
        area: address.area,
        address: address.detailAddress,
        zipCode: address.zipCode,
        defaulted: address.defaulted
      }));
      member["addressList"] = transformedAddresses;
    }

    // 转换数据结构以确保地址列表能正确返回
    const transformedList = list.map(member => {
      return {
        ...member,
        addressList: member["addressList"] || []
      };
    });

    return { list: transformedList, total };
  }

  async getMemberById(id: number) {
    const member = await this.memberRepository.findOne({
      where: { id, deleted: 0 }
    });

    if (member) {
      const addresses = await this.addressRepository.find({
        where: { memberId: id }
      });
      // 转换地址字段名以匹配前端期望的格式
      const transformedAddresses = addresses.map(address => ({
        id: address.id,
        memberId: address.memberId,
        name: address.consigneeName,
        mobile: address.consigneeMobile,
        province: address.province,
        city: address.city,
        area: address.area,
        address: address.detailAddress,
        zipCode: address.zipCode,
        defaulted: address.defaulted
      }));
      member["addressList"] = transformedAddresses;
      
      // 确保返回的member对象包含addressList字段
      return {
        ...member,
        addressList: member["addressList"] || []
      };
    }

    return member;
  }

  async createMember(memberData: any) {
    const member = this.memberRepository.create({
      ...memberData,
      createTime: new Date(),
      updateTime: new Date()
    });

    return await this.memberRepository.save(member);
  }

  async updateMember(id: number, memberData: any) {
    await this.memberRepository.update(id, {
      ...memberData,
      updateTime: new Date()
    });

    return await this.memberRepository.findOne({ where: { id } });
  }
  
  // 根据openid查找会员
  async getMemberByOpenId(openid: string) {
    return await this.memberRepository.findOne({ 
      where: { openid } 
    });
  }
  
  // 根据手机号查找会员
  async getMemberByMobile(mobile: string) {
    return await this.memberRepository.findOne({ 
      where: { mobile } 
    });
  }
  
  // 获取会员地址列表
  async getAddressList(memberId: number) {
    return await this.addressRepository.find({
      where: { memberId }
    });
  }
  
  // 获取地址详情
  async getAddressDetail(id: number, memberId: number) {
    return await this.addressRepository.findOne({
      where: { id, memberId }
    });
  }
  
  // 创建地址
  async createAddress(addressData: any) {
    const address = this.addressRepository.create({
      ...addressData,
      createTime: new Date(),
      updateTime: new Date()
    });
    
    return await this.addressRepository.save(address);
  }
  
  // 更新地址
  async updateAddress(id: number, addressData: any, memberId: number) {
    // 确保只能更新自己的地址
    const address = await this.addressRepository.findOne({
      where: { id, memberId }
    });
    
    if (!address) {
      throw new Error("地址不存在或无权操作");
    }
    
    await this.addressRepository.update(id, {
      ...addressData,
      updateTime: new Date()
    });
    
    return await this.addressRepository.findOne({ 
      where: { id } 
    });
  }
  
  // 删除地址
  async deleteAddress(id: number, memberId: number) {
    // 确保只能删除自己的地址
    const address = await this.addressRepository.findOne({
      where: { id, memberId }
    });
    
    if (!address) {
      throw new Error("地址不存在或无权操作");
    }
    
    return await this.addressRepository.delete(id);
  }
  
  // 获取默认地址
  async getDefaultAddress(memberId: number) {
    return await this.addressRepository.findOne({
      where: { memberId, defaulted: 1 }
    });
  }
}
