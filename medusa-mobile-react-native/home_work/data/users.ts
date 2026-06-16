export const testUsers = {
  existingCustomer: {
    email: 'detox@example.com',
    password: 'password123',
    firstName: 'Detox',
    lastName: 'User',
  },
};

export const createNewCustomer = () => {
  const timestamp = new Date().getTime();
  return {
    firstName: 'Test',
    lastName: 'User',
    email: `test${timestamp}@example.com`,
    password: 'password123',
  };
};
