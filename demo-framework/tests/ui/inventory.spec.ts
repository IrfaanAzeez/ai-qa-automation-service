import { test, expect } from '../../src/fixtures/base';
import { products } from '../../src/fixtures/test-data';

test.describe('Product listing', () => {
  test('sorting by price low to high orders products cheapest first', async ({
    loggedInInventoryPage,
  }) => {
    await loggedInInventoryPage.sortBy('lohi');
    const prices = await loggedInInventoryPage.displayedPrices();
    expect(prices.length).toBeGreaterThan(1);
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sorting by price high to low orders products most expensive first', async ({
    loggedInInventoryPage,
  }) => {
    await loggedInInventoryPage.sortBy('hilo');
    const prices = await loggedInInventoryPage.displayedPrices();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(sorted);
  });

  test('adding products updates the cart badge count', async ({ loggedInInventoryPage }) => {
    await loggedInInventoryPage.expectCartBadgeCount(0);
    await loggedInInventoryPage.addToCart(products.backpack.slug);
    await loggedInInventoryPage.expectCartBadgeCount(1);
    await loggedInInventoryPage.addToCart(products.bikeLight.slug);
    await loggedInInventoryPage.expectCartBadgeCount(2);
  });
});
