import type { ApiProjectDetails } from '@/domain/project/types';

export const SAMPLE_PROJECT: ApiProjectDetails = {
  id: 'sample-project',
  name: 'Commerce API',
  version: '2.4.0',
  openApiVersion: '3.1.0',
  description: 'REST API for products, customers, orders, payments, and fulfillment.',
  format: 'JSON',
  server: 'https://api.example.com/v2',
  security: 'OAuth 2.0 + Bearer',
  importedAt: '2 hours ago',
  statistics: {
    endpoints: 128,
    schemas: 42,
    domains: 9,
    authenticated: 103,
    deprecated: 4,
  },
  domains: [
    {
      name: 'Authentication',
      endpointCount: 8,
      methodCounts: { GET: 3, POST: 4, DELETE: 1 },
    },
    {
      name: 'Customers',
      endpointCount: 18,
      methodCounts: { GET: 8, POST: 4, PUT: 3, PATCH: 2, DELETE: 1 },
    },
    {
      name: 'Products',
      endpointCount: 24,
      methodCounts: { GET: 12, POST: 4, PUT: 3, PATCH: 3, DELETE: 2 },
    },
    {
      name: 'Cart',
      endpointCount: 12,
      methodCounts: { GET: 5, POST: 4, PATCH: 2, DELETE: 1 },
    },
    {
      name: 'Orders',
      endpointCount: 27,
      methodCounts: { GET: 12, POST: 6, PUT: 3, PATCH: 4, DELETE: 2 },
    },
    {
      name: 'Payments',
      endpointCount: 16,
      methodCounts: { GET: 7, POST: 5, PATCH: 2, DELETE: 2 },
    },
    {
      name: 'Fulfillment',
      endpointCount: 11,
      methodCounts: { GET: 5, POST: 3, PATCH: 2, DELETE: 1 },
    },
    {
      name: 'Notifications',
      endpointCount: 7,
      methodCounts: { GET: 3, POST: 3, DELETE: 1 },
    },
    {
      name: 'Administration',
      endpointCount: 5,
      methodCounts: { GET: 2, POST: 1, PATCH: 1, DELETE: 1 },
    },
  ],
};
