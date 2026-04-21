import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';

/** Shared RabbitMQ client options: reconnect silently, never expose the URL in logs. */
const rmqOptions = (url: string, queue: string): any => ({
  transport: Transport.RMQ,
  options: {
    urls: [url],
    queue,
    queueOptions: { durable: false },
    // Retry indefinitely with 5s delay — avoids ECONNREFUSED on cold start
    socketOptions: { reconnectTimeInSeconds: 5 },
  },
});

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'FINANCE_SERVICE',
        imports: [ConfigModule],
        useFactory: async (configService: ConfigService) =>
          rmqOptions(
            configService.get<string>('microservices.rb_url'),
            configService.get<string>('microservices.finance_queue'),
          ),
        inject: [ConfigService],
      },
      {
        name: 'MODEL_SERVICE',
        imports: [ConfigModule],
        useFactory: async (c: ConfigService) =>
          rmqOptions(c.get('microservices.rb_url'), c.get('microservices.model_queue')),
        inject: [ConfigService],
      },
      {
        name: 'EDUCATION_SERVICE',
        imports: [ConfigModule],
        useFactory: async (c: ConfigService) =>
          rmqOptions(c.get('microservices.rb_url'), c.get('microservices.education_queue')),
        inject: [ConfigService],
      },
      {
        name: 'HR_SERVICE',
        imports: [ConfigModule],
        useFactory: async (c: ConfigService) =>
          rmqOptions(c.get('microservices.rb_url'), c.get('microservices.hr_queue')),
        inject: [ConfigService],
      },
      {
        name: 'HEALTHCARE_SERVICE',
        imports: [ConfigModule],
        useFactory: async (c: ConfigService) =>
          rmqOptions(c.get('microservices.rb_url'), c.get('microservices.healthcare_queue')),
        inject: [ConfigService],
      },
      {
        name: 'MARKETING_SERVICE',
        imports: [ConfigModule],
        useFactory: async (c: ConfigService) =>
          rmqOptions(c.get('microservices.rb_url'), c.get('microservices.marketing_queue')),
        inject: [ConfigService],
      },
      {
        name: 'REALESTATE_SERVICE',
        imports: [ConfigModule],
        useFactory: async (c: ConfigService) =>
          rmqOptions(c.get('microservices.rb_url'), c.get('microservices.realestate_queue')),
        inject: [ConfigService],
      },
      {
        name: 'SOFTWARE_SERVICE',
        imports: [ConfigModule],
        useFactory: async (c: ConfigService) =>
          rmqOptions(c.get('microservices.rb_url'), c.get('microservices.software_queue')),
        inject: [ConfigService],
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class MicroservicesModule {}
