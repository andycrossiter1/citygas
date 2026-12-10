import type { Router } from 'express';
import { healthRouter } from './health.routes';
export const DOMAIN_ROUTERS: Router[] = [healthRouter];
