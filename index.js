const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const admin = require("firebase-admin");
const app = express();
const port = process.env.PORT || 5000;

const serviceAccount = require("./firebase-admin-key.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

//middleware
app.use(cors()); // corss origin resource shareing (akta url theke onno url a connect/useable korar jonno cors use korte hoy)
app.use(express.json()); // client site theke js code send kore server a sei js code take json code a convert korte express.json() use korte hoy.

const uri =
  "mongodb+srv://simpleDBUser:rbVpL7aju8LYd46Q@cluster0.u7ffvmg.mongodb.net/?appName=Cluster0";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("model-db");
    const modelCollection = db.collection("models");
    //find (all data get)
    app.get("/models", async (req, res) => {
      const result = await modelCollection.find().toArray();
      res.send(result);
    });

    // findOne (single data get)
    app.get("/models/:id", async (req, res) => {
      const id = req.params.id;
      const objectId = { _id: new ObjectId(id) };
      const result = await modelCollection.findOne(objectId);
      res.send(result);
    });

    //Create Data
    app.post("/models", async (req, res) => {
      const data = req.body;
      const result = await modelCollection.insertOne(data);
      res.send(result);
    });

    //Update data
    app.put("/models/:id", async (req, res) => {
      const id = req.params.id;
      const data = req.body;
      const objectId = { _id: new ObjectId(id) };
      const update = {
        $set: data,
      };
      const result = await modelCollection.updateOne(objectId, update);
      res.send(result);
    });

    // Delete Data
    app.delete("/models/:id", async (req, res) => {
      const id = req.params.id;
      const objectId = { _id: new ObjectId(id) };
      const result = await modelCollection.deleteOne(objectId);
      res.send(result);
    });

    //latest apis
    app.get("/latest-models", async (req, res) => {
      const result = await modelCollection
        .find()
        .sort({ created_by: "desc" })
        .limit(6)
        .toArray();
      res.send({ result, success: true });
    });

    await client.db("admin").command({ ping: 1 });
    console.log("Pinged & successfully connected to MongoDB!");
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Server is Running Now!");
});

app.listen(port, () => {
  console.log(`Server is running port on ${port}`);
});
