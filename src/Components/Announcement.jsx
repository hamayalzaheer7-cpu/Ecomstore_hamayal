function Announcement() {
  const savedContent = JSON.parse(
    localStorage.getItem("elan-homepage") || "{}",
  );

  const announcementText =
    savedContent.announcement || "FREE SHIPPING ON ORDERS ABOVE RS. 5000";

  return (
    <div className="announcement">
      <div className="announcement-track">
        <span>✨ {announcementText}</span>
        <span>♡ DISCOVER YOUR EVERYDAY STYLE WITH ÉLAN</span>
        <span>✨ NEW COLLECTION NOW AVAILABLE</span>
        <span>♡ {announcementText}</span>
      </div>
    </div>
  );
}

export default Announcement;
