# FreshHarvest Market

A fully functional and visually appealing e-commerce website for a grocery store, optimized for both desktop and mobile devices.

## Project Overview

- **Frontend:** Next.js, Tailwind CSS
- **Backend:** Node.js, Express, MongoDB
- **Features:** User-friendly navigation, product categorization, secure checkout, account management, and more.

## Setup Instructions

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```
   MONGODB_URI=mongodb://localhost:27017/freshharvest
   JWT_SECRET=your_jwt_secret_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## Project Structure

```
freshharvest-market/
├── frontend/ (Next.js + Tailwind)
│   ├── components/
│   ├── pages/
│   ├── public/
│   ├── styles/
│   └── utils/
├── backend/ (Node.js + Express)
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── utils/
├── .env
├── README.md
└── package.json
```

## Features

- Home Page with hero section, quick links, weekly deals, and testimonials
- Shop Page with product grid and filters
- Product Detail Page with high-res images and related products
- Cart Page with editable list and price breakdown
- Checkout Page with delivery and payment options
- Account Dashboard for order history and saved items
- Admin Panel for inventory and order management

## Technologies Used

- **Frontend:** React.js, Next.js, Tailwind CSS
- **Backend:** Node.js, Express, MongoDB
- **Payment:** Stripe
- **Hosting:** Vercel (frontend), MongoDB Atlas (database), Render/AWS (backend)

## License

This project is licensed under the MIT License. 