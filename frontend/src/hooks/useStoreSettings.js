import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../Config/firebase";

export function useSettingsDoc(name, fallback) {
  const [data, setData] = useState(fallback);

  useEffect(
    () =>
      onSnapshot(
        doc(db, "settings", name),
        (snapshot) => snapshot.exists() && setData({ ...fallback, ...snapshot.data() }),
        (error) => console.error(`${name} error:`, error),
      ),
    [name],
  );

  return data;
}
