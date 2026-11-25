# MyContacts — Contact Manager Backend

This is a study and build guide for the TalentLabs Contact Management App (MyContacts). You write every file yourself. This document tells you which file to create, what to put in it, why that code exists, and how to prove each part before you submit. Read "Advice before you write the first file" before Step 1. It is the way to learn the project, not only finish it.

The app is a JSON API. There is no web page. A logged-in user registers, receives a signed token, and can create, read, update, and delete only their own contacts. Passwords are stored as hashes. Errors come back as JSON with a real HTTP status code.

The libraries are already in `package.json`: Express 5, Mongoose 9, bcrypt, jsonwebtoken, dotenv, express-async-handler, and nodemon. The folder already contains a small starter `server.js` and `routers/index.js` that answer `GET /api` with the text `Hello World`. You will replace that starter with the structure below.

---

## How the 100 points are earned

Do the work in the order in this guide. Each row is something a marker can see by calling your API or by opening your files.

| Points | What the marker checks | Where you prove it |
| --- | --- | --- |
| 5 | A new user can register | `POST /api/users/register` |
| 5 | Login returns a token | `POST /api/users/login` |
| 5 | The token returns the current user | `GET /api/users/current` |
| 10 | The database stores a hash, never the raw password | `models/userModel.js`, register controller, Atlas document |
| 10 | Private routes reject a missing or bad token | `middleware/validateTokenHandler.js` on contacts and on current user |
| 5 | List contacts works | `GET /api/contacts` |
| 10 | Create contact works and the document is in MongoDB | `POST /api/contacts` |
| 5 | One contact can be loaded by id | `GET /api/contacts/:id` |
| 10 | Update works and the new values stay in MongoDB | `PUT /api/contacts/:id` |
| 10 | Delete works and the document is gone from MongoDB | `DELETE /api/contacts/:id` |
| 5 | Files sit in `config`, `controllers`, `middleware`, `models`, `routes` | folder tree |
| 5 | MongoDB Atlas is connected from code | `config/dbConnection.js`, `.env` |
| 5 | Code is tidy and the route comments are present | `@desc` / `@route` / `@access` on each handler |
| 10 | Bad input and bad credentials return JSON errors | error handler plus the checks in both controllers |
| **100** | | |

The project introduction also requires three behaviors that sit inside those rows:

- A user cannot read, change, or delete another user's contact.
- Every protected route requires a valid access token.
- A failed request returns a message and a status code, not an HTML error page.

`mongodb_login.txt` is a submission requirement. It is not a rubric row, and a missing file can still block grading. Create it in the last step.

---

## What you should understand before you type

You do not need to memorize library APIs. You do need a clear picture of the path one request takes.

1. **HTTP.** The client sends a method (`GET`, `POST`, `PUT`, `DELETE`), a path (`/api/contacts`), headers, and sometimes a JSON body. The server answers with a status code and a JSON body.
2. **Express.** Express matches the method and path to a function. Middleware are functions that run before that handler. They can stop the request or attach data and call `next()`.
3. **Async JavaScript.** MongoDB calls return a Promise. `async` / `await` waits for the database without blocking the whole process. A rejected Promise must reach your error handler, or the request hangs.
4. **MongoDB.** Data lives in collections of JSON-like documents. A document's `_id` is an ObjectId. Mongoose is the library that defines the shape of those documents and talks to the database.
5. **A hash is a one-way fingerprint.** bcrypt turns a password into a string that cannot be reversed. Login hashes the attempt and compares the two hashes. Encryption would be the wrong tool, because encryption is reversible.
6. **A JWT is a signed pass.** Login puts the user's id, email, and username into a token and signs it with a secret only the server knows. Later requests send that token. The server checks the signature. The payload is readable by anyone who holds the token, so the token never contains the password.

Status codes you will use:

| Code | Meaning in this app |
| --- | --- |
| 200 | Read, update, delete, or login succeeded |
| 201 | A user or a contact was created |
| 400 | The body is missing fields, or the email is already registered |
| 401 | Login failed, or the token is missing, expired, or forged |
| 403 | The token is valid and the contact belongs to someone else |
| 404 | No contact exists with that id |
| 500 | The server failed in a way the client could not have predicted |

---

## Advice before you write the first file

Read this the way you would listen to a senior on your first week. The steps later in this guide tell you what to type. This part tells you how to learn from it.

**Type the code. Do not generate a whole file and move on.** The point of this project is that your hands and your explanation stay together. After each file, close it and say what that file is allowed to do, and what it must not do. If you cannot say it, you copied a pattern you do not own yet. Open the file and find the one function you cannot explain. That function is the lesson.

**Build one thin path before you build the whole tree.** Get register working and look at the document in Atlas before you write contacts. A server that prints `Database connected` and a `users` document whose password starts with `$2b$` means the environment, the connection, the model, the service, the controller, and the interceptor all agree. Contacts are the same path with a different model. Juniors often write every file, then test once, then face ten failures at the same time. A senior makes one request succeed, then copies that shape.

**When a request fails, name the layer before you change code.** Ask, in order: Did it reach Express? Did the router match? Did middleware stop it? Did the controller throw? Did the service query the right field? Did MongoDB save it? Did the interceptor send what the controller prepared? Change the first layer that is wrong. Changing a later layer hides the real bug and creates a second one.

**Read the status code before you read the message.** `400` means the client sent something we refuse to process. `401` means we do not accept the identity. `403` means we accept the identity and refuse the document. `404` means the document is not there. `500` means we broke, and the client could not have known. If a missing field comes back as `500`, the bug is in our error path, not in the field. If a bad token comes back as `200`, the gate is not on that route.

**The HTTP response is the claim. Atlas is the proof.** A `201` that is missing in the `contacts` collection did not create a contact. A `200` from update whose `phone` is unchanged in Atlas did not update. A `200` from delete whose document is still there did not delete. Look at the collection after those three calls. Markers do.

**Break it on purpose after the happy path works.** Register with a missing username. Log in with the wrong password. Call `GET /api/contacts` with no header. Create a second user and try to delete the first user's contact. You want those failures before submission, because each one is a rubric row. A suite that only contains successful calls has not tested the 10 error-handling points.

**A hanging request is a missing `next()`.** If Thunder Client spins and the terminal shows nothing, some middleware accepted the request and neither sent a response nor called `next()`, and nobody threw. The token middleware and the response interceptor are the usual places. A success controller must call `prepareResponse` and then `next()`. A failure must throw after `res.status(...)`.

**Keep a bug log of one line each.** When something surprises you, write the symptom, the layer, and the cause. "Login 401 with the right password. Layer: token secret. Cause: `SECERT` spelled differently in `.env` and in `jwt.sign`." That log is how this project turns into skill. The same surprises show up on the next API you build.

**Match the contract, then stop.** You will see ideas this guide does not use: email regex, password length, a `{ success, data }` wrapper, Helmet, rate limits. They are real tools. On this assignment they change behavior a marker may be scoring. Learn the idea, write it in your bug log as "later", and ship the bodies this guide specifies. Knowing what not to add is part of the job.

**Explain one request out loud before you zip.** Pick `POST /api/contacts` and walk it from the header to the Atlas document and back to the JSON, naming the file at each step. Then do the same for Grace calling `DELETE` on Ada's contact, and stop at the `403`. If you can do those two without the files, you understand the project. The last section of this guide, "Explain it out loud", is that check.

