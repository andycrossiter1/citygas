import type { Router } from 'express';
import { healthRouter } from './health.routes';
import { communicationDispatchLogsRouter } from './communication-dispatch-logs.routes';

export const DOMAIN_ROUTERS: Router[] = [
  healthRouter,
  communicationDispatchLogsRouter,
];
