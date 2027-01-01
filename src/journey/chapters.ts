/**
 * The six chapters of the career-journey skyline — sourced entirely from the
 * `experience` entries in `src/data/portfolio.ts` (the canonical resume dataset).
 * No invented numbers: every metric below is copied verbatim from a portfolio.ts
 * metric or highlight. Roles/titles match portfolio.ts exactly (e.g. InnoMinds
 * and DSO MCS Group are both titled "Data Engineer" there, not "ETL Developer").
 */
export type Era = 'legacy' | 'cloud' | 'ai'

/** One hex per era, taken from the site's existing token set so the journey never
 *  invents a colour of its own. */
export const ERA_COLOR: Record<Era, string> = {
  legacy: '#66696f',
  cloud: '#9b9ea4',
  ai: '#00caf4',
}

export interface Chapter {
  id: string
  era: Era
  years: string
  roles: string
  title: string
  body: string
  metrics: { label: string; value: string }[]
}

export const chapters: Chapter[] = [
  {
    id: 'foundations',
    era: 'legacy',
    years: '2015 – 2019',
    roles: 'Data & ETL Engineer · InnoMinds (CROMA, Hyderabad) → Data & ETL Engineer · DSO MCS Group (Mauritius)',
    title: 'Data foundations',
    body: 'Twenty-plus ETL pipelines for the CROMA retail warehouse, then Mainframe, Teradata and NAS sources unified into a mortgage-recovery analytics platform. The low warehouse blocks of the skyline rise first — everything after is built on this substrate.',
    metrics: [
      { label: 'ETL pipelines built', value: '20+' },
      { label: 'Records processed daily', value: '5M+' },
      { label: 'Defect rate reduction', value: '25%' },
    ],
  },
  {
    id: 'cloud-at-scale',
    era: 'cloud',
    years: '2019 – 2022',
    roles: 'Senior Data Engineer · Charles Schwab',
    title: 'Cloud at scale',
    body: 'A 250 TB Hadoop/Teradata estate lifted to GCP — 1B+ daily records moved with zero data loss, $1M+ in annual savings, and release cycles cut in half. The towers get taller here, and a bridge spans from the old district into the new.',
    metrics: [
      { label: 'Daily records, zero loss', value: '1B+' },
      { label: 'Annual infra savings', value: '$1M+' },
      { label: 'Release cycles cut', value: '50%' },
    ],
  },
  {
    id: 'genai-accelerators',
    era: 'cloud',
    years: '2022 – 2024',
    roles: 'Associate Data Architect · HCA Healthcare',
    title: 'GenAI accelerators',
    body: 'Custom GenAI accelerators automated legacy Talend/SQL to PySpark conversion, cutting delivery timelines 50% — alongside a 500 TiB HIPAA-governed migration to GCP. The towers gain their first glowing crowns.',
    metrics: [
      { label: 'Delivery timelines cut', value: '50%' },
      { label: 'Migrated under HIPAA', value: '500 TiB' },
    ],
  },
  {
    id: 'forward-deployed',
    era: 'cloud',
    years: '2024 – 2025',
    roles: 'Forward Deployed Data Architect · NRG Energy  →  Definity',
    title: 'Forward deployed',
    body: 'A phased AWS → GCP Databricks cutover at NRG Energy landed in under 30 minutes of downtime. At Definity, the work was designing a GenAI pipeline that turns COBOL into BigQuery SQL, Composer DAGs and Dataproc pipelines, with 12 workstreams triaged. Bridges now reach out to other districts — the customers.',
    metrics: [
      { label: 'Cutover downtime', value: '<30 min' },
      { label: 'Legacy workstreams triaged', value: '12' },
    ],
  },
  {
    id: 'applied-genai',
    era: 'ai',
    years: '2025 – 2026',
    roles: 'Forward Deployed AI Architect · John Wiley & Sons',
    title: 'Applied GenAI',
    body: 'Production RAG over 50M+ documents at 95% grounded accuracy, and a support agent deflecting 60% of tier-1 tickets. A central spire rises above the skyline, and data flows in from every district it was built on.',
    metrics: [
      { label: 'Documents in production RAG', value: '50M+' },
      { label: 'Grounded answer accuracy', value: '95%' },
      { label: 'Tier-1 ticket deflection', value: '60%' },
    ],
  },
  {
    id: 'customer-care-ai',
    era: 'ai',
    years: '2026 – now',
    roles: 'Forward Deployed AI Architect · US healthcare leader',
    title: 'Customer care AI',
    body: 'Internal AI for customer care at one of the largest US healthcare companies: a knowledge assistant that answers with citations, and agents that use the right tool for the job. Model Armor checks both sides of the conversation.',
    metrics: [],
  },
]
