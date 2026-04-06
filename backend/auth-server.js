import { createApp } from "./app.js";
import { config } from "./config/index.js";

createApp()
  .then((server) => {
    server.listen(config.port, () => {
      console.log(`Mongo auth server running on http://localhost:${config.port}`);
      console.log(`Database: ${config.dbName}`);
      console.log(`Collection: ${config.usersCollectionName}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start backend:", error.message);
    process.exit(1);
  });
