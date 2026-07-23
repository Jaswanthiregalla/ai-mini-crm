import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import CustomerDetails from "./pages/CustomerDetails/CustomerDetails";
import CustomerForm from "./pages/CustomerForm/CustomerForm";
import CustomerList from "./pages/CustomerList/CustomerList";
import Login from "./pages/Login/Login";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/customers"
        element={
          <ProtectedRoute>
            <CustomerList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customers/new"
        element={
          <ProtectedRoute>
            <CustomerForm />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customers/:id"
        element={
          <ProtectedRoute>
            <CustomerDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customers/:id/edit"
        element={
          <ProtectedRoute>
            <CustomerForm />
          </ProtectedRoute>
        }
      />

      <Route path="/" element={<Navigate to="/customers" replace />} />

      <Route path="*" element={<Navigate to="/customers" replace />} />
    </Routes>
  );
}

export default App;
