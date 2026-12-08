export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'body-max-line-length': [2, 'always', 100],
    'scope-enum': [
      2,
      'always',
      ['mobile', 'web', 'desktop', 'api', 'db', 'theme', 'config', 'deps', 'docs', 'repo']
    ]
  }
};
