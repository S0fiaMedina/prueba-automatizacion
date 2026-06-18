import { Page, Locator } from '@playwright/test';


export class LoginPage {
  readonly page: Page;

  // localizadores
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton   = page.locator('[data-test="login-button"]');
    this.errorMessage  = page.locator('[data-test="error"]');
  }


  // navegacion
  async goto(): Promise<void> {
    await this.page.goto('https://www.saucedemo.com/');
  }

  //  Métodos de accion 

  /**
   * Completa el formulario de login y hace clic en el boton
   * @param username - Usuario 
   * @param password - Contraseña 
   */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  // Metodos de asercion / lectura 

  /** Retorna el texto del mensaje de error visible en pantalla */
  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) ?? '';
  }

  /** Verifica si el mensaje de error está visible */
  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }
}