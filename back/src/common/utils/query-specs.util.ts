import { Request } from 'express';
export function extractSpecsFromQuery(req: Request): Record<string, string> | undefined {
  const specs: Record<string, string> = {};

  for (const [key, value] of Object.entries(req.query as Record<string, unknown>)) {
    const match = key.match(/^specs\[(.+)\]$/);
    if (match && typeof value === 'string' && value.trim()) {
      specs[match[1]] = value;
    }
  }

  return Object.keys(specs).length > 0 ? specs : undefined;
}
