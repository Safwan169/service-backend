# Service Backend

Enterprise-level NestJS backend service with PostgreSQL, Prisma, JWT authentication, and role-based access control.

## 🚀 Features

- **Modular Architecture**: Feature-based folder structure for scalability
- **Authentication & Authorization**: JWT-based auth with refresh tokens and RBAC
- **Database**: PostgreSQL with Prisma ORM
- **Security**: Helmet, CORS, Rate limiting, bcrypt password hashing
- **API Documentation**: Swagger/OpenAPI integration
- **Code Quality**: ESLint, Prettier, Husky pre-commit hooks
- **Testing**: Jest for unit and e2e tests
- **Health Checks**: Application and database health monitoring

## 📁 Project Structure

```
src/
├── common/           # Shared utilities
│   ├── decorators/   # Custom decorators
│   ├── filters/      # Exception filters
│   ├── guards/       # Route guards
│   └── interceptors/ # Request/response interceptors
├── config/           # Configuration files
├── database/         # Prisma setup
├── interfaces/       # TypeScript interfaces
├── modules/          # Feature modules
│   ├── auth/         # Authentication module
│   ├── users/        # User management
│   └── health/       # Health checks
└── utils/            # Utility functions
```

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd service-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/service_backend?schema=public"
   JWT_SECRET="your-super-secret-jwt-key"
   JWT_REFRESH_SECRET="your-super-secret-refresh-key"
   ```

4. **Database Setup**
   ```bash
   # Generate Prisma client
   npm run prisma:generate
   
   # Run migrations
   npm run prisma:migrate
   
   # Seed the database
   npm run prisma:seed
   ```

5. **Start the application**
   ```bash
   # Development
   npm run start:dev
   
   # Production
   npm run build
   npm run start:prod
   ```

## 📚 API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **Health Check**: http://localhost:3000/api/v1/health

## 🔐 Authentication

The API uses JWT-based authentication with refresh tokens:

### Register
```bash
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Login
```bash
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Refresh Token
```bash
POST /api/v1/auth/refresh
{
  "refreshToken": "your-refresh-token"
}
```

## 👥 User Roles

- **USER**: Basic user access
- **MODERATOR**: Can view all users
- **ADMIN**: Full access to all resources

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

## 🔧 Development

```bash
# Code formatting
npm run format

# Linting
npm run lint

# Database operations
npm run prisma:studio    # Open Prisma Studio
npm run prisma:migrate   # Create new migration
npm run prisma:generate  # Generate Prisma client
```

## 📦 Available Scripts

- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot reload
- `npm run start:debug` - Start in debug mode
- `npm run build` - Build the application
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run e2e tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🏗️ Adding New Modules

To add a new feature module:

1. Create module folder in `src/modules/`
2. Add controller, service, DTOs, and module files
3. Import the module in `app.module.ts`
4. Follow the existing patterns for consistency

Example structure:
```
src/modules/products/
├── dto/
│   ├── create-product.dto.ts
│   ├── update-product.dto.ts
│   └── index.ts
├── products.controller.ts
├── products.service.ts
└── products.module.ts
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with configurable rounds
- **JWT Tokens**: Access and refresh token strategy
- **Rate Limiting**: Configurable request limits
- **CORS**: Configurable cross-origin policies
- **Helmet**: Security headers
- **Input Validation**: Class-validator DTOs
- **Role-based Access**: Guards and decorators

## 🌍 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
| `JWT_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `PORT` | Application port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `BCRYPT_ROUNDS` | Password hashing rounds | `12` |

## 📝 License

This project is licensed under the ISC License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run linting and tests
6. Submit a pull request

## 📞 Support

For support and questions, please open an issue in the repository.
