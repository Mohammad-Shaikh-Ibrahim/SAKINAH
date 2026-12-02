export const CLINICAL_NOTE_TEMPLATES = [
    {
        key: 'soap',
        label: 'SOAP Note',
        content: `Subjective:
Chief complaint:
History of present illness:

Objective:
Vitals: BP: ___ HR: ___ Temp: ___ SpO₂: ___
General appearance:
Relevant exam findings:

Assessment:
Diagnosis:

Plan:
Treatment:
Medications:
Follow-up: `,
    },
    {
        key: 'progress',
        label: 'Progress Note',
        content: `Patient status since last visit:

Current medications:

Interval history:

Examination today:

Assessment and plan:`,
    },
    {
        key: 'initial_consult',
        label: 'Initial Consultation',
        content: `Reason for referral / consultation:

History of present illness:

Past medical history:
Past surgical history:
Family history:
Social history:

Medications:
Allergies:

Review of systems:
  Constitutional:
  Cardiovascular:
  Respiratory:
  Gastrointestinal:
  Musculoskeletal:

Physical examination:

Impression:

Recommendations:`,
    },
    {
        key: 'follow_up',
        label: 'Follow-up Visit',
        content: `Follow-up for:

Interval history since last visit:

Current symptoms:

Examination:

Response to treatment:

Plan:
  Continue:
  Change:
  Next follow-up: `,
    },
    {
        key: 'referral',
        label: 'Referral Note',
        content: `Referring physician:
Referred to:
Urgency: Routine / Urgent / Emergency

Patient summary:

Reason for referral:

Relevant history and findings:

Current medications:

Specific questions / services requested:`,
    },
    {
        key: 'sick_leave',
        label: 'Sick Leave Assessment Notes',
        content: `Demo draft only; not an official certificate.

Assessment date:
Clinician notes:
Decision by authorized clinician:
Follow-up dates:`,
    },
    {
        key: 'discharge',
        label: 'Discharge Summary',
        content: `Admission date:
Discharge date:
Length of stay:

Admitting diagnosis:
Discharge diagnosis:

Hospital course:

Procedures performed:

Discharge condition:

Discharge medications:
  1.
  2.

Discharge instructions:

Follow-up appointment:`,
    },
];

export const CLINICAL_TEMPLATES_AR = {
    soap: {
        label: 'ملاحظة SOAP',
        content: 'الأعراض كما يصفها المريض:\nالشكوى الرئيسية:\nتاريخ الحالة الحالية:\n\nالملاحظات والفحص:\nالعلامات الحيوية:\nنتائج الفحص:\n\nالتقييم:\n\nالخطة:\nالمتابعة:',
    },
    progress: {
        label: 'ملاحظة تطور الحالة',
        content: 'الحالة منذ الزيارة السابقة:\n\nالأدوية الحالية:\n\nالتغيرات منذ الزيارة:\n\nنتائج الفحص اليوم:\n\nالتقييم والخطة:',
    },
    initial_consult: {
        label: 'الاستشارة الأولية',
        content: 'سبب الإحالة أو الاستشارة:\n\nتاريخ الحالة الحالية:\n\nالتاريخ الطبي والجراحي:\nالتاريخ العائلي والاجتماعي:\n\nالأدوية والحساسيات:\n\nمراجعة الأعراض:\n\nالفحص السريري:\n\nالانطباع والخطة:',
    },
    follow_up: {
        label: 'زيارة متابعة',
        content: 'سبب المتابعة:\n\nالتغيرات منذ الزيارة السابقة:\n\nالأعراض الحالية:\n\nالفحص:\n\nالاستجابة للعلاج:\n\nالخطة والموعد التالي:',
    },
    referral: {
        label: 'ملاحظة إحالة',
        content: 'الممارس المُحيل:\nالجهة المحال إليها:\nدرجة الاستعجال:\n\nملخص الحالة:\n\nسبب الإحالة:\n\nالسوابق والنتائج ذات الصلة:\n\nالأدوية الحالية:\n\nالمطلوب من الجهة المحال إليها:',
    },
    sick_leave: {
        label: 'ملاحظات تقييم الإجازة المرضية',
        content: 'مسودة تجريبية، لا تُعد تصريحًا رسميًا.\n\nتاريخ التقييم:\nملاحظات الممارس الصحي:\nقرار الممارس المخوّل:\nتواريخ المتابعة:',
    },
    discharge: {
        label: 'ملخص الخروج',
        content: 'تاريخ الدخول:\nتاريخ الخروج:\nمدة الإقامة:\n\nتشخيص الدخول:\nتشخيص الخروج:\n\nملخص مسار العلاج:\n\nالإجراءات:\n\nالحالة عند الخروج:\n\nالأدوية عند الخروج:\n\nالتعليمات وموعد المتابعة:',
    },
};
