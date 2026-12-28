import { test } from '../../src/fixtures/base';
import { checkoutCustomer, products } from '../../src/fixtures/test-data';

test.describe('Checkout', () => {
  test('a customer can buy a product end to end', async ({
    loggedInInventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await loggedInInventoryPage.addToCart(products.backpack.slug);
    await loggedInInventoryPage.expectCartBadgeCount(1);
    await loggedInInventoryPage.openCart();

    await cartPage.expectLoaded();
    await cartPage.expectItemPresent(products.backpack.name);
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerDetails(checkoutCustomer);
    await checkoutPage.expectOrderSummary();
    await checkoutPage.finishOrder();
    await checkoutPage.expectOrderComplete();
  });
});
