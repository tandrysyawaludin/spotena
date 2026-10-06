import { handle, json } from '@/server/http';
import type { PricingResponse } from '@/types';

export const GET = handle(async () => json<PricingResponse>({ is_free: true }));
