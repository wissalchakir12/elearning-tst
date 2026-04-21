import { registerAs } from '@nestjs/config';

export const generalConfig = registerAs('general', () => ({
  port: parseInt(process.env.PORT, 10) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
}));
