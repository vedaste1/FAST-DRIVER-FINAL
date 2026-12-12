# FAST DRIVE

Professional transportation and safe driver booking for land, water and air.

Built with TanStack Start, TypeScript, React and Tailwind CSS, backed by Supabase.

## Development

You need Node.js and npm.

```sh
npm install
npm run dev
```

The dev server runs on http://localhost:8080.

## Environment variables

Create a `.env` file with the values from your Supabase project (Project Settings → API):

```sh
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable key>
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<publishable key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>
# Optional: AI advisor
OPENAI_API_KEY=<key>
OPENAI_MODEL=gpt-4o-mini
```

## Scripts

- `npm run dev` – start the dev server
- `npm run build` – production build
- `npm run preview` – preview the build
- `npm run lint` / `npm run format` – lint / format
- `npm test` – run the test suite

## Deployment

The app is deployed on Vercel at https://fast-driver.vercel.app. Set the
environment variables above in the Vercel project settings.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
- Supabase
