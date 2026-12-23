/**
 * @file googleDrive.js
 * @description Google Drive Service Account helper for storing and managing Export CRM documents.
 */
import { google } from 'googleapis';
import { Readable } from 'stream';
import CrmSetting from '../models/CrmSetting.js';

/**
 * Retrieves Google Drive credentials from database settings or environment variables.
 */
export async function getGoogleDriveConfig() {
  try {
    const setting = await CrmSetting.findOne({ key: 'google_drive' });
    if (setting && setting.value && setting.value.clientEmail && setting.value.privateKey && setting.value.folderId) {
      return {
        clientEmail: setting.value.clientEmail.trim(),
        privateKey: setting.value.privateKey.replace(/\\n/g, '\n').trim(),
        folderId: setting.value.folderId.trim(),
        source: 'database',
      };
    }
  } catch (err) {
    console.warn('Error reading CRM settings for Google Drive:', err.message);
  }

  // Fallback to process.env
  const clientEmail = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || process.env.GOOGLE_CLIENT_EMAIL || '').trim();
  let privateKey = (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY || '').trim();
  if (privateKey) {
    privateKey = privateKey.replace(/\\n/g, '\n');
  }
  const folderId = (process.env.GOOGLE_DRIVE_FOLDER_ID || '').trim();

  if (clientEmail && privateKey && folderId) {
    return {
      clientEmail,
      privateKey,
      folderId,
      source: 'environment',
    };
  }

  return null;
}

/**
 * Initializes and returns an authenticated Google Drive API client.
 */
export async function getDriveClient() {
  const config = await getGoogleDriveConfig();
  if (!config) {
    throw new Error('Google Drive credentials are not configured. Please set them in CRM Settings or .env');
  }

  const auth = new google.auth.JWT(
    config.clientEmail,
    null,
    config.privateKey,
    ['https://www.googleapis.com/auth/drive', 'https://www.googleapis.com/auth/drive.file']
  );

  await auth.authorize();
  const drive = google.drive({ version: 'v3', auth });

  return { drive, folderId: config.folderId, clientEmail: config.clientEmail };
}

/**
 * Finds or creates a subfolder inside a parent Google Drive folder.
 */
export async function getOrCreateSubfolder(drive, parentId, folderName) {
  try {
    const sanitizedName = folderName.replace(/['"\\]/g, '').trim();
    if (!sanitizedName) return parentId;

    const query = `'${parentId}' in parents and name = '${sanitizedName}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`;
    const res = await drive.files.list({
      q: query,
      fields: 'files(id, name)',
      spaces: 'drive',
    });

    if (res.data.files && res.data.files.length > 0) {
      return res.data.files[0].id;
    }

    // Create subfolder
    const folderMetadata = {
      name: sanitizedName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    };

    const newFolder = await drive.files.create({
      requestBody: folderMetadata,
      fields: 'id, name',
    });

    return newFolder.data.id;
  } catch (err) {
    console.warn(`Could not create subfolder '${folderName}', using parent:`, err.message);
    return parentId;
  }
}

/**
 * Uploads a file buffer directly to Google Drive.
 *
 * @param {Object} options
 * @param {Buffer} options.buffer - The file buffer
 * @param {string} options.filename - Original/Desired file name
 * @param {string} options.mimeType - MIME type of the file
 * @param {string} [options.subfolderName] - Optional subfolder name (e.g. Buyer or Shipment)
 * @returns {Promise<{ fileId: string, webViewLink: string, webContentLink: string }>}
 */
export async function uploadFileToGoogleDrive({ buffer, filename, mimeType, subfolderName }) {
  const { drive, folderId } = await getDriveClient();

  let targetFolderId = folderId;
  if (subfolderName) {
    targetFolderId = await getOrCreateSubfolder(drive, folderId, subfolderName);
  }

  const stream = Readable.from(buffer);

  const fileMetadata = {
    name: filename,
    parents: [targetFolderId],
    description: `Export document uploaded via NMC Global Trade CRM`,
  };

  const media = {
    mimeType: mimeType || 'application/octet-stream',
    body: stream,
  };

  const response = await drive.files.create({
    requestBody: fileMetadata,
    media,
    fields: 'id, name, webViewLink, webContentLink',
  });

  const file = response.data;

  // Make file viewable with link (Reader permission)
  try {
    await drive.permissions.create({
      fileId: file.id,
      requestBody: {
        role: 'reader',
        type: 'anyone',
      },
    });
  } catch (permError) {
    // Non-blocking: some Google Workspace policies restrict 'anyone' sharing
    console.warn('Note: Could not set public view permission on Drive file:', permError.message);
  }

  return {
    fileId: file.id,
    webViewLink: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
    webContentLink: file.webContentLink || `https://drive.google.com/uc?id=${file.id}&export=download`,
  };
}

/**
 * Checks connection to Google Drive and returns folder info.
 */
export async function testDriveConnection() {
  try {
    const config = await getGoogleDriveConfig();
    if (!config) {
      return {
        connected: false,
        message: 'Google Drive credentials not set. Add Service Account Email, Private Key, and Folder ID.',
      };
    }

    const { drive, folderId, clientEmail } = await getDriveClient();
    const folder = await drive.files.get({
      fileId: folderId,
      fields: 'id, name, mimeType',
    });

    return {
      connected: true,
      folderName: folder.data.name,
      folderId: folder.data.id,
      clientEmail,
      message: `Connected successfully to folder "${folder.data.name}"!`,
    };
  } catch (error) {
    return {
      connected: false,
      message: error.message || 'Failed to connect to Google Drive.',
    };
  }
}
