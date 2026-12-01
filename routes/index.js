const express = require("express");
const swaggerUI = require("swagger-ui-express");
const { swaggerSpecification } = require("../config/swagger.config");

// The main router. server.js mounts it at /api, so every path below
// starts with /api.
const router = express.Router();

// API docs at /api/docs. Mounted before the resource routers, so the page
// does not pass through the token check or the response interceptor.
router.use("/docs", swaggerUI.serve);
router.use("/docs", swaggerUI.setup(swaggerSpecification));

router.use("/contacts", require("./contactRoutes"));
router.use("/users", require("./userRoutes"));

module.exports = router;
