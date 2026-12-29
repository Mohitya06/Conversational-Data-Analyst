import { Router } from 'express';
import { handleChat, handleSuggestions } from '../controllers/chatController';
import { handleHealth } from '../controllers/healthController';

const router = Router();

// Health check
router.get('/health', handleHealth);

// Suggested questions
router.get('/suggestions', handleSuggestions);

// Main chat endpoint
router.post('/chat', handleChat);

export default router;
