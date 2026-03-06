import { Link } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import { useEffect, useState } from "react";
import API from "../api/axios";

function ManageStocks() {

  const [stocks, setStocks] = useState([]);

  const fetchStocks = async () => {
    const res = await API.get("/stocks");
    setStocks(res.data);
  };

  useEffect(() => {
    fetchStocks();
  }, []);

  const deleteStock = async (id) => {

    const token = localStorage.getItem("token");

    await API.delete(`/stocks/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    fetchStocks();
  };

  return (

    <>
      <AdminNavbar />

      <div className="container mt-5">

        <h3>Manage Stocks</h3>

        <table className="table">

          <thead>
            <tr>
              <th>Symbol</th>
              <th>Company</th>
              <th>Price</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {stocks.map((stock) => (

              <tr key={stock._id}>
                <td>{stock.symbol}</td>
                <td>{stock.companyName}</td>
                <td>{stock.price}</td>

                <td>

                  <button
                    className="btn btn-danger btn-sm me-2"
                    onClick={() => deleteStock(stock._id)}
                  >
                    Delete
                  </button>

                  <Link
                     to={`/admin/edit-stock/${stock._id}`}
                     className="btn btn-warning btn-sm"
                  > 
                    Edit
                  </Link>
                    
                  
                    
                  

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>
    </>

  );

}

export default ManageStocks;