export type TestProduct = {
  handle: string;
  title: string;
  options: Record<string, string>; // { "Size": "M" }
  unitPrice: number;
  currencyCode: string;
};

export const testProducts = {
  hoodie: {
    handle: 'detox-hoodie',
    title: 'Detox Hoodie',
    options: {
      Size: 'M',
    },
    unitPrice: 25,
    currencyCode: 'eur',
  },
  cap: {
    handle: 'detox-cap',
    title: 'Detox Cap',
    options: {
      Size: 'M',
    },
    unitPrice: 12,
    currencyCode: 'eur',
  },
  toteBag: {
    handle: 'detox-tote-bag',
    title: 'Detox Tote Bag',
    options: {
      Size: 'M',
    },
    unitPrice: 8,
    currencyCode: 'eur',
  },
  bowl: {
    handle: 'detox-catalog-011',
    title: 'Detox Ceramic Bowl',
    options: {
      Size: 'S',
    },
    unitPrice: 10,
    currencyCode: 'eur',
  },
} satisfies Record<string, TestProduct>;
