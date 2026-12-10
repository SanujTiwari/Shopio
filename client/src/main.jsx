import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { store } from "./redux/store";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#1e2030",
              color: "#f0f1f5",
              border: "1px solid rgba(99, 102, 241, 0.2)",
              borderRadius: "12px",
              backdropFilter: "blur(20px)",
            },
            success: {
              iconTheme: { primary: "#06d6a0", secondary: "#0b0c14" },
            },
            error: {
              iconTheme: { primary: "#ef476f", secondary: "#0b0c14" },
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
