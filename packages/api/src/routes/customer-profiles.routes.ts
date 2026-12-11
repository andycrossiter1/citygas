import { Router, type Response } from 'express';
import { requireRoles, verifyAuth } from '../middleware/auth';
import {
  createCustomerProfile,
  deleteCustomerProfile,
  getCustomerProfileById,
  listCustomerProfiles,
  updateCustomerProfile,
} from '../services/customer-profiles.service';
import { sendRouteError } from './httpErrors';

const ALLOWED_ACTORS = [
  'customer',
  'internal_operations',
  'unauthenticated_visitor',
  'admin',
  'back_office_support_agent',
  'back_office_billing_supervisor',
] as const;

export const customerProfilesRouter = Router();

customerProfilesRouter.use('/customer-profiles', verifyAuth, requireRoles(ALLOWED_ACTORS));

customerProfilesRouter.get('/customer-profiles', async (_req, res: Response) => {
  try {
    const items = await listCustomerProfiles();
    res.status(200).json({ items });
  } catch (err) {
    sendRouteError(res, err);
  }
});

customerProfilesRouter.get('/customer-profiles/:id', async (req, res: Response) => {
  try {
    const item = await getCustomerProfileById(req.params.id);
    res.status(200).json(item);
  } catch (err) {
    sendRouteError(res, err);
  }
});

customerProfilesRouter.post('/customer-profiles', async (req, res: Response) => {
  try {
    const created = await createCustomerProfile(req.body);
    res.status(201).json(created);
  } catch (err) {
    sendRouteError(res, err);
  }
});

customerProfilesRouter.put('/customer-profiles/:id', async (req, res: Response) => {
  try {
    const updated = await updateCustomerProfile(req.params.id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    sendRouteError(res, err);
  }
});

customerProfilesRouter.delete('/customer-profiles/:id', async (req, res: Response) => {
  try {
    await deleteCustomerProfile(req.params.id);
    res.status(204).send();
  } catch (err) {
    sendRouteError(res, err);
  }
});
