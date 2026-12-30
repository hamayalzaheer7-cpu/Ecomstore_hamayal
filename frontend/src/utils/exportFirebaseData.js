import { db } from "../Config/firebase";

import { collection, getDocs } from "firebase/firestore";

// ÉLAN STUDIO Firestore collections
const collectionNames = [
  "products",
  "categories",
  "users",
  "customers",
  "orders",
  "reviews",
  "discounts",
  "appMetadata",
  "settings",
];

// Convert Firebase data into JSON-compatible format
function convertData(value) {
  if (value === null || value === undefined) {
    return value;
  }

  // Convert Firestore Timestamp
  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }

  // Convert Firestore GeoPoint
  if (
    typeof value.latitude === "number" &&
    typeof value.longitude === "number"
  ) {
    return {
      latitude: value.latitude,
      longitude: value.longitude,
    };
  }

  // Convert Firestore DocumentReference
  if (typeof value.path === "string" && value.firestore) {
    return value.path;
  }

  // Convert arrays
  if (Array.isArray(value)) {
    return value.map(convertData);
  }

  // Convert objects
  if (typeof value === "object") {
    const result = {};

    for (const key in value) {
      result[key] = convertData(value[key]);
    }

    return result;
  }

  return value;
}

// Export Firebase data
export async function exportFirebaseData() {
  try {
    console.log("Starting Firebase export...");

    const allData = {};

    for (const collectionName of collectionNames) {
      console.log(`Fetching ${collectionName}...`);

      const snapshot = await getDocs(collection(db, collectionName));

      allData[collectionName] = snapshot.docs.map((document) => ({
        id: document.id,
        ...convertData(document.data()),
      }));

      console.log(
        `${collectionName}: ${snapshot.docs.length} documents exported`,
      );
    }

    // Prepare JSON data
    const jsonData = JSON.stringify(allData, null, 2);

    // Create downloadable JSON file
    const blob = new Blob([jsonData], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "elan-firebase-data.json";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    // Release URL after download starts
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

    console.log("Firebase export completed successfully!");

    return true;
  } catch (error) {
    console.error("Firebase Export Error:", error);

    alert("Firebase export failed: " + error.message);

    return false;
  }
}
