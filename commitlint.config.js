export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        'home',
        'projects',
        'experience',
        'blog',
        'tips',
        'contact',
        'i18n',
        'tooling',
        'deps',
      ],
    ],
  },
};
