import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

export function toast(message) {
  window.dispatchEvent(new CustomEvent("elan-toast", { detail: String(message) }));
}

const isError = (text) => /unable|fail|invalid|error|please|sorry|not |only |wait|cannot|already|no longer|empty|contains/i.test(text);

export function ToastHost() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const add = (event) => {
      const item = { id: Date.now() + Math.random(), text: event.detail };
      setItems((list) => [...list.slice(-2), item]);
      setTimeout(() => setItems((list) => list.filter((x) => x.id !== item.id)), 4000);
    };
    window.addEventListener("elan-toast", add);
    return () => window.removeEventListener("elan-toast", add);
  }, []);

  return (
    <div className="toast-host" role="status" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className={`toast ${isError(item.text) ? "toast-error" : "toast-success"}`}>
          {isError(item.text) ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{item.text}</span>
        </div>
      ))}
    </div>
  );
}
