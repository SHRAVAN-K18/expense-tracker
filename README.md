# Expense Tracker

Track spending by month, with a category breakdown, monthly budget, search, editing and CSV export. Each user has their own login and data.

## Tech used

- HTML, CSS, JavaScript (static files, no build step)
- [Supabase](https://supabase.com): Postgres database and authentication

There is no backend server. The browser talks to Supabase directly, and Row Level Security
policies in the database make sure users can only see and change their own expenses.

## Run locally

```
npx serve
```

Then open the printed URL.

## Hosting

Supabase hosts the database and login, but not HTML pages. Put these files on any static host,
for example GitHub Pages (Settings > Pages > Deploy from a branch > `main` / root).

In the Supabase dashboard:

1. Authentication > URL Configuration: set the Site URL to the hosted address, and add
   `<hosted address>/**` to the redirect URLs. Password reset links need this.
2. Authentication > Emails > SMTP Settings: set up custom SMTP. The built-in email service only
   sends to members of your Supabase organization, so other users would not get reset emails.
3. Authentication > Sign In / Providers > Email: without custom SMTP, turn off "Confirm email",
   or new users cannot sign up.

To use a different Supabase project, run the SQL in `supabase/migrations` there and update
`supabase-client.js`.

## Author

Shravan 24BTRCT123, Section CSE C
