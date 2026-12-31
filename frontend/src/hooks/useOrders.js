import { useEffect, useState } from "react";
import { byNewest } from "../utils/orders";
import { getCustomer } from "../utils/session";

const API_URL = "http://localhost:5000/api/orders";

/* Fetch orders from MongoDB */
function useOrderQuery(customerId, customerEmail, enabled) {
  const [state, setState] = useState({
    orders: [],
    loading: enabled,
    error: "",
  });

  useEffect(() => {
    if (!enabled) {
      setState({
        orders: [],
        loading: false,
        error: "",
      });

      return;
    }

    let isMounted = true;

    const fetchOrders = async () => {
      try {
        setState((previous) => ({
          ...previous,
          loading: true,
          error: "",
        }));

        const token =
          localStorage.getItem("elan-admin-token") ||
          localStorage.getItem("elan-customer-token");

        const response = await fetch(API_URL, {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch orders.");
        }

        let orders = Array.isArray(data)
          ? data
          : Array.isArray(data.orders)
            ? data.orders
            : Array.isArray(data.data)
              ? data.data
              : [];

        // Filter orders for logged-in customer
        if (customerId || customerEmail) {
          orders = orders.filter((order) => {
            const orderCustomerId =
              order.customerId || order.customer?.id || order.customer?._id;

            const orderEmail = (
              order.customerEmail ||
              order.email ||
              order.customer?.email ||
              ""
            )
              .toString()
              .trim()
              .toLowerCase();

            const idMatches =
              customerId && String(orderCustomerId) === String(customerId);

            const emailMatches =
              customerEmail &&
              orderEmail === String(customerEmail).trim().toLowerCase();

            return idMatches || emailMatches;
          });
        }

        // Sort newest orders first
        orders = orders
          .map((order) => ({
            ...order,
            firestoreId: order._id || order.id,
          }))
          .sort(byNewest);

        if (isMounted) {
          setState({
            orders,
            loading: false,
            error: "",
          });
        }
      } catch (error) {
        console.error("Orders fetch error:", error);

        if (isMounted) {
          setState({
            orders: [],
            loading: false,
            error: error.message || "Unable to load orders. Please try again.",
          });
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [customerId, customerEmail, enabled]);

  return state;
}

/* All orders for admin */
export function useAllOrders() {
  return useOrderQuery(undefined, undefined, true);
}

/* Logged-in customer's orders */
export function useMyOrders() {
  const customer = getCustomer();

  const id = customer?.id || customer?._id;
  const email = customer?.email;

  return useOrderQuery(id, email, Boolean(id || email));
}
