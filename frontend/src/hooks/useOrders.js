import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../Config/firebase";
import { byNewest } from "../utils/orders";
import { getCustomer } from "../utils/session";

/* All orders when customerId is undefined (admin), otherwise only that customer's. */
function useOrderQuery(customerId, enabled) {
  const [state, setState] = useState({ orders: [], loading: enabled, error: "" });

  useEffect(() => {
    if (!enabled) return undefined;

    const ref = collection(db, "orders");
    const source = customerId ? query(ref, where("customerId", "==", customerId)) : ref;

    return onSnapshot(
      source,
      (snapshot) => {
        const orders = snapshot.docs
          .map((item) => ({ ...item.data(), firestoreId: item.id }))
          .sort(byNewest);
        setState({ orders, loading: false, error: "" });
      },
      (error) => {
        console.error("Orders fetch error:", error);
        setState({ orders: [], loading: false, error: "Unable to load orders. Please try again." });
      },
    );
  }, [customerId, enabled]);

  return state;
}

export function useAllOrders() {
  return useOrderQuery(undefined, true);
}

export function useMyOrders() {
  const id = getCustomer()?.id;
  return useOrderQuery(id, Boolean(id));
}
