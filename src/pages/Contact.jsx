import { useState, useEffect } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../Config/firebase";

function Contact() {
  const [settings, setSettings] = useState({
    storeName: "ÉLAN STUDIO",
    email: "",
    phone: "",
    address: "",
  });

  const [message, setMessage] = useState({
    name: "",
    email: "",
    subject: "",
    description: "",
  });

  useEffect(() => {
    const settingsRef = doc(db, "settings", "storeSettings");

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings((prev) => ({
            ...prev,
            ...snapshot.data(),
          }));
        }
      },
      (error) => {
        console.error("Contact settings error:", error);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const { name, email, subject, description } = message;

    if (!settings.email) {
      alert("Store email is not available. Please contact the administrator.");
      return;
    }

    const mailtoLink = `mailto:${settings.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${description}`
    )}`;

    window.location.href = mailtoLink;

    setMessage({
      name: "",
      email: "",
      subject: "",
      description: "",
    });
  };

  return (
    <section className="contact-page">
      <div className="contact-heading">
        <p>WE WOULD LOVE TO HEAR FROM YOU</p>
        <h1>Contact Us</h1>
        <span>
          Have a question or need help? Get in touch with us.
        </span>
      </div>

      <div className="contact-container">
        <div className="contact-info">
          <h2>Let's Talk</h2>
          <p>
            We're here to help you with your shopping experience.
          </p>

          <div>
            <Mail />
            {settings.email || "Email not available"}
          </div>

          <div>
            <Phone />
            {settings.phone || "Phone not available"}
          </div>

          <div>
            <MapPin />
            {settings.address || "Address not available"}
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <h2>Send Us a Message</h2>

          <input
            type="text"
            placeholder="Your Name"
            required
            value={message.name}
            onChange={(e) =>
              setMessage({ ...message, name: e.target.value })
            }
          />

          <input
            type="email"
            placeholder="Your Email"
            required
            value={message.email}
            onChange={(e) =>
              setMessage({ ...message, email: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="Subject"
            required
            value={message.subject}
            onChange={(e) =>
              setMessage({ ...message, subject: e.target.value })
            }
          />

          <textarea
            placeholder="Write your message..."
            rows="5"
            required
            value={message.description}
            onChange={(e) =>
              setMessage({ ...message, description: e.target.value })
            }
          />

          <button type="submit">Send Message</button>
        </form>
      </div>
    </section>
  );
}

export default Contact;
