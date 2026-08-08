import type { ApiFlow } from '@/domain/flow/types';

export const SAMPLE_FLOWS: ApiFlow[] = [
  {
    id: 'flow-user-auth',
    name: 'User Authentication',
    description: 'Authenticate a user and retrieve their profile.',
    status: 'complete',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    steps: [
      { id: 'step-1', endpointId: 'auth-login', order: 1 },
      { id: 'step-2', endpointId: 'get-customer-by-id', order: 2 },
    ],
  },
  {
    id: 'flow-customer-onboarding',
    name: 'Customer Onboarding',
    description: 'Create a customer account and retrieve the completed profile.',
    status: 'complete',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    steps: [
      { id: 'step-1', endpointId: 'create-customer', order: 1 },
      { id: 'step-2', endpointId: 'update-customer', order: 2 },
      { id: 'step-3', endpointId: 'get-customer-by-id', order: 3 },
    ],
  },
  {
    id: 'flow-checkout',
    name: 'Checkout Flow',
    description: 'Move a customer from cart to order and payment.',
    status: 'draft',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 720).toISOString(), 
    steps: [
      { id: 'step-1', endpointId: 'add-cart-item', order: 1 },
      { id: 'step-2', endpointId: 'create-order', order: 2 },
      { id: 'step-3', endpointId: 'process-payment', order: 3 },
      { id: 'step-4', endpointId: 'get-order-by-id', order: 4 },
    ],
  },
];
