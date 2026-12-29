import { Request, Response, NextFunction } from 'express';
import { chatRequestSchema } from '../validators/chatValidator';
import { executeAnalytics } from '../services/analyticsService';
import { SUPPORTED_QUESTIONS } from '../services/intentDetection';

export function handleChat(req: Request, res: Response, next: NextFunction): void {
  try {
    // Validate input using Zod
    const parsed = chatRequestSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.errors.map(e => e.message).join(', '),
        },
      });
      return;
    }

    const { question } = parsed.data;

    // Execute the allowlisted analytics query
    const result = executeAnalytics(question);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export function handleSuggestions(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: {
      suggestions: SUPPORTED_QUESTIONS,
    },
  });
}
