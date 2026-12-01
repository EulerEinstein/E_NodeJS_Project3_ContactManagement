const dns = require("dns");
const mongoose = require("mongoose");

// Use public DNS servers. Some networks cannot resolve the mongodb+srv
// address of an Atlas cluster with the default resolver.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Connects to MongoDB Atlas with the CONNECTION_STRING from .env.
// Without a database the API cannot work, so a failed connection stops the app.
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
