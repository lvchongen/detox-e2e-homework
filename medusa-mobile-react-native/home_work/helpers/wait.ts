import { by, element, waitFor } from 'detox';

export const waitForId = async (testID: string, timeout = 15000) => {
  await waitFor(element(by.id(testID))).toBeVisible().withTimeout(timeout);
};
