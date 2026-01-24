/**
 * @fileoverview Prevents hanging prepositions in Russian text by enforcing non-breaking spaces
 * @author ESLint Plugin RU Typography
 */

const PREPOSITIONS_WITH_NBSP_AFTER = [
  "а", "без", "безо", "будто", "в", "во", "ведь", "вне", "вот",
  "всё", "где", "да", "даже", "для", "до", "если", "есть", "ещё", "за",
  "и", "из", "изо", "из-за", "из-под", "или", "иль", "к", "ко", "как",
  "либо", "между", "на", "над", "надо", "не", "ни", "но", "о", "об", "обо",
  "около", "оно", "от", "ото", "перед", "по", "по-за", "по-над", "под", "подо",
  "после", "при", "про", "ради", "с", "со", "сквозь", "так", "также", "там",
  "тем", "то", "тогда", "того", "тоже", "у", "хоть", "хотя", "чего", "через",
  "что", "чтобы", "это", "№", "§", "АО", "ОАО", "ЗАО", "ООО", "ПАО",
];

const PARTICLES_WITH_NBSP_BEFORE = ["б", "бы", "ж", "же", "ли", "ль"];

/**
 * Escapes special regex characters in a string
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Creates a regex pattern for prepositions that need nbsp after them
 */
function createPrepositionAfterPattern() {
  const escaped = PREPOSITIONS_WITH_NBSP_AFTER.map(escapeRegex);
  // Match preposition followed by a regular space (not nbsp)
  // Note: \b doesn't work with Cyrillic, so we use (?:^| ) for word start
  // Note: \s includes nbsp (U+00A0), so we explicitly use space character
  return new RegExp(
    `(?:^| )(${escaped.join('|')}) +`,
    'gi'
  );
}

/**
 * Creates a regex pattern for particles that need nbsp before them
 */
function createParticleBeforePattern() {
  const escaped = PARTICLES_WITH_NBSP_BEFORE.map(escapeRegex);
  // Match regular space followed by particle (not nbsp)
  // Note: \b doesn't work with Cyrillic, so we use (?: |$) for word end
  // Note: \s includes nbsp (U+00A0), so we explicitly use space character
  return new RegExp(
    ` +(${escaped.join('|')})(?:$| )`,
    'gi'
  );
}

/**
 * Checks if text is already wrapped in JSX expression
 */
function isInJSXExpression(node) {
  return node.parent && node.parent.type === 'JSXExpressionContainer';
}

/**
 * Replaces regular spaces with non-breaking spaces after prepositions and before particles
 * Returns text with unicode escape sequences (\u00A0) instead of actual nbsp characters
 */
function fixText(text) {
  const prepositionPattern = createPrepositionAfterPattern();
  const particlePattern = createParticleBeforePattern();

  let fixed = text;

  // Replace space after prepositions with nbsp literal
  fixed = fixed.replace(prepositionPattern, (match, preposition) => {
    // match includes leading whitespace, so preserve it
    const leadingSpace = match.startsWith(' ') || match.startsWith('\n') || match.startsWith('\t') ? match[0] : '';
    return leadingSpace + preposition + '\\u00A0';
  });

  // Replace space before particles with nbsp literal
  fixed = fixed.replace(particlePattern, (match, particle) => {
    // Check if particle is followed by space or end
    const trailingSpace = match.endsWith(' ') || match.endsWith('\n') || match.endsWith('\t') ? match[match.length - 1] : '';
    return '\\u00A0' + particle + trailingSpace;
  });

  return fixed;
}

/**
 * Checks if text needs fixing
 */
function needsFix(text) {
  const prepositionPattern = createPrepositionAfterPattern();
  const particlePattern = createParticleBeforePattern();

  return prepositionPattern.test(text) || particlePattern.test(text);
}

module.exports = {
  meta: {
    type: 'layout',
    docs: {
      description: 'Prevents hanging prepositions in Russian text by enforcing non-breaking spaces',
      category: 'Stylistic Issues',
      recommended: true,
    },
    fixable: 'whitespace',
    schema: [],
    messages: {
      hangingPreposition: 'Preposition "{{word}}" should be followed by a non-breaking space (\\u00A0) to prevent hanging',
      hangingParticle: 'Particle "{{word}}" should be preceded by a non-breaking space (\\u00A0) to prevent hanging',
    },
  },

  create(context) {
    return {
      JSXText(node) {
        // Skip if already in JSX expression
        if (isInJSXExpression(node)) {
          return;
        }

        const text = node.value;

        // Skip empty or whitespace-only text
        if (!text || !text.trim()) {
          return;
        }

        // Check if text needs fixing
        if (!needsFix(text)) {
          return;
        }

        const sourceCode = context.getSourceCode();
        const prepositionPattern = createPrepositionAfterPattern();
        const particlePattern = createParticleBeforePattern();

        // Find all violations for prepositions
        let match;
        while ((match = prepositionPattern.exec(text)) !== null) {
          const preposition = match[1];

          context.report({
            node,
            messageId: 'hangingPreposition',
            data: {
              word: preposition,
            },
            fix(fixer) {
              const fixedText = fixText(text);
              // Wrap in JSX expression with template literal
              const replacement = `{\`${fixedText}\`}`;
              return fixer.replaceText(node, replacement);
            },
          });

          // Report only once per node to avoid duplicate fixes
          break;
        }

        // Reset regex lastIndex
        prepositionPattern.lastIndex = 0;

        // Find all violations for particles (only if no preposition violations found)
        if (!match) {
          while ((match = particlePattern.exec(text)) !== null) {
            const particle = match[1];

            context.report({
              node,
              messageId: 'hangingParticle',
              data: {
                word: particle,
              },
              fix(fixer) {
                const fixedText = fixText(text);
                // Wrap in JSX expression with template literal
                const replacement = `{\`${fixedText}\`}`;
                return fixer.replaceText(node, replacement);
              },
            });

            // Report only once per node
            break;
          }
        }
      },
    };
  },
};
