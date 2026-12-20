export const WHATSAPP_NUMBERS = {
  noam: '972545555656',
  ayala: '972528888981',
}

/** The one WhatsApp contact every button on the site goes to. */
export const DEFAULT_CONTACT = WHATSAPP_NUMBERS.ayala

const DEFAULT_MESSAGE = {
  he: 'היי! מתעניינ/ת בתכשיט מ-GIGO',
  en: "Hi! I'm interested in a piece from Gigo",
}

export function whatsappHref(locale: 'en' | 'he', message: string = DEFAULT_MESSAGE[locale]) {
  return `https://wa.me/${DEFAULT_CONTACT}?text=${encodeURIComponent(message)}`
}
