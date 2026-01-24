/**
 * ESLint plugin for Russian typography rules
 * Prevents hanging prepositions by inserting non-breaking spaces
 */

const noHangingPrepositions = require('./rules/no-hanging-prepositions');

module.exports = {
  rules: {
    'no-hanging-prepositions': noHangingPrepositions,
  },
  configs: {
    recommended: {
      plugins: ['ru-typography'],
      rules: {
        'ru-typography/no-hanging-prepositions': 'warn',
      },
    },
  },
};
