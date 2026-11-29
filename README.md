# UniTrack

UniTrack is a study planner for keeping assignments, tests, and catch-up lessons together across courses. Students can check what is coming up, record notes, and update the status of each item.

## Features

The planner lets students create, view, edit, and delete study items. Each item has a type, course, title, due date, status, and optional notes. Deleting an item asks for confirmation first. The site also has a home page, shared navigation, and a footer.

## Built with

The application uses Node.js, Express, EJS, MongoDB Atlas, and Mongoose. Its maroon, red, and white appearance comes from custom CSS written for UniTrack in `public/styles.css`; it does not use a third-party stylesheet.

## Project files

`app.js` configures Express. `server.js` starts the application. The database connection is in `config/db.js`, the study item schema is in `models/StudyItem.js`, and request handling is in `routes/`. Page templates are in `views/`, and the stylesheet is in `public/`.

## Run locally

Install the project packages with `npm install`. Create a `.env` file in the project folder with your own MongoDB Atlas connection string and a port number:

```text
MONGODB_URI=your_mongodb_atlas_connection_string
PORT=3000
```

Start the app with `node server.js`, then open [http://localhost:3000](http://localhost:3000). The app needs a working MongoDB connection to save and display items. Keep `.env` private; it is excluded from Git.

## Links

GitHub repository: https://github.com/mustafaelmoumin-blip/UniTrack

Live website: https://unitrack-zr89.onrender.com/

Project plan: see `UniTrack .docx` in the project folder.

## Styling note

The CSS was written for this project. No third-party stylesheet is used.
