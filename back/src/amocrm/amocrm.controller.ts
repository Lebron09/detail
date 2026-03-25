import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Role } from '@prisma/client';
import { Response } from 'express';

import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

import { CallbackRequestDto } from './dto/callback-request.dto';
import { AmocrmService } from './amocrm.service';

@ApiTags('amocrm')
@Controller('amocrm')
export class AmocrmController {
  private readonly logger = new Logger(AmocrmController.name);

  constructor(
    private readonly amocrmService: AmocrmService,
    private readonly configService: ConfigService,
  ) {}

  @Get('auth')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Initiate AmoCRM OAuth (Admin) - redirect' })
  async auth(@Res() res: Response) {
    const url = await this.amocrmService.getAuthUrl();
    return res.redirect(url);
  }

  @Get('auth-url')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get AmoCRM OAuth URL (Admin)' })
  async getAuthUrl() {
    const url = await this.amocrmService.getAuthUrl();
    const redirectUri = this.configService.get<string>('AMOCRM_REDIRECT_URI') ?? '';
    return { url, redirectUri };
  }

  @Post('exchange-code')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Exchange auth code manually (Admin)' })
  async exchangeCodeManual(@Body() body: { code: string }) {
    if (!body?.code?.trim()) {
      return { success: false, error: 'Code is required' };
    }
    try {
      await this.amocrmService.exchangeCode(body.code.trim(), undefined);
      return { success: true };
    } catch (error: unknown) {
      const err = error as { response?: { data?: unknown } };
      return {
        success: false,
        error: err?.response?.data ?? (err as Error).message,
      };
    }
  }

  @Get('callback')
  @ApiOperation({ summary: 'AmoCRM OAuth callback' })
  async callback(
    @Query('code') code: string,
    @Res() res: Response,
    @Headers('host') host: string,
    @Headers('x-forwarded-proto') forwardedProto: string,
  ) {
    if (!code) {
      return res.status(400).send('No code provided');
    }
    const protocol = forwardedProto?.split(',')[0]?.trim() || 'https';
    const redirectUri = `${protocol}://${host}/api/amocrm/callback`;
    try {
      await this.amocrmService.exchangeCode(code, redirectUri);
      return res.send('Authentication successful! You can close this window.');
    } catch (error) {
      const errData = (error as { response?: { data?: unknown } })?.response?.data;
      const errMsg = errData ? JSON.stringify(errData) : (error as Error).message;
      this.logger.error('AmoCRM OAuth failed', errMsg);
      return res.status(500).send(`Authentication failed: ${errMsg}`);
    }
  }

  @Post('callback-request')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit callback request' })
  async handleCallbackRequest(@Body() body: CallbackRequestDto) {
    await this.amocrmService.handleCallback(body);
    return { status: 'ok' };
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'AmoCRM webhook for order status updates' })
  async handleWebhook(
    @Body() body: Record<string, unknown>,
    @Headers('x-webhook-secret') secret: string,
  ) {
    const expected = this.configService.get<string>('AMOCRM_WEBHOOK_SECRET');
    if (expected && secret !== expected) {
      this.logger.warn('AmoCRM webhook: invalid secret');
      throw new ForbiddenException('Invalid webhook secret');
    }
    await this.amocrmService.handleWebhook(body);
    return { status: 'ok' };
  }
}
