# Finance

A personal finance app: a Frontend Mentor challenge, built full-stack. The rules in the parent folder's `CLAUDE.md` apply. This file adds what is specific to this app and wins where the two differ.

- **Design:** the Figma file in the parent's `designs/finance`. Never copy it into this repository. Its tokens are in `src/app-config/finance.css`: `type-*` for text, `theme-*` for the colours of budgets and pots
- **Changes:** everything that can happen is a `MoneyChange`. `applyChange` works out the result in the browser, the `finance` functions in the database. Change both together
- **Where the numbers live:** `useMoneyStore` picks the account's database or, for a visitor, the demo in their browser
- **Today:** `useToday`. The demo stays in August 2024, the month of its sample numbers
- **Limits** are in `src/lib/constants/finance.ts` and in the migration's checks. Change both together
- **Pictures:** no photos of women. People without a picture get their initials
- **Database:** the `finance` schema of the shared `portfolio` project. Migrations go through that project's own history, with names starting `finance_`
