import { Page, Locator } from '@playwright/test';
import { CheckoutFormData } from '../models/checkout-data.model';




export class CheckoutPage {
  readonly page: Page;

  //  Localizadores 
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly postalCodeInput: Locator;
  private readonly continueButton: Locator;
  private readonly checkoutErrorMessage: Locator;

  private readonly overviewItemName: Locator;
  private readonly overviewItemPrice: Locator;
  private readonly overviewTotalLabel: Locator;
  private readonly finishButton: Locator;
  private readonly cancelButton: Locator;
  private readonly confirmationHeader: Locator;
  private readonly confirmationText: Locator;
  private readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Step 1
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.checkoutErrorMessage = page.locator('[data-test="error"]');

    // Step 2
    this.overviewItemName = page.locator('.cart_item .inventory_item_name');
    this.overviewItemPrice = page.locator('.cart_item .inventory_item_price');
    this.overviewTotalLabel = page.locator('.summary_total_label');
    this.finishButton = page.locator('[data-test="finish"]');
    this.cancelButton = page.locator('[data-test="cancel"]');

    // Step 3
    this.confirmationHeader = page.locator('[data-test="complete-header"]');
    this.confirmationText = page.locator('[data-test="complete-text"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  //  Metodos — Step 1: Formulario 

  /**
   * Completa el formulario "Checkout: Your Information" con los datos provistos.
   * @param data - Objeto con firstName, lastName y postalCode.
   */
  async fillShippingForm(data: CheckoutFormData): Promise<void> {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.postalCodeInput.fill(data.postalCode);
  }

  /** Hace clic en "Continue" para avanzar al resumen del pedido. */
  async submitShippingForm(): Promise<void> {
    await this.continueButton.click();
  }

  /**
   * Método conveniente: rellena el formulario y avanza al Step 2 en una sola llamada.
   * @param data - Datos del formulario de envío.
   */
  async fillAndSubmitShippingForm(data: CheckoutFormData): Promise<void> {
    await this.fillShippingForm(data);
    await this.submitShippingForm();
  }

  /** Retorna el texto del error de validación del formulario (si existe). */
  async getFormErrorMessage(): Promise<string> {
    return ((await this.checkoutErrorMessage.textContent()) ?? '').trim();
  }

  //  Metodos — Step 2: Overview 

  /** Retorna el nombre del ítem en el resumen del pedido. */
  async getOverviewItemName(): Promise<string> {
    return ((await this.overviewItemName.textContent()) ?? '').trim();
  }

  /** Retorna el precio del ítem en el resumen del pedido. */
  async getOverviewItemPrice(): Promise<string> {
    return ((await this.overviewItemPrice.textContent()) ?? '').trim();
  }

  /**
   * Retorna el texto del total que incluye impuestos.
   * Formato típico: "Total: $XX.XX"
   */
  async getOrderTotal(): Promise<string> {
    return ((await this.overviewTotalLabel.textContent()) ?? '').trim();
  }

  /**
   * Confirma la compra haciendo clic en "Finish".
   * Lleva al Step 3 (pantalla de éxito).
   */
  async finishOrder(): Promise<void> {
    await this.finishButton.click();
  }

  /** Cancela el checkout y regresa al carrito. */
  async cancelOrder(): Promise<void> {
    await this.cancelButton.click();
  }

  //  Metodos — Step 3: Confirmacion 

  /**
   * Retorna el texto del header de confirmación.
   * Valor esperado: "Thank you for your order!"
   */
  async getConfirmationHeader(): Promise<string> {
    return ((await this.confirmationHeader.textContent()) ?? '').trim();
  }

  /** Retorna el texto secundario de la pantalla de éxito. */
  async getConfirmationText(): Promise<string> {
    return ((await this.confirmationText.textContent()) ?? '').trim();
  }

  /** Retorna true si la pantalla de confirmación de éxito es visible. */
  async isOrderConfirmed(): Promise<boolean> {
    return this.confirmationHeader.isVisible();
  }

  /** Regresa a la página de inventario desde la pantalla de éxito. */
  async backToHome(): Promise<void> {
    await this.backHomeButton.click();
  }
}