# FSD Workshop-1 – Mid Term Assessment 2
## E-Commerce Product & Order Management REST API

### Setup
1. Run `npm install`
2. Configure `.env` with your `MONGO_URI`
3. Start server with `npm run dev` or `npm start`

### API Endpoints
- **Products:** `POST /api/products`, `GET /api/products`, `GET /api/products/:id`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- **Cart:** `POST /api/cart`, `GET /api/cart/:userName`, `PUT /api/cart/:id`, `DELETE /api/cart/:id`
- **Orders:** `POST /api/orders`, `GET /api/orders`, `PATCH /api/orders/:id/status`, `PUT /api/orders/:id/status`
