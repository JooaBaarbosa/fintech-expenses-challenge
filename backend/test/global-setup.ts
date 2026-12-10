import { execSync } from 'node:child_process';
import { config } from 'dotenv';

export default function globalSetup(): void {
  config({ path: '.env.test', override: true, quiet: true });
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
