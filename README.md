# SplitEase — Shared Expense & Balance Tracker

SplitEase is a full-stack MERN application for roommates, trips, and small groups to log shared expenses, split bills accurately (equal or custom), calculate simplified net balances, and record settlements.

## Core Features
- **Group & Member Management:** Switch between groups and add new members dynamically (default seed group: `Flat 402`).
- **Expense CRUD:** Create, edit, and delete expenses with category tags (`Food`, `Rent`, `Travel`, `Utilities`, `Groceries`, `Other`).
- **Accurate Split Modes:**
  - `EQUAL` split with paise-level remainder handling (e.g., ₹100 split 3 ways -> `33.34`, `33.33`, `33.33`).
  - `CUSTOM` split with strict backend and frontend validation so shares always sum to the exact total.
- **Filtering & Search:** Filter expenses by search query, category, and payer.
- **Who Owes Whom Engine:** Pure calculation service (`balanceEngine.js`) computes per-member net balances and minimal debtor-to-creditor transfer suggestions using a greedy algorithm.
- **Settle Up & Undo:** Record settlement payments persisted in MongoDB and revert accidental entries.
- **Error Handling & UX States:** Centralized Express error handling (`400`, `404`, `409`, `500`), ObjectId validation middleware, loading states, inline validation, and dismissible API error banners.

## Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS, Axios
- **Backend:** Node.js, Express.js (ES Modules)
- **Database:** MongoDB with Mongoose
- **AI Tooling:** Code0 VS Code Extension (`frigga.code0`)

## Application Architecture
- `backend/src/config/db.js` — MongoDB connection helper
- `backend/src/models/` — `group.js`, `expense.js`, `settlement.js`
- `backend/src/services/balanceEngine.js` — paise rounding and debt simplification
- `backend/src/controllers/` — `groupController.js`, `expenseController.js`, `settlementController.js`
- `backend/src/routes/` — `groupRoutes.js`, `expenseRoutes.js`, `settlementRoutes.js`
- `backend/src/middleware/` — `validateObjectId.js`, `errorHandler.js`
- `backend/src/app.js` & `backend/src/server.js` — Express app and startup entry
- `frontend/src/api/client.js` — Axios API wrapper and error normalizer
- `frontend/src/components/` — `SummaryCards.jsx`, `BalancesPanel.jsx`, `ExpenseTable.jsx`, `ExpenseModalForm.jsx`, `SettlementModal.jsx`, `MemberManager.jsx`
- `frontend/src/App.jsx` — Main workspace state and modals
- `docs/screenshots/` — UI screenshots for submission

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/splitease.git
cd splitease
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB connection string:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```
Run the backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Verify `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Run the frontend:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API and MongoDB readiness check |
| `GET` | `/api/groups` | List groups (auto-seeds `Flat 402` if empty) |
| `POST` | `/api/groups` | Create a new group |
| `POST` | `/api/groups/:id/members` | Add a member to a group |
| `GET` | `/api/groups/:id/summary` | Total spend, net balances, and suggested transfers |
| `GET` | `/api/expenses` | List expenses (supports `groupId`, `category`, `paidBy`, `q`) |
| `POST` | `/api/expenses` | Create expense with split validation |
| `PATCH` | `/api/expenses/:id` | Update expense |
| `DELETE` | `/api/expenses/:id` | Delete expense |
| `GET` | `/api/settlements` | List recorded settlements |
| `POST` | `/api/settlements` | Record a settlement payment |
| `DELETE` | `/api/settlements/:id` | Undo/delete a settlement |

## Testing & Verification Summary
- Verified `/api/health` and `/api/groups` responses (`200 OK`, `dbConnected: true`).
- Tested equal split rounding (`₹100` across 3 members -> `33.34`, `33.33`, `33.33`).
- Tested custom split mismatch validation (rejected with `400 Bad Request`).
- Tested malformed MongoDB `ObjectId` handling (`400 Invalid id` instead of server crash).
- Verified live recalculation of `Net Balances` and `Who Owes Whom` after adding/editing/deleting expenses and recording/undoing settlements.

## Known Limitations
- Single-workspace demo without user authentication or role-based access control.
- Supports `INR` display only (no multi-currency exchange rate conversion).
- Member removal is intentionally omitted to prevent orphan historical expense references.

## Screenshots
![SplitEase Dashboard](docs/screenshots/dashboard.png)
![Add Expense Custom Split Modal](docs/screenshots/add-expense.png)

## AI Development Experience (Code0 VS Code Extension)
I used the **Code0 VS Code Extension** during development to assist with scaffolding, validation, debugging, and refactoring. Every suggestion was reviewed, tested, and verified independently before keeping it in the codebase.

| Development Activity | How Code0 Helped | What I Independently Verified | Final Outcome |
| :--- | :--- | :--- | :--- |
| **1. Git & `.gitignore` Setup** | Suggested Node/React ignore patterns for `node_modules` and `.env` files. | Checked `git status` and ensured secrets and dependencies were excluded from commits. | Clean repository with only source files and `.env.example` templates tracked. |
| **2. Balance Calculation Logic** | Assisted in structuring paise-based integer rounding and greedy debt simplification. | Tested edge cases such as `₹100` split 3 ways and multiple settlements. | Zero floating-point drift and minimal suggested transfer pairs. |
| **3. Validation & Error Handling** | Helped outline centralized Express error-handling and `ObjectId` validation middleware. | Sent malformed IDs and invalid payloads via `curl.exe` to verify `400`/`404` JSON responses. | Consistent `{ success, error }` API responses without server crashes. |
| **4. React Form State & Validation** | Assisted in wiring `EQUAL` and `CUSTOM` split state inside `ExpenseModalForm.jsx`. | Verified live sum mismatch warning, disabled invalid submission, and UI updates in the browser. | Reliable expense creation/editing UX with clear inline feedback. |
