# AI Powered Mini CRM

An AI-powered Customer Relationship Management (CRM) application built for sales executives. The application enables users to manage customers, maintain customer interaction history, and generate AI-powered summaries from customer notes using a Large Language Model (LLM).

---

# Features

## Backend (FastAPI)

* Create Customer
* View All Customers
* View Customer by ID
* Update Customer
* Delete Customer
* Add Customer Notes
* Retrieve Customer Notes
* AI-powered Customer Notes Summarization
* SQLite database using SQLAlchemy ORM
* RESTful API design
* Input validation using Pydantic
* Unit tests using Pytest

## Frontend (React)

* Dummy Login
* Customer List
* Add Customer
* Edit Customer
* Customer Details
* Customer Notes
* Customer Timeline
* AI Summary Generation
* Responsive UI

---

# Tech Stack

## Frontend

* React
* React Router
* Axios
* CSS

## Backend

* FastAPI
* SQLAlchemy
* SQLite
* Pydantic
* Uvicorn

## AI

* OpenAI API
* GPT Model (configured through environment variables)

## Testing

* Pytest
* FastAPI TestClient

---

# Project Structure

```text
ai-mini-crm
│
├── backend
│   ├── app
│   │   ├── routers
│   │   ├── services
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── main.py
│   ├── tests
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend
│   ├── src
│   │   ├── components
│   │   ├── pages
│   │   ├── services
│   │   └── App.jsx
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

---

# Setup

## 1. Clone Repository

```bash
git clone <repository-url>
cd ai-mini-crm
```

---

## 2. Backend Setup

```bash
cd backend

python -m venv venv

source venv/bin/activate      # macOS

pip install -r requirements.txt

uvicorn app.main:app --reload
```

Backend runs at:

```
http://localhost:8000
```

Swagger Documentation:

```
http://localhost:8000/docs
```

---

## 3. Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

## 4. Environment Variables

Create a `.env` file inside the backend folder.

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5-mini
```

---

# Docker

Start the complete application using a single command:

```bash
docker compose up --build
```

or

```bash
docker-compose up --build
```

This starts:

* Backend
* Frontend

without any manual configuration.

---

# API Endpoints

## Customers

| Method | Endpoint        | Description        |
| ------ | --------------- | ------------------ |
| POST   | /customers      | Create customer    |
| GET    | /customers      | Get all customers  |
| GET    | /customers/{id} | Get customer by ID |
| PUT    | /customers/{id} | Update customer    |
| DELETE | /customers/{id} | Delete customer    |

---

## Notes

| Method | Endpoint             |
| ------ | -------------------- |
| POST   | /notes               |
| GET    | /notes/{customer_id} |

---

## AI

| Method | Endpoint            |
| ------ | ------------------- |
| POST   | /ai/summarize-notes |

Example Request

```json
{
  "customer_id": 1
}
```

Example Response

```json
{
  "customer_id": 1,
  "summary": "Customer is interested in the premium plan and requested a follow-up call on Monday..."
}
```

---

# Architecture

```
React Frontend
       │
       │ Axios
       ▼
 FastAPI REST APIs
       │
       ▼
 SQLAlchemy ORM
       │
       ▼
    SQLite Database
       │
       ▼
OpenAI LLM Service
       │
       ▼
AI Generated Summary
```

### Flow

1. User logs in.
2. User manages customer records.
3. Notes are stored in SQLite.
4. Frontend sends the customer ID to the AI endpoint.
5. FastAPI retrieves all notes for that customer.
6. The notes are sent to the OpenAI model.
7. The generated summary is returned to the frontend and displayed to the user.

---

# AI Prompts Used

### Customer Notes Summarization

```
You are an experienced CRM assistant.

Summarize the following customer notes.

Include:
- Customer's main interests or requirements
- Important concerns or objections
- Commitments or follow-ups already discussed
- Recommended next action

Keep the response concise and easy for a sales executive to understand.
```

---

# Testing

Run all tests:

```bash
python -m pytest -v
```

Current Test Coverage:

* Customer CRUD
* Duplicate email validation
* Notes creation
* Notes retrieval
* AI note summarization
* AI validation for customers without notes

Result:

```
11 tests passed
```

---

# Tradeoffs

* SQLite was chosen for simplicity and quick setup instead of PostgreSQL.
* Dummy authentication was implemented instead of a full JWT-based authentication system to keep the focus on CRM functionality.
* AI summarization currently generates summaries on demand rather than caching responses.
* The application currently supports a single-user workflow.

---

# Known Limitations

* Dummy login (no authentication or authorization).
* No role-based access control.
* SQLite is suitable for development but not ideal for large-scale production deployments.
* AI response quality depends on the quality of customer notes.
* AI summaries require a valid OpenAI API key and internet connectivity.
* Customer attachments and file uploads are not supported.

---

# Additional Improvements

Beyond the basic assignment requirements, the project includes:

* AI-powered customer note summarization using OpenAI.
* Customer interaction timeline.
* Responsive React interface.
* Comprehensive backend validation.
* Unit tests covering core functionality.
* Clean project structure with separation of routes, services, models, and schemas.
* Docker support for simplified application startup.

---

# Future Enhancements

* JWT Authentication
* Role-Based Access Control
* PostgreSQL Support
* Customer Search and Filtering
* AI Follow-up Email Generation
* AI Next Best Action Suggestions
* Meeting Summary Generation
* Dashboard Analytics
* Pagination
* File Attachments
* Activity Notifications

---

# Author

**Jaswanthi Regalla**

Full Stack Developer
