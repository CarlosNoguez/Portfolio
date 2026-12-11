import { test, expect } from '@playwright/test';
import { altLangPath, assetPath, getLangFromPath, localizedPath, t, ui } from '../../src/i18n/ui';

test.describe('i18n helpers', () => {
  test('localizedPath adds base, language and trailing slash', () => {
    expect(localizedPath('es', '/work/eight/')).toBe('/Portfolio/es/work/eight/');
    expect(localizedPath('en', '/work/eight/')).toBe('/Portfolio/work/eight/');
    expect(localizedPath('en', '/')).toBe('/Portfolio/');
    expect(localizedPath('es', '/')).toBe('/Portfolio/es/');
    expect(localizedPath('en', 'work/sebox')).toBe('/Portfolio/work/sebox/');
    expect(localizedPath('en', '/#contact')).toBe('/Portfolio/#contact');
    expect(localizedPath('es', '/work/eight/#decisions')).toBe('/Portfolio/es/work/eight/#decisions');
  });

  test('altLangPath returns the same page in the other language', () => {
    expect(altLangPath('/Portfolio/')).toBe('/Portfolio/es/');
    expect(altLangPath('/Portfolio/es/')).toBe('/Portfolio/');
    expect(altLangPath('/Portfolio/es')).toBe('/Portfolio/');
    expect(altLangPath('/Portfolio/work/sebox/')).toBe('/Portfolio/es/work/sebox/');
    expect(altLangPath('/Portfolio/es/work/sebox/')).toBe('/Portfolio/work/sebox/');
    expect(altLangPath('/Portfolio/estudio/')).toBe('/Portfolio/es/estudio/');
  });

  test('getLangFromPath, assetPath, t', () => {
    expect(getLangFromPath('/Portfolio/es/work/eight/')).toBe('es');
    expect(getLangFromPath('/Portfolio/work/eight/')).toBe('en');
    expect(assetPath('/Carlos_Noguez_Resume_2026.pdf')).toBe('/Portfolio/Carlos_Noguez_Resume_2026.pdf');
    expect(t('es')).toBe(ui.es);
    expect(Object.keys(ui.en).sort()).toEqual(Object.keys(ui.es).sort());
  });
});
