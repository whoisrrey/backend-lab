import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class AdminApiKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const providedApiKey = request.header('x-admin-key');
    const configuredApiKey =
      this.configService.getOrThrow<string>('ADMIN_API_KEY');

    if (providedApiKey !== configuredApiKey) {
      throw new ForbiddenException('Valid admin API key is required');
    }

    return true;
  }
}
