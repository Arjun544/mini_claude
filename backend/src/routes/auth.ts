import { Router } from 'express';
import { postAppleAuth, postGoogleAuth } from '../controllers/auth';

const router = Router();

router.post('/google', postGoogleAuth);
router.post('/apple', postAppleAuth);

export default router;
