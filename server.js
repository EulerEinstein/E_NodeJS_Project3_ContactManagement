const express = require("express");
// Load .env before anything reads process.env (CONNECTION_STRING, PORT, the token secret).
const dotenv = require("dotenv").config();
const connectDb = require("./config/dbConnection");
const responseInterceptor = require("./middleware/responseInterceptor");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

connectDb();

const app = express();
const port = process.env.PORT || 5001;

// Parse JSON request bodies into req.body before any route reads them.
app.use(express.json());

// Every route lives under /api: /api/users, /api/contacts, and the docs at /api/docs.
app.use("/api", require("./routes"));

// Sends the response a controller prepared with prepareResponse().
app.use(responseInterceptor);

// Nothing answered the request, so it is an unknown URL: 404 as JSON.
app.use(notFound);

// Last, so every thrown error ends up here and is sent back as JSON.
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`API docs at http://localhost:${port}/api/docs`);
});
