/**
 * Chyba komunikace s webem / databází. `retryable` rozlišuje „zkus znovu“
 * (síť, výpadek, odhlášení) od „odmítnuto“ (česká hláška z databáze — cizí
 * produkce, výsledek převzal admin, chybí vítěz…), kde opakování nepomůže.
 */
export class WebApiError extends Error {
  constructor(
    message: string,
    /** false = výsledek byl odmítnut a opakování nepomůže. */
    readonly retryable: boolean,
  ) {
    super(message);
  }
}
