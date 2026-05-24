import type { KnowledgeArticle, LanguageId } from "../types";

export const KB_ARTICLES: Record<LanguageId, KnowledgeArticle[]> = {
  zh: [
    {
      title: "经销商季度返利与对账流程（渠道）",
      body:
        "适用范围：签约一级经销商；具体档位以年度协议为准。\n\n返利档位：按季度净采购额与目标完成率分档，达标后于下一账期冲减货款。\n\n对账周期：每月5日前在经销商门户提交上月对账单与发票影像；逾期顺延至次周期处理。\n\n跨境订单：需提前在系统中向区域经理报备，以便合规与物流排期。\n\n演示说明：本段为演示数据，不构成正式商务或法律承诺。",
      roleIds: ["distributor"],
    },
    {
      title: "海外订货、物流与退换货（经销商专用）",
      body:
        "最小订货量（MOQ）与批次：按 SKU 与区域合同执行，可在经销商门户「订单」页查看当前生效条款。\n\n跨境物流：国际段由指定货代承运，预计时效以发货单与跟踪号为准。\n\n退换货：质量问题需在签收后30日内提交工单，附产品序列号与照片。\n\n培训与物料：新产品上线前将邮件推送培训摘要与可下载资料。\n\n演示说明：本段为演示数据。",
      roleIds: ["distributor"],
    },
    {
      title: "血糖正常范围是多少？低血糖阈值如何界定？",
      body:
        "正常范围：空腹血糖4.4~6.1mmol/L；餐后半小时至1小时<10.0mmol/L（最高<11.1mmol/L）；餐后2小时<7.8mmol/L；夜间最低不低于3.3mmol/L。\n\n低血糖阈值：糖尿病患者<3.9mmol/L；健康人<2.8mmol/L。\n\n原因：健康人血糖调节机制良好，能快速升高血糖；糖尿病患者易低血糖，指南设定较高阈值确保安全。\n\n检测方法：低血糖征兆发生时立即验指血糖；频繁发作时佩戴动态血糖仪监测14天。",
      roleIds: ["end_user", "customer_service"],
    },
    {
      title: "肥胖是否增加糖尿病风险？肥胖对糖尿病有何影响？",
      body:
        "肥胖标准：体重指数>24kg/m²超重，>28kg/m²肥胖；腹型肥胖男性腰围/臀围>0.9，女性>0.8。\n\n风险结论：肥胖显著增加2型糖尿病风险，尤其腹型肥胖。\n\n原因机制：脂肪细胞堆积提升胰岛素需求，引发胰岛素抵抗。\n\n因果链：胰岛素抵抗形成恶性循环，最终胰岛素不足时发病。\n\n加剧因素：腹部肥胖升高游离脂肪酸，损害肝脏等功能。",
      roleIds: ["end_user", "distributor"],
    },
    {
      title: "空腹血糖正常能否排除糖尿病？为什么仅查空腹血糖不足够？",
      body:
        "核心结论：空腹血糖正常不能排除糖尿病，漏诊率高。\n\n研究依据：UKPDS研究显示餐后血糖升高早于空腹血糖。\n\n数据证明：中国46.6%新诊断糖尿病空腹正常但餐后高。\n\n筛出率对比：单纯空腹血糖筛出率5.8%；联合糖化血红蛋白达9.8%。\n\n漏诊风险：易漏诊糖尿病前期及糖耐量异常人群。\n\n解决方案：筛查需做OGTT或检测餐后血糖。",
      roleIds: ["end_user", "customer_service", "distributor"],
    },
    {
      title: "血糖测量准确时间 · 空腹血糖最佳测量时机",
      body:
        "常用时间点：空腹、餐后2小时、餐前、睡前、凌晨3点。\n\n空腹血糖定义：8小时以上不吃东西，自然醒后立即测。\n\n原因：起床活动或闹醒会使血糖升高；午餐/晚餐前不符合空腹条件。\n\n风险：半夜加餐或大餐后测空腹血糖不准确。\n\n餐后血糖操作：从第一口饭算起2小时测。\n\n餐前血糖操作：吃饭前半小时内测。\n\n解决方案：多次测标准空腹血糖确保准确性。",
      roleIds: ["end_user", "customer_service"],
    },
  ],
  en: [
    {
      title: "Q1 distributor rebates and settlement (channel)",
      body:
        "Eligibility: signed tier-1 distributors under the partner program; tiers follow your annual agreement.\n\nRebate mechanics: quarterly net purchase volume vs. targets; approved rebates credit against the next billing cycle.\n\nReconciliation: submit monthly statements and invoice copies via the distributor portal by the 5th; late submissions roll to the next period.\n\nCross-border POs: pre-register with your regional manager in the portal for compliance and logistics scheduling.\n\nDemo: illustrative only, not a commercial or legal commitment.",
      roleIds: ["distributor"],
    },
    {
      title: "Ordering, logistics, and returns for international distributors",
      body:
        "MOQs and lot sizes: per SKU and region. Check the Orders tab in your distributor portal for active terms.\n\nInternational shipping: handled by approved freight partners; lead times depend on lane, customs, and stock.\n\nReturns: quality issues within 30 days of receipt. Open a ticket with serial number and photos.\n\nTraining: new product launches include email briefs and downloadable FAQs.\n\nDemo: illustrative only.",
      roleIds: ["distributor"],
    },
    {
      title: "What is a normal blood glucose range? How are hypoglycemia thresholds defined?",
      body:
        "Normal ranges: fasting glucose 4.4-6.1 mmol/L; 30-60 min after a meal <10.0 mmol/L; 2 h after a meal <7.8 mmol/L; nighttime nadir not below 3.3 mmol/L.\n\nHypoglycemia thresholds: <3.9 mmol/L in people with diabetes; <2.8 mmol/L in people without diabetes.\n\nRationale: Healthy people regulate glucose well and recover quickly; people with diabetes are prone to hypoglycemia, so guidelines use a higher cutoff for safety.\n\nTesting: Check fingerstick glucose when symptoms occur; if episodes are frequent, wear CGM for 14-day monitoring.",
      roleIds: ["end_user", "customer_service"],
    },
    {
      title: "Does obesity increase diabetes risk? How does obesity affect diabetes?",
      body:
        "Obesity criteria: BMI >24 kg/m² = overweight, >28 kg/m² = obese; abdominal obesity: waist-to-hip ratio >0.9 in men, >0.8 in women.\n\nRisk: Obesity markedly increases type 2 diabetes risk, especially abdominal obesity.\n\nMechanism: Expanded fat mass raises insulin demand and drives insulin resistance.\n\nVicious cycle: Insulin resistance feeds a cycle that ends with relative insulin deficiency.\n\nAggravation: Abdominal fat raises free fatty acids and can harm the liver and other organs.",
      roleIds: ["end_user", "distributor"],
    },
    {
      title: "Can normal fasting glucose rule out diabetes? Why fasting glucose alone is not enough",
      body:
        "Conclusion: Normal fasting glucose does not rule out diabetes. The miss rate is high.\n\nEvidence: UKPDS showed postprandial glucose rises before fasting glucose.\n\nData: In China, 46.6% of newly diagnosed diabetes had normal fasting but elevated post-meal glucose.\n\nYield: Fasting glucose alone has about 5.8% detection; combined with HbA1c can reach about 9.8%.\n\nMissed cases: Prediabetes and impaired glucose tolerance are easily missed.\n\nAction: Use OGTT or post-meal glucose for screening.",
      roleIds: ["end_user", "customer_service", "distributor"],
    },
    {
      title: "When to measure blood glucose · best time for fasting glucose",
      body:
        "Common times: fasting, 2 h post-meal, pre-meal, bedtime, 3 a.m.\n\nFasting glucose: at least 8 h without food; measure immediately after waking naturally.\n\nWhy: Getting up and moving or being startled awake can raise glucose; pre-lunch or pre-dinner is not true fasting.\n\nPitfall: Late-night snacks or a large dinner make fasting readings unreliable.\n\nPost-meal: Measure 2 h from the first bite.\n\nPre-meal: Within 30 minutes before eating.\n\nTip: Repeat standardized fasting measurements to ensure accuracy.",
      roleIds: ["end_user", "customer_service"],
    },
  ],
  es: [
    {
      title: "Reembolsos trimestrales y liquidación para distribuidores (canal)",
      body:
        "Alcance: distribuidores de primer nivel con acuerdo anual vigente.\n\nTramos de reembolso: volumen neto trimestral frente a objetivos; los abonos aprobados se compensan en el siguiente ciclo de facturación.\n\nLiquidación: enviar conciliaciones e imágenes de factura por el portal antes del día 5; fuera de plazo pasa al periodo siguiente.\n\nPedidos transfronterizos: registre previamente con su responsable regional para cumplimiento y logística.\n\nDemo: solo ilustrativo; no constituye compromiso comercial ni legal.",
      roleIds: ["distributor"],
    },
    {
      title: "Pedidos, logística y devoluciones internacionales (distribuidores)",
      body:
        "MOQ y lotes: por SKU y región; consulte Pedidos en el portal para condiciones activas.\n\nEnvío internacional: operadores homologados; plazos dependen de ruta, aduanas y stock.\n\nDevoluciones: incidencias de calidad en 30 días desde la recepción, con número de serie y fotos en el ticket.\n\nFormación: los lanzamientos incluyen resumen por correo y FAQ descargables.\n\nDemo: solo ilustrativo.",
      roleIds: ["distributor"],
    },
    {
      title: "¿Cuál es el rango normal de glucosa? ¿Cómo se definen los umbrales de hipoglucemia?",
      body:
        "Rangos normales: ayunas 4,4-6,1 mmol/L; 30-60 min posprandial <10,0 mmol/L; a las 2 h <7,8 mmol/L; mínimo nocturno no inferior a 3,3 mmol/L.\n\nHipoglucemia: <3,9 mmol/L en personas con diabetes; <2,8 mmol/L sin diabetes.\n\nMotivo: En personas sanas la regulación es eficaz; en diabetes hay mayor riesgo de hipoglucemia y los umbrales clínicos son más altos por seguridad.\n\nPruebas: Glucosa capilar ante síntomas; si hay episodios frecuentes, monitorización con MCG 14 días.",
      roleIds: ["end_user", "customer_service"],
    },
    {
      title: "¿La obesidad aumenta el riesgo de diabetes? ¿Qué impacto tiene?",
      body:
        "Criterios: IMC >24 kg/m² sobrepeso, >28 kg/m² obesidad; obesidad abdominal: cintura/cadera >0,9 en varones y >0,8 en mujeres.\n\nRiesgo: La obesidad aumenta de forma importante el riesgo de diabetes tipo 2, sobre todo la abdominal.\n\nMecanismo: Mayor masa grasa aumenta la demanda de insulina y favorece la resistencia a la insulina.\n\nCiclo: La resistencia perpetúa un círculo que acaba en déficit relativo de insulina.\n\nAgravación: La grasa visceral eleva ácidos grasos libres y puede dañar hígado y otros órganos.",
      roleIds: ["end_user", "distributor"],
    },
    {
      title: "¿Una glucosa en ayunas normal descarta la diabetes? ¿Por qué no basta el ayunas?",
      body:
        "Conclusión: Una glucosa en ayunas normal no descarta diabetes; hay muchos falsos negativos.\n\nEvidencia: UKPDS mostró que la glucosa posprandial sube antes que la de ayunas.\n\nDato: En China, el 46,6 % de los casos nuevos tenían ayunas normal y glucosa posprandial alta.\n\nRendimiento: Solo ayunas cerca de 5,8 % de detección; con HbA1c combinada hasta 9,8 %.\n\nRiesgo: Se pierden prediabetes e intolerancia a la glucosa.\n\nAcción: Cribado con SOGTT o glucosa posprandial.",
      roleIds: ["end_user", "customer_service", "distributor"],
    },
    {
      title: "Momento correcto de medición · mejor momento para glucosa en ayunas",
      body:
        "Puntos habituales: ayunas, 2 h posprandial, precomida, antes de dormir, 3:00 h.\n\nAyunas: al menos 8 h sin comer; medir al despertar de forma natural.\n\nMotivo: Levantarse, moverse o despertar bruscamente puede subir la glucosa; antes de comida del mediodía o cena no es ayunas verdadero.\n\nError: Cenar tarde o picar de madrugada invalida el ayunas.\n\nPosprandial: 2 h desde el primer bocado.\n\nPrecomida: En los 30 min previos a comer.\n\nConsejo: Repetir mediciones estandarizadas en ayunas para mayor fiabilidad.",
      roleIds: ["end_user", "customer_service"],
    },
  ],
};
