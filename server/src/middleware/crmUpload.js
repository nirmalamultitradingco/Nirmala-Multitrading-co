/**
 * @file crmUpload.js
 * @description Multer upload middleware dedicated to Export CRM trade documents.
 */
import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

const crmFileFilter = (req, file, cb) => {
  const allowedExts = [
    '.pdf',
    '.jpg',
    '.jpeg',
    '.png',
    '.webp',
    '.gif',
    '.svg',
    '.doc',
    '.docx',
    '.xls',
    '.xlsx',
    '.csv',
    '.txt',
    '.zip',
  ];
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (allowedExts.includes(ext) || !ext) {
    return cb(null, true);
  }
  cb(new Error(`File format ${ext} not allowed. Please upload PDFs, images, or office documents.`));
};

export const crmUpload = multer({
  storage,
  fileFilter: crmFileFilter,
  limits: { fileSize: 35 * 1024 * 1024 }, // 35 MB
});
