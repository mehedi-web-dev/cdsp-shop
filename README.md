CDSP Shop
CDSP Shop is a full-stack e-commerce application built with Next.js, React, TypeScript, Tailwind CSS, Node.js, Express, and MongoDB.

The platform includes a customer storefront, product discovery, shopping cart, wishlist, customer accounts, Cash on Delivery (COD) checkout, order management, and an administration dashboard.
Live Application
- Storefront: https://cdsp-shop.vercel.app/
- Frontend repository: https://github.com/mehedi-web-dev/cdsp-shop
- Backend repository: https://github.com/mehedi-web-dev/cdsp-shop-server
Features
Storefront
- Responsive homepage and navigation
- Product listings and category browsing
- Product search and filtering
- Product details with size and color options where available
- Related product recommendations
- Shopping cart and wishlist
- Customer registration and login
- Customer account and order history
- Cash on Delivery (COD) checkout
- Order details and eligible order cancellation
- Bangladeshi Taka (৳) currency display
Admin Dashboard
- Dashboard overview
- Product and category management
- Order management
- Customer management
- Sales analytics and reporting
- Low-stock product overview
- Product image management
- Related-product selection
Additional Features
- Progressive Web App (PWA) support
- Responsive layouts for desktop, tablet, and mobile
- Separate frontend and backend applications
Technology Stack
Frontend
- Next.js App Router
- React
- TypeScript
- Tailwind CSS
Backend
- Node.js
- Express
- MongoDB
- Mongoose
Project Architecture
The frontend and backend are maintained in separate repositories and deployed independently.
Browser
  |
  v
Next.js Frontend
  |
  v
Backend API
  |
  v
MongoDB
Local Development
Prerequisites
- Node.js
- npm
- Git
- MongoDB
Clone the repositories
git clone https://github.com/mehedi-web-dev/cdsp-shop.git
git clone https://github.com/mehedi-web-dev/cdsp-shop-server.git
Run the backend
cd cdsp-shop-server
npm install
Configure the backend using the setup instructions provided in the backend repository. Then start it with the appropriate development script from package.json.
Run the frontend
Open a second terminal:
cd cdsp-shop
npm install
npm run dev
Open the local development URL shown in the terminal.
Payments
The current checkout supports Cash on Delivery (COD).
Deployment
The frontend and backend are deployed separately. Each repository should be configured and deployed using its respective hosting project.
Project Repositories
- Frontend: https://github.com/mehedi-web-dev/cdsp-shop
- Backend: https://github.com/mehedi-web-dev/cdsp-shop-server
CDSP Shop — Full-stack e-commerce application.
