import { z } from 'zod';

export const chatRequestSchema = z.object({
  question: z
    .string({
      required_error: 'question is required',
      invalid_type_error: 'question must be a string',
    })
    .trim()
    .min(1, 'question cannot be empty')
    .max(500, 'question is too long (maximum 500 characters)'),
});

export type ValidatedChatRequest = z.infer<typeof chatRequestSchema>;
