import { registerAs } from '@nestjs/config';

export const microservicesConfig = registerAs('microservices', () => ({
  rb_url: process.env.RABBITMQ_URL,
  finance_queue: process.env.RABBITMQ_FINANCE_QUEUE || 'finance_agent_queue',
  model_queue: process.env.RABBITMQ_MODEL_QUEUE || 'model_agent_queue',
  education_queue: process.env.RABBITMQ_EDUCATION_QUEUE || 'education_agent_queue',
  hr_queue: process.env.RABBITMQ_HR_QUEUE || 'hr_agent_queue',
  healthcare_queue: process.env.RABBITMQ_HEALTHCARE_QUEUE || 'healthcare_agent_queue',
  marketing_queue: process.env.RABBITMQ_MARKETING_QUEUE || 'marketing_agent_queue',
  realestate_queue: process.env.RABBITMQ_REALESTATE_QUEUE || 'realestate_agent_queue',
  software_queue: process.env.RABBITMQ_SOFTWARE_QUEUE || 'software_agent_queue',
}));
