const express = require("express");
const dotenv = require("dotenv").config();
const connectDb = require("./config/dbConnection");
const responseInterceptor = require("./middleware/responseInterceptor");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

connectDb();

const app = express();
const port = process.env.PORT || 5001;

app.use(express.json());

app.use("/api", require("./routes"));

app.use(responseInterceptor);

app.use(notFound);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`API docs at http://localhost:${port}/api/docs`);
});
