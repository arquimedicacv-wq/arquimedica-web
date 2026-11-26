// Archivos del bucket R2 (binding PLANOS) que se entregan al comprador.
export const PLANOS_FILES = [
  { id: "pb", key: "planos-arquitectonicos/HEMODIALISIS 01 PB.pdf", filename: "HEMODIALISIS 01 PB.pdf", label: "Planta baja (PDF)", type: "application/pdf" },
  { id: "n3", key: "planos-arquitectonicos/HEMODIALISIS 01 3er nivel.pdf", filename: "HEMODIALISIS 01 3er nivel.pdf", label: "3er nivel (PDF)", type: "application/pdf" },
  { id: "dwg", key: "planos-arquitectonicos/HEMODIALISIS 01 DWG.dwg", filename: "HEMODIALISIS 01 DWG.dwg", label: "Archivo DWG (sin calidad de línea)", type: "application/octet-stream" },
  { id: "c2pdf", key: "planos-arquitectonicos/clinica 02.pdf", filename: "clinica 02.pdf", label: "Clínica 02 (PDF)", type: "application/pdf" },
  { id: "c2dwg", key: "planos-arquitectonicos/clinica 02.dwg", filename: "clinica 02.dwg", label: "Clínica 02 DWG (sin calidad de línea)", type: "application/octet-stream" },
] as const;

export const LINK_TTL_DAYS = 7;
