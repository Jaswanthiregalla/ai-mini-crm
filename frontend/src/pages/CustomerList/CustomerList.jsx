import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import "./CustomerList.css";

function CustomerList() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const response = await api.get("/customers");

      setCustomers(response.data);
      setFilteredCustomers(response.data);
    } catch (error) {
      console.error("Failed to fetch customers:", error);

      setErrorMessage(
        error.response?.data?.detail ||
          "Unable to load customers. Please check whether the backend is running.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    let updatedCustomers = [...customers];

    if (searchText.trim()) {
      const normalizedSearchText = searchText.toLowerCase();

      updatedCustomers = updatedCustomers.filter((customer) => {
        return (
          customer.name?.toLowerCase().includes(normalizedSearchText) ||
          customer.email?.toLowerCase().includes(normalizedSearchText) ||
          customer.company?.toLowerCase().includes(normalizedSearchText) ||
          customer.phone?.toLowerCase().includes(normalizedSearchText)
        );
      });
    }

    if (statusFilter !== "All") {
      updatedCustomers = updatedCustomers.filter(
        (customer) =>
          customer.status?.toLowerCase() === statusFilter.toLowerCase(),
      );
    }

    setFilteredCustomers(updatedCustomers);
  }, [searchText, statusFilter, customers]);

  const handleViewCustomer = (customerId) => {
    navigate(`/customers/${customerId}`);
  };

  const handleEditCustomer = (customerId) => {
    navigate(`/customers/${customerId}/edit`);
  };

  const handleAddCustomer = () => {
    navigate("/customers/new");
  };

  const handleDeleteCustomer = async (customerId, customerName) => {
    const shouldDelete = window.confirm(
      `Are you sure you want to delete ${customerName}?`,
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await api.delete(`/customers/${customerId}`);

      setCustomers((currentCustomers) =>
        currentCustomers.filter((customer) => customer.id !== customerId),
      );
    } catch (error) {
      console.error("Failed to delete customer:", error);

      alert(
        error.response?.data?.detail ||
          "Unable to delete the customer. Please try again.",
      );
    }
  };

  const formatStatus = (status) => {
    if (!status) {
      return "Unknown";
    }

    return status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (character) => character.toUpperCase());
  };

  const getStatusClassName = (status) => {
    if (!status) {
      return "status-badge status-unknown";
    }

    const normalizedStatus = status.toLowerCase().replaceAll("_", "-");

    return `status-badge status-${normalizedStatus}`;
  };

  return (
    <div className="customer-list-page">
      <header className="customer-list-header">
        <div>
          <p className="customer-list-label">Sales CRM</p>
          <h1>Customers</h1>
          <p className="customer-list-description">
            Manage customer information, notes and sales activities.
          </p>
        </div>

        <button
          type="button"
          className="add-customer-button"
          onClick={handleAddCustomer}
        >
          + Add Customer
        </button>
      </header>

      <section className="customer-summary">
        <div className="summary-card">
          <span>Total customers</span>
          <strong>{customers.length}</strong>
        </div>

        <div className="summary-card">
          <span>Active customers</span>
          <strong>
            {
              customers.filter(
                (customer) => customer.status?.toLowerCase() === "active",
              ).length
            }
          </strong>
        </div>

        <div className="summary-card">
          <span>Leads</span>
          <strong>
            {
              customers.filter(
                (customer) => customer.status?.toLowerCase() === "lead",
              ).length
            }
          </strong>
        </div>
      </section>

      <section className="customer-list-card">
        <div className="customer-toolbar">
          <div className="search-container">
            <input
              type="search"
              className="customer-search-input"
              placeholder="Search by name, email, company or phone"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>

          <select
            className="status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Lead">Lead</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Prospect">Prospect</option>
            <option value="Customer">Customer</option>
          </select>
        </div>

        {isLoading && (
          <div className="customer-message-container">
            <div className="loading-spinner" />
            <p>Loading customers...</p>
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="customer-message-container error-container">
            <p>{errorMessage}</p>

            <button
              type="button"
              className="retry-button"
              onClick={fetchCustomers}
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading && !errorMessage && filteredCustomers.length === 0 && (
          <div className="customer-message-container">
            <h2>No customers found</h2>

            <p>
              {customers.length === 0
                ? "Add your first customer to get started."
                : "No customers match your search or filter."}
            </p>

            {customers.length === 0 && (
              <button
                type="button"
                className="add-customer-button"
                onClick={handleAddCustomer}
              >
                + Add Customer
              </button>
            )}
          </div>
        )}

        {!isLoading && !errorMessage && filteredCustomers.length > 0 && (
          <div className="customer-table-wrapper">
            <table className="customer-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Company</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th className="actions-heading">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-name-container">
                        <div className="customer-avatar">
                          {customer.name?.charAt(0).toUpperCase() || "C"}
                        </div>

                        <div>
                          <button
                            type="button"
                            className="customer-name-button"
                            onClick={() => handleViewCustomer(customer.id)}
                          >
                            {customer.name}
                          </button>

                          <p>{customer.email}</p>
                        </div>
                      </div>
                    </td>

                    <td>{customer.company || "—"}</td>

                    <td>{customer.phone || "—"}</td>

                    <td>
                      <span className={getStatusClassName(customer.status)}>
                        {formatStatus(customer.status)}
                      </span>
                    </td>

                    <td>
                      <div className="customer-actions">
                        <button
                          type="button"
                          className="action-button view-button"
                          onClick={() => handleViewCustomer(customer.id)}
                        >
                          View
                        </button>

                        <button
                          type="button"
                          className="action-button edit-button"
                          onClick={() => handleEditCustomer(customer.id)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="action-button delete-button"
                          onClick={() =>
                            handleDeleteCustomer(customer.id, customer.name)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default CustomerList;
