# FOS Support

FOS Support is a React and Supabase web app for managing Feet on Street report submissions.

## Current scope

- Professional light-theme login page
- Supabase email and password authentication
- Responsive layout ready for dashboard expansion

## Tech stack

- React with Vite
- Supabase
- ESLint

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file with:

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

## Next planned features

- Report submission form
- Report history and status tracking
- Role-aware views for officers and supervisors
