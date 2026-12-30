import { test } from '@playwright/test';
import type { LanguageCode } from '@/i18n/ui';
import { createContactServiceUnderTest } from './support/contact-service-under-test';

const languages = {
  fr: {
    name: 'French',
    sent: 'Message envoyé avec succès !',
    notSent: "Échec de l'envoi du message.",
    invalid: 'Validation du formulaire échouée.',
  },
  en: {
    name: 'English',
    sent: 'Message sent successfully!',
    notSent: 'Failed to send the message.',
    invalid: 'Form validation failed.',
  },
} as const satisfies Record<
  LanguageCode,
  { name: string; sent: string; notSent: string; invalid: string }
>;

const recruiter = {
  firstName: 'Camille',
  lastName: 'Martin',
  email: 'camille.martin@example.com',
  company: 'Acme',
  message: 'Un poste Full-Stack TypeScript pourrait vous plaire.',
};

for (const [lang, copy] of Object.entries(languages)) {
  test(`Given a recruiter on the ${copy.name} site, when their message is received, then the owner gets all of it by email and the page confirms it in ${copy.name}`, async () => {
    const service = createContactServiceUnderTest();
    await service.whenThePageSends({ ...recruiter, lang });
    service.thenTheOwnerReceivesAnEmailAbout(Object.values(recruiter));
    service.thenThePageIsAnswered({
      httpStatus: 200,
      status: 'success',
      message: copy.sent,
    });
  });

  test(`Given a message with a mistake on the ${copy.name} site, when it is received, then nothing is sent and the page says so in ${copy.name}`, async () => {
    const service = createContactServiceUnderTest();
    await service.whenThePageSends({ ...recruiter, email: 'camille', lang });
    service.thenNoEmailIsSent();
    service.thenThePageIsAnswered({
      httpStatus: 400,
      status: 'error',
      message: copy.invalid,
    });
  });

  for (const trouble of ['refuses', 'unreachable'] as const) {
    test(`Given an email provider that is ${trouble === 'refuses' ? 'refusing messages' : trouble}, when a message is received on the ${copy.name} site, then the page says in ${copy.name} that it was not sent`, async () => {
      const service = createContactServiceUnderTest();
      service.givenResend(trouble);
      await service.whenThePageSends({ ...recruiter, lang });
      service.thenThePageIsAnswered({
        httpStatus: 500,
        status: 'error',
        message: copy.notSent,
      });
    });
  }

  test(`Given a contact service without its settings, when a message is received on the ${copy.name} site, then the page says in ${copy.name} that it was not sent and the logs name what is missing`, async () => {
    const service = createContactServiceUnderTest();
    service.givenTheServiceIsNotConfigured();
    await service.whenThePageSends({ ...recruiter, lang });
    service.thenThePageIsAnswered({
      httpStatus: 500,
      status: 'error',
      message: copy.notSent,
    });
    service.thenTheLogsSay('RESEND_API_KEY');
  });
}

test('Given a message received by email, when the owner replies, then the reply goes to the recruiter', async () => {
  const service = createContactServiceUnderTest();
  await service.whenThePageSends({ ...recruiter, lang: 'fr' });
  service.thenReplyingWritesTo(recruiter.email);
});

test('Given a visitor who writes markup, when their message is received, then the email shows it as plain words', async () => {
  const markup = '<a href="https://example.com">Cliquez ici</a>';
  const service = createContactServiceUnderTest();
  await service.whenThePageSends({ ...recruiter, message: markup, lang: 'fr' });
  service.thenTheEmailShowsAsPlainWords(markup);
});

for (const resend of ['accepts', 'refuses', 'unreachable'] as const) {
  test(`Given an email provider in the state "${resend}", when a message is received, then the logs keep none of the visitor's personal data`, async () => {
    const service = createContactServiceUnderTest();
    service.givenResend(resend);
    await service.whenThePageSends({ ...recruiter, lang: 'fr' });
    service.thenTheLogsKeepNothingOf(Object.values(recruiter));
  });
}

test('Given a robot, when it sends something that is not a message, then nothing is sent and it is refused', async () => {
  const service = createContactServiceUnderTest();
  await service.whenSomeoneSendsRawText('not a message');
  service.thenNoEmailIsSent();
  service.thenThePageIsAnswered({
    httpStatus: 400,
    status: 'error',
    message: 'Validation du formulaire échouée.',
  });
});
