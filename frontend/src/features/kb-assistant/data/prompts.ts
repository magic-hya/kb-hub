import type { LanguageId } from "../types";

export const STARTERS: Record<LanguageId, string[]> = {
  zh: ["肥胖与糖尿病风险的关系是什么？", "仅空腹血糖正常能否排除糖尿病？", "动态血糖和指尖血糖分别指什么？"],
  en: [
    "How does obesity affect type 2 diabetes risk?",
    "Can normal fasting glucose rule out diabetes?",
    "What is the difference between CGM and BGM?",
  ],
  es: [
    "¿Cómo afecta la obesidad al riesgo de diabetes tipo 2?",
    "¿Una glucosa en ayunas normal descarta la diabetes?",
    "¿Diferencia entre MCG y glucómetro?",
  ],
};

export const TOP_FAQ: Record<LanguageId, string[]> = {
  zh: [
    "肥胖与糖尿病风险的关系是什么？",
    "仅空腹血糖正常能否排除糖尿病？",
    "动态血糖和指尖血糖分别指什么？",
    "血糖测量的最佳时间点有哪些？",
    "低血糖阈值如何界定？糖尿病患者与健康人有何不同？",
  ],
  en: [
    "How does obesity affect type 2 diabetes risk?",
    "Can normal fasting glucose rule out diabetes?",
    "What is the difference between CGM and BGM?",
    "When is the best time to measure blood glucose?",
    "How are hypoglycemia thresholds defined for diabetes vs without?",
  ],
  es: [
    "¿Cómo afecta la obesidad al riesgo de diabetes tipo 2?",
    "¿Una glucosa en ayunas normal descarta la diabetes?",
    "¿Diferencia entre MCG y glucómetro?",
    "¿Cuáles son los mejores momentos para medir la glucosa?",
    "¿Cómo se definen los umbrales de hipoglucemia con o sin diabetes?",
  ],
};
