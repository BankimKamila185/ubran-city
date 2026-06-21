import * as crypto from 'crypto';
import * as fs from 'fs';
import logger from '../utils/logger';

let ephemeralSecret: string | null = null;
let vaultSecret: string | null = null;

type VaultSecretResponse = {
  data?: {
    data?: Record<string, unknown>;
  } & Record<string, unknown>;
};

function readSecretFromFile(): string | null {
  if (!process.env.JWT_SECRET_FILE) {
    return null;
  }

  try {
    const fileContent = fs.readFileSync(process.env.JWT_SECRET_FILE, 'utf-8').trim();
    if (fileContent.length >= 32) {
      return fileContent;
    }
    logger.warn(
      { path: process.env.JWT_SECRET_FILE },
      'JWT_SECRET_FILE does not contain a sufficiently long secret'
    );
  } catch (error) {
    logger.error({ err: error, path: process.env.JWT_SECRET_FILE }, 'Failed to read JWT_SECRET_FILE');
  }

  return null;
}

export async function initializeJwtSecret(): Promise<void> {
  if (process.env.JWT_SECRET || process.env.JWT_SECRET_FILE || !process.env.VAULT_ADDR) {
    return;
  }

  const vaultToken = process.env.VAULT_TOKEN;
  const vaultSecretPath = process.env.VAULT_JWT_SECRET_PATH || 'secret/data/metrocore/backend';
  const vaultSecretKey = process.env.VAULT_JWT_SECRET_KEY || 'jwt_secret';

  if (!vaultToken) {
    logger.warn('VAULT_ADDR is set but VAULT_TOKEN is missing; skipping Vault JWT secret lookup');
    return;
  }

  const vaultUrl = new URL(`/v1/${vaultSecretPath.replace(/^\/+/, '')}`, process.env.VAULT_ADDR);
  const response = await fetch(vaultUrl, {
    headers: {
      'X-Vault-Token': vaultToken,
    },
  });

  if (!response.ok) {
    throw new Error(`Vault JWT secret lookup failed with status ${response.status}`);
  }

  const payload = (await response.json()) as VaultSecretResponse;
  const data = payload.data?.data || payload.data;
  const value = data?.[vaultSecretKey];

  if (typeof value !== 'string' || value.length < 32) {
    throw new Error(`Vault secret key ${vaultSecretKey} is missing or shorter than 32 characters`);
  }

  vaultSecret = value;
  logger.info({ path: vaultSecretPath, key: vaultSecretKey }, 'Loaded JWT secret from Vault');
}

export function getJwtSecret(): string {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  const fileSecret = readSecretFromFile();
  if (fileSecret) {
    return fileSecret;
  }

  if (vaultSecret) {
    return vaultSecret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET, JWT_SECRET_FILE, or Vault JWT secret must be configured in production.');
  }

  if (ephemeralSecret) {
    return ephemeralSecret;
  }

  logger.warn(
    'JWT_SECRET is missing. Generated an in-memory development-only secret for this process.'
  );

  ephemeralSecret = crypto.randomBytes(32).toString('hex');

  return ephemeralSecret;
}
