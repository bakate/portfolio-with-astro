import { expect } from '@playwright/test';
import { fork } from 'node:child_process';
import path from 'node:path';

type ResendStandIn = 'accepts' | 'refuses' | 'unreachable';

type Email = {
  from: string;
  to: string;
  reply_to: string;
  subject: string;
  html: string;
  text: string;
};

type Run = {
  httpStatus: number;
  reply: string;
  sentEmails: Array<Email>;
  logs: string;
};

const settings = {
  RESEND_API_KEY: 'stand-in-key',
  RESEND_FROM_EMAIL: 'site@example.com',
  CONTACT_FORM_TO_EMAIL: 'owner@example.com',
};

/**
 * The contact service as the site and its owner see it: the built function
 * receives a message, answers the page, and sends an email through Resend,
 * which a local stand-in plays.
 */
export function createContactServiceUnderTest() {
  let resend: ResendStandIn = 'accepts';
  let configuration: Partial<typeof settings> = settings;
  let run: Run | undefined;

  const ran = (): Run => {
    if (!run) throw new Error('The contact service has not run yet');
    return run;
  };

  const onlyEmail = () => {
    expect(ran().sentEmails).toHaveLength(1);
    return ran().sentEmails[0];
  };

  const receive = (body: string) =>
    new Promise<Run>((resolve, reject) => {
      const service = fork(
        path.join(import.meta.dirname, 'built-contact-service.mjs'),
        {
          silent: true,
          env: {
            PATH: process.env.PATH,
            ...configuration,
            RESEND_STAND_IN: resend,
          },
        }
      );
      let logs = '';
      let answer: Omit<Run, 'logs'> | undefined;
      service.stdout?.on('data', (chunk) => (logs += chunk));
      service.stderr?.on('data', (chunk) => (logs += chunk));
      service.on('message', (message) => {
        answer = message as Omit<Run, 'logs'>;
      });
      service.on('error', reject);
      service.on('close', () =>
        answer
          ? resolve({ ...answer, logs })
          : reject(new Error(`The contact service crashed: ${logs}`))
      );
      service.send(body);
    });

  return {
    // Given / When

    givenResend(standIn: ResendStandIn) {
      resend = standIn;
    },

    givenTheServiceIsNotConfigured() {
      configuration = {};
    },

    async whenThePageSends(message: Record<string, string>) {
      run = await receive(JSON.stringify(message));
    },

    async whenSomeoneSendsRawText(text: string) {
      run = await receive(text);
    },

    // Then

    thenThePageIsAnswered(expected: {
      httpStatus: number;
      status: 'success' | 'error';
      message: string;
    }) {
      const { httpStatus, reply } = ran();
      expect(httpStatus).toBe(expected.httpStatus);
      expect(JSON.parse(reply)).toMatchObject({
        status: expected.status,
        message: expected.message,
      });
    },

    thenTheOwnerReceivesAnEmailAbout(facts: ReadonlyArray<string>) {
      const { to, html, text } = onlyEmail();
      expect(to).toBe('owner@example.com');
      for (const fact of facts) {
        expect(html).toContain(fact);
        expect(text).toContain(fact);
      }
    },

    thenReplyingWritesTo(address: string) {
      expect(onlyEmail().reply_to).toBe(address);
    },

    thenTheEmailShowsAsPlainWords(markup: string) {
      const { html, text } = onlyEmail();
      expect(html).not.toContain(markup);
      expect(text).toContain(markup);
    },

    thenNoEmailIsSent() {
      expect(ran().sentEmails).toEqual([]);
    },

    thenTheLogsKeepNothingOf(personalData: ReadonlyArray<string>) {
      for (const value of personalData) {
        expect(ran().logs).not.toContain(value);
      }
    },

    thenTheLogsSay(clue: string) {
      expect(ran().logs).toContain(clue);
    },
  };
}
