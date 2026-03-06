import { Link, useNavigate } from "react-router-dom";

function AdminNavbar() {

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (

    <nav className="navbar navbar-dark bg-dark px-4">

      <Link className="navbar-brand" to="/admin">
        ShopEZ Admin
      </Link>

      <div>

        <Link className="btn btn-outline-light me-2" to="/admin/stocks">
          Stocks
        </Link>

        <Link className="btn btn-outline-light me-2" to="/admin/add-stock">
          Add Stock
        </Link>

        <button
          className="btn btn-danger"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>

    </nav>

  );
}

export default AdminNavbar;