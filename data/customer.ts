export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

// Unique enough per run to avoid relying on a fixed record.
export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  const suffix = Date.now().toString().slice(-5);
  return {
    firstName: 'Test',
    lastName: `Buyer${suffix}`,
    postalCode: '40000',
    ...overrides,
  };
}
