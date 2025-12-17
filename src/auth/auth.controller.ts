import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Inject,
  forwardRef,
  Delete
} from "@nestjs/common";

import { Request } from "express";
import { AuthService } from "./auth.service";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { LoginResultDto } from "./dto/login-result.dto";
import { Public } from "../common/decorators/public.decorator";
import { ToolsService } from "../common/utils/service/tools.service";
import { BusinessException } from "../common/exceptions/business.exception";
import { v4 as uuidv4 } from "uuid";
import { RedisCacheService } from "../shared/cache/redis_cache.service";
import { ErrorCode } from "src/common/enums/error-code.enum";

@ApiTags("01.认证接口")
@Controller("/youlai-auth") // 设置基础路径为 /youlai-auth
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly toolsService: ToolsService,
    @Inject(forwardRef(() => RedisCacheService))
    private readonly RedisService: RedisCacheService
  ) {}

  @ApiOperation({ summary: "登录接口" })
  @ApiOkResponse({ type: LoginResultDto })
  @Public()
  @Post("/oauth2/token") // 相对路径
  async login(@Body() body: any, @Req() req: Request) {
    // 确保body对象存在
    body = body || {};
    
    // 获取grant_type，可能在body中也可能在查询参数中
    const grant_type = body.grant_type || req.query.grant_type;
    
    // 手动验证输入数据
    if (grant_type === 'sms_code') {
      if (!body.mobile) {
        throw new BusinessException("手机号不能为空");
      }
      if (!body.code) {
        throw new BusinessException("验证码不能为空");
      }
    } else if (grant_type === 'wechat') {
      if (!body.code) {
        throw new BusinessException("微信登录凭证code不能为空");
      }
    } else {
      // 后台系统登录逻辑（默认使用用户名密码登录）
      // 尝试从body或查询参数中获取登录信息
      const username = body.username;
      const password = body.password;
      const captchaCode = body.captchaCode;
      const captchaId = body.captchaId;
      
      if (!username) {
        throw new BusinessException("用户名不能为空");
      }
      if (!password) {
        throw new BusinessException("密码不能为空");
      }
      if (!captchaCode) {
        throw new BusinessException("验证码不能为空");
      }
      if (!captchaId) {
        throw new BusinessException("验证码key为空");
      }
      
      const cacheCaptchaCode = await this.RedisService.get(captchaId);

      if (!cacheCaptchaCode) {
        throw new BusinessException(ErrorCode.VERIFY_CODE_EXPIRED);
      }

      if (captchaCode?.toUpperCase() !== cacheCaptchaCode?.toUpperCase()) {
        throw new BusinessException(ErrorCode.VERIFY_CODE_ERROR);
      }

      return await this.authService.login({ username, password, captchaCode, captchaId });
    }

    // 微信登录
    if (grant_type === 'wechat' && body.code) {
      return await this.authService.login({...body, grant_type});
    }
    
    // 手机号直接登录（无需验证码）
    if (grant_type === 'mobile' && body.mobile) {
      return await this.authService.login({...body, grant_type});
    }
    
    // 短信验证码登录
    if (grant_type === 'sms_code' && body.mobile && body.code) {
      return await this.authService.loginBySmsCode(body.mobile, body.code);
    }
    
    throw new BusinessException("不支持的登录方式");
  }

  @ApiOperation({ summary: "注销登录" })
  @Public()
  @Delete("/api/v1/users/logout") // 相对路径
  async logout(@Req() req: Request) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring("Bearer ".length);
      await this.authService.blacklistToken(token);
    }

    // 清除用户信息
    req["user"] = null;
    // 向客户端返回成功的响应
    return {};
  }

  @ApiOperation({ summary: "获取验证码" })
  @Public()
  @Get("/api/v1/auth/captcha") // 相对路径
  async getCode() {
    const svgCaptcha = await this.toolsService.captche();
    const captchaKey = uuidv4();
    await this.RedisService.set(captchaKey, svgCaptcha.captcha.text, 75);
    return {
      captchaBase64: svgCaptcha.base64,
      captchaId: captchaKey, // 修改为前端期望的字段名
    };
  }
  
  @ApiOperation({ summary: "发送短信验证码" })
  @Public()
  @Post("/api/v1/auth/sms_code") // 相对路径
  async sendSmsCode(@Body('mobile') mobile: string) {
    // 生成随机验证码（实际应该调用短信服务发送）
    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6位数字验证码
    
    // 存储到Redis，5分钟过期
    await this.RedisService.set(`sms_code:${mobile}`, code, 300);
    
    // 实际应该调用短信服务发送验证码，这里只是模拟
    console.log(`发送短信验证码 ${code} 到手机号 ${mobile}`);
    
    return {
      success: true,
      message: "验证码已发送"
    };
  }
}