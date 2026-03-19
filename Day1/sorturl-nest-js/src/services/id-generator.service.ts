import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Snowflake ID Generator — logic đồng nhất với Spring Boot và Node.js v2
 * 41 bits timestamp | 10 bits workerId | 12 bits sequence → Base62
 */
@Injectable()
export class IdGeneratorService {
  private readonly EPOCH          = 1_700_000_000_000n;
  private readonly WORKER_ID:  bigint;
  private readonly SEQ_MASK       = 0xFFFn; // 4095
  private readonly BASE62         = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

  private lastTimestamp = -1n;
  private sequence      = 0n;

  constructor(private config: ConfigService) {
    this.WORKER_ID = BigInt(this.config.get<number>('WORKER_ID', 1) & 0x3FF);
  }

  nextCode(): string {
    let now = BigInt(Date.now()) - this.EPOCH;

    if (now === this.lastTimestamp) {
      this.sequence = (this.sequence + 1n) & this.SEQ_MASK;
      if (this.sequence === 0n) {
        while (now <= this.lastTimestamp) {
          now = BigInt(Date.now()) - this.EPOCH;
        }
      }
    } else {
      this.sequence = 0n;
    }

    this.lastTimestamp = now;

    const id = (now << 22n) | (this.WORKER_ID << 12n) | this.sequence;
    return this.toBase62(id);
  }

  private toBase62(num: bigint): string {
    if (num === 0n) return '0';
    let result = '';
    while (num > 0n) {
      result = this.BASE62[Number(num % 62n)] + result;
      num = num / 62n;
    }
    return result;
  }
}