import {
  Controller, Post, Get, Param, Body, Res,
  HttpStatus, Req, HttpCode,
} from '@nestjs/common';
import type  { Response, Request } from 'express';
import { IsUrl, IsNotEmpty } from 'class-validator';
import { ConfigService } from '@nestjs/config';
import { UrlService } from '../services/url.services';
import { Throttle } from '@nestjs/throttler';

export class ShortenDto {
  @IsNotEmpty()
  @IsUrl({}, { message: 'Invalid URL format' })
  url: string;
}

@Controller()
export class UrlController {
  constructor(
    private urlService: UrlService,
    private config: ConfigService,
  ) {}

  // ── POST /shorten ───────────────────────────────────────────────────────────
  @Post('shorten')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async shorten(@Body() dto: ShortenDto) {
    const shortCode = await this.urlService.createShortUrl(dto.url);
    const baseUrl   = this.config.get<string>('BASE_URL', 'http://localhost:3000');
    return {
      shortUrl:  `${baseUrl}/${shortCode}`,
      shortCode,
    };
  }

  // ── GET /:code ──────────────────────────────────────────────────────────────
  // 302 — không cache browser, analytics hoạt động
  @Get(':code')
  async redirect(@Param('code') code: string, @Res() res: Response) {
    const originalUrl = await this.urlService.resolveShortUrl(code);
    if (!originalUrl) {
      return res.status(HttpStatus.NOT_FOUND).json({ error: 'Short URL not found' });
    }
    return res.redirect(HttpStatus.FOUND, originalUrl);
  }

  // ── GET /:code/stats ────────────────────────────────────────────────────────
  @Get(':code/stats')
  async stats(@Param('code') code: string, @Res() res: Response) {
    const data = await this.urlService.getStats(code);
    if (!data) {
      return res.status(HttpStatus.NOT_FOUND).json({ error: 'Short URL not found' });
    }
    return res.json(data);
  }

  // ── Health ──────────────────────────────────────────────────────────────────
  @Get('health')
  health() {
    return { status: 'ok', version: 'nestjs' };
  }
}