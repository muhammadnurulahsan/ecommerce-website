export const realPhoneNumber = '+14342997440';

export const isMobile = () => {
  return (
    Cypress.config('viewportWidth') <
    Cypress.env('mobileViewportWidthBreakpoint')
  );
};

export const setBrowserLanguage = (
  win: Cypress.AUTWindow,
  language?: 'en' | 'fr' | 'es' | 'de' | 'it' | 'pt' | 'ja' | 'ko' | 'zh',
) => {
  const languageToUse = language || 'en-US';
  Object.defineProperty(win.navigator, 'language', {
    value: languageToUse,
  });
  Object.defineProperty(win.navigator, 'languages', {
    value: [languageToUse],
  });

  Object.defineProperty(win.navigator, 'accept_languages', {
    value: [languageToUse],
  });
};
