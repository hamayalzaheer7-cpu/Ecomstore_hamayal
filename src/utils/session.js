import { signOut } from "firebase/auth";
import { auth } from "../Config/firebase";

export const getCustomer = () => {
  try {
    return JSON.parse(localStorage.getItem("elan-customer-login") || "null");
  } catch {
    return null;
  }
};

export const clearCustomer = () => {
  localStorage.removeItem("elan-customer-login");
  window.dispatchEvent(new Event("customer-login-updated"));
};

export async function logout() {
  await signOut(auth);
  clearCustomer();
}
