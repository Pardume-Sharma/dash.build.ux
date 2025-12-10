# Server API

Node.js/Express backend with TypeScript and best practices.

## Features

- **Express.js** - Fast, unopinionated web framework
- **TypeScript** - Type safety and better DX
- **CORS** - Cross-origin resource sharing
- **Cookie Parser** - Parse cookies
- **Rate Limiting** - Protect against abuse
- **Swagger UI** - API documentation
- **Axios** - HTTP client for external APIs
- **Morgan** - HTTP request logger
- **Helmet** - Security headers
- **Compression** - Response compression

## Getting Started

### Install dependencies

```bash
npm install
```

### Environment Setup

```bash
cp .env.example .env
```

### Development

```bash
npm run dev
```

Server runs on http://localhost:5000

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## API Documentation

Swagger UI available at: http://localhost:5000/api-docs

## Project Structure

```
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middleware/     # Custom middleware
├── routes/         # API routes
├── utils/          # Utility functions
└── types/          # TypeScript types
```

## Available Endpoints

- `GET /` - API info
- `GET /health` - Health check
- `GET /api-docs` - Swagger documentation
- `GET /api/v1/examples` - Get all examples
- `GET /api/v1/examples/:id` - Get example by ID
- `POST /api/v1/examples` - Create example

## Best Practices Implemented

- TypeScript for type safety
- Error handling middleware
- Async/await with error catching
- Rate limiting
- Security headers (Helmet)
- CORS configuration
- Cookie parsing with secrets
- Request logging
- Response compression
- Environment-based configuration
- Swagger API documentation
