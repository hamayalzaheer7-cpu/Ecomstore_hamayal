import { useState } from "react";
import { exportFirebaseData } from "../utils/exportFirebaseData";

function ExportFirebaseButton() {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);

    const success = await exportFirebaseData();

    setLoading(false);

    if (success) {
      alert("Firebase data exported successfully!");
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={loading}
      style={{
        padding: "12px 20px",
        background: "#3d5a4c",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
      }}
    >
      {loading ? "Exporting..." : "Export Firebase Data"}
    </button>
  );
}

export default ExportFirebaseButton;
