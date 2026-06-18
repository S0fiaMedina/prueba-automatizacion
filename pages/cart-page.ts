import { Page, Locator } from '@playwright/test';
import { ProductInfo } from '../models/product-info.model';



export class CartPage {
  readonly page: Page;

  //  Localizadores 
  private readonly cartItem: Locator;


  private readonly cartItemName: Locator;
  private readonly cartItemPrice: Locator;
  private readonly checkoutButton: Locator;
  private readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.cartItem = page.locator('.cart_item');
    this.cartItemName = this.cartItem.locator('.inventory_item_name');
    this.cartItemPrice = this.cartItem.locator('.inventory_item_price');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  

  /**
   * Captura el nombre del producto que aparece en el carrito
   * @returns El nombre tal como lo renderiza la pantalla
   */
  async getCartItemName(): Promise<string> {
    return ((await this.cartItemName.textContent()) ?? '').trim();
  }

  /**
   * Captura el precio del producto que aparece en el carrito.
   * @returns El precio tal como lo renderiza la UI, incluyendo el símbolo $
   */
  async getCartItemPrice(): Promise<string> {
    return ((await this.cartItemPrice.textContent()) ?? '').trim();
  }

  /**
   * Retorna nombre y precio del ítem en el carrito como objeto ProductInfo.
   * Permite una comparación directa contra el objeto capturado en InventoryPage.
   */
  async getCartProductInfo(): Promise<ProductInfo> {
    return {
      name: await this.getCartItemName(),
      price: await this.getCartItemPrice(),
    };
  }





  // Métodos de accion 

  /** Hace clic en el botón "Checkout" para avanzar al formulario de compra. */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  /** Regresa a la página de inventario sin completar la compra. */
  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }




  //  Métodos de asercion 

  /** Retorna la cantidad de ítems diferentes en el carrito. */
  async getCartItemCount(): Promise<number> {
    return this.cartItem.count();
  }

  /** Verifica si el carrito tiene al menos un ítem visible. */
  async hasItems(): Promise<boolean> {
    return (await this.cartItem.count()) > 0;
  }
}