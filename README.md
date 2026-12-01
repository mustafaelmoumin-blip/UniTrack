# UniTrack

UniTrack is a study planner for keeping assignments, tests, and catch-up lessons together across courses. Anyone can view the planner. Students who sign in with Google or GitHub can add, edit, and delete study items.

## Features

The planner lets students create, view, edit, and delete study items. Each item has a type, course, title, due date, status, and optional notes. Deleting an item asks for confirmation first. The site also has a home page, shared navigation, and a footer.

Google and GitHub sign-in are used to protect changes. Visitors who are not signed in can still open the planner and read the saved items.

## Built with

Node.js, Express, EJS, MongoDB Atlas, Mongoose, `express-session`, and the custom CSS in `public/styles.css`.

## Project files

`app.js` configures Express and sessions. `server.js` starts the app. `config/db.js` connects to MongoDB. `models/StudyItem.js` defines planner items. `routes/` contains the home, planner, and sign-in routes. Page templates are in `views/`, and the stylesheet is in `public/`.

## Run locally

Install the packages with `npm install`. In the project folder, create `.env` from `.env.example`. Fill in your MongoDB Atlas URI and the Google and GitHub OAuth app credentials. Keep `.env` private; it is excluded from Git.

Use these local callback URLs when registering the OAuth apps:

`http://localhost:3000/auth/google/callback`

`http://localhost:3000/auth/github/callback`

Set a long random value for `SESSION_SECRET`. Keep `SESSION_COOKIE_SECURE=false` for local HTTP testing. Start the app with `node server.js` and visit `http://localhost:3000`.

## Deploy

On Render, add the environment variables from `.env.example` to the web service. Use the deployed callback URLs below in both OAuth app settings and as the matching Render environment values:

`https://unitrack-zr89.onrender.com/auth/google/callback`

`https://unitrack-zr89.onrender.com/auth/github/callback`

Set `SESSION_COOKIE_SECURE=true` on Render and use a separate random `SESSION_SECRET`. Never commit real client secrets.

## Links

Live website: https://unitrack-zr89.onrender.com/

GitHub repository: https://github.com/mustafaelmoumin-blip/UniTrack

## Styling note

The site uses custom CSS written for UniTrack. No third-party stylesheet is used.
