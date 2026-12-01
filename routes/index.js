const express = require("express");
const swaggerUI = require("swagger-ui-express");
const { swaggerSpecification } = require("../config/swagger.config");

const router = express.Router();

router.use("/docs", swaggerUI.serve);
router.use("/docs", swaggerUI.setup(swaggerSpecification));

router.use("/contacts", require("./contactRoutes"));
router.use("/users", require("./userRoutes"));

module.exports = router;
