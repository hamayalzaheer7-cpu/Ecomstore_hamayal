function Announcement() {
  const savedContent = JSON.parse(
    localStorage.getItem("elan-homepage") || "{}",
  );

  const announcement =
    savedContent.announcement || "USE OUR COUPONS & ENJOY EXCLUSIVE DISCOUNTS";

  return (
    <div className="announcement">
      <div className="announcement-track">
        <span>♡ {announcement}</span>
        <span>✦ {announcement}</span>
        <span>♡ {announcement}</span>
        <span>✦ {announcement}</span>
      </div>
    </div>
  );
}

export default Announcement;
