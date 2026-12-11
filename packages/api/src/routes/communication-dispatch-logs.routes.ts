import { Router, type Response } from 'express';
import { requireRoles, verifyAuth, type AuthenticatedRequest } from '../middleware/auth';
import {
  createCommunicationDispatchLog,
  deleteCommunicationDispatchLog,
  getCommunicationDispatchLogById,
  listCommunicationDispatchLogs,
  updateCommunicationDispatchLog,
} from '../services/communication-dispatch-logs.service';
import { sendRouteError } from './httpErrors';

const ALLOWED_ACTORS = [
  'customer',
  'internal_operations',
  'unauthenticated_visitor',
  'admin',
  'back_office_support_agent',
  'back_office_billing_supervisor',
] as const;

export const communicationDispatchLogsRouter = Router();

communicationDispatchLogsRouter.use('/communication-dispatch-logs', verifyAuth, requireRoles(ALLOWED_ACTORS));

communicationDispatchLogsRouter.get(
  '/communication-dispatch-logs',
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const items = await listCommunicationDispatchLogs(req.principal!);
      res.status(200).json({ items });
    } catch (err) {
      sendRouteError(res, err);
    }
  },
);

communicationDispatchLogsRouter.get(
  '/communication-dispatch-logs/:id',
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const item = await getCommunicationDispatchLogById(req.params.id, req.principal!);
      res.status(200).json(item);
    } catch (err) {
      sendRouteError(res, err);
    }
  },
);

communicationDispatchLogsRouter.post(
  '/communication-dispatch-logs',
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const created = await createCommunicationDispatchLog(req.body, req.principal!);
      res.status(201).json(created);
    } catch (err) {
      sendRouteError(res, err);
    }
  },
);

communicationDispatchLogsRouter.put(
  '/communication-dispatch-logs/:id',
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const updated = await updateCommunicationDispatchLog(req.params.id, req.body, req.principal!);
      res.status(200).json(updated);
    } catch (err) {
      sendRouteError(res, err);
    }
  },
);

communicationDispatchLogsRouter.delete(
  '/communication-dispatch-logs/:id',
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      await deleteCommunicationDispatchLog(req.params.id, req.principal!);
      res.status(204).send();
    } catch (err) {
      sendRouteError(res, err);
    }
  },
);
