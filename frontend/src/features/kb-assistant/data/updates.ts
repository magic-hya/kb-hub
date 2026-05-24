import type { LanguageId, RecentUpdate } from "../types";

export const RECENT_UPDATES: Record<LanguageId, RecentUpdate[]> = {
  zh: [
    { title: "经销商季度返利政策说明修订", date: "2026-03-28" },
    { title: "多语言术语表（CGM / BGM）对齐", date: "2026-03-25" },
    { title: "海外物流与退换货流程更新", date: "2026-03-20" },
    { title: "知识库检索与 RAG 引用格式指引", date: "2026-03-15" },
  ],
  en: [
    { title: "Q1 distributor rebate policy refreshed", date: "2026-03-28" },
    { title: "Glossary alignment (CGM / BGM)", date: "2026-03-25" },
    { title: "International returns & logistics guide", date: "2026-03-20" },
    { title: "KB retrieval & citation format for RAG", date: "2026-03-15" },
  ],
  es: [
    { title: "Política de reembolsos Q1 para distribuidores", date: "2026-03-28" },
    { title: "Alineación del glosario (CGM / BGM)", date: "2026-03-25" },
    { title: "Guía de logística y devoluciones internacionales", date: "2026-03-20" },
    { title: "Formato de citas y recuperación de conocimiento para RAG", date: "2026-03-15" },
  ],
};
