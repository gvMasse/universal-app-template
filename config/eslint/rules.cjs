const shared = {
  'max-len': [
    'error',
    {
      code: 100,
      ignoreUrls: true,
      ignoreStrings: true,
      ignoreTemplateLiterals: true,
      ignoreRegExpLiterals: true
    }
  ],
  'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
  'max-params': ['error', { max: 4 }],
  complexity: ['error', { max: 7, variant: 'modified' }],
  'no-console': ['error', { allow: ['warn', 'error'] }],
  'no-param-reassign': ['error', { props: true }],
  'prefer-const': 'error',
  eqeqeq: ['error', 'smart']
};

const tests = {
  'max-lines-per-function': 'off'
};

const scripts = {
  'no-console': 'off'
};

module.exports = { shared, tests, scripts };