---

## Project structure

This is the structure every file follows. A request moves in one direction. Each box has one job. The graded routes, status codes, and JSON bodies stay exactly the ones in the rubric. This layering changes where the code lives. It does not change what the client receives.

```text
REQUEST
   |
   v
1. Router          routes/*.js
   chooses the URL, the middleware, and the controller
   |
   v
2. Middleware      middleware/validateBody.js
                   middleware/validateTokenHandler.js
   checks the body and the token
   a failed check stops here and never reaches the controller
   |
   v
3. Controller      controllers/*.js
   decides what the request means
   hashes passwords, signs tokens, checks ownership
   calls a service for every read or write
   does not call a Mongoose model
   does not send the HTTP response
   prepares the status and the payload, then calls next()
   |
   v
4. Service         services/*.js
   the only code that talks to persistent data
   find, create, update, delete through the model
   |
   v
   Model + MongoDB Atlas
   |
   v
3. Controller again
   puts the safe payload on res.locals and calls next()
   |
   v
5. Interceptor
   middleware/responseInterceptor.js   success path
   strips a password if one slipped into the payload
   sends the JSON the rubric expects
   middleware/errorHandler.js          failure path
   turns a thrown error into { title, message, stackTrace }
   so Express does not answer with an HTML crash page
   |
   v
RESPONSE
```

What each layer is allowed to do:

| Layer | File | Allowed | Kept out |
| --- | --- | --- | --- |
| Router | `routes/` | Map a method and path to middleware, then a controller | Database calls, password hashing, `res.json` |
| Middleware | `middleware/validateBody.js`, `middleware/validateTokenHandler.js` | Reject a missing field or a bad token before the controller runs | Business decisions that need a stored document, such as "email already registered" or "this contact is not yours" |
| Controller | `controllers/` | Duplicate email, wrong password, missing contact, ownership, hashing, JWT, which status to use | `require("../models/...")`, `res.json`, `res.send` |
| Service | `services/` | `User` and `Contact` queries | `req`, `res`, status codes |
| Interceptor | `middleware/responseInterceptor.js`, `middleware/errorHandler.js` | Send the success JSON, or send the error JSON | Deciding the business outcome. The controller already chose the status and the payload |
| Database | `models/` plus Atlas | Field types, required messages, the connection in `config/dbConnection.js` | HTTP |

The success JSON is not wrapped in a new envelope. Register still returns `{ _id, email, username }`. Login still returns `{ accessToken }`. Current user still returns `{ username, email, id }`. A contact is still the saved document. An error is still `{ title, message, stackTrace }`. The interceptor's sanitize step removes `password`. It does not rename fields or add a `data` wrapper. A wrapper would fail a marker that checks those bodies.

`constants.js` gives the error interceptor names for 400, 401, 403, 404, and 500.

## The `services` folder

MongoDB is the database, and it is hosted on Atlas, outside this folder. `config/dbConnection.js` opens the connection. The models describe each document. This project adds one rule on top of the technical guide:

**A controller handles the logic and never calls the database. A service is the only code that uses a model.**

The technical guide writes `User.findOne` and `Contact.find` inside the controllers. Keep the same queries and the same HTTP behavior, and place those model calls in `services/userService.js` and `services/contactService.js`. The rubric's structure line already requires `config`, `controllers`, `middleware`, `models`, and `routes`. A `services` folder fits the "etc." in that line, as long as those required folders still exist and the API behavior stays the same.

What stays in the controller:

- Reading `req.body`, `req.params`, and `req.user` after middleware has accepted them.
- Deciding that an email is taken, a password is wrong, a contact is missing, or a contact belongs to someone else. Those decisions need a document, so they happen after the service returns.
- Hashing the password and signing the token.
- Choosing the status code and the payload, then calling `next()` so the interceptor sends the body.

Missing fields are rejected in `middleware/validateBody.js` before the controller runs.

What moves to the service:

- `User.findOne`, `User.create`, `Contact.find`, `Contact.findById`, `Contact.findByIdAndUpdate`, and `Contact.deleteOne`.

A service function receives plain values and returns a document or a list. It does not import Express and it does not know about status codes. If a controller file contains `require("../models/...")`, the rule is broken.

---

## Target tree

Create the files below. The guide's screenshot shows `config`, `controllers`, `middleware`, `models`, and `routes`. This project also fills the `services` folder that is already in the starter. Remove `routers/` once `routes/` is wired. Keep `services/`.

```text
contact_backend_manager/
  config/
    dbConnection.js
  controllers/
    contactController.js
    userController.js
  middleware/
    errorHandler.js
    responseInterceptor.js
    validateBody.js
    validateTokenHandler.js
  models/
    contactModel.js
    userModel.js
  routes/
    contactRoutes.js
    userRoutes.js
  services/
    contactService.js
    userService.js
  .env
  .gitignore
  constants.js
  mongodb_login.txt          created at submission time
  package.json
  package-lock.json
  server.js
```

`node_modules` stays on disk and stays out of any zip you can avoid. The marker runs `npm install` from `package.json`. Including `node_modules` makes the zip huge. Prefer a zip of the source plus `.env` and `mongodb_login.txt`.

---

## Two names in the guide that are easy to get wrong

**Token secret.** The technical guide spells the environment variable `ACCESS_TOKEN_SECERT` (SECRET is misspelled). Use that spelling in `.env`, in login, and in the token middleware. The signature check compares the secret used to sign with the secret used to verify. One different character makes every token look forged.

**Current user method.** One early snippet shows `POST /api/users/current`. A later snippet, and the rubric line "GetUser API", show `GET /api/users/current`. Implement **GET**. Reading the logged-in user does not change data, so GET is the method that matches the rubric.

**Contact owner field.** The schema table labels the owner "User". The controller sample queries `user_id`. Name the field `user_id`. `getContacts` filters with `{ user_id: req.user.id }`, and that filter only works when the stored field has that name.

**Install command.** The guide types `bycrypt`. The package already installed, and the package you must require, is `bcrypt`.

---

## Step 1 — Scripts and ignore rules

### `package.json`

Inside `"scripts"`, keep `dev` and add `start`.

