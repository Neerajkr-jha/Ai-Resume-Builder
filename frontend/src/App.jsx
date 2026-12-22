import "./App.css";
import { Route, Routes } from "react-router-dom";
import Home from "./Pages/Home";
import Layout from "./Pages/Layout";
import Dashboard from "./Pages/Dashboard";
import ResumeBuilder from "./Pages/ResumeBuilder";
import Preview from "./Pages/Preview";
import Login from "./Pages/Login";
import { useDispatch } from "react-redux";
import api from "./configs/api";
import { login, logout, setLoading } from "./app/features/authSlice";
import { useEffect } from "react";
import {Toaster} from 'react-hot-toast'

// Skip expired or malformed tokens. Only the server can authenticate a session.
function canRestore(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || parts.some(part => !part)) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    return Boolean(payload.userId || payload._id) && payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !canRestore(token)) {
      dispatch(logout());
      dispatch(setLoading(false));
      return;
    }

    const controller = new AbortController();
    const isCurrent = () => !controller.signal.aborted && localStorage.getItem("token") === token;
    api.get("/api/users/data", {
      headers: { Authorization: token },
      signal: controller.signal,
    }).then(({ data }) => {
      if (isCurrent() && data.user) dispatch(login({ token, user: data.user }));
    }).catch(error => {
      if (isCurrent() && [401, 403, 404].includes(error.response?.status)) {
        dispatch(logout());
      }
    }).finally(() => {
      if (!controller.signal.aborted) dispatch(setLoading(false));
    });
    return () => controller.abort();
  }, [dispatch]);

  return (
    <>
    <Toaster/>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="app" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="builder/:resumeId" element={<ResumeBuilder />} />
        </Route>

        <Route path="view/:resumeId" element={<Preview />} />
      </Routes>
    </>
  );
}

export default App;
