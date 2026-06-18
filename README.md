# QA Automation — Prueba Técnica

Repositorio con dos proyectos de automatización de pruebas desarrollados con **Playwright** y **TypeScript**, aplicando buenas prácticas de la industria.

---

## Proyecto 1 — Integración con PokéAPI

### Objetivo

Validar el consumo encadenado de endpoints de la [PokéAPI](https://pokeapi.co/) para obtener la cadena de evolución de *Squirtle*, extrayendo el nombre y peso de cada Pokémon involucrado.

### Flujo de endpoints

```
GET /pokemon/squirtle
    └─► species.url
            └─► evolution_chain.url
                    └─► chain (JSON anidado)
                            └─► GET /pokemon/{name}  ← peso de cada Pokémon
```

### Qué hace el test

1. Consulta `/pokemon/squirtle` y extrae la URL de su especie.
2. Consulta la especie y extrae la URL de la cadena de evolución.
3. Recorre el JSON anidado (`chain → evolves_to → evolves_to…`) de forma recursiva para obtener los nombres: **squirtle → wartortle → blastoise**.
4. Realiza una consulta paralela (`Promise.all`) por cada nombre para obtener el campo `weight`.

### Estructura relevante

```
src/
└── tests/
    └── pokeapi.spec.ts   # Test de integración con el request fixture de Playwright
```

### Tecnologías

- Playwright `request` fixture (sin navegador, solo HTTP)
- TypeScript con interfaces para tipar cada respuesta de la API
- `Promise.all` para consultas en paralelo

---

## Proyecto 2 — E2E Swag Labs (Sauce Demo)

### Objetivo

Automatizar el flujo completo de compra en [https://www.saucedemo.com](https://www.saucedemo.com) aplicando el patrón **Page Object Model (POM)**.

### Flujo cubierto

```
Login → Inventario → Carrito → Checkout (3 pasos) → Confirmación
```

### Estructura del proyecto

```
src/
├── pages/
│   ├── LoginPage.ts          # Formulario de autenticación
│   ├── InventoryPage.ts      # Localización y captura del producto
│   ├── CartPage.ts           # Verificación de nombre y precio
│   └── CheckoutPage.ts       # Formulario, resumen y confirmación
├── testDataFactory.ts        # Generador dinámico de datos del comprador
└── tests/
    └── saucedemo.spec.ts     # Spec E2E principal
```

### Decisiones de diseño clave

| Decisión | Motivo |
|---|---|
| Page Object Model | Separa localizadores de la lógica del test; facilita el mantenimiento |
| Localizador con `.filter({ hasText })` | Resistente al reorden de productos en la página |
| Captura dinámica de nombre/precio | La UI es la fuente de verdad; el test valida consistencia entre pantallas |
| `testDataFactory.ts` | Evita datos hardcodeados en el spec; genera un comprador distinto por ejecución |
| `test.step()` en cada fase | El reporte HTML de Playwright muestra exactamente en qué paso falló |
| Doble aserción (`toEqual` + `toBe`) | `toEqual` detecta diferencias estructurales; `toBe` da mensajes de fallo granulares |

### Validación crítica

El punto central del test es confirmar que el **nombre y precio** capturados en la pantalla de inventario llegan intactos hasta el carrito y el resumen del checkout:

```
Inventario  →  { name: 'Sauce Labs Fleece Jacket', price: '$49.99' }
Carrito     →  { name: 'Sauce Labs Fleece Jacket', price: '$49.99' }  ✔ toEqual
Overview    →  { name: 'Sauce Labs Fleece Jacket', price: '$49.99' }  ✔ toBe
```

---

## Requisitos previos

```bash
node >= 18
npm install
npx playwright install
```

## Ejecución

```bash
# Ambos proyectos
npx playwright test

# Solo integración PokéAPI
npx playwright test pokeapi

# Solo E2E Swag Labs
npx playwright test saucedemo

# Con reporte HTML
npx playwright test --reporter=html
```

---

## Stack

- [Playwright](https://playwright.dev/) — framework de automatización
- [TypeScript](https://www.typescriptlang.org/) — tipado estático
- Page Object Model — patrón de diseño para E2E