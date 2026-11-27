/**
 * Data Analytics Exploration & Roadmap Configuration
 * -----------------------------------------------------------------------------
 * Note: Tools marked as "Planned Learning Track" represent upcoming exploration
 * and editable project slots — NOT claimed current expertise.
 */

export const analyticsSectionData = {
  headline: 'Exploring Data. Discovering Insights.',
  intro:
    'Alongside building full-stack web applications, I am actively learning Data Analytics with Python — focusing on structured data exploration and honest, reproducible insights.',
  currentFocus: {
    label: 'Current Learning Foundation',
    language: 'Python',
    status: 'Actively Learning',
    description:
      'Practicing Python fundamentals for data manipulation, structured problem solving, and foundational exploratory analysis workflows.',
  },
  workflowStages: [
    {
      id: 'collect',
      step: '01',
      title: 'Data Collection',
      toolFocus: 'Python & CSV / JSON',
      summary:
        'Ingesting structured datasets and validating schemas, missing values, and column types before analysis.',
    },
    {
      id: 'clean',
      step: '02',
      title: 'Cleaning & Structuring',
      toolFocus: 'Python Scripting',
      summary:
        'Normalizing inconsistent records, handling nulls, and preparing clean tables ready for querying.',
    },
    {
      id: 'analyze',
      step: '03',
      title: 'Exploratory Analysis',
      toolFocus: 'Python · SQL (Planned)',
      summary:
        'Grouping, filtering, and summarizing distributions to uncover clear, verifiable trends.',
    },
    {
      id: 'visualize',
      step: '04',
      title: 'Visual Storytelling',
      toolFocus: 'Charts · Power BI (Planned)',
      summary:
        'Presenting honest visual summaries without cherry-picking or fabricated metrics.',
    },
  ],
  /**
   * Tool tracks for Python, SQL, Excel, and Power BI.
   * Update `status`, `description`, and `repoUrl` as projects are completed.
   */
  toolTracks: [
    {
      id: 'track-python',
      tool: 'Python',
      title: 'Exploratory Data Analysis Notebook',
      status: 'Actively Learning',
      statusTone: 'active',
      topics: ['Python', 'Data Cleaning', 'EDA'],
      description:
        'Dedicated Python learning track focused on exploratory data analysis scripts and structured notebook exercises.',
      repoUrl: null,
    },
    {
      id: 'track-sql',
      tool: 'SQL',
      title: 'Relational Querying & Reporting',
      status: 'Planned Learning Track',
      statusTone: 'planned',
      topics: ['SQL', 'Joins & Aggregations'],
      description:
        'Upcoming track for practicing SQL analytical queries, joins, aggregations, and database reporting.',
      repoUrl: null,
    },
    {
      id: 'track-excel',
      tool: 'Excel',
      title: 'Spreadsheet Modeling & Pivot Insights',
      status: 'Planned Learning Track',
      statusTone: 'planned',
      topics: ['Excel', 'Pivot Tables', 'Formulas'],
      description:
        'Upcoming track for structured spreadsheet analysis, lookup formulas, and clean summary workbooks.',
      repoUrl: null,
    },
    {
      id: 'track-powerbi',
      tool: 'Power BI',
      title: 'Interactive BI Dashboard Exploration',
      status: 'Planned Learning Track',
      statusTone: 'planned',
      topics: ['Power BI', 'Data Modeling'],
      description:
        'Upcoming track for building interactive Power BI reports and relational data models.',
      repoUrl: null,
    },
  ],
};
