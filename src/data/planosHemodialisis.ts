// Planes de venta de "Planos para Hemodiálisis".
// `checkoutUrl` es el Payment Link de Stripe. El precio mostrado debe coincidir con el de Stripe.
export interface PlanoPlan {
  id: string;
  name: string;
  badge?: string;
  description: string;
  price: number; // MXN
  currency: "MXN";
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
    price: 2999,
    currency: "MXN",
    highlighted: true,
    cta: "Quiero los planos",
    // checkoutUrl: "https://buy.stripe.com/6oUeVe5PkfTE32m1EM7IY00",
    checkoutUrl: "https://buy.stripe.com/test_6oUeVe5PkfTE32m1EM7IY00",
    features: [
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
