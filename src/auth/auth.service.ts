import { HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";

import { JwtService } from "@nestjs/jwt";
import { v4 as uuidv4 } from "uuid";
import { UserService } from "../system/user/user.service";
import jwtConfig from "src/config/jwt.config";
import { ConfigType, ConfigService } from "@nestjs/config";
import { LoginResultDto } from "./dto/login-result.dto";
import { BusinessException } from "src/common/exceptions/business.exception";
import { ErrorCode } from "src/common/enums/error-code.enum";
import * as bcrypt from "bcrypt";
import { RedisCacheService } from "src/shared/cache/redis_cache.service";
import { MemberService } from "src/modules/member/services/member.service";
import { Member } from "src/modules/member/entities/member.entity";
import { ConfigService as SysConfigService } from "../system/config/config.service"; // 引入系统配置服务

/**
 * 认证服务
 */
@Injectable()
export class AuthService {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly config: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly memberService: MemberService,
    private readonly redisCacheService: RedisCacheService,
    private readonly configService: ConfigService,
    private readonly sysConfigService: SysConfigService // 注入系统配置服务
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    const user = await this.userService.findByUsername(username);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  /**
   * 微信小程序登录
   * @param code 微信登录凭证
   */
  async loginByWechat(code: string) {
    try {
      // 从系统配置中获取微信配置
      const wechatAppId = await this.sysConfigService.getConfigValue('wechat_appid');
      const wechatSecret = await this.sysConfigService.getConfigValue('wechat_secret');
      
      // 检查配置是否存在
      if (!wechatAppId || !wechatSecret) {
        throw new BusinessException("后台未配置微信小程序appid和secret，请联系管理员配置");
      }
      
      // 调用微信接口验证code并获取用户信息
      const wxResponse = await fetch(
        `https://api.weixin.qq.com/sns/jscode2session?appid=${wechatAppId}&secret=${wechatSecret}&js_code=${code}&grant_type=authorization_code`
      );
      
      const wxData = await wxResponse.json();
      
      if (wxData.errcode) {
        throw new BusinessException(`微信登录失败: ${wxData.errmsg}`);
      }
      
      const { openid, session_key } = wxData;
      
      // 查找或创建用户
      let member = await this.memberService.getMemberByOpenId(openid);
      
      if (!member) {
        // 创建新用户
        member = this.memberService.memberRepository.create({
          openid: openid,
          sessionKey: session_key,
          nickName: '微信用户',
          avatarUrl: '',
          gender: 0,
          status: 1,
          balance: 0,
          point: 0,
          deleted: 0,
          createTime: new Date(),
          updateTime: new Date()
        });
        
        member = await this.memberService.memberRepository.save(member);
      }
      
      // 生成JWT token
      const sessionType = this.configService.get<string>("SESSION_TYPE") || "jwt";
      
      if (sessionType === "jwt") {
        const memberId = member.id;
        
        // 从 Redis 读取用户安全版本号（不存在时默认为 0）
        const versionKey = `auth:member:security_version:${memberId}`;
        const currentVersionRaw = await this.redisCacheService.get<number>(versionKey);
        const securityVersion = currentVersionRaw ?? 0;
        
        const jti = uuidv4();
        
        const payload = {
          sub: memberId,
          memberId: memberId,
          username: member.openid,
          roles: ['MEMBER'],
          // 用户安全版本号：用于按用户维度失效历史 Token
          securityVersion,
          // 令牌唯一标识：用于黑名单
          jti,
        };
        
        const accessToken = await this.jwtService.signAsync(payload, {
          expiresIn: this.config.expiresIn,
        });
        
        return {
          accessToken,
          expiresIn: this.config.expiresIn,
          tokenType: "Bearer",
          userInfo: {
            id: member.id,
            nickName: member.nickName,
            avatarUrl: member.avatarUrl,
            mobile: member.mobile,
            balance: member.balance
          }
        };
      }
      
      // Redis session 模式（简化处理）
      const memberId = member.id;
      const accessToken = uuidv4();
      
      const accessTtl = this.config.expiresIn;
      
      const onlineMember = {
        memberId: memberId,
        username: member.openid,
        roles: ['MEMBER'],
      };
      
      // accessToken -> 用户信息
      await this.redisCacheService.set(`auth:token:access:${accessToken}`, onlineMember, accessTtl);
      // userId -> accessToken
      await this.redisCacheService.set(`auth:member:access:${memberId}`, accessToken, accessTtl);
      
      return {
        accessToken,
        expiresIn: accessTtl,
        tokenType: "Bearer",
        userInfo: {
          id: member.id,
          nickName: member.nickName,
          avatarUrl: member.avatarUrl,
          mobile: member.mobile,
          balance: member.balance
        }
      };
    } catch (error) {
      if (error instanceof BusinessException) {
        throw error;
      }
      throw new BusinessException("微信登录处理失败: " + error.message);
    }
  }

  /**
   * 手机号直接登录（无需验证码）
   * @param mobile 手机号
   */
  async loginByMobile(mobile: string) {
    // 查找或创建用户
    let member = await this.memberService.getMemberByMobile(mobile);
    
    if (!member) {
      // 创建新用户
      member = this.memberService.memberRepository.create({
        mobile: mobile,
        nickName: '用户' + mobile.slice(-4),
        gender: 0,
        status: 1,
        balance: 0,
        point: 0,
        deleted: 0,
        createTime: new Date(),
        updateTime: new Date()
      });
      
      member = await this.memberService.memberRepository.save(member);
    }
    
    // 生成JWT token
    const sessionType = this.configService.get<string>("SESSION_TYPE") || "jwt";
    
    if (sessionType === "jwt") {
      const memberId = member.id;
      
      // 从 Redis 读取用户安全版本号（不存在时默认为 0）
      const versionKey = `auth:member:security_version:${memberId}`;
      const currentVersionRaw = await this.redisCacheService.get<number>(versionKey);
      const securityVersion = currentVersionRaw ?? 0;
      
      const jti = uuidv4();
      
      const payload = {
        sub: memberId,
        memberId: memberId,
        username: member.mobile || member.id.toString(),
        roles: ['MEMBER'],
        // 用户安全版本号：用于按用户维度失效历史 Token
        securityVersion,
        // 令牌唯一标识：用于黑名单
        jti,
      };
      
      const accessToken = await this.jwtService.signAsync(payload, {
        expiresIn: this.config.expiresIn,
      });
      
      return {
        accessToken,
        expiresIn: this.config.expiresIn,
        tokenType: "Bearer",
        userInfo: {
          id: member.id,
          nickName: member.nickName,
          avatarUrl: member.avatarUrl,
          mobile: member.mobile,
          balance: member.balance
        }
      };
    }
    
    // Redis session 模式（简化处理）
    const memberId = member.id;
    const accessToken = uuidv4();
    
    const accessTtl = this.config.expiresIn;
    
    const onlineMember = {
      memberId: memberId,
      username: member.mobile || member.id.toString(),
      roles: ['MEMBER'],
    };
    
    // accessToken -> 用户信息
    await this.redisCacheService.set(`auth:token:access:${accessToken}`, onlineMember, accessTtl);
    // userId -> accessToken
    await this.redisCacheService.set(`auth:member:access:${memberId}`, accessToken, accessTtl);
    
    return {
      accessToken,
      expiresIn: accessTtl,
      tokenType: "Bearer",
      userInfo: {
        id: member.id,
        nickName: member.nickName,
        avatarUrl: member.avatarUrl,
        mobile: member.mobile,
        balance: member.balance
      }
    };
  }

  /**
   * 手机短信验证码登录
   * @param mobile 手机号
   * @param code 验证码
   */
  async loginBySmsCode(mobile: string, code: string) {
    // 验证验证码（这里简化处理，实际应该查询Redis或其他存储）
    // const cachedCode = await this.redisCacheService.get(`sms_code:${mobile}`);
    // if (!cachedCode || cachedCode !== code) {
    //   throw new BusinessException("验证码错误或已过期");
    // }
    
    // 查找或创建用户
    let member = await this.memberService.getMemberByMobile(mobile);
    
    if (!member) {
      // 创建新用户
      member = this.memberService.memberRepository.create({
        mobile: mobile,
        nickName: '用户' + mobile.slice(-4),
        gender: 0,
        status: 1,
        balance: 0,
        point: 0,
        deleted: 0,
        createTime: new Date(),
        updateTime: new Date()
      });
      
      member = await this.memberService.memberRepository.save(member);
    }
    
    // 生成JWT token
    const sessionType = this.configService.get<string>("SESSION_TYPE") || "jwt";
    
    if (sessionType === "jwt") {
      const memberId = member.id;
      
      // 从 Redis 读取用户安全版本号（不存在时默认为 0）
      const versionKey = `auth:member:security_version:${memberId}`;
      const currentVersionRaw = await this.redisCacheService.get<number>(versionKey);
      const securityVersion = currentVersionRaw ?? 0;
      
      const jti = uuidv4();
      
      const payload = {
        sub: memberId,
        memberId: memberId,
        username: member.mobile || member.id.toString(),
        roles: ['MEMBER'],
        // 用户安全版本号：用于按用户维度失效历史 Token
        securityVersion,
        // 令牌唯一标识：用于黑名单
        jti,
      };
      
      const accessToken = await this.jwtService.signAsync(payload, {
        expiresIn: this.config.expiresIn,
      });
      
      return {
        accessToken,
        expiresIn: this.config.expiresIn,
        tokenType: "Bearer",
        userInfo: {
          id: member.id,
          nickName: member.nickName,
          avatarUrl: member.avatarUrl,
          mobile: member.mobile,
          balance: member.balance
        }
      };
    }
    
    // Redis session 模式（简化处理）
    const memberId = member.id;
    const accessToken = uuidv4();
    
    const accessTtl = this.config.expiresIn;
    
    const onlineMember = {
      memberId: memberId,
      username: member.mobile || member.id.toString(),
      roles: ['MEMBER'],
    };
    
    // accessToken -> 用户信息
    await this.redisCacheService.set(`auth:token:access:${accessToken}`, onlineMember, accessTtl);
    // userId -> accessToken
    await this.redisCacheService.set(`auth:member:access:${memberId}`, accessToken, accessTtl);
    
    return {
      accessToken,
      expiresIn: accessTtl,
      tokenType: "Bearer",
      userInfo: {
        id: member.id,
        nickName: member.nickName,
        avatarUrl: member.avatarUrl,
        mobile: member.mobile,
        balance: member.balance
      }
    };
  }

  /**
   * 用户登录认证
   */
  async login(loginDto: any): Promise<LoginResultDto> {
    try {
      // 微信小程序登录
      if (loginDto.grant_type === 'wechat' && loginDto.code) {
        return await this.loginByWechat(loginDto.code);
      }
      
      // 手机号直接登录（无需验证码）
      if (loginDto.grant_type === 'mobile' && loginDto.mobile) {
        return await this.loginByMobile(loginDto.mobile);
      }
      
      // 手机短信验证码登录
      if (loginDto.grant_type === 'sms_code' && loginDto.mobile && loginDto.code) {
        return await this.loginBySmsCode(loginDto.mobile, loginDto.code);
      }
      
      // 默认账号密码登录（当没有指定grant_type或为password时）
      const { username, password } = loginDto;
      const user = await this.validateUser(username, password);
      console.log(user);
      if (!user) {
        throw new BusinessException("用户名或密码错误");
      }

      if (user.status === 0) {
        throw new BusinessException("用户已被禁用");
      }
      const sessionType = this.configService.get<string>("SESSION_TYPE") || "jwt";

      // ========================
      // 模式一：JWT 会话（默认）
      // ========================
      if (sessionType === "jwt") {
        const userId = user.id;

        // 从 Redis 读取用户安全版本号（不存在时默认为 0）
        const versionKey = `auth:user:security_version:${userId}`;
        const currentVersionRaw = await this.redisCacheService.get<number>(versionKey);
        const securityVersion = currentVersionRaw ?? 0;

        const jti = uuidv4();

        const payload = {
          sub: userId,
          username: user.username,
          deptId: user.deptId,
          dataScope: user.dataScope,
          deptTreePath: user.deptTreePath,
          roles: user.roles,
          // 用户安全版本号：用于按用户维度失效历史 Token
          securityVersion,
          // 令牌唯一标识：用于黑名单
          jti,
        };

        const accessToken = await this.jwtService.signAsync(payload, {
          expiresIn: this.config.expiresIn,
        });

        return {
          accessToken,
          expiresIn: this.config.expiresIn,
          tokenType: "Bearer",
          userInfo: user,
        };
      }

      // ========================
      // 模式二：Redis 会话（redis-token）
      // ========================
      const userId = user.id;
      const accessToken = uuidv4();
      const refreshToken = uuidv4();

      const accessTtl = this.config.expiresIn; // 与 JWT accessToken 一致
      const refreshTtl = this.config.expiresIn * 10; // 简单扩大一倍或多倍，可按需调整

      const onlineUser = {
        userId: userId,
        username: user.username,
        deptId: user.deptId,
        dataScope: user.dataScope,
        roles: user.roles,
      };

      // accessToken -> 用户信息
      await this.redisCacheService.set(`auth:token:access:${accessToken}`, onlineUser, accessTtl);
      // refreshToken -> 用户信息
      await this.redisCacheService.set(
        `auth:token:refresh:${refreshToken}`,
        onlineUser,
        refreshTtl
      );
      // userId -> accessToken
      await this.redisCacheService.set(`auth:user:access:${userId}`, accessToken, accessTtl);

      return {
        accessToken,
        refreshToken,
        expiresIn: accessTtl,
        tokenType: "Bearer",
        userInfo: user,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * 注销登录
   */
  async logout() {
    // 实际黑名单逻辑由 AuthController 传入原始 Bearer Token 后调用本方法完成
    return;
  }

  /**
   * 根据原始 JWT 令牌将其加入黑名单
   *
   * @param token Bearer Token 或裸 Token
   */
  async blacklistToken(token: string): Promise<void> {
    if (!token) {
      return;
    }

    // 如果带有 Bearer 前缀，先剥离
    if (token.startsWith("Bearer ")) {
      token = token.substring("Bearer ".length);
    }

    const decoded: any = this.jwtService.decode(token);
    if (!decoded) {
      return;
    }

    const jti: string | undefined = decoded["jti"];
    const exp: number | undefined = decoded["exp"]; // 秒级时间戳

    if (!jti || !exp) {
      return;
    }

    const nowSeconds = Math.floor(Date.now() / 1000);
    const remaining = exp - nowSeconds;
    if (remaining <= 0) {
      return;
    }

    const blacklistKey = `auth:token:blacklist:${jti}`;
    await this.redisCacheService.set(blacklistKey, true, remaining);
  }
}