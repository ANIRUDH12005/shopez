import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import AdminNavbar from "../components/AdminNavbar";

function EditStock() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [symbol, setSymbol] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [price, setPrice] = useState("");

  const fetchStock = async () => {

    const res = await API.get(`/stocks/${id}`);

    setSymbol(res.data.symbol);
    setCompanyName(res.data.companyName);
    setPrice(res.data.price);
  };

  useEffect(() => {
    fetchStock();
  }, []);

  const handleUpdate = async (e) => {

    e.preventDefault();

    const token = localStorage.getItem("token");

    await API.put(
      `/stocks/${id}`,
      { symbol, companyName, price },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    alert("Stock Updated");

    navigate("/admin/stocks");
  };

  return (

    <>
      <AdminNavbar />

      <div className="container mt-5">

        <h3>Edit Stock</h3>

        <form onSubmit={handleUpdate}>

          <input
            className="form-control mb-3"
            value={symbol}
            onChange={(e)=>setSymbol(e.target.value)}
          />

          <input
            className="form-control mb-3"
            value={companyName}
            onChange={(e)=>setCompanyName(e.target.value)}
          />

          <input
            className="form-control mb-3"
            value={price}
            onChange={(e)=>setPrice(e.target.value)}
          />

          <button className="btn btn-warning">
            Update Stock
          </button>

        </form>

      </div>
    </>
  );
}

export default EditStock;