import API from "./axios";

export async function createOrder(payload) {
  const res = await API.post("/orders", payload);
  return res.data;
}

export async function fetchOrders() {
  const res = await API.get("/orders");
  return res.data;
}

export async function fetchOrderById(id) {
  const res = await API.get(`/orders/${id}`);
  return res.data;
}

