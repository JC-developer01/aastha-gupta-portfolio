// All site copy lives here. Source: Tab 3 of Aastha's CV, plus her two reports.

export const contact = {
  email: 'aasthagupta7040@gmail.com',
  // The CV tabs list two different LinkedIn URLs. This is the one from Tab 3.
  linkedin: 'https://www.linkedin.com/in/aasthagupta30',
};

// Hero weights, widest (bottom of the stack) first.
export const weights = [
  { mark: '1 of 5,500+', text: 'Millennium Fellows' },
  { mark: '95.4%', text: 'Class XII, Commerce' },
  { mark: '3.47 / 4', text: 'CGPA, B.Com at Christ' },
  { mark: 'Top 3 of 300', text: 'Best Manager, Prarambh' },
  { mark: '2 years', text: 'Basketball captain' },
];

export const reports = [
  {
    slug: 'dmart-vs-trent',
    a: { name: 'DMart', color: '#48c493' },
    b: { name: 'Trent', color: '#e579ab' },
    question: 'Sell more for less, or differently for more?',
    finding:
      'Trent earns the stronger return today, by less than the headline operating numbers suggest.',
    inside: 'Includes a five-year scenario simulator.',
    measures: [
      { label: 'ROCE', a: 15.5, b: 21.9, at: '15.5%', bt: '21.9%' },
      { label: 'EBIT margin', a: 6.45, b: 11.8, at: '6.45%', bt: '11.8%' },
      { label: 'Sales per sq ft', a: 35450, b: 12630, at: '₹35,450', bt: '₹12,630' },
    ],
  },
  {
    slug: 'titan-vs-kalyan',
    a: { name: 'Titan', color: '#4cc3cc' },
    b: { name: 'Kalyan', color: '#f27099' },
    question: 'India is buying less gold and paying more for it',
    finding: 'Titan is the stronger earner. Kalyan is the faster mover.',
    inside: 'Includes a balance scale and a ten-year profit simulator.',
    measures: [
      { label: 'EBIT margin', a: 10.7, b: 5.8, at: '10.7%', bt: '5.8%' },
      { label: 'Sales growth', a: 34, b: 43, at: '34%', bt: '43%' },
      { label: 'ROCE', a: 20.3, b: 20.7, at: '20.3%', bt: '20.7%' },
    ],
  },
];

export const hallmarks = [
  { mark: '95.4%', shape: 'octagon', title: 'Class XII, Commerce', text: 'AISSCE, St. Xavier’s High School, Gurugram' },
  { mark: '100', shape: 'circle', title: 'Perfect score', text: 'Computer Applications, CBSE Class X boards' },
  { mark: '3 yrs', shape: 'shield', title: 'Scholar Badge', text: 'For consistently scoring above 90%' },
  { mark: 'Top 3', shape: 'lozenge', title: 'Best Manager', text: 'From 300 at the Prarambh Management Fest' },
  { mark: 'MUN', shape: 'shield', title: 'Special Mention', text: 'UN Human Rights Council, intra-school Model UN' },
  { mark: '1st', shape: 'octagon', title: 'Video making', text: 'Inter-school competition, D.A.V. School, Gurugram' },
];

export const journey = [
  {
    years: '2014–2017', place: 'Johannesburg', school: 'Crawford Preparatory School, Lonehill',
    entries: ['Philosophy Club member', 'Trained in ballet', 'Performed in school drama productions'],
  },
  {
    years: '2018–2025', place: 'Gurugram', school: 'St. Xavier’s High School',
    entries: ['95.4% in Class XII, Commerce', 'Captained the girls’ basketball team', 'Organised drives for food, clothing and books'],
  },
  {
    years: '2025–2028', place: 'Bengaluru', school: 'Christ (Deemed to be) University, Yeshwanthpur',
    entries: ['Bachelor of Commerce, CGPA 3.47', 'First Class in every semester so far', 'Campus Director, Millennium Fellowship'],
  },
];

export const roles = [
  { role: 'Finance Committee', org: 'Entrepreneurship Cell, Christ University' },
  { role: 'One on One Peer Trainer', org: 'Centre for Academic and Professional Support' },
  { role: 'Logistics volunteer', org: 'Department of Physical Education, across 10+ games and events' },
  { role: 'Research volunteer', org: 'Kairos, building research-backed debate topics' },
  { role: 'Member', org: 'Girl Up Sparks, Girl Up – United Nations Foundation' },
  { role: 'Volunteer', org: 'Christies for Climate Action' },
];

export const competitions = [
  { name: 'Telesto', where: 'Christ, Bannerghatta', text: 'Competed in the Best Managing Team event: case studies, business strategy and public speaking rounds.' },
  { name: 'Venture Vault', where: 'Christ, Central Campus', text: 'Case study competition built on structured, data-driven recommendations.' },
  { name: 'The Power Play, Arcathon 2.0', where: 'Christ, Yeshwanthpur', text: 'A strategy simulation of negotiation, coalition-building and decisions under uncertainty.' },
];

export const sports = [
  { sport: 'Basketball', text: 'Captain for two years: 6 competitions, 15+ matches. District bronze medallist and intra-branch MVP.' },
  { sport: 'Swimming', text: 'First in the 25m and 50m inter-house races, two years running.' },
  { sport: 'Karate', text: '4th Kyu, Green Stripe 2 Belt in Kuniba Kai.' },
  { sport: 'Football', text: 'First place, inter-house tournament.' },
];

export const certifications = [
  { name: 'Risk Job Simulation', by: 'Goldman Sachs, on Forage', text: 'Risk identification, market exposure analysis and hedging recommendations.' },
  { name: 'Financial Markets', by: 'Yale University, on Coursera', text: 'Banking, securities, insurance, portfolio management and behavioural finance.' },
];

export const skills = [
  { group: 'Finance', items: 'Financial statement analysis, business analysis, financial markets, risk management' },
  { group: 'Tools', items: 'Excel, Power BI, Tally, PowerPoint, Word, Google Workspace, Canva' },
  { group: 'Languages', items: 'English (fluent), Hindi (native)' },
  { group: 'Interests', items: 'Investment banking, financial markets, entrepreneurship, case studies' },
];
