import { Router, type Response } from 'express';
import { requireRoles, verifyAuth } from '../middleware/auth';
import {
  createPortalConfiguration,
  deletePortalConfiguration,
  getPortalConfigurationById,
  listPortalConfigurations,
  updatePortalConfiguration,
} from '../services/portal-configurations.service';
import { sendRouteError } from './httpErrors';

const ADMIN_ROLES = [
  'internal_operations',
  'back_office_support_agent',
  'back_office_billing_supervisor',
  'admin',
] as const;

export const portalConfigurationsRouter = Router();

portalConfigurationsRouter.use('/portal-configurations', verifyAuth, requireRoles(ADMIN_ROLES));

portalConfigurationsRouter.get('/portal-configurations', async (_req, res: Response) => {
  try {
    const items = await listPortalConfigurations();
    res.status(200).json({ items });
  } catch (err) {
    sendRouteError(res, err);
  }
});

portalConfigurationsRouter.get('/portal-configurations/:id', async (req, res: Response) => {
  try {
    const item = await getPortalConfigurationById(req.params.id);
    res.status(200).json(item);
  } catch (err) {
    sendRouteError(res, err);
  }
});

portalConfigurationsRouter.post('/portal-configurations', async (req, res: Response) => {
  try {
    const created = await createPortalConfiguration(req.body);
    res.status(201).json(created);
  } catch (err) {
    sendRouteError(res, err);
  }
});

portalConfigurationsRouter.put('/portal-configurations/:id', async (req, res: Response) => {
  try {
    const updated = await updatePortalConfiguration(req.params.id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    sendRouteError(res, err);
  }
});

portalConfigurationsRouter.delete('/portal-configurations/:id', async (req, res: Response) => {
  try {
    await deletePortalConfiguration(req.params.id);
    res.status(204).send();
  } catch (err) {
    sendRouteError(res, err);
  }
});
