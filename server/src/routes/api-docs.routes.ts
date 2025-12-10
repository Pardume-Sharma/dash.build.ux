import { Router } from 'express';

const router = Router();

// API Documentation endpoint
router.get('/', (req, res) => {
  res.json({
    title: 'dash.build API Documentation',
    version: '1.0.0',
    description: 'API for managing dashboards, components, and templates',
    baseUrl: process.env.API_BASE_URL || 'http://localhost:5000',
    authentication: {
      methods: [
        {
          type: 'API Key',
          header: 'X-API-Key',
          description: 'Use API tokens generated from your profile page',
          format: 'tokenId.hashedToken'
        },
        {
          type: 'Bearer Token',
          header: 'Authorization',
          description: 'Clerk JWT token for web app authentication',
          format: 'Bearer <jwt_token>'
        }
      ],
      permissions: [
        'dashboards:read - Read dashboard data',
        'dashboards:write - Create and update dashboards',
        'dashboards:delete - Delete dashboards',
        'components:read - Read component data',
        'components:write - Create and update components',
        'components:delete - Delete components',
        'templates:read - Read template data',
        'data:read - Read dashboard data',
        'data:write - Write dashboard data',
        '* - Full access to all endpoints'
      ]
    },
    endpoints: {
      dashboards: {
        'GET /api/v1/dashboards': {
          description: 'Get all user dashboards',
          permissions: ['dashboards:read'],
          parameters: {
            page: 'Page number (optional)',
            limit: 'Items per page (optional)',
            search: 'Search query (optional)'
          }
        },
        'GET /api/v1/dashboards/system': {
          description: 'Get system template dashboards',
          permissions: ['dashboards:read'],
          parameters: {}
        },
        'GET /api/v1/dashboards/landing': {
          description: 'Get dashboards for landing page (public)',
          permissions: [],
          parameters: {}
        },
        'POST /api/v1/dashboards': {
          description: 'Create a new dashboard',
          permissions: ['dashboards:write'],
          body: {
            name: 'Dashboard name (required)',
            description: 'Dashboard description (optional)',
            visibility: 'public|private|password-protected',
            tags: 'Array of tags',
            theme: 'Theme configuration object'
          }
        },
        'GET /api/v1/dashboards/:slug': {
          description: 'Get dashboard by slug',
          permissions: ['dashboards:read'],
          parameters: {
            slug: 'Dashboard slug'
          }
        },
        'PATCH /api/v1/dashboards/:slug': {
          description: 'Update dashboard',
          permissions: ['dashboards:write'],
          parameters: {
            slug: 'Dashboard slug'
          }
        },
        'DELETE /api/v1/dashboards/:slug': {
          description: 'Delete dashboard',
          permissions: ['dashboards:delete'],
          parameters: {
            slug: 'Dashboard slug'
          }
        }
      },
      auth: {
        'POST /api/v1/auth/api-tokens': {
          description: 'Create a new API token',
          permissions: ['Authenticated user'],
          body: {
            name: 'Token name (required)',
            permissions: 'Array of permissions (required)',
            allowedDomains: 'Array of allowed domains (optional)',
            expiresInDays: 'Expiration in days (optional, default: 30)'
          }
        },
        'GET /api/v1/auth/api-tokens': {
          description: 'Get user API tokens',
          permissions: ['Authenticated user']
        },
        'DELETE /api/v1/auth/api-tokens/:tokenId': {
          description: 'Revoke an API token',
          permissions: ['Authenticated user'],
          parameters: {
            tokenId: 'Token ID to revoke'
          }
        }
      }
    },
    examples: {
      'Create Dashboard with API Key': {
        method: 'POST',
        url: '/api/v1/dashboards',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'your-token-id.your-hashed-token'
        },
        body: {
          name: 'My Analytics Dashboard',
          description: 'Dashboard for tracking key metrics',
          visibility: 'private',
          tags: ['analytics', 'metrics'],
          theme: {
            mode: 'dark',
            primaryColor: '#3b82f6'
          }
        }
      },
      'Get Dashboards with API Key': {
        method: 'GET',
        url: '/api/v1/dashboards?page=1&limit=10',
        headers: {
          'X-API-Key': 'your-token-id.your-hashed-token'
        }
      }
    },
    rateLimits: {
      free: '1000 requests per 5 minutes',
      pro: '10000 requests per 5 minutes',
      enterprise: 'Unlimited'
    },
    errors: {
      400: 'Bad Request - Invalid parameters',
      401: 'Unauthorized - Invalid or missing API key',
      403: 'Forbidden - Insufficient permissions or domain not allowed',
      404: 'Not Found - Resource not found',
      429: 'Too Many Requests - Rate limit exceeded',
      500: 'Internal Server Error'
    }
  });
});

export default router;