import { Router, type NextFunction, type Response } from 'express';
import { requireRoles, verifyAuth, type AuthenticatedRequest } from '../middleware/auth';
import {
  assertAllowedBackOfficeChannel,
  createOperationalReport,
  deleteOperationalReport,
  getOperationalReportById,
  listOperationalReports,
  updateOperationalReport,
} from '../services/operational-reports.service';
import { sendRouteError } from './httpErrors';

const ADMIN_ROLES = [
  'internal_operations',
  'back_office_support_agent',
  'back_office_billing_supervisor',
  'admin',
] as const;

function enforceBackOfficeChannel(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  try {
    const channel = String(req.headers['x-client-channel'] ?? '').trim();
    assertAllowedBackOfficeChannel(channel);
    next();
  } catch (err) {
    sendRouteError(res, err);
  }
}

export const operationalReportsRouter = Router();

operationalReportsRouter.use(
  '/operational-reports',
  verifyAuth,
  enforceBackOfficeChannel,
  requireRoles(ADMIN_ROLES),
);

operationalReportsRouter.get('/operational-reports', async (_req, res: Response) => {
  try {
    const items = await listOperationalReports();
    res.status(200).json({ items });
  } catch (err) {
    sendRouteError(res, err);
  }
});

operationalReportsRouter.get('/operational-reports/:id', async (req, res: Response) => {
  try {
    const item = await getOperationalReportById(req.params.id);
    res.status(200).json(item);
  } catch (err) {
    sendRouteError(res, err);
  }
});

operationalReportsRouter.post('/operational-reports', async (req, res: Response) => {
  try {
    const created = await createOperationalReport(req.body);
    res.status(201).json(created);
  } catch (err) {
    sendRouteError(res, err);
  }
});

operationalReportsRouter.put('/operational-reports/:id', async (req, res: Response) => {
  try {
    const updated = await updateOperationalReport(req.params.id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    sendRouteError(res, err);
  }
});

operationalReportsRouter.delete('/operational-reports/:id', async (req, res: Response) => {
  try {
    await deleteOperationalReport(req.params.id);
    res.status(204).send();
  } catch (err) {
    sendRouteError(res, err);
  }
});
