# Finance

A personal finance app: transactions, budgets, savings pots and monthly bills, all adding up to one balance. In English and Arabic.

**Live:** https://finance-teal-nine.vercel.app

## What it does

- **Try it without an account:** a visitor gets a month of sample numbers, kept in their own browser
- **An account** keeps the numbers on any device. It starts empty, or with the sample
- **Transactions** can be searched, filtered, sorted and paged, and the address remembers it all
- **Budgets** follow this month's spending by category
- **Pots** set money aside: what goes in comes out of the balance, and comes back when the pot is deleted
- **Bills** come from recurring transactions: paid, due soon or still to come
- **Every change shows at once,** and is taken back if it can't be saved

## How it is built

- React 19, TypeScript, Vite+, Tailwind CSS 4, TanStack Query, Radix
- Supabase: Postgres, Row Level Security, Auth. A visitor never downloads it
- One function works out what a change does to the numbers. The demo saves its answer, and an account shows it while Postgres does the same
- Tables are read directly and written only through Postgres functions, one change at a time per person, so the same money can't go into two pots
- Works from right to left and left to right, on a phone, and with a screen reader

## Run it

```bash
pnpm install
cp .env.example .env   # your own Supabase URL and publishable key
pnpm dev
```

Apply `supabase/migrations` to a Supabase project and expose the `finance` schema in its API settings.

The design is a [Frontend Mentor](https://www.frontendmentor.io) challenge. The code is mine.
