import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import EditStock from "./pages/EditStock";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import AddStock from "./pages/AddStock";
import ManageStocks from "./pages/ManageStocks";

function App() {

  return (

    <Router>

      <Routes>

        <Route path="/" element={<Login />} />

        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/admin/add-stock" element={<AddStock />} />

        <Route path="/admin/stocks" element={<ManageStocks />} />
        
        <Route path="/admin/edit-stock/:id" element={<EditStock />} />
        
      </Routes>

    </Router>

  );

}

export default App;