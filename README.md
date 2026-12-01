# MyContacts — Contact Manager Backend

A REST API for a personal address book. Users register, log in, and receive a signed token. With that token they can create, read, update, and delete their own contacts, and only their own. Nobody can see or change another user's contacts.

The project is built with Node.js, Express 5, and MongoDB, as part of the TalentLabs ExpressJS Practicum. It is a JSON API with no web front end. You call it from an HTTP client such as Thunder Client, or from the interactive Swagger page that ships with it.

---

## Features

- **Accounts:** register, log in, and read the logged-in user's details.
- **Secure passwords:** passwords are hashed with bcrypt before they are saved. The raw password is never stored, and a hash is never sent back.
- **Token authentication:** login returns a JSON Web Token (JWT) that is valid for 15 minutes. Every private route checks it.
- **Private address books:** each contact belongs to the user who created it. Another user's contact returns `403 Forbidden`.
- **Clear errors:** every failure returns JSON with a real HTTP status code: 400, 401, 403, 404, or 500.
- **Interactive API docs:** a Swagger / OpenAPI page at `/api/docs` lists every route and lets you try it.

---

## Tech stack

| Tool | What it does here |
|---|---|
| [Express 5](https://expressjs.com/) | Web server and routing |
| [MongoDB Atlas](https://www.mongodb.com/atlas) + [Mongoose](https://mongoosejs.com/) | Cloud database, and the schemas that talk to it |
| [bcrypt](https://www.npmjs.com/package/bcrypt) | Hashes passwords, and checks them at login |
| [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) | Signs and verifies the access token |
| [express-async-handler](https://www.npmjs.com/package/express-async-handler) | Passes errors from async code to the error handler |
| [dotenv](https://www.npmjs.com/package/dotenv) | Loads settings and secrets from `.env` |
| [swagger-jsdoc](https://www.npmjs.com/package/swagger-jsdoc) + [swagger-ui-express](https://www.npmjs.com/package/swagger-ui-express) | Build and serve the API docs page |
| [nodemon](https://www.npmjs.com/package/nodemon) | Restarts the server when a file changes (development only) |

---

## API endpoints

All paths start with `/api`. 🔒 marks a private route, which needs the header `Authorization: Bearer <accessToken>`.

| Method | Path | Access | What it does | Success |
|---|---|---|---|---|
| POST | `/api/users/register` | Public | Create an account from `username`, `email`, `password` | 201 |
| POST | `/api/users/login` | Public | Check `email` and `password`, and return an `accessToken` | 200 |
| GET | `/api/users/current` | 🔒 | Return the logged-in user (`id`, `username`, `email`) | 200 |
| GET | `/api/contacts` | 🔒 | List the logged-in user's contacts | 200 |
| POST | `/api/contacts` | 🔒 | Create a contact from `name`, `email`, `phone` | 201 |
| GET | `/api/contacts/:id` | 🔒 | Get one of your contacts | 200 |
| PUT | `/api/contacts/:id` | 🔒 | Update one or more of `name`, `email`, `phone` | 200 |
| DELETE | `/api/contacts/:id` | 🔒 | Delete one of your contacts, and return what was removed | 200 |
| GET | `/api/docs` | Public | Interactive API documentation | 200 |

### Errors

Every error has the same JSON shape:

```json
{
  "title": "Not Found",
  "message": "Contact not found",
  "stackTrace": "..."
}
```

| Status | When it happens |
|---|---|
| 400 Validation Failed | A required field is missing, the email is already registered, or the body is not valid JSON |
| 401 Unauthorized | Wrong email or password, or the token is missing, forged, or expired |
| 403 Forbidden | The contact belongs to another user |
| 404 Not Found | No contact has this id, the id is badly formed, or the URL does not exist |
| 500 Server Error | Something unexpected, such as the database being unreachable |

---

## How it works

### The path of a request

Every request passes through the same layers. Each folder in the project is one of these layers.

```mermaid
flowchart LR
    A[Client] --> B["server.js<br/>express.json()"]
    B --> C["routes/<br/>which URL?"]
    C --> D["middleware/<br/>token check, field check"]
    D --> E["controllers/<br/>the rules"]
    E --> F["services/<br/>the database query"]
    F --> G["models/<br/>Mongoose schema"]
    G --> H[(MongoDB Atlas)]
    E --> I["responseInterceptor<br/>sends JSON"]
    D -. error .-> J["errorHandler<br/>sends error JSON"]
    E -. error .-> J
```

1. **`server.js`** loads `.env`, connects to the database, parses the JSON body, and mounts every route under `/api`.
2. **`routes/`** maps each URL and method to a controller function. `routes/index.js` holds the docs page and the two resource routers.
3. **`middleware/`** runs before the controller:
   - `validateTokenHandler.js` checks the token on private routes and puts the user on `req.user`.
   - `validateBody.js` rejects a request that is missing required fields.
4. **`controllers/`** apply the rules. For example, a contact must exist (else 404) and must belong to you (else 403).
5. **`services/`** are the only files that query the database.
6. **`models/`** define what a user and a contact look like in MongoDB.
7. **On success**, the controller hands its result to `responseInterceptor.js`, which removes any password field and sends the JSON.
8. **On failure**, the code throws. `errorHandler.js` turns the error into JSON with the right status code. A URL that matches no route reaches `notFound.js` first, which makes it a 404.

### Logging in and using the token

```mermaid
sequenceDiagram
    participant C as Client
    participant API as API
    participant DB as MongoDB
    C->>API: POST /api/users/register {username, email, password}
    API->>DB: save user with bcrypt-hashed password
    API-->>C: 201 {_id, username, email}
    C->>API: POST /api/users/login {email, password}
    API->>DB: find user by email, compare hash
    API-->>C: 200 {accessToken} (valid 15 min)
    C->>API: GET /api/contacts + Authorization: Bearer <token>
    API->>API: verify token, set req.user
    API->>DB: find contacts where user_id = req.user.id
    API-->>C: 200 [ ...your contacts ]
```

### The data

A user owns many contacts. Each contact stores its owner's id in `user_id`, which comes from the token, never from the request body.

| Collection | Fields |
|---|---|
| `users` | `username`, `email` (unique), `password` (bcrypt hash), `createdAt`, `updatedAt` |
| `contacts` | `user_id` (owner), `name`, `email`, `phone`, `createdAt`, `updatedAt` |

---

## Project structure

```text
contact_manager_backend/
  config/
    dbConnection.js          connects to MongoDB with CONNECTION_STRING
    swagger.config.js        builds the OpenAPI document for /api/docs
  controllers/
    contactController.js     contact rules: ownership, 404 / 403
    userController.js        register, login, current user
  middleware/
    errorHandler.js          every error becomes JSON with a status code
    notFound.js              unknown URLs become a JSON 404
    responseInterceptor.js   sends success JSON, removes passwords
    validateBody.js          rejects missing fields with 400
    validateTokenHandler.js  checks the Bearer token on private routes
  models/
    contactModel.js          contact schema (+ its API doc schemas)
    userModel.js             user schema (+ its API doc schemas)
    index.js                 shared API doc pieces (errors, auth)
  routes/
    index.js                 mounts /docs, /contacts, /users under /api
    contactRoutes.js         the five contact routes (all private)
    userRoutes.js            register, login, current
  services/
    contactService.js        contact database queries
    userService.js           user database queries
  constants.js               named HTTP status codes
  server.js                  app entry point
```

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, with a database user and network access allowed for your IP address

### 1. Install

```powershell
npm install
```

### 2. Create `.env`

Create a file named `.env` in the project root:

```text
PORT=5001
CONNECTION_STRING=mongodb+srv://<db_user>:<db_password>@<cluster-host>.mongodb.net/mycontacts?retryWrites=true&w=majority
ACCESS_TOKEN_SECERT=<a-long-random-string>
```

- `CONNECTION_STRING` comes from Atlas: open your cluster, click Connect, and choose Drivers. Add `/mycontacts` after `.mongodb.net` so the data goes into the `mycontacts` database.
- `ACCESS_TOKEN_SECERT` signs the login tokens. The name is spelled `SECERT` on purpose, because the code reads that exact name.
- `.env` is listed in `.gitignore`, so your secrets are never committed.

### 3. Run

```powershell
npm run dev
```

The server restarts on every file change. Use `npm start` to run it without nodemon. A healthy start prints:

```text
Server running on port 5001
API docs at http://localhost:5001/api/docs
Database connected:  <cluster-host> mycontacts
```

---

## Trying the API

### With the Swagger page

1. Open `http://localhost:5001/api/docs`.
2. Open `POST /api/users/register`, click **Try it out**, and click **Execute**. The example body is filled in for you.
3. Do the same for `POST /api/users/login`, and copy the `accessToken` from the response.
4. Click **Authorize** at the top, paste the token, and click **Authorize**. The private routes now send it.
5. Try the contact routes. The token expires after 15 minutes. When calls return 401, log in again.

### With Thunder Client (or any HTTP client)

```http
POST http://localhost:5001/api/users/login
Content-Type: application/json

{ "email": "ada@example.com", "password": "secret123" }
```

```http
POST http://localhost:5001/api/contacts
Content-Type: application/json
Authorization: Bearer <accessToken>

{ "name": "Grace Hopper", "email": "grace@example.com", "phone": "012-345 6789" }
```

---

## API documentation

The Swagger page is generated from `@openapi` comments in the code by `swagger-jsdoc`, and served by `swagger-ui-express`. The request and response shapes are in `models/*.js`, and the routes are in `routes/*.js`. The title and version shown on the page come from `package.json`.

To document a new route:

1. Add or reuse a schema in the model file, under `components: schemas:`.
2. Add the path to the `@openapi` comment in the router file. Use the full path, such as `/api/contacts/{id}`, and give it a tag and a summary.
3. Point the request body and responses at the schemas with `$ref: "#/components/schemas/<Name>"`.
4. List only the status codes the controller really returns.
5. Restart the server and check `/api/docs`.
