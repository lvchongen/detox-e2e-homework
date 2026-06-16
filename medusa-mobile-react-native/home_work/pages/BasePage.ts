import { by, element, expect, waitFor } from 'detox';

export class BasePage {
  static formatPrice(amount: number, currencyCode: string) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  }

  /**
   * Wait for a specific element to be visible with a timeout.
   */
  static async waitForElement(matcher: Detox.NativeMatcher, timeout = 30000) {
    await waitFor(element(matcher)).toBeVisible().withTimeout(timeout);
  }

  /**
   * Assert that an element is visible.
   */
  static async expectVisible(matcher: Detox.NativeMatcher) {
    await expect(element(matcher)).toBeVisible();
  }

  /**
   * Assert that an element is NOT visible.
   */
  static async expectNotVisible(matcher: Detox.NativeMatcher) {
    await expect(element(matcher)).not.toBeVisible();
  }

  static async expectNotExist(matcher: Detox.NativeMatcher) {
    await expect(element(matcher)).not.toExist();
  }

  /**
   * Assert that an element has specific text.
   */
  static async expectText(matcher: Detox.NativeMatcher, text: string) {
    await expect(element(matcher)).toHaveText(text);
  }

  static async waitForText(
    matcher: Detox.NativeMatcher,
    text: string,
    timeout = 10000,
  ) {
    await waitFor(element(matcher)).toHaveText(text).withTimeout(timeout);
  }

  static async getElementText(matcher: Detox.NativeMatcher) {
    const attributes = await element(matcher).getAttributes() as {
      text?: string;
      label?: string;
    };
    return attributes.text ?? attributes.label ?? '';
  }

  /**
   * Helper to scroll and find an element within a scroll view.
   */
  static async scrollUntilVisible(
    targetMatcher: Detox.NativeMatcher,
    containerMatcher: Detox.NativeMatcher,
    direction: Detox.Direction = 'down',
    pixels = 250,
    visibilityPct = 75,
  ) {
    await waitFor(element(targetMatcher))
      .toBeVisible(visibilityPct)
      .whileElement(containerMatcher)
      .scroll(pixels, direction, 0.5, 0.5);
  }

  /**
   * Helper to scroll until visible and then tap.
   */
  static async scrollAndTap(
    targetMatcher: Detox.NativeMatcher,
    containerMatcher: Detox.NativeMatcher,
    direction: Detox.Direction = 'down',
    visibilityPct = 75,
  ) {
    await this.scrollUntilVisible(
      targetMatcher,
      containerMatcher,
      direction,
      250,
      visibilityPct,
    );
    await element(targetMatcher).tap();
  }
}
