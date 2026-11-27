// Planes de venta de "Planos para Hemodiálisis".
// `checkoutUrl` es el Payment Link de Stripe. El precio mostrado debe coincidir con el de Stripe.
export interface PlanoPlan {
  id: string;
  name: string;
  badge?: string;
  description: string;
  price: number;
  currency: "MXN" | "USD";
  highlighted: boolean;
  cta: string;
  checkoutUrl: string | null; // null = aún sin pasarela (usa WhatsApp)
  features: string[];
  excluded: string[];
}

export const planosPlans: PlanoPlan[] = [
  {
    id: "basico",
    name: "Planos arquitectónicos",
    description:
      "El proyecto arquitectónico real aprobado por COFEPRIS para tu clínica de hemodiálisis.",
    price: 153,
    currency: "USD",
    highlighted: true,
    cta: "Quiero los planos",
    // TODO: PRUEBA LOCAL. Restaurar el enlace real antes de publicar:
    // checkoutUrl: "https://buy.stripe.com/5kQcN6dhM5f046qbfm7IY02",
    checkoutUrl: "https://buy.stripe.com/test_5kQcN6dhM5f046qbfm7IY02",
    features: [
      "2 proyectos arquitectónicos incluidos",
      "Distribución arquitectónica",
      "Áreas de tratamiento de hemodiálisis",
      "Áreas de preparación y apoyo",
      "Áreas administrativas y de servicios",
      "Organización de espacios y circulaciones",
      "Entrega digital en PDF y DWG",
    ],
    excluded: [],
  },
];

export const planosIncludes = [
  {
    icon: "layout",
    title: "Distribución arquitectónica",
    description:
      "Plantas completas de la clínica, listas para tomar como referencia.",
  },
  {
    icon: "bed",
    title: "Áreas de tratamiento",
    description:
      "Zona de sillones y estaciones de hemodiálisis conforme a norma.",
  },
  {
    icon: "droplet",
    title: "Preparación y apoyo",
    description: "Áreas de apoyo, cuarto de tratamiento de agua y servicios.",
  },
  {
    icon: "user",
    title: "Áreas administrativas",
    description: "Recepción, consultorios, oficinas y servicios generales.",
  },
  {
    icon: "settings",
    title: "Espacios y circulaciones",
    description: "Organización de flujos de pacientes, personal e insumos.",
  },
  {
    icon: "check",
    title: "Alineado a COFEPRIS",
    description:
      "Basado en un proyecto real aprobado por la autoridad sanitaria.",
  },
] as const;

// Texto de alcance de la compra (se usa en la página, la página de gracias y el correo).
export const planosAlcance = [
  "Los planos corresponden a un proyecto arquitectónico desarrollado en su diseño original.",
  "La adquisición incluye los documentos arquitectónicos especificados en la oferta comercial. El comprador será responsable de realizar las adecuaciones necesarias conforme a las dimensiones de su terreno, las condiciones del inmueble y las disposiciones normativas y sanitarias vigentes en su país.",
  "La compra no incluye adaptación, modificación, validación ni aprobación por autoridades locales.",
] as const;

export const planosNotaDwg = "El archivo DWG se entrega sin calidad de línea.";
