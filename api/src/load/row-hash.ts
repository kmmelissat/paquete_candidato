import { createHash } from 'node:crypto';

export const rowHash = (rawLine: string): string => createHash('sha256').update(rawLine).digest('hex');
