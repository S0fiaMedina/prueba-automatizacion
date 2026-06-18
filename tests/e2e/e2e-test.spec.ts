import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login-page';
import { InventoryPage } from '../../pages/inventory-page';
import { CartPage } from '../../pages/cart-page';
import { CheckoutPage } from '../../pages/checkout-page';
import { CheckoutFormData } from '../../models/checkout-data.model';
import { ProductInfo } from '../../models/product-info.model';



//  Datos de prueba

const CREDENTIALS = {
  username: 'standard_user',
  password: 'secret_sauce',
} as const;

const SHIPPING_DATA: CheckoutFormData = {
  firstName:  'John',
  lastName:   'Doe',
  postalCode: '12345',
} as const;

const EXPECTED_CONFIRMATION_HEADER = 'Thank you for your order!';

//  Suite principal 

test.describe('Swag Labs — Flujo E2E de compra', () => {

  test('debe completar la compra de "Sauce Labs Fleece Jacket" exitosamente', async ({ page }) => {

    //  Instanciación de Page Objects 
    const loginPage    = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage     = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    // PASO 1 — Login

    await test.step('Login con credenciales válidas', async () => {
      await loginPage.goto();
      await loginPage.login(CREDENTIALS.username, CREDENTIALS.password);

      // Verificar que el login fue exitoso comprobando que la URL cambió
      await expect(page).toHaveURL(/inventory\.html/);
    });

    // PASO 2 — Captura  de datos del producto en inventario


    let capturedProduct: ProductInfo;

    await test.step('Capturar nombre y precio del producto desde inventario', async () => {
      capturedProduct = await inventoryPage.getProductInfo();

      expect(capturedProduct.name,  'El nombre del producto no debe estar vacío').toBeTruthy();
      expect(capturedProduct.price, 'El precio del producto no debe estar vacío').toBeTruthy();

      console.info('[Inventario] Producto capturado:', capturedProduct);
    });

    // PASO 3 — Añadir al carrito y verificar el badge

    await test.step('Añadir el producto al carrito', async () => {
      await inventoryPage.addProductToCart();

      await expect(
        page.locator('.shopping_cart_badge'),
        'El badge del carrito debe mostrar "1" tras añadir el producto'
      ).toHaveText('1');
    });

    // PASO 4 — Navegar al carrito y validar nombre/precio exactos

    await test.step('Verificar nombre y precio en el carrito', async () => {
      await inventoryPage.goToCart();
      await expect(page).toHaveURL(/cart\.html/);

      const cartProduct = await cartPage.getCartProductInfo();

      console.info('[Carrito]    Producto en carrito:', cartProduct);

  
      expect(
        cartProduct,
        `El producto en el carrito debe coincidir exactamente con lo capturado en inventario.\n` +
        `  Esperado: ${JSON.stringify(capturedProduct!)}\n` +
        `  Recibido: ${JSON.stringify(cartProduct)}`
      ).toEqual(capturedProduct!);

      expect(cartProduct.name,  'El nombre en el carrito no coincide con el del inventario').toBe(capturedProduct!.name);
      expect(cartProduct.price, 'El precio en el carrito no coincide con el del inventario').toBe(capturedProduct!.price);
    });

    // PASO 5 — Checkout: formulario de datos de envío (Step 1)

    await test.step('Completar el formulario de checkout (Step 1)', async () => {
      await cartPage.proceedToCheckout();
      await expect(page).toHaveURL(/checkout-step-one\.html/);

      await checkoutPage.fillAndSubmitShippingForm(SHIPPING_DATA);
      await expect(page).toHaveURL(/checkout-step-two\.html/);
    });

    // PASO 6 — Checkout: resumen del pedido (Step 2)

    await test.step('Verificar resumen del pedido y confirmar la compra (Step 2)', async () => {
      const overviewName  = await checkoutPage.getOverviewItemName();
      const overviewPrice = await checkoutPage.getOverviewItemPrice();

      expect(overviewName,  'El nombre en el overview debe coincidir con el del inventario').toBe(capturedProduct!.name);
      expect(overviewPrice, 'El precio en el overview debe coincidir con el del inventario').toBe(capturedProduct!.price);

      const orderTotal = await checkoutPage.getOrderTotal();
      expect(orderTotal, 'El total de la orden debe estar visible').toBeTruthy();

      console.info('[Overview]   Total de la orden:', orderTotal);

      await checkoutPage.finishOrder();
    });

    // PASO 7 — Confirmación de la orden (Step 3)

    await test.step('Validar pantalla de confirmación exitosa (Step 3)', async () => {
      await expect(page).toHaveURL(/checkout-complete\.html/);

      const confirmationHeader = await checkoutPage.getConfirmationHeader();

      expect(
        confirmationHeader,
        'La pantalla de confirmación debe mostrar el mensaje de éxito'
      ).toBe(EXPECTED_CONFIRMATION_HEADER);

      await expect(
        page.locator('[data-test="complete-header"]'),
        'El header de confirmación debe ser visible'
      ).toBeVisible();
    });
  });
});