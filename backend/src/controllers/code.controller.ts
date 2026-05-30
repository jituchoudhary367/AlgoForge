import { Request, Response, NextFunction } from 'express';
import { ExecutionService } from '../services/execution.service';

export class CodeController {
  static async execute(req: Request, res: Response, next: NextFunction) {
    try {
      const { projectId } = req.params;
      const { code, executionType, language, fileId } = req.body;

      let result;
      if (executionType === 'inline') {
        result = await ExecutionService.executeInline(projectId, code, language);
      } else if (executionType === 'python_script') {
        result = await ExecutionService.executeScript(projectId, fileId);
      } else {
        throw new Error('Unsupported execution type');
      }

      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  static async openColab(req: Request, res: Response, next: NextFunction) {
    try {
      const { projectId } = req.params;
      // Return a session token / room ID for the collaborative /sections namespace
      res.json({
        success: true,
        data: {
          roomId: projectId,
          namespace: '/sections',
          socketUrl: process.env.FRONTEND_URL?.replace('5173', '5000') || 'http://localhost:5000'
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

