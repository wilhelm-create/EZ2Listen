import {
  CloudSyncProfileSchema,
  DRIVE_PROFILE_FILENAME,
  type CloudSyncProfile,
} from './cloud-sync-schema';

const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';

export class DriveApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

interface DriveFilesListResponse {
  files?: Array<{
    id?: string;
    modifiedTime?: string;
  }>;
}

interface DriveUploadResponse {
  id?: string;
  modifiedTime?: string;
}

export async function findDriveProfileFileId(
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  const q = `name='${DRIVE_PROFILE_FILENAME}' and trashed=false`;
  const url = `${DRIVE_FILES_URL}?spaces=appDataFolder&q=${encodeURIComponent(q)}&fields=files(id,modifiedTime)&pageSize=5`;

  const response = await fetchImpl(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new DriveApiError(`Drive list failed with HTTP ${response.status}`, response.status);
  }

  const data = (await response.json()) as DriveFilesListResponse;
  const firstId = data.files?.[0]?.id;
  return typeof firstId === 'string' && firstId.length > 0 ? firstId : null;
}

export async function readDriveProfile(
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<{ fileId: string | null; profile: CloudSyncProfile | null }> {
  const fileId = await findDriveProfileFileId(accessToken, fetchImpl);
  if (!fileId) {
    return { fileId: null, profile: null };
  }

  const response = await fetchImpl(
    `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?alt=media`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (response.status === 404) {
    return { fileId: null, profile: null };
  }

  if (!response.ok) {
    throw new DriveApiError(`Drive download failed with HTTP ${response.status}`, response.status);
  }

  try {
    const raw = (await response.json()) as unknown;
    const parsed = CloudSyncProfileSchema.safeParse(raw);
    if (!parsed.success) {
      return { fileId, profile: null };
    }
    return { fileId, profile: parsed.data };
  } catch {
    return { fileId, profile: null };
  }
}

export async function writeDriveProfile(
  accessToken: string,
  profile: CloudSyncProfile,
  existingFileId?: string | null,
  fetchImpl: typeof fetch = fetch,
): Promise<{ fileId: string; updatedAtIso: string }> {
  const validated = CloudSyncProfileSchema.parse(profile);
  const serialized = JSON.stringify(validated);

  const targetFileId =
    existingFileId === undefined
      ? await findDriveProfileFileId(accessToken, fetchImpl)
      : existingFileId;

  if (targetFileId) {
    const patchRes = await fetchImpl(
      `${DRIVE_UPLOAD_URL}/${encodeURIComponent(targetFileId)}?uploadType=media&fields=id,modifiedTime`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: serialized,
      },
    );

    if (patchRes.ok) {
      const updated = (await patchRes.json()) as DriveUploadResponse;
      return {
        fileId: updated.id || targetFileId,
        updatedAtIso: validated.updatedAtIso,
      };
    }

    if (patchRes.status !== 404) {
      throw new DriveApiError(`Drive update failed with HTTP ${patchRes.status}`, patchRes.status);
    }
  }

  const boundary = `ez2listen_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const metadata = JSON.stringify({
    name: DRIVE_PROFILE_FILENAME,
    parents: ['appDataFolder'],
    mimeType: 'application/json',
  });

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    serialized,
    `--${boundary}--`,
    '',
  ].join('\r\n');

  const createRes = await fetchImpl(
    `${DRIVE_UPLOAD_URL}?uploadType=multipart&fields=id,modifiedTime`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    },
  );

  if (!createRes.ok) {
    throw new DriveApiError(`Drive create failed with HTTP ${createRes.status}`, createRes.status);
  }

  const created = (await createRes.json()) as DriveUploadResponse;
  if (!created.id) {
    throw new DriveApiError('Drive create succeeded without returning a file id', 502);
  }

  return {
    fileId: created.id,
    updatedAtIso: validated.updatedAtIso,
  };
}
