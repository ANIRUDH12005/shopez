import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Market from "../pages/Market";
import StockDetail from "../pages/StockDetail";
import Portfolio from "../pages/Portfolio";
import TradeHistory from "../pages/TradeHistory";
import Products from "../pages/Products";
import ProductDetail from "../pages/ProductDetail";
import CheckoutShipping from "../pages/CheckoutShipping";
import CheckoutPayment from "../pages/CheckoutPayment";
import CheckoutConfirm from "../pages/CheckoutConfirm";
import Orders from "../pages/Orders";
import OrderDetails from "../pages/OrderDetails";
import { useAuth } from "../context/AuthContext";

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/market" element={<Market />} />
      <Route path="/stock/:id" element={<StockDetail />} />
      <Route path="/stocks/:id" element={<StockDetail />} />

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/checkout/shipping"
        element={
          <RequireAuth>
            <CheckoutShipping />
          </RequireAuth>
        }
      />
      <Route
        path="/checkout/payment"
        element={
          <RequireAuth>
            <CheckoutPayment />
          </RequireAuth>
        }
      />
      <Route
        path="/checkout/confirm"
        element={
          <RequireAuth>
            <CheckoutConfirm />
          </RequireAuth>
        }
      />

      <Route
        path="/orders"
        element={
          <RequireAuth>
            <Orders />
          </RequireAuth>
        }
      />
      <Route
        path="/orders/:id"
        element={
          <RequireAuth>
            <OrderDetails />
          </RequireAuth>
        }
      />

      <Route
        path="/portfolio"
        element={
          <RequireAuth>
            <Portfolio />
          </RequireAuth>
        }
      />
      <Route
        path="/history"
        element={
          <RequireAuth>
            <TradeHistory />
          </RequireAuth>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}