import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/settings";

export function useSettingsDoc(name, fallback) {
  const [data, setData] = useState(fallback);

  useEffect(() => {
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to fetch settings.");
        }

        const settings = await response.json();

        // Find requested settings document
        const setting = settings.find(
          (item) =>
            item.id === name ||
            item.key === name ||
            item.name === name ||
            item._id === name,
        );

        if (setting && isMounted) {
          const settingData = setting.value || setting;

          setData({
            ...fallback,
            ...settingData,
          });
        }
      } catch (error) {
        console.error(`${name} error:`, error);
      }
    };

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, [name]);

  return data;
}
