import { useState } from "react";
import { useNavigate } from "react-router-dom";

import CustomerForm from "../../components/CustomerForm/CustomerForm";
import { createCustomer } from "../../services/customerApi";

import "./AddCustomer.css";

function AddCustomer() {
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleCreateCustomer(customerData) {
    try {
      setIsSubmitting(true);
      setErrorMessage("");

      const newCustomer = await createCustomer(customerData);

      navigate(`/customers/${newCustomer.id}`);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="add-customer-page">
      <div className="page-header">
        <div>
          <h1>Add Customer</h1>

          <p>Add a new customer to your sales pipeline.</p>
        </div>

        <button
          type="button"
          className="cancel-button"
          onClick={() => navigate("/customers")}
        >
          Cancel
        </button>
      </div>

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      <div className="form-card">
        <CustomerForm
          onSubmit={handleCreateCustomer}
          isSubmitting={isSubmitting}
          submitButtonText="Add Customer"
        />
      </div>
    </main>
  );
}

export default AddCustomer;
