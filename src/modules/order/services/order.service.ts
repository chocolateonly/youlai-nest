import { Injectable, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like, In } from "typeorm";
import { Order } from "../entities/order.entity";
import { OrderItem } from "../entities/order-item.entity";
import { ProductService } from "../../product/product.service";
import { MemberService } from "../../member/services/member.service";

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly productService: ProductService,
    private readonly memberService: MemberService
  ) {}

  async getOrderPage(pageNum: number, pageSize: number, memberId: number, status?: number) {
    const queryBuilder = this.orderRepository.createQueryBuilder("order");
    queryBuilder.where("order.deleted = :deleted", { deleted: 0 });
    queryBuilder.andWhere("order.member_id = :memberId", { memberId });
    
    // 如果提供了状态参数，则添加状态筛选条件
    if (status !== undefined && status !== null && status !== 0) {
      queryBuilder.andWhere("order.status = :status", { status });
    }
    
    queryBuilder.orderBy("order.create_time", "DESC");
    
    const [list, total] = await queryBuilder
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    // 为每个订单获取订单项列表
    for (const order of list) {
      const orderItems = await this.orderItemRepository.find({
        where: { orderId: order.id, deleted: 0 }
      });
      order["orderItems"] = orderItems;
    }

    return { list, total };
  }

  /**
   * 管理端订单分页列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @param filters 过滤条件
   */
  async getAdminOrderPage(pageNum: number, pageSize: number, filters: { 
    orderSn?: string, 
    status?: number, 
    memberId?: number,
    source?: number
  }) {
    const queryBuilder = this.orderRepository.createQueryBuilder("order");
    queryBuilder.where("order.deleted = :deleted", { deleted: 0 });
    
    // 订单编号筛选
    if (filters.orderSn) {
      queryBuilder.andWhere("order.orderSn LIKE :orderSn", { orderSn: `%${filters.orderSn}%` });
    }
    
    // 订单状态筛选
    if (filters.status !== undefined && filters.status !== null) {
      queryBuilder.andWhere("order.status = :status", { status: filters.status });
    }
    
    // 会员ID筛选
    if (filters.memberId !== undefined && filters.memberId !== null) {
      queryBuilder.andWhere("order.memberId = :memberId", { memberId: filters.memberId });
    }
    
    // 订单来源筛选
    if (filters.source !== undefined && filters.source !== null) {
      queryBuilder.andWhere("order.sourceType = :source", { source: filters.source });
    }
    
    queryBuilder.orderBy("order.createTime", "DESC");
    
    const [list, total] = await queryBuilder
      .skip((pageNum - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    // 为每个订单获取订单项列表并补充SKU详细信息
    for (const order of list) {
      const orderItems = await this.orderItemRepository.find({
        where: { orderId: order.id, deleted: 0 }
      });
      
      // 补充订单项中的SKU详细信息（如skuSn等）
      const updatedOrderItems = [];
      for (const item of orderItems) {
        // 从productService获取SKU详细信息
        const skuDetail = await this.productService.getProductDetailBySkuId(item.skuId);
        updatedOrderItems.push({
          ...item,
          skuSn: skuDetail?.sku.skuSn || item.skuSn || '',
          spuName: skuDetail?.spu.name || item.spuName || '',
          skuName: skuDetail?.sku.name || item.skuName || '',
          picUrl: skuDetail?.sku.picUrl || item.picUrl || ''
        });
      }
      order["orderItems"] = updatedOrderItems;
    }

    // 转换数据结构以匹配前端期望的格式
    const transformedList = list.map(order => {
      return {
        id: order.id,
        orderSn: order.orderSn,
        memberId: order.memberId,
        sourceType: order.sourceType,  // 订单来源(1-APP 2-网页)
        status: order.orderStatus,     // 订单状态
        totalAmount: order.totalAmount,
        payAmount: order.paymentAmount,
        payType: order.paymentMethod,  // 支付方式(1-支付宝 2-微信 3-银行卡)
        paymentAmount: order.paymentAmount,
        paymentMethod: order.paymentMethod,
        createTime: order.createTime,
        orderItems: order["orderItems"]?.map(item => ({
          id: item.id,
          orderId: item.orderId,
          skuId: item.skuId,
          skuSn: item.skuSn,
          spuName: item.spuName,
          skuName: item.skuName,
          picUrl: item.picUrl,
          price: item.price,
          quantity: item.quantity,
          count: item.quantity,  // 兼容前端的不同字段名
          totalAmount: item.totalAmount
        })) || []
      };
    });

    return { list: transformedList, total };
  }

  async getOrderById(orderId: string, memberId: number) {
    const whereCondition: any = { id: orderId, deleted: 0 };
    if (memberId) {
      whereCondition.memberId = memberId;
    }
    
    const order = await this.orderRepository.findOne({
      where: whereCondition
    });

    if (order) {
      const orderItems = await this.orderItemRepository.find({
        where: { orderId: orderId, deleted: 0 }
      });
      order["orderItems"] = orderItems;
      
      // 补充订单项中的SKU详细信息（如skuSn等）
      const updatedOrderItems = [];
      for (const item of order["orderItems"]) {
        // 从productService获取SKU详细信息
        const skuDetail = await this.productService.getProductDetailBySkuId(item.skuId);
        updatedOrderItems.push({
          ...item,
          skuSn: skuDetail?.sku.skuSn || item.skuSn || '',
          spuName: skuDetail?.spu.name || item.spuName || '',
          skuName: skuDetail?.sku.name || item.skuName || '',
          picUrl: skuDetail?.sku.picUrl || item.picUrl || ''
        });
      }
      
      // 转换数据结构以匹配前端期望的格式
      return {
        id: order.id,
        orderSn: order.orderSn,
        memberId: order.memberId,
        source: order.sourceType,  // 订单来源(1-APP 2-网页)
        status: order.orderStatus,     // 订单状态
        totalAmount: order.totalAmount,
        paymentAmount: order.paymentAmount,
        payAmount: order.paymentAmount,
        paymentMethod: order.paymentMethod,  // 支付方式(1-支付宝 2-微信 3-银行卡)
        payType: order.paymentMethod,
        createTime: order.createTime,
        orderItems: updatedOrderItems?.map(item => ({
          id: item.id,
          orderId: item.orderId,
          skuId: item.skuId,
          skuSn: item.skuSn,
          spuName: item.spuName,
          skuName: item.skuName,
          picUrl: item.picUrl,
          price: item.price,
          quantity: item.quantity,
          count: item.quantity,  // 兼容前端的不同字段名
          totalAmount: item.totalAmount
        })) || []
      };
    }

    return order;
  }

  /**
   * 订单确认
   * @param memberId 会员ID
   * @param items 商品列表 [{skuId, count}]
   */
  async confirmOrder(memberId: number, items: Array<{skuId: number, count: number}>) {
    // 存储订单项信息
    const orderItems = [];
    
    // 遍历商品列表，获取详细信息
    for (const item of items) {
      const skuId = item.skuId;
      const count = item.count || 1;
      
      // 获取SKU详细信息
      const productDetail = await this.productService.getProductDetailBySkuId(skuId);
      
      if (!productDetail) {
        throw new Error(`商品信息不存在: ${skuId}`);
      }
  
      // 构造订单商品项
      orderItems.push({
        skuId: productDetail.sku.id,
        skuSn: productDetail.sku.skuSn || '',
        skuName: productDetail.sku.name,
        price: productDetail.sku.price,
        quantity: count,
        picUrl: productDetail.sku.picUrl,
        stock: productDetail.sku.stock // 添加库存信息
      });
    }

    // 生成订单令牌
    const orderToken = Math.random().toString(36).substr(2, 9);

    // 获取用户地址列表
    const addresses = await this.memberService.getAddressList(memberId);

    return {
      orderToken,
      orderItems,
      addresses
    };
  }

  /**
   * 提交订单
   * @param memberId 会员ID
   * @param orderData 订单数据
   */
  async submitOrder(memberId: number, orderData: any) {
    // 生成唯一的订单号
    const orderSn = 'O' + new Date().getTime() + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    // 计算商品总数
    let totalQuantity = 0;
    if (orderData.orderItems && orderData.orderItems.length > 0) {
      totalQuantity = orderData.orderItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
    }
    
    // 创建订单，只包含数据库中存在的字段
    const order = this.orderRepository.create({
      memberId,
      orderSn,  // 添加唯一订单号
      totalQuantity,  // 添加商品总数
      totalAmount: orderData.totalAmount,
      freightAmount: orderData.freightAmount || 0,
      couponAmount: orderData.couponAmount || 0,
      paymentAmount: orderData.paymentAmount,
      sourceType: orderData.orderSource === 'APP' ? 1 : 2,
      orderStatus: 101, // 待付款
      remark: orderData.remark,
      createTime: new Date(),
      updateTime: new Date()
    });

    // 保存订单并获取正确的ID
    const savedOrder = await this.orderRepository.save(order);
    
    // 获取订单ID，确保转换为字符串以处理大整数
    const orderId = String(savedOrder.id);

    // 验证orderId是否有效
    if (!orderId) {
      throw new Error(`Invalid order ID: ${orderId}`);
    }

    // 创建订单项，确保只包含数据库中存在的字段
    if (orderData.orderItems && orderData.orderItems.length > 0) {
      const orderItems = orderData.orderItems.map(item => {
        // 过滤掉数据库中不存在的字段
        const filteredItem = {
          orderId: orderId,  // 使用已保存订单的ID作为外键，确保是字符串类型
          skuId: item.skuId,
          skuSn: item.skuSn || '',
          skuName: item.skuName,
          price: item.price,
          quantity: item.quantity,
          picUrl: item.picUrl,
          totalAmount: item.price * item.quantity,
          createTime: new Date(),
          updateTime: new Date()
        };
        
        // 如果存在spuName字段，则添加到filteredItem中
        if (item.spuName !== undefined) {
          filteredItem['spuName'] = item.spuName;
        }
        
        return this.orderItemRepository.create(filteredItem);
      });
      
      await this.orderItemRepository.save(orderItems);
    }

    return {
      id: orderId,
      orderSn: savedOrder.orderSn
    };
  }

  /**
   * 订单支付
   * @param orderSn 订单号
   * @param paymentData 支付数据
   * @param memberId 会员ID
   */
  async payOrder(orderSn: string, paymentData: any, memberId: number) {
    // 验证订单是否属于当前用户
    const order = await this.orderRepository.findOne({
      where: { orderSn: orderSn, memberId, deleted: 0 }
    });
    
    if (!order) {
      throw new UnauthorizedException('订单不存在或无权限访问');
    }
    
    // 处理支付方式映射
    const { paymentMethod, ...otherData } = paymentData;
    let paymentMethodValue = paymentMethod;
    
    // 如果支付方式是字符串，则进行映射转换
    if (typeof paymentMethod === 'string') {
      switch (paymentMethod.toUpperCase()) {
        case 'ALIPAY':
        case 'ALIPAY_APP':
          paymentMethodValue = 1; // 支付宝
          break;
        case 'WX_JSAPI':
        case 'WECHAT':
        case 'WEIXIN':
          paymentMethodValue = 2; // 微信
          break;
        case 'BANK':
        case 'BANK_CARD':
          paymentMethodValue = 3; // 银行卡
          break;
        default:
          paymentMethodValue = 0; // 未知支付方式
      }
    }
    
    await this.orderRepository.update({ orderSn: orderSn }, {
      ...otherData,
      paymentMethod: paymentMethodValue,
      orderStatus: 201, // 已付款
      updateTime: new Date()
    });

    return await this.orderRepository.findOne({ where: { orderSn: orderSn } });
  }

  /**
   * 取消订单
   * @param orderId 订单ID
   * @param memberId 会员ID
   */
  async cancelOrder(orderId: string, memberId: number) {
    // 验证订单是否属于当前用户
    const order = await this.orderRepository.findOne({
      where: { id: orderId, memberId, deleted: 0 }
    });
    
    if (!order) {
      throw new UnauthorizedException('订单不存在或无权限访问');
    }
    
    await this.orderRepository.update(orderId, {
      orderStatus: 102, // 用户取消
      updateTime: new Date()
    });

    return await this.orderRepository.findOne({ where: { id: orderId } });
  }

  /**
   * 订单发货
   * @param orderId 订单ID
   * @param deliveryCompany 快递公司
   * @param deliverySn 快递单号
   */
  async deliverOrder(orderId: string, deliveryCompany: string, deliverySn: string) {
    // 验证订单是否存在
    const order = await this.orderRepository.findOne({
      where: { id: orderId, deleted: 0 }
    });
    
    if (!order) {
      throw new Error('订单不存在');
    }
    
    // 更新订单状态为已发货
    await this.orderRepository.update(orderId, {
      orderStatus: 301, // 已发货
      deliveryTime: new Date(),
      updateTime: new Date()
    });
    
    // TODO: 这里应该还需要处理订单物流信息表，暂时只更新订单状态
    
    return await this.orderRepository.findOne({ where: { id: orderId } });
  }

  /**
   * 关闭订单
   * @param orderId 订单ID
   */
  async closeOrder(orderId: string) {
    // 验证订单是否存在
    const order = await this.orderRepository.findOne({
      where: { id: orderId, deleted: 0 }
    });
    
    if (!order) {
      throw new Error('订单不存在');
    }
    
    // 更新订单状态为已关闭
    await this.orderRepository.update(orderId, {
      orderStatus: 103, // 系统取消
      updateTime: new Date()
    });

    return await this.orderRepository.findOne({ where: { id: orderId } });
  }

  /**
   * 删除订单
   * @param orderId 订单ID
   * @param memberId 会员ID
   */
  async deleteOrder(orderId: string, memberId: number) {
    // 验证订单是否属于当前用户
    const order = await this.orderRepository.findOne({
      where: { id: orderId, memberId, deleted: 0 }
    });
    
    if (!order) {
      throw new UnauthorizedException('订单不存在或无权限访问');
    }
    
    await this.orderRepository.update(orderId, {
      deleted: 1,
      updateTime: new Date()
    });

    return true;
  }
}