```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

`start` runs the app once, which is how a marker will launch it. `dev` restarts the process when you save a file, which is how you work. Leave `"type": "commonjs"` as it is. That setting is why `require` works. The guide is written with `require`, not `import`.

You already have the dependencies. Skip `npm install` unless `node_modules` is missing.

### `.gitignore`

Replace the current contents. The current file ignores itself, which is unnecessary.

```gitignore
node_modules
.env
```

`.env` holds the database password and the JWT secret. Git should not track it. A zip of the folder still includes `.env` if the file is on disk. The marker needs that file, so keep it in the project folder when you zip.

---

## Step 2 — Environment variables

Create `.env` in the project root (the same folder as `server.js`).

```text
PORT=5001
CONNECTION_STRING=mongodb+srv://DB_USER:DB_PASSWORD@CLUSTER.mongodb.net/mycontacts?retryWrites=true&w=majority
ACCESS_TOKEN_SECERT=replace-with-a-long-random-string
```

Why each line exists:

- `PORT` lets the same code run on your machine and on a marker's machine without editing `server.js`. The guide's fallback port is `5001`. Your starter `server.js` currently listens on `3000`. You will change that in Step 13.
- `CONNECTION_STRING` is the address of your Atlas cluster, the database user, and the database name `mycontacts`. You will paste the real value in Step 3. If the database password contains `@`, `#`, `/`, or `:`, URL-encode those characters or the driver will split the string in the wrong place.
- `ACCESS_TOKEN_SECERT` is the private key used to sign tokens. Use a long random value (a password manager's generator is ideal). Anyone who knows this string can mint a token for any user id.

Load this file before any code reads `process.env`. That happens on the first line of `server.js` in Step 13. A connection that runs before `dotenv` sees an empty string and fails.

---

## Step 3 — MongoDB Atlas

Do this before you write the connection code, so you have a real string to test with.

1. Create a free account at [mongodb.com](https://www.mongodb.com/). Use an email and a **new random password**, not a password you use anywhere else. You will hand this login to the marker in `mongodb_login.txt`, and you will change it after you are graded.
2. Create a free M0 cluster. A cluster is the hosted MongoDB server.
3. Under Database Access, create a database user (this user is separate from your website login). Give it read and write permission on the database. Save that username and password.
4. Under Network Access, add IP address `0.0.0.0/0`. That allows any machine to reach the cluster. Your laptop and the marker's laptop have different public IPs. A cluster locked to "my current IP" connects for you and fails for the marker. This database holds only assignment data, which is why a wide network rule is acceptable here.
5. Click Connect, choose Drivers, and copy the `mongodb+srv://` string. Replace `<password>` with the database user's password. Add the database name before the query string:

```text
mongodb+srv://dbuser:secret@cluster0.xxxxx.mongodb.net/mycontacts?retryWrites=true&w=majority
```

`mycontacts` is the database name. Atlas creates that database on the first successful write. You do not need to create the `users` and `contacts` collections by hand. Mongoose creates a collection when the first document is saved. The model name `User` becomes the collection `users`. The model name `Contact` becomes the collection `contacts`.

6. Put the string into `CONNECTION_STRING` in `.env`.

In Atlas, Browse Collections is how you will prove persistence during the tests: a new document appears, an edited field changes, a deleted document disappears, and a password field starts with `$2b$`.

---

## Step 4 — `constants.js`

Create `constants.js` in the project root.

```javascript
exports.constants = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};
```

The error handler switches on these names. When you later read `constants.NOT_FOUND` you can see the intent. The guide's sample only shows the 400 case. The other four cases are what make "wrong password", "missing token", "missing contact", and "unexpected crash" return the right title. `FORBIDDEN` (403) is the code for "logged in, but this contact is not yours."

---

## Step 5 — `config/dbConnection.js`

```javascript
const mongoose = require("mongoose");

const connectDb = async () => {
  try {
    const connect = await mongoose.connect(process.env.CONNECTION_STRING);
    console.log(
      "Database connected: ",
      connect.connection.host,
      connect.connection.name
    );
  } catch (err) {
    console.log(err);
    process.exit(1);
  }
};

module.exports = connectDb;
```

Why this shape:

- One function owns the connection. Controllers never call `mongoose.connect`. If they did, every request could open a new connection.
- `mongoose.connect` returns the connection. Logging `host` and `name` tells you which cluster and which database you actually reached. A successful log that prints `mycontacts` is the check for the "proper database setup" points.
- On failure the process exits. A server that looks "up" while the database is down will fail every request with a confusing error. Failing at startup is easier to diagnose.
- The function is `async` because the network handshake takes time. `server.js` calls `connectDb()` and does not need to wait before `listen`. Mongoose queues the first queries until the connection is ready.

---

## Step 6 — Models

A schema is the contract for one document. `required: [true, "message"]` means Mongoose rejects a save that omits the field, and the message is the one the guide asks for. `{ timestamps: true }` is how you satisfy the table rows `timestamp` and `timetamp`. You do not add a field with that name. The option adds `createdAt` and `updatedAt`, and Mongoose updates `updatedAt` on every save. That is more useful than a single date you would have to maintain yourself, and it matches the guide's "timestamp: true" row.

### `models/userModel.js`

```javascript
const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Please add the username"],
    },
    email: {
      type: String,
      required: [true, "Please add the user email address"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Please add the user password"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
```

`unique: true` creates an index so two documents cannot share an email even if two register requests pass the "already registered" check at the same moment. The friendly 400 response still comes from the controller after `userService.findUserByEmail` returns a document. Keep the password field selected by default. Login loads the user and reads `user.password`. Hiding the field with `select: false` is a good production habit only if login is changed to `.select("+password")`. This assignment's login sample reads `user.password` directly, so leave the field visible to the server. You will still omit it from the JSON you send back to the client.

### `models/contactModel.js`

```javascript
const mongoose = require("mongoose");

const contactSchema = mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    name: {
      type: String,
      required: [true, "Please add the contact name"],
    },
    email: {
      type: String,
      required: [true, "Please add the contact email address"],
    },
    phone: {
      type: String,
      required: [true, "Please add the contact phone number"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Contact", contactSchema);
```

`user_id` is an ObjectId, the same type as `User._id`. `ref: "User"` records that this id points at the User model. The app does not need `.populate()` for the graded routes. The field exists so every contact has an owner.

The owner is taken from the token inside the controller (`req.user.id`). A client who sends `user_id` in the body is ignored on create, because you set the field yourself. That matters: the client can lie about who they are, and the signature on the token is the fact you trust.

---

## Step 7 — `middleware/errorHandler.js`

Express's built-in error page is HTML. API clients need JSON. An error-handling middleware is any function with four parameters `(err, req, res, next)`, registered after the routes.

```javascript
const { constants } = require("../constants");

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode;

  // A fresh response starts at 200. 200 would tell the client the call worked.
  if (!statusCode || statusCode === 200) {
    statusCode = constants.SERVER_ERROR;
  }

  // Mongoose validation and bad ids can arrive without a status set in the controller.
  if (err.name === "ValidationError" || err.code === 11000) {
    statusCode = constants.VALIDATION_ERROR;
  }
  if (err.name === "CastError") {
    statusCode = constants.NOT_FOUND;
  }

  let title = "Server Error";
  switch (statusCode) {
    case constants.VALIDATION_ERROR:
      title = "Validation Failed";
      break;
    case constants.UNAUTHORIZED:
      title = "Unauthorized";
      break;
    case constants.FORBIDDEN:
      title = "Forbidden";
      break;
    case constants.NOT_FOUND:
      title = "Not Found";
      break;
    case constants.SERVER_ERROR:
      title = "Server Error";
      break;
    default:
      title = "Error";
      break;
  }

  res.status(statusCode).json({
    title,
    message: err.message,
    stackTrace: err.stack,
  });
};

module.exports = errorHandler;
```

Why the controllers set `res.status(400)` and then `throw`:

- `throw` stops the function immediately, so you cannot accidentally send a second response.
- `express-async-handler` catches that throw (and a rejected `await`) and calls `next(err)`.
- The handler reads the status you already set and wraps `err.message` in a stable JSON shape: `title`, `message`, `stackTrace`. That is the shape in the technical guide.

The guide writes `const statusCode = res.statusCode ? res.statusCode : 500`. That misses one case. The default `res.statusCode` is `200`, and `200` is truthy, so an unset error would be returned as HTTP 200. Clients treat 200 as success. The version above turns an unset or 200 status into 500, then sends `res.status(statusCode)` so the HTTP line matches the JSON.

`ValidationError` is what Mongoose throws when a required field is missing at the schema layer. `code === 11000` is the duplicate-key error from the unique email index. `CastError` is what Mongoose throws when `:id` is not a valid ObjectId, for example `GET /api/contacts/abc`. Mapping that to 404 is the accurate answer: there is no such document.

Call `res.status` before `throw` for the cases you control (missing fields in middleware, wrong password, not found, forbidden). The handler's extra checks cover the cases that slip through.

`errorHandler` is the failure interceptor from the lifecycle. Register it in `server.js` after the routes and after `responseInterceptor`. Express only enters a four-parameter middleware when `next(err)` is called. Placed above the routes, it never sees those errors.

### `middleware/responseInterceptor.js`

This is the success interceptor. The controller stores the status and the payload, then calls `next()`. This file sends the body. It also deletes `password` from any object about to leave the server, including a list of documents.

```javascript
const stripPassword = (value) => {
  if (value === null || value === undefined) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(stripPassword);
  }
  if (typeof value !== "object") {
    return value;
  }

  const plain = typeof value.toObject === "function" ? value.toObject() : { ...value };
  delete plain.password;
  return plain;
};

const prepareResponse = (res, statusCode, payload) => {
  res.locals.statusCode = statusCode;
  res.locals.payload = payload;
};

const responseInterceptor = (req, res, next) => {
  if (res.headersSent || res.locals.payload === undefined) {
    return next();
  }
  res.status(res.locals.statusCode || 200).json(stripPassword(res.locals.payload));
};

module.exports = responseInterceptor;
module.exports.prepareResponse = prepareResponse;
```

`prepareResponse` is called by controllers. `responseInterceptor` is mounted in `server.js`. A controller that calls `res.json` itself skips this layer, so every success path uses `prepareResponse` and `next()`.

The JSON keys stay the ones the tests expect. `stripPassword` is the sanitize step. It is not a new response format.

---

## Step 8 — `middleware/validateTokenHandler.js`

This function is the gate on every private route. It implements the 10 authentication points together with login.

```javascript
const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");

const validateToken = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer")) {
    token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECERT);
      req.user = decoded.user;
      next();
      return;
    } catch (err) {
      res.status(401);
      throw new Error("User is not authorized");
    }
  }

  res.status(401);
  throw new Error("User is not authorized or token is missing");
});

module.exports = validateToken;
```

Why each line is there:

- Node stores header names in lowercase. `req.headers.authorization` is the value the client sent as `Authorization`. `req.headers.Authorization` is empty, and a correct token would be rejected if you read the capitalised name.
- The scheme is the word `Bearer`, a space, then the token. `startsWith("Bearer")` checks the scheme. `split(" ")[1]` takes the token. The client header looks like `Authorization: Bearer eyJhbGciOi...`.
- `jwt.verify` without a callback checks the signature and the `exp` time. On success it returns the payload you signed at login: `{ user: { username, email, id } }`. Putting that object on `req.user` is how controllers learn who is calling. Controllers must not trust a user id sent in the body.
- On a bad or expired token, `jwt.verify` throws. The `catch` sets 401 and throws the message from the guide, `"User is not authorized"`. The guide shows `jwt.verify` with a callback and a `throw` inside that callback. A throw inside a callback is outside the `async` function, so `express-async-handler` does not pass it to your error handler and the request can crash. The `try/catch` around the synchronous call is the version that reliably returns JSON.
- If the header is absent, or it does not start with `Bearer`, the function still sets 401 and throws. The guide's `if` has no `else`. Without this ending throw, a request with no header never calls `next()` and the client waits until it times out. A protected route that stays silent is not a functioning auth middleware.

`next()` is called only after the token is valid. That is what "protected" means: the controller does not run for an anonymous caller.

The token lifetime is 15 minutes (set at login). After that, `jwt.verify` fails and this middleware returns 401. The client logs in again. That short life limits how long a stolen token works.

### `middleware/validateBody.js`

This middleware is the field check in front of the controller. A missing field throws here, the error interceptor answers 400, and the controller function never runs.

```javascript
const asyncHandler = require("express-async-handler");

const requireFields = (fields) => {
  return asyncHandler(async (req, res, next) => {
    const missing = fields.some((field) => !req.body || !req.body[field]);
    if (missing) {
      res.status(400);
      throw new Error("All fields are mandatory!");
    }
    next();
  });
};

const requireAnyField = (fields) => {
  return asyncHandler(async (req, res, next) => {
    const present = fields.some((field) => req.body && req.body[field]);
    if (!present) {
      res.status(400);
      throw new Error("All fields are mandatory!");
    }
    next();
  });
};

module.exports = { requireFields, requireAnyField };
```

`requireFields` is for register, login, and create contact. Every listed field must be present. An empty string fails the check, because `""` is falsy.

`requireAnyField` is for update. The client may send one of `name`, `email`, or `phone`. A body with none of them is rejected. A body that changes one of them is allowed through.

Duplicate email, wrong password, and contact ownership stay in the controller. Those rules need a document from the service, and this middleware does not touch the database.

---

## Step 9 — Services

These two files are the database edge. Controllers written in the next steps call them and never import a model.

### `services/userService.js`

```javascript
const User = require("../models/userModel");

const findUserByEmail = (email) => {
  return User.findOne({ email });
};

const createUser = ({ username, email, password }) => {
  return User.create({
    username,
    email,
    password,
  });
};

module.exports = { findUserByEmail, createUser };
```

`findUserByEmail` returns the user document or `null`. The controller decides whether `null` means "email or password is not valid" or whether a found user means "User already registered!". `createUser` stores the password it is given. The controller hashes the password first, so this function never sees the raw password and never calls bcrypt.

### `services/contactService.js`

```javascript
const Contact = require("../models/contactModel");

const findContactsByUserId = (userId) => {
  return Contact.find({ user_id: userId });
};

const createContact = ({ name, email, phone, user_id }) => {
  return Contact.create({
    name,
    email,
    phone,
    user_id,
  });
};

const findContactById = (id) => {
  return Contact.findById(id);
};

const updateContactById = (id, fields) => {
  return Contact.findByIdAndUpdate(id, fields, {
    new: true,
    runValidators: true,
  });
};

const deleteContactById = (id) => {
  return Contact.deleteOne({ _id: id });
};

module.exports = {
  findContactsByUserId,
  createContact,
  findContactById,
  updateContactById,
  deleteContactById,
};
```

`findContactsByUserId` is the isolation query. The controller passes `req.user.id`. The service does not read the request, so it cannot accidentally list every contact. `updateContactById` receives only the fields the controller chose. `{ new: true }` returns the document after the write. `{ runValidators: true }` runs the schema's required rules during the update. A bad id still throws a Mongoose `CastError` from `findById`; the error handler turns that into a 404.

---

## Step 10 — `controllers/userController.js`

Three functions. Register and login are public. Current user is private, and the route attaches the middleware, so by the time `currentUser` runs, `req.user` is already set.

```javascript
const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userService = require("../services/userService");
const { prepareResponse } = require("../middleware/responseInterceptor");

//@desc Register a user
//@route POST /api/users/register
//@access public
const registerUser = asyncHandler(async (req, res, next) => {
  const { username, email, password } = req.body;

  const userAvailable = await userService.findUserByEmail(email);
  if (userAvailable) {
    res.status(400);
    throw new Error("User already registered!");
  }

  // 10 is the cost factor: 2^10 hash rounds. Slow enough to hinder guessing.
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await userService.createUser({
    username,
    email,
    password: hashedPassword,
  });

  if (!user) {
    res.status(400);
    throw new Error("User data is not valid");
  }

  prepareResponse(res, 201, {
    _id: user.id,
    email: user.email,
    username: user.username,
  });
  next();
});

//@desc Login a user
//@route POST /api/users/login
//@access public
const loginUser = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await userService.findUserByEmail(email);

  if (user && (await bcrypt.compare(password, user.password))) {
    const accessToken = jwt.sign(
      {
        user: {
          username: user.username,
          email: user.email,
          id: user.id,
        },
      },
      process.env.ACCESS_TOKEN_SECERT,
      { expiresIn: "15m" }
    );
    prepareResponse(res, 200, { accessToken });
    next();
  } else {
    res.status(401);
    throw new Error("email or password is not valid");
  }
});

//@desc Current user information
//@route GET /api/users/current
//@access private
const currentUser = asyncHandler(async (req, res, next) => {
  prepareResponse(res, 200, req.user);
  next();
});

module.exports = { registerUser, loginUser, currentUser };
```

What to understand:

- **Missing fields never arrive here.** `requireFields` already returned 400 with `"All fields are mandatory!"`. An empty string is falsy, so `""` fails that middleware too.
- **Duplicate email returns 400** `"User already registered!"` before you hash anything.
- **`bcrypt.hash(password, 10)`** produces a different string every time, because a random salt is stored inside the hash. You can confirm the rubric's 10-point hashing rule in Atlas: the `password` value starts with `$2b$10$` and is not the word the client typed. The payload passed to the interceptor is `_id`, `email`, and `username` only. Passing the whole `user` document would include the hash. `stripPassword` would remove it on the way out, and the controller still passes only the three fields the register test expects.
- **Register does not return a token.** The rubric scores register and login as separate actions. After a 201, the client calls login.
- **`bcrypt.compare`** hashes the typed password with the salt stored inside `user.password` and checks equality. You never decrypt.
- **The same 401 message** is used when the email is unknown and when the password is wrong: `"email or password is not valid"`. A different message for each case would tell an attacker which emails are registered.
- **The JWT payload** is `{ user: { username, email, id } }`. The middleware later assigns `decoded.user` to `req.user`, so `req.user.id` is the MongoDB id. `user.id` is the string form of `_id`. Sign that, because it matches `contact.user_id.toString()` in the contact controller.
- **`expiresIn: "15m"`** is the guide's lifetime. It is part of the token, checked by `jwt.verify`.
- **`currentUser` returns `req.user`.** It does not query the database. The token already carries the three fields. That is why a valid token is enough for the "get the user information" points. If this route queried the database, it would still be correct, and it would also notice a deleted account. The guide's design returns the token payload. Do that.

The three comments above each function are the "suitable comments" the code-quality row is looking for. Use the same comment style on the contact handlers. Comment the purpose of a function, not the syntax of each line.

---

## Step 11 — `controllers/contactController.js`

Every function here assumes `req.user.id` exists. The route guarantees that by running `validateToken` first.

```javascript
const asyncHandler = require("express-async-handler");
const contactService = require("../services/contactService");
const { prepareResponse } = require("../middleware/responseInterceptor");

//@desc Get all contacts for the logged-in user
//@route GET /api/contacts
//@access private
const getContacts = asyncHandler(async (req, res, next) => {
  const contacts = await contactService.findContactsByUserId(req.user.id);
  prepareResponse(res, 200, contacts);
  next();
});

//@desc Create a contact
//@route POST /api/contacts
//@access private
const createContact = asyncHandler(async (req, res, next) => {
  const { name, email, phone } = req.body;

  const contact = await contactService.createContact({
    name,
    email,
    phone,
    user_id: req.user.id,
  });

  prepareResponse(res, 201, contact);
  next();
});

//@desc Get one contact
//@route GET /api/contacts/:id
//@access private
const getContact = asyncHandler(async (req, res, next) => {
  const contact = await contactService.findContactById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User is not allowed to view another user's contact");
  }

  prepareResponse(res, 200, contact);
  next();
});

//@desc Update a contact
//@route PUT /api/contacts/:id
//@access private
const updateContact = asyncHandler(async (req, res, next) => {
  const contact = await contactService.findContactById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User is not allowed to update another user's contact");
  }

  const { name, email, phone } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (email) updates.email = email;
  if (phone) updates.phone = phone;

  const updatedContact = await contactService.updateContactById(
    req.params.id,
    updates
  );

  prepareResponse(res, 200, updatedContact);
  next();
});

//@desc Delete a contact
//@route DELETE /api/contacts/:id
//@access private
const deleteContact = asyncHandler(async (req, res, next) => {
  const contact = await contactService.findContactById(req.params.id);

  if (!contact) {
    res.status(404);
    throw new Error("Contact not found");
  }

  if (contact.user_id.toString() !== req.user.id) {
    res.status(403);
    throw new Error("User is not allowed to delete another user's contact");
  }

  await contactService.deleteContactById(req.params.id);
  prepareResponse(res, 200, contact);
  next();
});

module.exports = {
  getContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
};
```

Why the work is split this way:

- **`findContactsByUserId(req.user.id)`** is the isolation rule. The filter lives in the service as `{ user_id: userId }`. Without that filter, `GET /api/contacts` would return every user's address book. An empty list for a new user is a success: return `200` and `[]`, not 404. "You have no contacts" is different from "this URL is wrong."
- **Create writes `user_id` from the token**, then returns 201 and the saved document, including the `_id` you will use in the later tests. Open Atlas and confirm the document is in `contacts` with your user's id. That Atlas check is the persistence half of the 10 create points.
- **`findContactById` then an ownership compare** is required for get, update, and delete. The compare stays in the controller because it is a decision about this caller. Updating by id alone would let any logged-in user change any id they can guess. Compare `contact.user_id.toString()` with `req.user.id` because one is an ObjectId and the other is the string you put in the token. ObjectId and string are not equal with `!==` until you convert.
- **404 before 403.** If the id does not exist, say it does not exist. If it exists and the owner is someone else, say 403. Checking ownership only after you know the document exists keeps those two cases distinct.
- **Update copies only the fields the client actually sent.** A request that changes `phone` leaves `name` and `email` as they are. Passing `req.body` through would let the client send `user_id` and take ownership of the document. Passing `{ name, email, phone }` with the missing ones set to `undefined` can clear those fields, depending on the Mongoose version. Copy a field only when it has a value. The service returns the saved document, so the response shows the stored values. After the call, refresh the document in Atlas and confirm the field changed. That is the persistence half of the update points.
- **An update body with no name, email, or phone returns 400 from `requireAnyField`, before this controller runs.** A body that changes one of those fields reaches `updateContact`. Partial update is what PUT is doing in this project: send the fields you want stored.
- **`deleteContactById` removes that document only.** The response returns the copy loaded before the delete, so the client can see what was removed. Then confirm in Atlas that the `_id` is gone. A delete that returns 200 while the document remains fails the 10 persistence points.
- A bogus id such as `abc` makes `findContactById` throw a `CastError` from Mongoose. Your error handler turns that into a 404 JSON response.

---

## Step 12 — Routes

Routes are the map from URL to function. They stay thin on purpose. When a marker opens them, they should be able to see every endpoint in a few lines.

### `routes/userRoutes.js`

```javascript
const express = require("express");
const {
  registerUser,
  loginUser,
  currentUser,
} = require("../controllers/userController");
const validateToken = require("../middleware/validateTokenHandler");
const { requireFields } = require("../middleware/validateBody");

const router = express.Router();

router.post(
  "/register",
  requireFields(["username", "email", "password"]),
  registerUser
);
router.post("/login", requireFields(["email", "password"]), loginUser);
router.get("/current", validateToken, currentUser);

module.exports = router;
```

`server.js` mounts this router at `/api/users`, so the full paths are `/api/users/register`, `/api/users/login`, and `/api/users/current`.

`validateToken` is a middle argument on the current-user route only. Register and login stay public. If you put `router.use(validateToken)` at the top of this file, nobody could register, because the gate would run before `registerUser`.

The guide's contact file applies the gate to the whole router, because every contact route is private. The user file cannot do that.

### `routes/contactRoutes.js`

```javascript
const express = require("express");
const {
  getContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
} = require("../controllers/contactController");
const validateToken = require("../middleware/validateTokenHandler");
const { requireFields, requireAnyField } = require("../middleware/validateBody");

const router = express.Router();

router.use(validateToken);
router
  .route("/")
  .get(getContacts)
  .post(requireFields(["name", "email", "phone"]), createContact);
router
  .route("/:id")
  .get(getContact)
  .put(requireAnyField(["name", "email", "phone"]), updateContact)
  .delete(deleteContact);

module.exports = router;
```

`router.use(validateToken)` runs for every route declared after it. `router.route("/")` chains GET and POST on the same path. `router.route("/:id")` chains GET, PUT, and DELETE. `:id` is available as `req.params.id`.

Declare `"/"` before `"/:id"`. Express tries routes in order. These two do not conflict, because one has no parameter, and the order still documents the list-versus-item split clearly.

---

## Step 13 — `server.js`

Replace the starter file. The starter mounts `routers/index.js` at `/api` and listens on port 3000. The graded app mounts two routers and loads the environment.

```javascript
const express = require("express");
const dotenv = require("dotenv").config();
const connectDb = require("./config/dbConnection");
const responseInterceptor = require("./middleware/responseInterceptor");
const errorHandler = require("./middleware/errorHandler");

connectDb();

const app = express();
const port = process.env.PORT || 5001;

app.use(express.json());
app.use("/api/contacts", require("./routes/contactRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use(responseInterceptor);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
```

Order is the behavior:

1. `dotenv` runs before `connectDb`, so `CONNECTION_STRING` exists. `require("dotenv").config()` reads `.env` from the current working directory. Start npm from the project root.
2. `express.json()` runs before the routes. It parses a JSON body into `req.body`. Without it, `req.body` is undefined and every register looks like a missing-field error even when the JSON is correct. The header `Content-Type: application/json` must be set by the client. Thunder Client sets it when you choose JSON.
3. Routes come next. Their middleware runs before each controller.
4. `responseInterceptor` comes after the routes. It sends the payload a controller prepared with `next()`.
5. `errorHandler` is last. A thrown error skips the success interceptor and lands here, because this function has four parameters.
6. `listen` uses `PORT` from `.env`, or `5001` when `PORT` is absent. The guide uses that fallback.

`express.urlencoded` in the starter parses HTML form bodies. This API speaks JSON. You can leave that line out.

After `server.js` points at `routes/`, delete `routers/index.js` and the `routers` folder so `/api` is no longer a Hello World route. Keep `services/`. Two route systems in one app make it unclear which file is live.

---

## Step 14 — Run it

From the project root, in a terminal:

```powershell
npm run dev
```

A healthy start prints both lines:

```text
Server running on port 5001
Database connected:  cluster0.xxxxx.mongodb.net mycontacts
```

If the database line is an authentication error, the database username or password inside `CONNECTION_STRING` is wrong, or a special character in the password is not URL-encoded.

If it is a network error, Atlas Network Access is not allowing your IP. `0.0.0.0/0` fixes that.

If `Server running` prints and the database line never does, `connectDb()` is not called, or `.env` was not loaded. `dotenv` looks for `.env` in the folder from which you ran npm.

Leave this terminal open. Nodemon restarts on save. The tests talk to `http://localhost:5001`.

---

## Step 15 — Test every point

Install the Thunder Client extension in VS Code (the guide names Thunder Client). Create one collection called `MyContacts` and one environment:

| Variable | Value |
| --- | --- |
| `baseUrl` | `http://localhost:5001` |
| `token` | leave empty until login |

Use `{{baseUrl}}` in the URL. After login, copy the token into the environment variable `token`. On private requests, open the Auth tab and choose Bearer Token, value `{{token}}`. That sends `Authorization: Bearer <token>`. You can also set the header yourself. The word `Bearer` and a single space are required.

Do the tests in this order. Later tests need the user, the token, and the contact id created by earlier tests. The token dies after 15 minutes. If private calls suddenly return 401, log in again and paste the new token.

For each test, look at three things: the status code, the JSON body, and, where the table says so, the document in Atlas.

Use two different emails so you can prove isolation. This guide uses `ada@example.com` and `grace@example.com`. Any unique emails are fine.

### A. Register is rejected when fields are missing — error-handling points

`POST {{baseUrl}}/api/users/register`

```json
{ "email": "ada@example.com", "password": "pass1234" }
```

Expect **400**. JSON `title` is `Validation Failed`. `message` is `All fields are mandatory!`.

Repeat with a completely empty body `{}`. Same result. This is the "missing fields" case.

### B. Register succeeds — 5 points

`POST {{baseUrl}}/api/users/register`

```json
{
  "username": "Ada",
  "email": "ada@example.com",
  "password": "pass1234"
}
```

Expect **201** and a body like:

```json
{
  "_id": "6740....",
  "email": "ada@example.com",
  "username": "Ada"
}
```

The body contains no `password` field. Copy nothing yet. Open Atlas, database `mycontacts`, collection `users`. The new document's `password` starts with `$2b$10$` and is not `pass1234`. That single document is the 10 hashing points. `createdAt` and `updatedAt` are present because of `timestamps: true`.

### C. The same email is rejected — error-handling points

Send the same register body again.

Expect **400**, title `Validation Failed`, message `User already registered!`.

### D. Login is rejected when fields are missing — error-handling points

`POST {{baseUrl}}/api/users/login`

```json
{ "email": "ada@example.com" }
```

Expect **400**, message `All fields are mandatory!`.

### E. Login is rejected when the password is wrong — 401, error-handling points

```json
{ "email": "ada@example.com", "password": "wrong-password" }
```

Expect **401**, title `Unauthorized`, message `email or password is not valid`.

Send an email that was never registered, with any password. Expect the same 401 and the same message.

### F. Login returns a token — 5 points

```json
{ "email": "ada@example.com", "password": "pass1234" }
```

Expect **200**:

```json
{ "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
```

Paste the value into the Thunder Client environment as `token`. You can paste the same token into [jwt.io](https://jwt.io/) and read the payload. You will see `user.username`, `user.email`, and `user.id`. You will not see the password. The signature is valid only while your `ACCESS_TOKEN_SECERT` stays the same. jwt.io is a learning tool. Do not paste production tokens into a website. This token is assignment data.

### G. Current user without a token — auth points

`GET {{baseUrl}}/api/users/current` with no Auth header.

Expect **401**, message `User is not authorized or token is missing`.

### H. Current user with a damaged token — auth points

Set the Bearer token to `not-a-real-token`.

Expect **401**, message `User is not authorized`.

Put the real token back before continuing.

### I. Current user with the real token — 5 points

`GET {{baseUrl}}/api/users/current` with Bearer `{{token}}`.

Expect **200**:

```json
{
  "username": "Ada",
  "email": "ada@example.com",
  "id": "6740...."
}
```

`id` matches `_id` from register. This is the GetUser check.

### J. Contacts without a token — auth points

`GET {{baseUrl}}/api/contacts` with no Auth header.

Expect **401**.

Repeat the idea once for `POST /api/contacts`. A private router means all five contact methods share this gate. You do not need to repeat it on every method if GET and POST both reject, but do it for both so you know `router.use(validateToken)` is actually mounted.

### K. Create contact with missing fields — error-handling points

`POST {{baseUrl}}/api/contacts` with the real Bearer token.

```json
{ "name": "Grace Hopper" }
```

Expect **400**, message `All fields are mandatory!`. Atlas does not gain a new document.

### L. Create contact — 10 points, including persistence

```json
{
  "name": "Grace Hopper",
  "email": "grace.contact@example.com",
  "phone": "555-0100"
}
```

Expect **201**. The body includes `_id`, `name`, `email`, `phone`, `user_id`, `createdAt`, and `updatedAt`.

`user_id` equals Ada's `id` from the token. Copy `_id`. This guide calls it `CONTACT_ID`.

In Atlas, collection `contacts`, that `_id` exists and `user_id` is Ada's id. If the response is 201 and Atlas has no document, the request hit a different database than the one you opened. Check that `connection.name` printed `mycontacts`.

### M. The list returns only this user's contacts — 5 points

`GET {{baseUrl}}/api/contacts` with Ada's token.

Expect **200** and an array containing Grace Hopper.

A brand-new user would get `200` and `[]`. You will confirm that with the second account in test R.

### N. Get one contact — 5 points

`GET {{baseUrl}}/api/contacts/CONTACT_ID` with Ada's token.

Expect **200** and the same document.

### O. Get one missing contact — error-handling points

`GET {{baseUrl}}/api/contacts/507f1f77bcf86cd799439011` with Ada's token.

That string is a valid ObjectId that you never created. Expect **404**, title `Not Found`, message `Contact not found`.

Then call `GET {{baseUrl}}/api/contacts/not-an-id`. Expect **404** as well, from the `CastError` branch. A 500 HTML page here means the error handler is not mounted, or it is mounted above the routes.

### P. Update the contact, and prove the write stuck — 10 points

`PUT {{baseUrl}}/api/contacts/CONTACT_ID`

```json
{
  "name": "Grace Hopper",
  "email": "grace.contact@example.com",
  "phone": "555-0199"
}
```

Expect **200**. `phone` in the body is `555-0199`. `updatedAt` is newer than `createdAt`.

Refresh the same document in Atlas. `phone` is `555-0199` there too. The points require the database, not only the HTTP response.

Send `PUT` with `{}`. Expect **400**.

### Q. Delete the contact, and prove the document is gone — 10 points

`DELETE {{baseUrl}}/api/contacts/CONTACT_ID` with Ada's token.

Expect **200** and the contact JSON (the snapshot from before the delete).

In Atlas, that `_id` is gone.

`GET {{baseUrl}}/api/contacts/CONTACT_ID` now returns **404**.

Create the contact again with test L, because the next test needs a live document. Copy the new `CONTACT_ID`.

### R. A second user cannot see or change Ada's contact — project goal

Register Grace:

`POST {{baseUrl}}/api/users/register`

```json
{
  "username": "Grace",
  "email": "grace@example.com",
  "password": "pass5678"
}
```

Expect **201**.

Login as Grace. Expect **200** and a different token. Save it as `tokenGrace`. Do not overwrite Ada's token until you are finished with Ada.

`GET {{baseUrl}}/api/users/current` with Grace's token returns Grace, not Ada.

`GET {{baseUrl}}/api/contacts` with Grace's token returns **200** and `[]`. Ada's contact is absent. This is `find({ user_id })` working.

`GET {{baseUrl}}/api/contacts/CONTACT_ID` with Grace's token returns **403**.

`PUT` and `DELETE` on that same id with Grace's token return **403**.

In Atlas, Ada's contact is unchanged. If Grace receives 200 on delete, the ownership compare is missing and the project goal fails even if the happy-path points would have passed.

`POST /api/contacts` as Grace, with a contact of her own, returns **201** and a `user_id` equal to Grace's id. Ada's list, called with Ada's token, does not include Grace's contact.

### S. What you can say you have covered

| Test | Rubric row |
| --- | --- |
| B, and the `$2b$` value in Atlas | Register 5, hashed password 10 |
| F | Login and token 5 |
| I | Get user 5 |
| G, H, J | Private routes and auth middleware 10 |
| M | Get all contacts 5 |
| L plus the Atlas document | Create and persistence 10 |
| N | Get one contact 5 |
| P plus the Atlas field | Update and persistence 10 |
| Q plus the missing Atlas document | Delete and persistence 10 |
| A, C, D, E, K, O, empty PUT, R | Error handling 10 |
| Folder tree | Structure 5 |
| Startup log `mycontacts` | Database setup 5 |
| `@desc` comments, small files | Tidy code 5 |

---

## Engineering quality

These rules keep the code at the level the lifecycle describes. They do not add endpoints, and they do not change a status code or a JSON body the rubric checks.

**One job per file.** A route file that hashes a password, a controller that calls `Contact.find`, or a service that sets `res.status` has mixed two jobs. When a bug appears, you should know which file owns it before you open it.

**Trust the token, then the database.** `req.user.id` comes from a signature you verified. A `user_id` in the body comes from the client. Create always writes the id from the token. Update never writes `user_id` at all.

**Write only the fields that arrived.** The update controller copies `name`, `email`, or `phone` only when that value is present. The other fields stay as they were stored.

**One response per request.** A success path calls `prepareResponse` once and then `next()`. A failure path sets the status and throws. It does not do both. Two sends on one request produce `Cannot set headers after they are sent`.

**Do not log secrets.** `console.log` is for the port, the cluster host, and the database name. Leave the password, the bcrypt hash, the JWT, and the full connection string out of the terminal. The connection string contains the database password.

**Keep the graded contract narrow.** A senior on a public API would also add an email format check, a minimum password length, Helmet, rate limiting, and would hide `stackTrace`. Leave those out of this submission. The marker's sample can be a short password or a plain string in the email field, and the technical guide's error JSON includes `stackTrace`. Extra rejection rules can fail a correct call. The error interceptor already has the shape the guide shows.

**Same words for the same failure.** Use the guide's sentences where it gives them: `All fields are mandatory!`, `User already registered!`, `email or password is not valid`, and `User is not authorized`. Inventing a new sentence for those cases makes the tests harder to judge.

---

## Step 16 — Read the code as a reviewer

Before you zip, open the tree and check it the way a marker will.

- `config/dbConnection.js` connects and logs host and database name.
- The request path is router, then `validateBody` or `validateToken`, then controller, then service, then `responseInterceptor`. A throw jumps to `errorHandler`.
- `controllers` contain the decisions, call `prepareResponse` and `next()`, and do not import a model or call `res.json`. `services` are the only files that call `User` and `Contact`. `routes` only wire URLs and middleware. `models` only describe fields.
- Every controller function has `@desc`, `@route`, and `@access`.
- Register's response has no password field. Atlas has a bcrypt hash.
- Contact queries use `req.user.id`, never a user id from the body.
- Update copies only the fields that were sent, and it cannot change `user_id`.
- No `console.log` prints a password, a hash, a token, or the connection string.
- `responseInterceptor` is mounted after the routes. `errorHandler` is the last `app.use`, and it has four parameters.
- `.env` contains `PORT`, `CONNECTION_STRING`, and `ACCESS_TOKEN_SECERT`. The spelling matches `jwt.sign` and `jwt.verify`.
- `npm run dev` prints the port and `Database connected`.
- `routers/index.js` is gone, so the old Hello World route cannot hide a wiring mistake.

Then run tests B, F, I, L, M, P, Q, and R one more time on a fresh server. Those eight calls cover the points that depend on runtime behavior.

---

## Step 17 — Submit

1. Confirm `.env` is in the project folder and the connection string works from `npm run dev`.
2. Create `mongodb_login.txt` in the project root. The submission guide asks for the username and password of the free MongoDB account. Use the throwaway password from Step 3. Include the database user as well, because the website login and the database user are different credentials:

```text
Atlas website email: your-assignment-email@example.com
Atlas website password: the-random-password

Database user: dbuser
Database password: the-other-random-password

Database name: mycontacts
```

3. Zip the project folder. Include source, `package.json`, `package-lock.json`, `.env`, and `mongodb_login.txt`. You can exclude `node_modules`.
4. Upload the zip on the TalentLabs platform.
5. After you have a passing grade, change the Atlas website password and the database user's password. The marker was given the old ones.

---

## Failures that cost points, and the cause

| What you see | What is wrong |
| --- | --- |
| Every POST says fields are mandatory, even with a full body | `express.json()` is missing or registered after the routes, or the client did not send `Content-Type: application/json` |
| `Database connected` never prints | `connectDb()` is not called, or dotenv ran after it, or the connection string is wrong |
| Register returns 201 and Atlas shows the raw password | `bcrypt.hash` result was not the value saved in `password` |
| Login always returns 401 for the right password | The stored value is not a bcrypt hash, or you hashed twice, or email in the body has different capitalisation from the saved email. Save and search the email exactly as the client sends it |
| Login returns a token and every private route returns 401 | `ACCESS_TOKEN_SECERT` used in `jwt.sign` and in `jwt.verify` are different strings, or the header is not exactly `Bearer <token>` |
| Private routes hang and never respond | The middleware's missing-token path does not call `next()` and does not throw |
| `GET /api/contacts` returns everyone's contacts | The `find` filter is missing `user_id` |
| Grace can delete Ada's contact | The `user_id` compare is missing on delete |
| Update response looks right and Atlas still has the old phone | You returned `req.body` instead of the document from `findByIdAndUpdate`, or you updated a different database |
| Errors are HTML | `errorHandler` is not registered, or it does not have four parameters, so Express does not treat it as an error handler |
| Errors are JSON with status 200 | Status was not set before `throw`, and the handler treated 200 as a real status |
| `GET /current` is 404 | The route was registered as POST, or the server was not restarted onto the new routes file |
| Port in use | Another `node` from an earlier run is still on 5001. Stop that process, or change `PORT` |

---

## Explain it out loud

If you can answer these without looking at the files, you understand the project at the level the design expects.

1. Why does `express.json()` have to run before the routers?
2. Why does the error middleware have four parameters, and why is it registered last?
3. Why do you set `res.status(400)` and then throw, instead of calling `res.status(400).json(...)` in every controller?
4. Why is a bcrypt hash different each time for the same password, and why can `compare` still succeed?
5. What are the three parts of a JWT, and why is the password absent from all of them?
6. Why does the middleware put the user on `req`, instead of the controller decoding the token itself?
7. Why is the contact's owner taken from `req.user.id` and not from the JSON body?
8. Why does `GET /api/contacts` for Grace return an empty array while Ada's contact still exists?
9. Why is 401 used for a bad token and 403 used when Grace knows Ada's contact id?
10. Why does register return 201 with no token, and login return 200 with a token?
11. What does `{ timestamps: true }` write, and who updates it?
12. What happens at minute 16 with the same Bearer token, and which line enforces that?
13. Why does a unique index on email exist when the service already calls `findUserByEmail`?
14. What would you remove from the error JSON before this API served real users? (`stackTrace` reveals file paths. The assignment wants it, because the guide's handler returns it.)
15. Why does the controller call `userService.findUserByEmail` instead of `User.findOne`?

A short answer key:

1. Otherwise `req.body` is undefined and the controller reads empty fields.
2. Express recognises an error handler by its four parameters. It runs only when someone calls `next(err)`, which happens after the route has already failed.
3. One handler gives every error the same JSON shape, and `throw` prevents the controller from continuing.
4. A random salt is stored inside the hash string. `compare` reads that salt and re-hashes the attempt.
5. Header, payload, signature. The payload is readable. The signature proves the server wrote it. A password in the payload would be public to anyone holding the token.
6. One middleware protects every private route. Controllers stay focused on the resource.
7. The client controls the body. The client does not control the signature.
8. The query is scoped to the id inside Grace's token.
9. 401 means "I do not know who you are." 403 means "I know who you are, and this resource is not yours."
10. The rubric and the guide split identity creation from session creation. A token is issued only after the password check.
11. `createdAt` and `updatedAt`. Mongoose sets `updatedAt` on each save.
12. `jwt.verify` rejects the token because `expiresIn: "15m"` set `exp`. The middleware turns that into 401.
13. Two parallel register requests can both pass `findUserByEmail` before either insert. The index is the database's own guarantee. The controller message is the friendly path.
14. `stackTrace`. Keep `title` and `message`.
15. The controller decides what a found or missing user means. The service is the only file allowed to talk to the model. `User.findOne` inside a controller breaks that rule.

---

## What this project is, in one paragraph

A request enters through a router, passes middleware that checks the body or the token, and reaches a controller that decides the outcome without touching MongoDB. The controller asks a service to read or write, then hands a safe payload to the response interceptor. Failures are thrown and leave through the error interceptor as `{ title, message, stackTrace }`. Registration stores a bcrypt hash, login returns a JWT that expires in 15 minutes, and every contact query is limited to the user id inside that token. The JSON a client sees is the JSON the rubric scores. The folders only change where each of those jobs lives.
