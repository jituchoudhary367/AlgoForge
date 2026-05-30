import { Request, Response, NextFunction } from 'express';
import { ExperimentService } from '../services/experiment.service';

export class ExperimentsController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ExperimentService.createExperiment(req.params.projectId, req.user!.id, req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const experiments = await ExperimentService.getExperiments(req.params.projectId);
      res.json({ success: true, data: experiments });
    } catch (error) {
      next(error);
    }
  }

  static async getOne(req: Request, res: Response, next: NextFunction) {
    try {
      const experiment = await ExperimentService.getExperiment(req.params.projectId, req.params.expId);
      if (!experiment) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
      res.json({ success: true, data: experiment });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await ExperimentService.deleteExperiment(req.params.projectId, req.params.expId, req.user!.id);
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (error: any) {
      res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: error.message } });
    }
  }

  static async compare(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await ExperimentService.compareExperiments(req.params.projectId, req.body.experimentIds);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}
