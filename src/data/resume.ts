// Resume-only copy. Role titles, dates, locations, tech, education,
// certifications and profile links come from portfolio.ts.
// scripts/generate-resume.mjs renders both into public/resume.html.
// Strings in `summary`, `competencies` and role text are HTML.

export interface ResumeRole {
  /** Employer line, when it differs from the company name in portfolio.ts */
  org?: string
  pod?: { label: string; text: string }
  /** Entries of the portfolio.ts `tech` list to leave off the Stack line */
  omitTech?: string[]
  bullets: { project?: string; text: string }[]
}

export const resume = {
  phone: { href: "+19454002650", label: "+1 (945) 400-2650" },
  headline: "<span class=\"pipe\">|</span> BigQuery <span class=\"pipe\">·</span> Cloud Modernization <span class=\"pipe\">·</span> Data Platform <span class=\"pipe\">·</span> Databricks <span class=\"pipe\">|</span> 500+ TiB Migrations <span class=\"pipe\">·</span> $2M+ Savings <span class=\"pipe\">·</span> 11+ yrs",
  thesis: "The model is never the hard part — proving the answer is grounded is the work.",
  summary: "Forward Deployed AI Architect with <b>11+ years</b> designing enterprise data platforms and leading large-scale cloud modernization on GCP. Deep expertise in <b>Snowflake→BigQuery, Teradata→BigQuery, Hadoop→GCP, and Couchbase→Spanner/Bigtable</b> migrations, enterprise warehouse design, SCD2, SQL optimization, and streaming architectures. Delivered <b>$2M+ cost savings</b> via FinOps practices, <b>500+ TiB migrations</b>, and <b>1B+ daily events at 99.9% uptime</b>. Combines architecture governance, stakeholder communication, and hands-on delivery with GenAI-accelerated migration tooling to cut delivery timelines and de-risk enterprise cutovers. Customer-facing architect with discovery workshops, pre-sales, and RFP/RFI experience across healthcare, insurance, energy, and publishing sectors.",
  highlights: [
    { value: "$2M+", label: "Cost savings delivered" },
    { value: "500+ TiB", label: "Cloud migrations orchestrated" },
    { value: "1B+/day", label: "Events streamed · 99.9% uptime", alt: true },
    { value: "200+", label: "ETL workflows cutover · zero loss", alt: true },
    { value: "40%", label: "Manual refactoring cut (GenAI)" },
    { value: "50%", label: "Release cycles cut via IaC" },
    { value: "30%", label: "ETL performance uplift", alt: true },
    { value: "10+", label: "Enterprise programs enabled", alt: true },
  ],
  competencies: [
    {
      name: "Cloud Data Architecture",
      detail: "GCP (BigQuery, Dataflow, Cloud Composer, Pub/Sub, Cloud Run, Dataproc, Data Fusion), AWS, Azure, Snowflake, Databricks (Delta Lake, Unity Catalog)",
    },
    {
      name: "Migration &amp; Modernization",
      detail: "Snowflake→BigQuery, Teradata→BigQuery, Hadoop→GCP, Couchbase→Spanner/Bigtable, Mainframe/COBOL→PySpark, cross-cloud (AWS↔GCP↔Azure)",
    },
    {
      name: "Data Modeling &amp; Warehousing",
      detail: "Enterprise warehouse design, dimensional modeling, SCD2, Medallion architecture (Bronze/Silver/Gold), SQL optimization, CDC patterns, data governance",
    },
    {
      name: "Data Engineering",
      detail: "PySpark, Spark, Kafka, Airflow, dbt, Talend, Informatica, IICS, streaming pipelines, ETL/ELT modernization",
    },
    {
      name: "DevOps &amp; IaC",
      detail: "Terraform, GitHub Actions, Bitbucket, Bamboo, CI/CD, Docker, Kubernetes, FinOps cost optimization",
    },
    {
      name: "Security &amp; Compliance",
      detail: "VPC-SC, CMEK, SSO/SAML, IAM, HIPAA / SOC 2 / FedRAMP, data lineage, access controls",
    },
    {
      name: "GenAI Acceleration",
      detail: "Vertex AI, Azure AI Foundry, GenAI schema-mapping &amp; code translation, RAG, LangGraph, MCP, multi-agent orchestration, MLOps, MLflow, prompt architecture, guardrails, Responsible AI governance",
    },
    {
      name: "Languages &amp; DB",
      detail: "Python, SQL, Scala, Java, Shell · Oracle, MSSQL, MySQL, Teradata, Hive, Postgres, Spanner, Bigtable",
    },
  ],
  languages: "Fluent: English, Telugu · Proficient: Hindi",
}

