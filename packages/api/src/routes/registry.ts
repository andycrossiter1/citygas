import type { Router } from 'express';
import { healthRouter } from './health.routes';
import { communicationDispatchLogsRouter } from './communication-dispatch-logs.routes';
import { operationalReportsRouter } from './operational-reports.routes';
import { portalConfigurationsRouter } from './portal-configurations.routes';
import { customerProfilesRouter } from './customer-profiles.routes';

export const DOMAIN_ROUTERS: Router[] = [
  healthRouter,
  communicationDispatchLogsRouter,
  operationalReportsRouter,
  portalConfigurationsRouter,
  customerProfilesRouter,
];
