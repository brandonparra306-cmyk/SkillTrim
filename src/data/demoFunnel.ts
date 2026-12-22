import type { SavedAnalysisRecord } from '../types/analysis';

function daysAgoIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export function createDemoFunnelRecords(): SavedAnalysisRecord[] {
  return [
    {
      id: 'demo-northstar-swe-intern',
      createdAt: daysAgoIso(18),
      statusUpdatedAt: daysAgoIso(2),
      isDemo: true,
      applicationStatus: 'offer',
      jobDescription:
        'Northstar Cloud — Software Engineering Intern (Summer)\nRequired: TypeScript, React, REST APIs, Git, SQL.\nNice to have: Docker, automated testing.\nEligibility: Pursuing B.S. in Computer Science or related field.',
      resumeText:
        'Skills: TypeScript, React, Node.js, PostgreSQL, Git, HTML, CSS.\nProjects: Built a course planner web app using React and TypeScript backed by a PostgreSQL database and REST API endpoints managed with Git.\nExperience: Teaching Assistant for Data Structures.',
      result: {
        role_title: 'Software Engineering Intern',
        company_name: 'Northstar Cloud',
        verdict: 'Apply',
        verdict_explanation:
          'All five required technical skills appear directly in your coursework and project experience.',
        required_supported_count: 5,
        required_total_count: 5,
        eligibility_checklist: [
          {
            category: 'Education',
            requirement: 'Pursuing B.S. in Computer Science or related field',
            status: 'Check this',
          },
        ],
        keep: [
          {
            skill: 'TypeScript',
            evidence_quote: 'Built a course planner web app using React and TypeScript',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'React',
            evidence_quote: 'Built a course planner web app using React and TypeScript',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'REST APIs',
            evidence_quote: 'backed by a PostgreSQL database and REST API endpoints',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'Git',
            evidence_quote: 'REST API endpoints managed with Git',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
        ],
        add_from_resume: [
          {
            skill: 'SQL',
            evidence_quote: 'backed by a PostgreSQL database',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
        ],
        trim: [
          {
            skill: 'HTML',
            reason: 'Basic markup is implied by React project experience for this role.',
          },
        ],
        missing_gaps: [
          {
            skill: 'Docker',
            priority: 'nice-to-have',
            jd_context: 'Listed under preferred container tooling experience.',
          },
        ],
        experience_questions: [
          {
            id: 'demo-q-docker',
            skill: 'Docker',
            priority: 'nice-to-have',
            question: 'Have you used Docker in any class lab, hackathon, or side project?',
            context_hint: 'Nice-to-have tooling mentioned in the posting.',
            if_yes_recommendation: 'Add Docker to your Skills list only if you can explain containers and images.',
            if_little_recommendation: 'Keep Docker under Optional / Exposure or leave it off your main Skills list.',
          },
        ],
      },
      answers: {},
      eligibilityChecked: { 0: true },
    },
    {
      id: 'demo-harbor-data-intern',
      createdAt: daysAgoIso(12),
      statusUpdatedAt: daysAgoIso(3),
      isDemo: true,
      applicationStatus: 'interview',
      jobDescription:
        'Harbor Health Analytics — Data Engineering Intern\nRequired: Python, SQL, Pandas, ETL pipelines.\nNice to have: Apache Airflow, AWS.\nEligibility: Returning to university for at least one term after the internship.',
      resumeText:
        'Skills: Python, SQL, PostgreSQL, Excel, Tableau.\nProjects: Cleaned campus transit CSV datasets with Python and Pandas scripts and queried results in SQL.',
      result: {
        role_title: 'Data Engineering Intern',
        company_name: 'Harbor Health Analytics',
        verdict: 'Apply',
        verdict_explanation:
          'Three of four required skills are clearly supported by your resume projects.',
        required_supported_count: 3,
        required_total_count: 4,
        eligibility_checklist: [
          {
            category: 'Enrollment',
            requirement: 'Returning to school for at least one term after summer',
            status: 'Check this',
          },
        ],
        keep: [
          {
            skill: 'Python',
            evidence_quote: 'Cleaned campus transit CSV datasets with Python and Pandas scripts',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'SQL',
            evidence_quote: 'queried results in SQL',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
        ],
        add_from_resume: [
          {
            skill: 'Pandas',
            evidence_quote: 'with Python and Pandas scripts',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
        ],
        trim: [
          {
            skill: 'Tableau',
            reason: 'Focuses on BI dashboards rather than pipeline engineering.',
          },
        ],
        missing_gaps: [
          {
            skill: 'ETL pipelines',
            priority: 'required',
            jd_context: 'Core responsibility involves maintaining nightly ingestion jobs.',
          },
        ],
        experience_questions: [
          {
            id: 'demo-q-etl',
            skill: 'ETL pipelines',
            priority: 'required',
            question: 'Have you built a recurring script or workflow that extracts, transforms, and loads data?',
            context_hint: 'Required skill from your coursework or project work.',
            if_yes_recommendation: 'Add ETL pipelines if you have built an end-to-end automated data load.',
            if_little_recommendation: 'Leave it off your primary Skills line until you complete a full pipeline project.',
          },
        ],
      },
      answers: {},
      eligibilityChecked: { 0: true },
    },
    {
      id: 'demo-kestrel-frontend-intern',
      createdAt: daysAgoIso(9),
      statusUpdatedAt: daysAgoIso(6),
      isDemo: true,
      applicationStatus: 'applied',
      jobDescription:
        'Kestrel Design Systems — Frontend Engineering Intern\nRequired: JavaScript, React, CSS, Accessibility (WCAG), Unit Testing.\nEligibility: Remote within the US.',
      resumeText:
        'Skills: JavaScript, React, CSS, Tailwind, Git.\nProjects: Built a responsive study-group scheduler in React with CSS grid layouts.',
      result: {
        role_title: 'Frontend Engineering Intern',
        company_name: 'Kestrel Design Systems',
        verdict: 'Stretch',
        verdict_explanation:
          'You cover core JavaScript, React, and CSS requirements, while testing and accessibility are not shown yet.',
        required_supported_count: 3,
        required_total_count: 5,
        eligibility_checklist: [
          {
            category: 'Location',
            requirement: 'Remote eligibility within the United States',
            status: 'Check this',
          },
        ],
        keep: [
          {
            skill: 'JavaScript',
            evidence_quote: 'Skills: JavaScript, React, CSS',
            section_found: 'Skills',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'React',
            evidence_quote: 'Built a responsive study-group scheduler in React',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'CSS',
            evidence_quote: 'in React with CSS grid layouts',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
        ],
        add_from_resume: [],
        trim: [],
        missing_gaps: [
          {
            skill: 'Accessibility (WCAG)',
            priority: 'required',
            jd_context: 'Design systems team expects semantic HTML and keyboard-accessible components.',
          },
          {
            skill: 'Unit Testing',
            priority: 'required',
            jd_context: 'Posting mentions component test coverage.',
          },
        ],
        experience_questions: [
          {
            id: 'demo-q-a11y',
            skill: 'Accessibility (WCAG)',
            priority: 'required',
            question: 'Have you audited keyboard navigation, contrast, or ARIA roles in a web project?',
            context_hint: 'Required by the design systems team.',
            if_yes_recommendation: 'Add Web Accessibility only if you directly implemented and tested it.',
            if_little_recommendation: 'Keep it off your main Skills list and study WCAG fundamentals before interviewing.',
          },
        ],
      },
      answers: {},
      eligibilityChecked: {},
    },
    {
      id: 'demo-redwood-mobile-intern',
      createdAt: daysAgoIso(4),
      statusUpdatedAt: daysAgoIso(4),
      isDemo: true,
      applicationStatus: 'not_applied',
      jobDescription:
        'Redwood Transit — Product Analytics Intern\nRequired: SQL, Python, A/B Testing, Data Visualization.\nEligibility: Junior or Senior standing preferred.',
      resumeText:
        'Skills: Python, SQL, Tableau, Excel.\nProjects: Visualized campus bus wait times in Tableau from SQL queries.',
      result: {
        role_title: 'Product Analytics Intern',
        company_name: 'Redwood Transit',
        verdict: 'Apply',
        verdict_explanation:
          'Strong alignment across SQL, Python, and data visualization with one experimentation gap to check.',
        required_supported_count: 3,
        required_total_count: 4,
        eligibility_checklist: [
          {
            category: 'Class Standing',
            requirement: 'Junior or Senior standing preferred',
            status: 'Check this',
          },
        ],
        keep: [
          {
            skill: 'SQL',
            evidence_quote: 'Visualized campus bus wait times in Tableau from SQL queries',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'Python',
            evidence_quote: 'Skills: Python, SQL, Tableau',
            section_found: 'Skills',
            priority: 'required',
            quote_verified: true,
          },
          {
            skill: 'Data Visualization',
            evidence_quote: 'Visualized campus bus wait times in Tableau',
            section_found: 'Projects',
            priority: 'required',
            quote_verified: true,
          },
        ],
        add_from_resume: [],
        trim: [],
        missing_gaps: [
          {
            skill: 'A/B Testing',
            priority: 'required',
            jd_context: 'Used to evaluate rider feature changes.',
          },
        ],
        experience_questions: [
          {
            id: 'demo-q-ab',
            skill: 'A/B Testing',
            priority: 'required',
            question: 'Have you run hypothesis tests or controlled experiments in a statistics course?',
            context_hint: 'Coursework often counts as foundational exposure.',
            if_yes_recommendation: 'Add Statistical Testing only if you executed and interpreted an experiment.',
            if_little_recommendation: 'Leave A/B Testing off your Skills list for now.',
          },
        ],
      },
      answers: {},
      eligibilityChecked: {},
    },
    {
      id: 'demo-cobalt-systems-intern',
      createdAt: daysAgoIso(22),
      statusUpdatedAt: daysAgoIso(8),
      isDemo: true,
      applicationStatus: 'rejected',
      jobDescription:
        'Cobalt Embedded — Firmware Engineering Intern\nRequired: C, C++, RTOS, Oscilloscopes, SPI/I2C.\nEligibility: On-site in Austin, TX.',
      resumeText:
        'Skills: Python, TypeScript, React, SQL, C.\nCoursework: Systems Programming in C.',
      result: {
        role_title: 'Firmware Engineering Intern',
        company_name: 'Cobalt Embedded',
        verdict: 'Skip',
        verdict_explanation:
          'Only C coursework overlaps with the five required hardware and embedded skills.',
        required_supported_count: 1,
        required_total_count: 5,
        eligibility_checklist: [
          {
            category: 'Location',
            requirement: 'On-site availability in Austin, TX',
            status: 'Check this',
          },
        ],
        keep: [
          {
            skill: 'C',
            evidence_quote: 'Coursework: Systems Programming in C.',
            section_found: 'Coursework',
            priority: 'required',
            quote_verified: true,
          },
        ],
        add_from_resume: [],
        trim: [
          {
            skill: 'React',
            reason: 'Frontend web tooling is unrelated to embedded firmware.',
          },
          {
            skill: 'SQL',
            reason: 'Database querying is not used in this firmware posting.',
          },
        ],
        missing_gaps: [
          {
            skill: 'C++',
            priority: 'required',
            jd_context: 'Listed as primary embedded language alongside C.',
          },
          {
            skill: 'RTOS',
            priority: 'required',
            jd_context: 'Real-time operating system scheduling experience required.',
          },
          {
            skill: 'Oscilloscopes',
            priority: 'required',
            jd_context: 'Hands-on hardware debugging on lab benches.',
          },
          {
            skill: 'SPI/I2C',
            priority: 'required',
            jd_context: 'Serial communication protocols for microcontroller sensors.',
          },
        ],
        experience_questions: [],
      },
      answers: {},
      eligibilityChecked: {},
    },
  ];
}
