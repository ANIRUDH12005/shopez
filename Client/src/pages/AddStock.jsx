import AdminNavbar from "../components/AdminNavbar";
import { useState } from "react";
import API from "../api/axios";

function AddStock() {

  const [symbol, setSymbol] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [price, setPrice] = useState("");

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const token = localStorage.getItem("token");

      await API.post(
        "/stocks",
        { symbol, companyName, price },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Stock Added");

    } catch (error) {

      alert("Error adding stock");

    }

  };

  return (

    <div className="container mt-5">

      <h3>Add Stock</h3>

      <form onSubmit={handleSubmit}>

        <input
          className="form-control mb-3"
          placeholder="Symbol"
          onChange={(e)=>setSymbol(e.target.value)}
        />

        <input
          className="form-control mb-3"
          placeholder="Company Name"
          onChange={(e)=>setCompanyName(e.target.value)}
        />

        <input
          className="form-control mb-3"
          placeholder="Price"
          onChange={(e)=>setPrice(e.target.value)}
        />

        <button className="btn btn-dark">
          Add Stock
        </button>

      </form>

    </div>

  );

}

export default AddStock;