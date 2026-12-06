FARMCONNECT DATABASE FILES

Files:
- connection.js: connects Express backend to MongoDB Atlas.
- models/Crop.js: crop guide collection schema.
- models/Owner.js: machinery owner listing schema.
- models/MachineryRequest.js: farmer machinery request schema.
- data/crops.js: crop guidance data extracted from your supplied frontend.
- data/owners.js: sample owner listings extracted from your supplied frontend.
- seed.js: inserts crop and sample owner data into MongoDB.

INSTALL:
From the main FarmConnect_Backend project folder:
  npm install mongoose dotenv

CONFIGURE:
Create a .env file in the MAIN project folder (same level as server.js):
  MONGODB_URI=your_mongodb_atlas_connection_string

CONNECT:
In server.js:
  const connectDatabase = require("./database/connection");
Then call/await connectDatabase() before app.listen(...).

SEED:
From the main project folder:
  node database/seed.js

IMPORTANT:
Running seed.js deletes and recreates the crops and owners collections.
Do not run it after adding real owner data unless you have backed up that data.
The included owner listings are demo data and contact details must be verified
before publishing the website.
