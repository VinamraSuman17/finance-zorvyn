# 💰 FinanceHub: Premium Financial Intelligence Dashboard

FinanceHub is a high-performance, full-stack financial management system designed with a **"Technical Aesthetic"** and **"Interactive Intelligence"**. It moves beyond standard accounting tools by providing real-time, professional-grade visual analytics wrapped in a modern **Glassmorphic** UI.

---

## 🎨 Design Philosophy: "Midnight Precision"
The platform is built on the **Midnight Precision** design system, which prioritizes:
- **High-Contrast Vitality**: Deep Slate backgrounds (#020617) provide a "vacuum" for data, while Electric Indigo (#4f46e5) and Emerald/Rose accents guide user attention.
- **Micro-Interactions**: Hover-scaling, glowing active shapes, and smooth transitions that make data exploration feel tactile.
- **Professional Typography**: Utilizing **Inter** for its clarity and geometric precision in financial environments.

---

## 🛠️ Technology Stack & Rationale

| Layer | Technology | Why We Used It |
| :--- | :--- | :--- |
| **Backend** | [FastAPI](https://fastapi.tiangolo.com/) | Async-first performance, automatic OpenAPI (Swagger) documentation, and strong Pydantic type-safety. |
| **Frontend** | [React](https://reactjs.org/) + [Vite](https://vitejs.dev/) | Industry-standard for SPAs. Vite provides near-instant HMR (Hot Module Replacement) and ultra-fast builds. |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | Utility-first approach allowed us to build the custom Glassmorphic design system without bloated CSS files. |
| **Charts** | [Recharts](https://recharts.org/) | Declarative, SVG-based components that support the custom **ActiveShape** logic for interactive donut charts. |
| **Database** | [PostgreSQL](https://www.postgresql.org/) | ACID-compliant relational database for critical financial transaction integrity. |
| **ORM** | [SQLAlchemy](https://www.sqlalchemy.org/) | Provides a powerful, Pythonic way to interact with the database using the **Repository Pattern**. |

---

## 🏗️ Backend Architecture: Service-Repository Pattern
To ensure the project is enterprise-ready, we've implemented the **Service-Repository** pattern:

1.  **Routers**: Entry points for the API (e.g., `/records`). They handle HTTP requests and responses.
2.  **Services**: The "Brain" of the app. This is where business logic (calculations, role-validation, data transforms) happens.
3.  **Repositories**: The "Hands" of the app. They talk directly to the database using SQLAlchemy.
4.  **Models**: Define the structure of our data (Users, Records).
5.  **Schemas**: Pydantic models that ensure data coming in/out of the API is valid.

**Why this matters?** It keeps the code extremely clean, modular, and easy to test. If we ever want to swap PostgreSQL for a different database, we only have to change the Repositories, not the whole app.

---

## 📡 API Overview & Logic

The API is fully RESTful and protected by **JWT (JSON Web Token)** authentication.

- **`/auth/`**: Handles Registration and Login. Uses `bcrypt` for secure password hashing.
- **`/dashboard/`**:
    - `summary`: High-level numbers (Balance, Income, Expenses).
    - `analytics`: Complex aggregations for charts (Top Categories, Monthly Trends).
- **`/records/`**: Full CRUD (Create, Read, Update, Delete) for transactions.
- **`/users/`**: Role management (Admins can promote Users or lock accounts).

---

## 🔑 Unique "Secret Sauce" Features

### 1. Interactive Distribution Charts
Unlike static charts, our "Revenue Origins" and "Capital Leakage" charts feature **Custom Active Shapes**. Hovering over a slice expands it and projects the data (Value + Category) directly into the center of the ring, removing the need for cluttered tooltips.

### 2. Multi-Level RBAC (Role-Based Access Control)
- **Viewer**: View-only access to their own data.
- **Analyst**: Access to advanced dashboard analytics across the system.
- **Admin**: Full control over records and user management.

---

## 🚀 Getting Started (Universal Run Guide)

### 1. Infrastructure (Database)
Ensure Docker is running, then move to the root `finance-backend`:
```powershell
docker-compose up -d
```
*Note: Postgres is mapped to host port **5433** to avoid local conflicts.*

### 2. Backend Setup
```powershell
pip install -r requirements.txt
$env:PYTHONPATH="."
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload
```

### 3. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```

### 4. Running on Other Devices (Local Network)
To view the project on your phone or another laptop on the same Wi-Fi:
1.  Find your **Local IP Address** (e.g., `192.168.1.5`) using `ipconfig`.
2.  Update the `VITE_API_BASE_URL` in your frontend `.env` to point to `http://192.168.1.5:8000`.
3.  Run the frontend with the host flag: `npm run dev -- --host`.
4.  Open `http://192.168.1.5:5173` on the other device.

---

## 🔐 Credentials
- **Admin**: `admin@finance.com` / `admin123`
- **Analyst**: `analyst@finance.com` / `analyst123`
- **Viewer**: `viewer@finance.com` / `viewer123`
