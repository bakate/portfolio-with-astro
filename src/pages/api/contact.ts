import type { APIRoute } from 'astro';
// biome-ignore lint/plugin: the feature's index loads the page and its React form, which the API route must not.
import { receiveContactMessage } from '@/features/contact/server';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body: unknown = await request.json().catch(() => null);
  const { httpStatus, reply } = await receiveContactMessage(body);
  return Response.json(reply, { status: httpStatus });
};
