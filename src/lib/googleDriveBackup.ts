import { Readable } from "stream";

import { google } from "googleapis";

type GoogleServiceAccount = {
  client_email: string;
  private_key: string;
};

const folderCache = new Map<string, string>();
let driveConfigWarned = false;

function getServiceAccount(): GoogleServiceAccount | null {
  const raw = process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_KEY;
  if (!raw?.trim()) {
    return null;
  }

  try {
    return JSON.parse(raw) as GoogleServiceAccount;
  } catch (error) {
    console.error("Invalid GOOGLE_DRIVE_SERVICE_ACCOUNT_KEY JSON:", error);
    return null;
  }
}

export function isGoogleDriveBackupConfigured() {
  return Boolean(
    process.env.GOOGLE_DRIVE_SERVICE_ACCOUNT_KEY &&
      process.env.GOOGLE_DRIVE_FOLDER_ID,
  );
}

function sanitizeFolder(folder: string) {
  return folder.replace(/[^a-zA-Z0-9-_]/g, "") || "uploads";
}

function sanitizeFileName(name: string) {
  return name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "") || "image";
}

function getDriveClient() {
  const serviceAccount = getServiceAccount();
  const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();

  if (!serviceAccount || !rootFolderId) {
    return null;
  }

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: serviceAccount.client_email,
      private_key: serviceAccount.private_key.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/drive"],
  });

  return {
    drive: google.drive({ version: "v3", auth }),
    rootFolderId,
  };
}

async function getOrCreateSubfolder(
  drive: ReturnType<typeof google.drive>,
  rootFolderId: string,
  folderName: string,
) {
  const cacheKey = `${rootFolderId}:${folderName}`;
  const cached = folderCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const existing = await drive.files.list({
    q: [
      `'${rootFolderId}' in parents`,
      `name = '${folderName.replace(/'/g, "\\'")}'`,
      "mimeType = 'application/vnd.google-apps.folder'",
      "trashed = false",
    ].join(" and "),
    fields: "files(id, name)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    pageSize: 1,
  });

  const existingId = existing.data.files?.[0]?.id;
  if (existingId) {
    folderCache.set(cacheKey, existingId);
    return existingId;
  }

  const created = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: "application/vnd.google-apps.folder",
      parents: [rootFolderId],
    },
    fields: "id",
    supportsAllDrives: true,
  });

  const createdId = created.data.id;
  if (!createdId) {
    throw new Error("Could not create Google Drive backup folder.");
  }

  folderCache.set(cacheKey, createdId);
  return createdId;
}

/**
 * Secondary gallery backup in Google Drive.
 * Does not replace the primary Vercel Blob URL used by the website.
 */
export async function backupImageToGoogleDrive(
  buffer: Buffer,
  folder: string,
  fileName: string,
  contentType = "image/webp",
): Promise<string | null> {
  if (!isGoogleDriveBackupConfigured()) {
    if (!driveConfigWarned && process.env.VERCEL === "1") {
      driveConfigWarned = true;
      console.warn(
        "Google Drive image backup skipped: set GOOGLE_DRIVE_SERVICE_ACCOUNT_KEY and GOOGLE_DRIVE_FOLDER_ID.",
      );
    }
    return null;
  }

  const client = getDriveClient();
  if (!client) {
    return null;
  }

  const { drive, rootFolderId } = client;
  const safeFolder = sanitizeFolder(folder);
  const parentId = await getOrCreateSubfolder(drive, rootFolderId, safeFolder);
  const safeName = sanitizeFileName(fileName);

  const uploaded = await drive.files.create({
    requestBody: {
      name: safeName,
      parents: [parentId],
    },
    media: {
      mimeType: contentType,
      body: Readable.from(buffer),
    },
    fields: "id, webViewLink, webContentLink",
    supportsAllDrives: true,
  });

  const fileId = uploaded.data.id;
  if (!fileId) {
    throw new Error("Google Drive upload returned no file id.");
  }

  return (
    uploaded.data.webViewLink ||
    `https://drive.google.com/file/d/${fileId}/view`
  );
}
