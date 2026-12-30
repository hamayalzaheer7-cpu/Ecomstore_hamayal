const fs = require("fs");
const path = require("path");

const inputPath = path.join(
  process.env.USERPROFILE,
  "Desktop",
  "ElanMongoDBData",
  "elan_firebase_data.json",
);

const data = JSON.parse(fs.readFileSync(inputPath, "utf8"));

const outputFolder = path.join(__dirname, "mongoCollections");

if (!fs.existsSync(outputFolder)) {
  fs.mkdirSync(outputFolder);
}

for (const collectionName in data) {
  const documents = data[collectionName];

  if (!Array.isArray(documents) || documents.length === 0) {
    console.log(`Skipped: ${collectionName}`);
    continue;
  }

  const outputPath = path.join(outputFolder, `${collectionName}.json`);

  fs.writeFileSync(outputPath, JSON.stringify(documents, null, 2), "utf8");

  console.log(`Created: ${collectionName}.json`);
}

console.log("All collections separated successfully!");
