import { useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {

      const res = await API.post("/auth/login", {
        email,
        password
      });

      const token = res.data.token;

      localStorage.setItem("token", token);

      navigate("/admin");

    } catch (error) {
      alert("Login failed");
    }
  };

  return (

    <div className="container mt-5" style={{maxWidth:"400px"}}>

      <h3 className="mb-4">Admin Login</h3>

      <form onSubmit={handleLogin}>

        <input
          className="form-control mb-3"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />

        <input
          className="form-control mb-3"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
        />

        <button className="btn btn-dark w-100">
          Login
        </button>

      </form>

    </div>

  );
}

export default Login;