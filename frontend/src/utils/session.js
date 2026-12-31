export const getCustomer = () => {
  try {
    return JSON.parse(localStorage.getItem("elan-customer-login") || "null");
  } catch {
    return null;
  }
};

export const clearCustomer = () => {
  localStorage.removeItem("elan-customer-login");
  localStorage.removeItem("elan-customer-token");

  window.dispatchEvent(new Event("customer-login-updated"));
};

// Customer Logout
export async function logout() {
  clearCustomer();
}
