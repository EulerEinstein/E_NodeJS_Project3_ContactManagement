const path = require("path");
const { name, version } = require("../package.json");
const swaggerJsdoc = require("swagger-jsdoc");

const swaggerConfig = {
  definition: {
    openapi: "3.0.0",
    info: { title: name, version },
  },
  // Built from __dirname so it works from any start folder.
  // Glob patterns need forward slashes, so Windows backslashes are swapped.
  apis: [
    path.join(__dirname, "../routes/*.js").replace(/\\/g, "/"),
    path.join(__dirname, "../models/*.js").replace(/\\/g, "/"),
  ],
};

const swaggerSpecification = swaggerJsdoc(swaggerConfig);
module.exports = { swaggerSpecification };
