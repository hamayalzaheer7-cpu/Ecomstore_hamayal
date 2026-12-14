import { useEffect, useState } from "react";

function Announcement() {
  const getAnnouncement = () => {
    const savedContent = JSON.parse(
      localStorage.getItem("elan-homepage") || "{}",
    );

    return savedContent.announcement || "FREE SHIPPING ON ORDERS ABOVE 5000";
  };

  const [announcement, setAnnouncement] = useState(getAnnouncement);

  useEffect(() => {
    const updateAnnouncement = () => {
      setAnnouncement(getAnnouncement());
    };

    window.addEventListener("storage", updateAnnouncement);
    window.addEventListener("announcement-updated", updateAnnouncement);

    return () => {
      window.removeEventListener("storage", updateAnnouncement);
      window.removeEventListener("announcement-updated", updateAnnouncement);
    };
  }, []);

  return (
    <div className="announcement">
      <div className="announcement-track">
        <span>♡ {announcement}</span>
        <span>✦ {announcement}</span>
        <span>♡ {announcement}</span>
        <span>✦ {announcement}</span>
        <span>✦ {announcement}</span>
        <span>✦ {announcement}</span>
        <span>✦ {announcement}</span>
        <span>✦ {announcement}</span>
        <span>✦ {announcement}</span>
      </div>
    </div>
  );
}

export default Announcement;
