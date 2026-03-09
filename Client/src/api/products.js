import API from "./axios";

export async function fetchProducts(params = {}) {
  const res = await API.get("/products", { params });
  return res.data;
}

export async function fetchProductById(id) {
  const res = await API.get(`/products/${id}`);
  return res.data;
}

