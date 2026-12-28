export const CATEGORIES = [
  'entertainment',
  'bills',
  'groceries',
  'dining-out',
  'transportation',
  'personal-care',
  'education',
  'lifestyle',
  'shopping',
  'general',
] as const;

/** The colours a budget or a pot can take: each is a `--color-theme-*` in `finance.css`. */
export const THEMES = [
  'green',
  'yellow',
  'cyan',
  'navy',
  'red',
  'purple',
  'turquoise',
  'brown',
  'magenta',
  'blue',
  'navy-grey',
  'army',
  'gold',
  'orange',
] as const;

export const SORTS = ['latest', 'oldest', 'a-to-z', 'z-to-a', 'highest', 'lowest'] as const;

export const PAGE_SIZE = 10;
/** A bill is due soon this many days ahead. */
export const SOON = 5;

/** What the database accepts, too. */
export const LONGEST_NAME = 30;
export const MOST_MONEY = 9_999_999.99;

export const DEMO_STORAGE_KEY = 'finance-demo';
export const SIDEBAR_STORAGE_KEY = 'finance-sidebar';
