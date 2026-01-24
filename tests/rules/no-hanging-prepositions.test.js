/**
 * @fileoverview Tests for no-hanging-prepositions rule
 */

const { RuleTester } = require('eslint');
const rule = require('../../lib/rules/no-hanging-prepositions');

const ruleTester = new RuleTester({
  parserOptions: {
    ecmaVersion: 2018,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
});

// Helper to create non-breaking space
const nbsp = String.fromCharCode(0xA0);

ruleTester.run('no-hanging-prepositions', rule, {
  valid: [
    // Already has non-breaking space after preposition
    {
      code: `<div>Текст в${nbsp}коробке</div>`,
    },
    {
      code: `<p>Он и${nbsp}она</p>`,
    },
    // Already wrapped in JSX expression
    {
      code: '<div>{`Текст в коробке`}</div>',
    },
    // Text without problematic prepositions
    {
      code: '<div>Простой текст</div>',
    },
    // Empty text
    {
      code: '<div></div>',
    },
    // Whitespace only
    {
      code: '<div>   </div>',
    },
    // Already has non-breaking space before particle
    {
      code: `<div>Пойдём${nbsp}же</div>`,
    },
    // Already has non-breaking space before particle "бы"
    {
      code: `<div>Я${nbsp}бы хотел</div>`,
    },
    // Multiple non-breaking spaces already in place
    {
      code: `<div>Мы с${nbsp}ним и${nbsp}с${nbsp}ней</div>`,
    },
  ],

  invalid: [
    // Preposition "в" needs nbsp after it
    {
      code: '<div>Текст в коробке</div>',
      output: '<div>{`Текст в\\u00A0коробке`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'в' },
        },
      ],
    },
    // Preposition "и" needs nbsp after it
    {
      code: '<p>Он и она</p>',
      output: '<p>{`Он и\\u00A0она`}</p>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'и' },
        },
      ],
    },
    // Preposition "на" needs nbsp after it
    {
      code: '<span>на столе</span>',
      output: '<span>{`на\\u00A0столе`}</span>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'на' },
        },
      ],
    },
    // Preposition "с" needs nbsp after it
    {
      code: '<div>Работа с данными</div>',
      output: '<div>{`Работа с\\u00A0данными`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'с' },
        },
      ],
    },
    // Multiple prepositions in one text
    {
      code: '<div>Он пошёл в магазин за хлебом</div>',
      output: '<div>{`Он пошёл в\\u00A0магазин за\\u00A0хлебом`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'в' },
        },
      ],
    },
    // Particle "же" needs nbsp before it
    {
      code: '<div>Пойдём же</div>',
      output: '<div>{`Пойдём\\u00A0же`}</div>',
      errors: [
        {
          messageId: 'hangingParticle',
          data: { word: 'же' },
        },
      ],
    },
    // Particle "ли" needs nbsp before it
    {
      code: '<p>Правда ли это</p>',
      output: '<p>{`Правда\\u00A0ли это`}</p>',
      errors: [
        {
          messageId: 'hangingParticle',
          data: { word: 'ли' },
        },
      ],
    },
    // Particle "бы" needs nbsp before it
    {
      code: '<span>Я бы хотел</span>',
      output: '<span>{`Я\\u00A0бы хотел`}</span>',
      errors: [
        {
          messageId: 'hangingParticle',
          data: { word: 'бы' },
        },
      ],
    },
    // Complex case with both prepositions and particles
    // Note: Rule reports first violation found (preposition "в" in this case)
    {
      code: '<div>Я бы пошёл в кино</div>',
      output: '<div>{`Я\\u00A0бы пошёл в\\u00A0кино`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'в' },
        },
      ],
    },
    // Special symbols like №
    {
      code: '<div>Дом № 5</div>',
      output: '<div>{`Дом №\\u00A05`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: '№' },
        },
      ],
    },
    // Organizations like ООО
    {
      code: '<div>ООО Компания</div>',
      output: '<div>{`ООО\\u00A0Компания`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'ООО' },
        },
      ],
    },
    // Case insensitive matching
    {
      code: '<div>Текст В коробке</div>',
      output: '<div>{`Текст В\\u00A0коробке`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'В' },
        },
      ],
    },
    // Preposition at the beginning
    {
      code: '<div>В начале было слово</div>',
      output: '<div>{`В\\u00A0начале было слово`}</div>',
      errors: [
        {
          messageId: 'hangingPreposition',
          data: { word: 'В' },
        },
      ],
    },
  ],
});

console.log('All tests passed!');
