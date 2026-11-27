// Proyectos y archivos del bucket R2 (binding PLANOS) que se entregan al comprador.
// Fuente única: la usan el webhook (correo), la descarga y la página de venta.
export const PROYECTOS = [
  { id: 1, name: "Proyecto 1 - Clínica de Hemodiálisis 01" },
  { id: 2, name: "Proyecto 2 - Clínica de Hemodiálisis 02" },
] as const;

export const PLANOS_FILES = [
  // Proyecto 1
  {
    id: "pb",
    project: 1,
    key: "planos-arquitectonicos/HEMODIALISIS 01 PB.pdf",
    filename: "HEMODIALISIS 01 PB.pdf",
    label: "Planta baja (PDF)",
    type: "application/pdf",
  },
  {
    id: "n3",
    project: 1,
    key: "planos-arquitectonicos/HEMODIALISIS 01 3er nivel.pdf",
    filename: "HEMODIALISIS 01 3er nivel.pdf",
    label: "3er nivel (PDF)",
    type: "application/pdf",
  },
  {
    id: "dwg",
    project: 1,
    key: "planos-arquitectonicos/HEMODIALISIS 01 DWG.dwg",
    filename: "HEMODIALISIS 01 DWG.dwg",
    label: "Archivo DWG (sin calidad de línea)",
    type: "application/octet-stream",
  },
  // Proyecto 2
  {
    id: "c2pdf",
    project: 2,
    key: "planos-arquitectonicos/clinica 02.pdf",
    filename: "clinica 02.pdf",
    label: "Planos (PDF)",
    type: "application/pdf",
  },
  {
    id: "c2dwg",
    project: 2,
    key: "planos-arquitectonicos/clinica 02.dwg",
    filename: "clinica 02.dwg",
    label: "Archivo DWG (sin calidad de línea)",
    type: "application/octet-stream",
  },
] as const;

export const LINK_TTL_DAYS = 7;
