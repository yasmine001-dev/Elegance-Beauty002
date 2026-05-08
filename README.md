# Glamour Palette — Beauty E-Commerce

A full-stack beauty e-commerce application built with Next.js 16, MongoDB, and Stripe.

## Getting Started

### With Docker (Recommended)

```bash
docker-compose up --build
```

Open [http://localhost:3000](http://localhost:3000)

### Without Docker

```bash
npm install
npm run dev
```

## Seed the Database

Visit: `http://localhost:3000/api/seed`

## Features

- User registration & login with email confirmation
- Multi-role: Customer & Admin
- Product browsing with search & price filter
- Shopping cart (DB for logged-in, localStorage for guests)
- Guest checkout
- Stripe credit card payments + Cash on Delivery
- Order management
- Reviews & ratings
- Admin panel: manage users, products, orders




