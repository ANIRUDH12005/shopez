import { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import API from "../api/axios";

function AdminDashboard() {

  const [stats, setStats] = useState({
    totalStocks: 0,
    availableBalance: 0,
    portfolioValue: 0
  });

  const fetchDashboard = async () => {

    const token = localStorage.getItem("token");

    const res = await API.get("/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    setStats(res.data);
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (

    <>
      <AdminNavbar />

      <div className="container mt-5">

        <h2 className="mb-4">Admin Dashboard</h2>

        <div className="row">

          <div className="col-md-4">
            <div className="card text-center shadow">
              <div className="card-body">
                <h5>Total Stocks</h5>
                <h3>{stats.totalStocks}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-center shadow">
              <div className="card-body">
                <h5>Available Balance</h5>
                <h3>${stats.availableBalance}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card text-center shadow">
              <div className="card-body">
                <h5>Portfolio Value</h5>
                <h3>${stats.portfolioValue}</h3>
              </div>
            </div>
          </div>

        </div>

      </div>
    </>
  );

}

export default AdminDashboard;