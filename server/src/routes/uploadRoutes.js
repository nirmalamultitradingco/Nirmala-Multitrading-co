/**
 * @file uploadRoutes.js
 * @description Express route for admin media uploads at /api/upload.
 */
import express from 'express';
import { uploadImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();
router.post('/', protect, upload.single('image'), uploadImage);
export default router;
