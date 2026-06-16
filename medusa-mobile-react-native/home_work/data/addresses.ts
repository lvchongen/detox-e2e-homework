export const createNewAddress = (suffix = '') => {
  const timestamp = new Date().getTime();
  return {
    firstName: 'Detox',
    lastName: 'User',
    address1: `123 Detox Street ${timestamp}${suffix ? ` ${suffix}` : ''}`,
    city: 'Shanghai',
    province: 'Shanghai',
    postalCode: '200000',
    countryCode: 'cn',
    phone: '13800138000',
  };
};

export const createCheckoutAddress = (suffix = '') => ({
  ...createNewAddress(suffix),
  countryCode: 'gb',
  countryLabel: 'United Kingdom',
});

export const requiredAddressFieldErrors = [
  {
    id: 'address-form.first_name-error',
    text: 'First name is required',
  },
  {
    id: 'address-form.last_name-error',
    text: 'Last name is required',
  },
  {
    id: 'address-form.address_1-error',
    text: 'Address is required',
  },
  {
    id: 'address-form.city-error',
    text: 'City is required',
  },
  {
    id: 'address-form.postal_code-error',
    text: 'Postal code is required',
  },
  {
    id: 'address-form.country_code-error',
    text: 'Country is required',
  },
  {
    id: 'address-form.phone-error',
    text: 'Phone is required',
  },
];
