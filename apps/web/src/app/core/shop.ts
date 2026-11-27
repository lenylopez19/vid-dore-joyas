/**
 * Datos de la tienda. Es el único lugar donde se escriben: nombre, WhatsApp,
 * envíos y horario. Las páginas y el mensaje del pedido leen de aquí.
 */
export const SHOP = {
  /** El nombre de la tienda, como se escribe: con tilde en Doré. */
  name: 'Vid Doré Joyas',
  /**
   * Qué es la tienda, en una línea: subtítulo, portada y buscadores. Dice
   * «pulseras» además de «brazaletes» porque es como más se busca.
   */
  tagline: 'Brazaletes y pulseras de acero con baño de oro 18K',
  /** Número de WhatsApp con código de país, solo dígitos: 1 + 829 875 9939. */
  whatsapp: '18298759939',
  /**
   * Dirección del sitio publicado, sin barra al final: el dominio de la tienda.
   * De aquí salen las direcciones completas que leen Google y WhatsApp
   * (canónica, vista previa al compartir, sitemap), que no pueden ser
   * relativas.
   */
  site: 'https://viddorejoyas.com',
  /** Idioma y país, como los piden las redes: es_DO, es_MX… */
  locale: 'es_DO',
  /** La ciudad desde donde sale cada pedido, como se escribe en pantalla. */
  city: 'Santiago',
  /** El nombre completo de la ciudad, para Google. */
  cityFull: 'Santiago de los Caballeros',
  /** La provincia, para la dirección que lee Google. */
  region: 'Santiago',
  /** Hasta dónde se envía, como se escribe en pantalla. */
  country: 'República Dominicana',
  /** Hora límite para que el pedido salga hoy. */
  cutoff: '2:00 p. m.',
  /** Línea bajo el nombre en la portada. */
  deliveryPromise: 'Todo el país · pagas al recibir',
  /** Valor corto para la ficha del producto. */
  deliveryShort: '1 a 2 días',
  deliveryDetail:
    'Enviamos a toda la República Dominicana. En Santiago, lo que confirmes antes de las 2:00 p. m. sale el mismo día; al resto del país llega por mensajería en 1 a 2 días hábiles.',
  hours: 'Lunes a sábado, de 9:00 a. m. a 6:00 p. m.',
  /** El mismo horario como lo lee Google (schema.org). Si cambia uno, cambia el otro. */
  hoursSchema: 'Mo-Sa 09:00-18:00',
  payment: 'Efectivo contra entrega o transferencia.',
} as const;

/** Hasta dónde llega un pedido, cuándo llega y qué cuesta llevarlo. */
export interface DeliveryZone {
  /** Nombre de la zona, como se muestra. */
  name: string;
  /** Qué entra en la zona, ya escrito para leerse. */
  places: string;
  /** Cuándo llega el pedido. */
  when: string;
  /** Qué cuesta llevarlo. */
  cost: string;
}

/**
 * Las zonas de envío, de la más cercana a la más lejana. Los plazos y el
 * costo de cada una ya están confirmados.
 */
export const DELIVERY_ZONES: readonly DeliveryZone[] = [
  {
    name: 'Santiago',
    places: 'Todos los sectores de la ciudad',
    when: `Hoy mismo, si pides antes de las ${SHOP.cutoff}`,
    cost: 'Envío gratis',
  },
  {
    name: 'Todo el país',
    places: 'Santo Domingo y las demás provincias, por mensajería',
    when: 'De 1 a 2 días hábiles',
    cost: 'El envío se cotiza por WhatsApp según la provincia',
  },
];

/** Hasta dónde se envía, en una línea: "toda la República Dominicana". */
export function deliveryAreasText(): string {
  return `toda la ${SHOP.country}`;
}
