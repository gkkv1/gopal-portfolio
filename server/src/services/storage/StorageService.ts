import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env';

export interface StoredFile {
  storageKey: string;
  storageDriver: 'local' | 'cloudinary';
}

function localPath(key: string) {
  const root = path.resolve(process.cwd(), env.LOCAL_UPLOAD_DIR);
  const resolved = path.resolve(root, key);
  if (!resolved.startsWith(`${root}${path.sep}`)) throw new Error('Invalid storage key.');
  return resolved;
}

function configureCloudinary() {
  if (!env.CLOUDINARY_URL) throw new Error('CLOUDINARY_URL is required for Cloudinary storage.');
  const credentials = new URL(env.CLOUDINARY_URL);
  cloudinary.config({
    cloud_name: credentials.hostname.split('.')[0],
    api_key: credentials.username,
    api_secret: credentials.password,
    secure: true,
  });
}

export const storageService = {
  async putPdf(buffer: Buffer): Promise<StoredFile> {
    const id = randomUUID();
    if (env.STORAGE_DRIVER === 'cloudinary') {
      configureCloudinary();
      const publicId = `portfolio/resumes/${id}.pdf`;
      await new Promise<void>((resolve, reject) => {
        const upload = cloudinary.uploader.upload_stream({
          resource_type: 'raw', public_id: publicId, overwrite: false,
          use_filename: false, unique_filename: false, tags: ['portfolio-resume'],
        }, (error) => error ? reject(error) : resolve());
        upload.end(buffer);
      });
      return { storageKey: publicId, storageDriver: 'cloudinary' };
    }
    const storageKey = path.join('resumes', `${id}.pdf`).replace(/\\/g, '/');
    const destination = localPath(storageKey);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, buffer, { flag: 'wx' });
    return { storageKey, storageDriver: 'local' };
  },

  async readPdf(storageKey: string, driver: 'local' | 'cloudinary'): Promise<Buffer> {
    if (driver === 'cloudinary') {
      configureCloudinary();
      const url = cloudinary.url(storageKey, { resource_type: 'raw', secure: true });
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Stored PDF could not be retrieved (${response.status}).`);
      return Buffer.from(await response.arrayBuffer());
    }
    return readFile(localPath(storageKey));
  },

  async deletePdf(storageKey: string, driver: 'local' | 'cloudinary') {
    if (driver === 'cloudinary') {
      configureCloudinary();
      await cloudinary.uploader.destroy(storageKey, { resource_type: 'raw', invalidate: true });
      return;
    }
    await unlink(localPath(storageKey)).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error;
    });
  },
};