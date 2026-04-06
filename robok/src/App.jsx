import { useEffect, useState } from "react";
import AuthScreen from "./components/AuthScreen";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";

const initialForm = {
  email: "",
  password: "",
  repeatPassword: "",
};

function App() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("robok_token");
    if (!token) {
      setBooting(false);
      return;
    }

    fetch("/api/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Your session has expired.");
        }
        setUser(data.user);
      })
      .catch((error) => {
        localStorage.removeItem("robok_token");
        setMessage({ type: "error", text: error.message });
      })
      .finally(() => {
        setBooting(false);
      });
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setMessage(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : {
              email: form.email,
              password: form.password,
              repeatPassword: form.repeatPassword,
            };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      localStorage.setItem("robok_token", data.token);
      setUser(data.user);
      setForm(initialForm);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("robok_token");
    setUser(null);
    setMode("login");
    setForm(initialForm);
    setMessage(null);
  };

  if (booting) {
    return <div className="auth-loading">Loading your workspace...</div>;
  }

  if (!user) {
    return (
      <AuthScreen
        mode={mode}
        form={form}
        loading={loading}
        message={message}
        onModeChange={handleModeChange}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <MainLayout user={user} onLogout={handleLogout}>
      <Home />
    </MainLayout>
  );
}

export default App;
