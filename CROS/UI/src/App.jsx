import { useState, useEffect } from "react";
import "./App.css";

const baseUrl = "https://hoccookie.com:3000/api";
function App() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [fields, setFields] = useState({
    email: "user1@example.com",
    password: "123",
  });

  const handleSetFieldValue = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setFields((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setUser("");

    fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
      credentials: "include",
    })
      .then((res) => {
        console.log(res);
        if (res.ok) return res.json();
        throw { status: res.status, message: res.statusText };
      })
      .then((data) => {
        console.log("Login response:", data);
        setUser(data.user);
      })
      .catch((error) => {
        if (error.status === 401) {
          setError("Tên hoặc mật khẩu sai");
        } else {
          setError("Đăng nhập thất bại");
        }
      });
  };

  useEffect(() => {
    fetch(`${baseUrl}/auth/me`, {
      credentials: "include",
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        } else {
          throw res;
        }
      })
      .then((me) => {
        setUser(me.user);
      })
      .catch((error) => {
        if (error.status === 401) {
          console.log("call dữ liệu thất bại ");
        }
      });
  }, []);

  return (
    <div className="App">
      {user ? (
        <div>
          <h2>Welcome, {user.name}</h2>
          <p>Email: {user.email}</p>
        </div>
      ) : (
        <div>
          <h1>Login Form</h1>
          <form onSubmit={handleLogin}>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              name="email"
              value={fields.email}
              onChange={handleSetFieldValue}
            />
            <br />
            <label htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              value={fields.password}
              onChange={handleSetFieldValue}
              id="password"
            />
            <br />
            <button type="submit">Login</button>
          </form>

          {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
      )}
    </div>
  );
}

export default App;
