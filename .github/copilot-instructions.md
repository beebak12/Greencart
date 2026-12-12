# Copilot Instructions for GreenCart

## Project Overview
GreenCart is a full-stack web application connecting consumers with local farmers for organic products. It consists of two main components:
- **Frontend**: React.js app in `Frontend/`
- **Backend**: Node.js/Express API in `Backend/` (MongoDB Atlas)

## Architecture & Data Flow
- **Frontend** communicates with the backend via REST API endpoints (see `Backend/server.js`).
- **Backend** manages authentication, product catalog, cart, orders, feedback, and notifications.
- **MongoDB** stores users, products, carts, orders, and feedback (see `Backend/DATABASE_SCHEMA.md`).
- **State Management**: Uses React Context API for cart and search state (`Frontend/src/context/`).
- **Proxy**: Frontend proxies API requests to backend (`Frontend/package.json` → `proxy`).

## Developer Workflows
- **Start Backend**: `cd Backend && npm install && npm start` (or `npm run dev` for nodemon)
- **Start Frontend**: `cd Frontend && npm install && npm start`
- **Seed Database**: `npm run seed` (in `Backend/`)
- **Test Backend**: `node test-backend.js` (verifies API endpoints)
- **Environment Variables**: Backend requires `.env` (see `Backend/MONGODB_SETUP.md`)

## Key Conventions & Patterns
- **API Endpoints**: All routes prefixed with `/api/` (see `Backend/server.js`)
- **Authentication**: JWT-based, role-based access (`user`, `farmer`, `admin`)
- **Models**: Mongoose schemas in `Backend/models/`
- **Controllers**: Business logic in `Backend/controllers/`
- **Middleware**: Auth and validation in `Backend/middleware/`
- **Frontend Routing**: React Router DOM, pages in `Frontend/src/pages/`
- **Cart Persistence**: Uses `localStorage` in frontend
- **Feedback**: Submits via `/api/feedback`, sends email using Nodemailer
- **Sample Accounts**: Pre-seeded users (see `Backend/DATABASE_SCHEMA.md`)

## Integration Points
- **Email**: Feedback sent via Gmail (requires credentials in `.env`)
- **MongoDB Atlas**: Connection string in `.env`, collections auto-created
- **Frontend/Backend Communication**: CORS enabled, proxy setup for local dev

## Examples
- **Add Product**: Farmer adds via `/api/products` (see `Backend/controllers/productController.js`)
- **Place Order**: User submits cart via `/api/orders`
- **Feedback**: User submits via `/api/feedback`, triggers email
- **Test Accounts**: `john@customer.com` / `password123`, `admin@greencart.com` / `admin123`

## Important Files & Directories
- `Backend/server.js`: Main API server, route setup
- `Backend/DATABASE_SCHEMA.md`: Database structure and sample data
- `Backend/scripts/seedDatabase.js`: Seeder script
- `Frontend/src/pages/`: Main React pages
- `Frontend/src/context/`: Context API for state

## Project-Specific Notes
- **Error Handling**: Centralized in backend via middleware
- **Accessibility**: All forms include accessibility features
- **Mobile-Friendly**: Responsive design in frontend
- **No Eject**: Frontend uses Create React App, avoid `npm run eject` unless necessary

---
For unclear or missing conventions, ask the user for clarification or examples from the codebase.
