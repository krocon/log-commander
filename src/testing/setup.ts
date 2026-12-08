// Pin jsdom's navigator language to German for the existing unit test suite.
// Production defaults to `language: 'system'` and resolves the real OS/browser locale
// (falling back to English for unsupported locales).
if (typeof navigator !== 'undefined') {
  Object.defineProperty(navigator, 'language', {
    value: 'de-DE',
    configurable: true,
  });
  Object.defineProperty(navigator, 'languages', {
    value: ['de-DE', 'de'],
    configurable: true,
  });
}
