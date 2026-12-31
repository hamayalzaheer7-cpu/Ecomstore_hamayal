import { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";

/* Please review this wording so it matches your real store policy. */
const SECTIONS = [
  [
    "shipping",
    "Shipping Policy",
    [
      "Orders above Rs. 5,000 ship free. A flat Rs. 200 delivery charge applies to smaller orders.",
      "Payment is collected as Cash on Delivery.",
      "You can follow each order from the Track Order page after logging in.",
    ],
  ],
  [
    "returns",
    "Returns & Exchange",
    [
      "Items can be returned or exchanged within 7 days of delivery.",
      "Items should be unused, unwashed and in their original packaging with tags.",
      "Contact us with your order ID to start a return.",
    ],
  ],
  [
    "privacy",
    "Privacy Policy",
    [
      "We collect your name, email, phone number and delivery address to process your orders.",
      "Your account and order information are stored in our MongoDB database. Product images are hosted on Cloudinary.",
      "Your cart, wishlist and saved addresses may be stored in your browser.",
      "Contact us if you want your account information corrected or deleted.",
    ],
  ],
];

function Policies() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [hash]);

  return (
    <main className="store-page narrow">
      <div className="section-heading">
        <p>CUSTOMER CARE</p>
        <h2>Store Policies</h2>
      </div>

      {SECTIONS.map(([id, title, points]) => (
        <section className="card policy" id={id} key={id}>
          <h3>{title}</h3>

          <ul>
            {points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="center">
        Still have a question?{" "}
        <Link to="/contact">
          <u>Contact us</u>
        </Link>
        .
      </p>
    </main>
  );
}

export default Policies;
