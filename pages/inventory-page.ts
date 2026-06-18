import { Page, Locator } from '@playwright/test';
import { ProductInfo } from '../models/product-info.model';



export class InventoryPage {
  readonly page: Page;

  private readonly TARGET_PRODUCT = 'Sauce Labs Fleece Jacket';

  //  Localizadores 

  private readonly productCard: Locator;
  private readonly productName: Locator;
  private readonly productPrice: Locator;
  private readonly addToCartButton: Locator;
  private readonly cartBadge: Locator;
  private readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;


    this.productCard = page
      .locator('.inventory_item')
      .filter({ hasText: this.TARGET_PRODUCT });

    this.productName     = this.productCard.locator('.inventory_item_name');
    this.productPrice    = this.productCard.locator('.inventory_item_price');
    this.addToCartButton = this.productCard.locator('[data-test^="add-to-cart"]');
    this.cartBadge       = page.locator('.shopping_cart_badge');
    this.cartLink        = page.locator('[data-test="shopping-cart-link"]');
  }

  //  Metodos de accipn 

  /**
   * Captura nombre y precio del producto objetivo desde la UI
   * Debe llamarse ANTES de addToCart para conservar el estado pre-carrito
   * @returns ProductInfo con name y price del producto
   */
  async getProductInfo(): Promise<ProductInfo> {
    const name  = (await this.productName.textContent()) ?? '';
    const price = (await this.productPrice.textContent()) ?? '';

    return {
      name: name.trim(),
      price: price.trim(),
    };
  }

  /**
   * Añade el producto objetivo al carrito haciendo clic en su boton
   * El botón cambia a "Remove" después de la acción
   */
  async addProductToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  /** Navega al carrito haciendo clic en el ícono del header. */
  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  //  Metodos de asercion / lectura 

  /**
   * Retorna el numero actual del badge del carrito
   * Útil para verificar que el producto fue añadido correctamente
   */
  async getCartItemCount(): Promise<string> {
    return (await this.cartBadge.textContent()) ?? '0';
  }

  /** Verifica si el badge del carrito es visible (al menos 1 item) */
  async isCartBadgeVisible(): Promise<boolean> {
    return this.cartBadge.isVisible();
  }
}