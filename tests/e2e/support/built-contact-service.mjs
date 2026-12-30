/**
 * Runs the built contact function once, in a process of its own: it reads its
 * settings when it starts. Resend is played by a stand-in, so no email leaves.
 */
const sentEmails = [];

globalThis.fetch = async (url, init) => {
  if (String(url) !== 'https://api.resend.com/emails') {
    throw new Error(`Unexpected request to ${url}`);
  }
  if (process.env.RESEND_STAND_IN === 'unreachable') {
    throw new TypeError('fetch failed');
  }
  if (process.env.RESEND_STAND_IN === 'refuses') {
    return Response.json(
      { name: 'validation_error', message: 'Refused', statusCode: 422 },
      { status: 422 }
    );
  }
  sentEmails.push(JSON.parse(init.body));
  return Response.json({ id: 'email-1' });
};

process.once('message', async (body) => {
  const { default: site } =
    await import('../../../.vercel/output/functions/_render.func/.vercel/output/server/entry.mjs');
  const response = await site.fetch(
    new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    })
  );
  const answer = {
    httpStatus: response.status,
    reply: await response.text(),
    sentEmails,
  };
  process.send(answer, () => process.disconnect());
});
