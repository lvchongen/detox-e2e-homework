import { by, device, element, waitFor } from 'detox';

export const launchFreshApp = async () => {
  await device.launchApp({
    newInstance: true,
    delete: true,
  });
};

export const launchAppWithExistingData = async () => {
  await device.launchApp({
    newInstance: true,
    delete: false,
  });
};

export const waitForHomeReady = async () => {
  await waitFor(element(by.id('home.screen')))
    .toBeVisible()
    .withTimeout(30000);
  await waitFor(element(by.id('home.product-list')))
    .toBeVisible()
    .withTimeout(30000);
};
