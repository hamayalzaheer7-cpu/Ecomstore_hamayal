import { db } from "../frontend/src/Config/firebase.js";

import { collection, getDocs } from "firebase/firestore";

import fs from "fs";
import path from "path";

// Collections to export
const collections = [
  "products",
  "categories",
  "orders",
  "users",
  "customers",
  "reviews",
];

async function exportFirebaseData() {
  try {
    const allData = {};

    for (const collectionName of collections) {
      console.log(`Fetching ${collectionName}...`);

      const snapshot = await getDocs(collection(db, collectionName));

      allData[collectionName] = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
    }

    const filePath = path.join(process.cwd(), "firebase-data.json");

    fs.writeFileSync(filePath, JSON.stringify(allData, null, 2), "utf8");

    console.log("Firebase data exported successfully!");
    console.log("File:", filePath);
  } catch (error) {
    console.error("Firebase Export Error:", error);
  }
}

exportFirebaseData();
