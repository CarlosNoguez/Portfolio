import type { Lang } from '../../i18n/types';
import { stripLangPath } from '../../i18n/ui';

export type Slug = 'eight' | 'sebox';

/**
 * The MDX bodies use bare <ArchitectureDiagram /> and <Figure /> tags with no
 * project or language props. The case-study route is /[es/]work/<slug>/, so
 * the bound components read both from the page URL.
 */
export function caseContext(pathname: string): { lang: Lang; slug: Slug } {
  const { lang, path } = stripLangPath(pathname);
  const m = path.match(/^\/work\/(eight|sebox)\/?/);
  if (!m) throw new Error(`case-study component used outside a case-study route: ${pathname}`);
  return { lang, slug: m[1] as Slug };
}
