# Bean & Bolt order intake POC

Order-intake page for Bean & Bolt Roasters (AI Transformation course, Session 1).
See CLAUDE.md for the business rules and expected-outputs.md for the test cases.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
npm run preview  # serve the built site
```

## Deploy on Render (Static Site)

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