/** Keyed by `company` in portfolio.ts */
export const resumeRoles: Record<string, ResumeRole> = {
  "US healthcare leader": {
    org: "One of the largest US healthcare companies",
    bullets: [
      {
        text: "Built a <b>customer care knowledge assistant</b> on GCP: SharePoint data and articles in a Gemini Enterprise data store, LLM summaries, and citations.",
      },
      { text: "Placed <b>Model Armor</b> screening on both the question and the answer." },
      {
        text: "Built <b>Google ADK agents</b> that use RAG pipelines, backend apps through MCP with managed auth, and Rust containers for calculations; plus a research agent for another team.",
      },
      {
        text: "Ran the improvement loop: user feedback, evaluation datasets, system prompt updates, and a usage, adoption and technical dashboard.",
      },
    ],
  },
  "John Wiley & Sons": {
    // Model names: not on the home page, and some postdate this role.
    omitTech: ["GPT-5", "Gemini 3.5 Flash", "Gemini 3.5 Pro", "Claude Sonnet 5", "Claude Opus 5"],
    pod: {
      label: "Consulting Engagement",
      text: "Embedded with Wiley platform &amp; editorial leadership to architect and deliver a 500+ TiB Snowflake→BigQuery modernization with GenAI-accelerated tooling.",
    },
    bullets: [
      {
        project: "RAG Search + Agents · 50M+ documents",
        text: "Designed search and agents for customer care and research, delivered alongside Wiley's engineers: hybrid retrieval with reranking, ADK agents calling the RAG pipeline as a tool, MCP orchestration and A/B model routing. <b>95%</b> answer accuracy on stratified evaluation (stratified set, RAGAS, LLM-as-judge, human review).",
      },
      {
        project: "Snowflake → BigQuery Migration · 500+ TiB",
        text: "Led discovery workshops with platform and editorial leadership; architected GenAI-accelerated schema-mapping and SQL-translation pipeline cutting manual refactoring <b>40%</b>; zero data loss across <b>200+ ETL workflows</b> on Cloud Composer + Dataflow.",
      },
      {
        project: "Enterprise Warehouse Redesign · BigQuery",
        text: "Redesigned dimensional model and partitioning strategy for 50M+ document corpus; implemented SCD2 patterns and SQL optimization reducing query cost and improving analyst throughput <b>3x</b>.",
      },
      {
        project: "Streaming &amp; Real-Time Analytics · Pub/Sub + Dataflow",
        text: "Built event-driven pipelines for editorial telemetry; standardized CDC patterns and data-quality gates ensuring <b>99.9% uptime</b> and audit-ready lineage.",
      },
      {
        project: "GenAI Migration Accelerators",
        text: "Codified reusable schema-mapping, query-translation, and validation patterns into an internal platform playbook adopted by <b>3 downstream programs</b>; mentored 4 engineers.",
      },
    ],
  },
  Definity: {
    bullets: [
      {
        text: "Embedded with mainframe operations; ran discovery across <b>12 COBOL/legacy workstreams</b> to prioritize migration sequencing by risk and value.",
      },
      {
        text: "Designed an LLM pipeline that turns COBOL into <b>BigQuery SQL, Composer DAGs and Dataproc pipelines</b>, with a test that scores each translation for meaning before it ships.",
      },
      {
        text: "Designed high-throughput <b>PySpark + BigQuery + Pub/Sub</b> pipelines for batch + real-time streaming; refactored legacy logic into modern, audit-ready, anomaly-resistant patterns.",
      },
      {
        text: "Mentored customer engineering team on AI-assisted modernization; codified <b>5 reusable transformation patterns</b> into the internal platform playbook.",
      },
    ],
  },
  "NRG Energy": {
    bullets: [
      {
        text: "Embedded with energy operations analytics; scoped cross-cloud migration with phased cutover plan for near-zero downtime.",
      },
      {
        text: "Directed <b>AWS data lake → GCP Databricks</b> migration; built cross-cloud ingestion + transformation pipelines integrating BigQuery and Vertex AI for predictive maintenance models. Applied <b>FinOps</b> practices to optimize cross-cloud compute and storage spend.",
      },
      {
        text: "Delivered phased cutover with <b>&lt;30 min downtime</b>; unified cost analytics pipeline reduced energy-trading reporting latency by <b>40%</b> and improved uptime SLA adherence to <b>99.95%</b>.",
      },
    ],
  },
  "HCA Healthcare": {
    bullets: [
      {
        text: "Built <b>Generative AI accelerators</b> automating Talend ETL + SQL → PySpark conversion — <b>50% cut</b> in delivery timelines; codified as reusable framework adopted across <b>10+ programs</b>.",
      },
      {
        text: "Migrated <b>500 TB</b> on-prem warehouses &amp; data lakes to GCP under <b>HIPAA</b> compliance; reduced infra costs and boosted ETL performance <b>30%</b>.",
      },
      {
        text: "Architected real-time streaming (Kafka + Pub/Sub) for <b>50+ data sources</b>; ensured <b>100% data accuracy</b> and audit compliance under healthcare governance.",
      },
      {
        text: "Led design reviews; standardized AI-assisted coding tools; mentored <b>5 junior engineers to senior roles</b>.",
      },
    ],
  },
  "Charles Schwab": {
    bullets: [
      {
        text: "One engineer on a larger team for a multi-Petabyte <b>Hadoop/Teradata → GCP</b> migration; improved system speed &amp; efficiency <b>25%</b>; delivered <b>$1M+ annual</b> infra savings.",
      },
      {
        text: "Rewrote/optimized ETL with PySpark + Talend processing <b>1B+ daily records</b>, zero data loss; standardized CDC patterns cutting pipeline dev time <b>40%</b>.",
      },
      {
        text: "Built high-throughput transactional framework (PySpark + Qlik Replicate) processing <b>30M records/day</b> at <b>99.5% SLA</b>; automated monitoring cut data errors <b>15%</b>.",
      },
      {
        text: "Established IaC (Terraform + Bitbucket + Bamboo) for metadata-driven BigQuery deployments, cutting release cycles <b>50%</b>; featured in <b>Free Press Journal (May 2025)</b> for cloud-native frameworks adopted across 10+ enterprise programs.",
      },
    ],
  },
  "DSO MCS Group": {
    bullets: [
      {
        text: "Built cloud-native mortgage recovery warehousing solution integrating <b>Mainframe, Teradata, and NAS</b> into a unified analytics platform.",
      },
      {
        text: "Developed scalable <b>Talend Big Data</b> streaming jobs; built reusable frameworks for file capture, SCD ingestion, snapshot ingestion, DQ checks, and Mainframe header validation adopted across the MARS team.",
      },
    ],
  },
  InnoMinds: {
    bullets: [
      {
        text: "Designed and developed <b>20+ ETL pipelines</b> for the CROMA warehouse using Talend and PL/SQL; built fact/dimension models processing <b>5M+ records/day</b> with automated data-quality checks reducing defect rates by <b>25%</b>.",
      },
      {
        text: "Established reusable extraction, validation, and error-handling patterns adopted across <b>4 warehouse workstreams</b>; cut new pipeline development time by <b>35%</b> through framework standardization.",
      },
    ],
  },
}
