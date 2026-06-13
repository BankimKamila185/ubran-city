import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

let ephemeralSecret: string | null = null;

export function getJwtSecret(): string {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  const secretFilePath = path.join(process.cwd(), 'jwt_secret.txt');
  if (fs.existsSync(secretFilePath)) {
    try {
      const fileContent = fs.readFileSync(secretFilePath, 'utf-8').trim();
      if (fileContent.length >= 32) {
        return fileContent;
      }
    } catch (e) {
      console.error('Failed to read jwt_secret.txt:', e);
    }
  }

  if (ephemeralSecret) {
    return ephemeralSecret;
  }

  console.warn(
    'WARNING: JWT_SECRET environment variable or jwt_secret.txt is missing. ' +
    'Generating an ephemeral, instance-isolated secret key for this session.'
  );

  ephemeralSecret = crypto.randomBytes(32).toString('hex');
  
  // Try to persist it locally for development convenience
  try {
    fs.writeFileSync(secretFilePath, ephemeralSecret, 'utf-8');
    console.log(`Saved ephemeral secret key to ${secretFilePath} for persistence.`);
  } catch (e) {
    console.error('Failed to persist ephemeral secret key to file:', e);
  }

  return ephemeralSecret;
}
