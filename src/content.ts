export const researchRoles = [
  {
    lab: 'Speech and Machine Learning Lab',
    institution: 'Johns Hopkins University · Center for Language & Speech Processing',
    role: 'Research Assistant',
    adviser: 'Berrak Sisman',
    date: 'Oct 2025 – Present',
    href: 'https://www.clsp.jhu.edu/faculty/berrak-sisman/',
    description: 'Test what speech models for depression and PTSD rely on. Showed that a fine-tuned wav2vec 2.0 model fell from 98% to 59% accuracy once test speakers were held out of training (Interspeech 2026). Compared LIWC with three substitutes across two English and three Chinese corpora and led the rebuttal with six new experiments (EMNLP 2026). Measured the reliability of word-aligned prosody with generalizability theory with thresholds and decision rules fixed before looking at outcomes (ICASSP 2027 submission). Tested a released speech depression model with audio edited by text-to-speech and voice conversion (in preparation). Released code for two studies.',
    current: true,
  },
  {
    lab: 'Human Language Analysis Lab',
    institution: 'Vanderbilt University',
    role: 'Research Intern',
    adviser: 'H. Andrew Schwartz',
    date: 'Summer 2026',
    href: 'https://computing.vanderbilt.edu/person/h-andrew-schwartz/',
    description: 'Led, as first author, the development of an open speech model that takes each spoken segment together with its transcript and needs no separate text model at inference; trained on a public corpus of in-person conversations. Evaluated the model on predicting daily PTSD symptom scores from the spoken daily diaries of participants with PTSD symptoms; on development data, combined with a public clinically trained speech model, it was non-inferior to a transcribe-then-embed text pipeline within a pre-specified margin. Pre-specified every primary comparison and recorded a hash of each specification before computing results; registered a single held-out final test with time-stamped records (pending).',
  },
  {
    lab: 'REALM Lab',
    institution: 'Vanderbilt University',
    role: 'Research Assistant',
    adviser: 'Ryan L. Boyd',
    date: 'Oct 2025 – Present',
    href: 'https://computing.vanderbilt.edu/person/ryan-boyd/',
    description: 'Lead, as first and corresponding author, a study of whether attributional styles scored from everyday writing stay stable across writing tasks. Applied AttributioNet to more than 125,000 observations, including paired samples in which the same writers answered different prompts; scores from different prompts were weakly related. Released the analysis code (in preparation).',
    current: true,
  },
  {
    lab: 'Institute for AI Industry Research, Tsinghua University',
    institution: 'Human-Centered Intelligence Program',
    role: 'Research Intern',
    adviser: 'Jiangtao Gong',
    date: 'May – Oct 2025',
    href: 'https://air.tsinghua.edu.cn/en/',
    description: 'Designed and led the psychometric evaluation of a generative AI system that turns music-evoked autobiographical memories into music videos: designed the user study, selected the questionnaires (MEQ-SF, ERQ), ran part of the interviews, analyzed the questionnaire data in R, and co-wrote the paper (CHI 2027 submission, co-second author).',
  },
  {
    lab: 'Johns Hopkins University and Ghent University',
    institution: '',
    role: 'Research Assistant',
    adviser: 'Norma L. Day-Vines and Hilde Depauw',
    date: 'Oct 2024 – Oct 2026',
    href: '',
    description: 'Proposed adding Taiwan to a survey of how mental health providers in the United States and Belgium broach race, ethnicity, and culture with clients; translated the survey into Chinese and recruited Taiwanese providers. Cleaned and merged the Taiwan data, compiled the US and Taiwan sample characteristics, and independently reproduced the cluster and MANOVA results (second author, Journal of Counseling & Development, under review).',
  },
  {
    lab: 'NIH R21 Application',
    institution: 'Johns Hopkins School of Nursing',
    role: '',
    adviser: 'Tamar Rodney',
    adviserLabel: 'PI',
    date: 'Nov 2024 – Dec 2025',
    href: 'https://nursing.jhu.edu/faculty-research/faculty/directory/tamar-rodney/',
    description: 'Initiated the project and co-wrote the application with the PI, synthesizing the literature on linguistic markers of therapeutic change in PTSD and depression for its conceptual framework. Submitted; resubmission in preparation.',
  },
  {
    lab: 'Forensic Psychology and Language Analysis Lab',
    institution: 'Fu Jen Catholic University',
    role: 'Research Assistant',
    adviser: 'Chien Huang',
    date: 'Jun 2022 – Jun 2024',
    href: 'https://researchinfo.fju.edu.tw/professors/3114',
    description: 'Admitted through competitive selection as a sophomore. Ran LIWC analyses of prosocial lying (peer-reviewed poster, 2023) and led the lab\u2019s NSTC-funded study of discriminatory posts.',
  },
];

export const clinical = [
  {
    site: 'Johns Hopkins Child & Adolescent Psychiatry / Pediatric Emergency Department',
    href: 'https://www.hopkinsmedicine.org/psychiatry/specialty-areas/child-adolescent',
    role: 'Clinical Mental Health Counseling Intern · 600-hour internship',
    supervisor: 'Marco Grados, MD, MPH',
    supervisorHref: 'https://profiles.hopkinsmedicine.org/provider/marco-grados/2705363',
    date: 'Aug 2026 – May 2027',
    description: 'Family-Based Crisis Intervention, suicide risk assessment, and safety planning for youth with ADHD, anxiety, depression, and oppositional defiant disorder.',
  },
  {
    site: 'Johns Hopkins AIDS Psychiatry Service, Bartlett Clinic',
    role: 'Practicum Trainee · 100-hour practicum',
    supervisor: 'Nicholas P. Schweizer, EdD, LCPC',
    supervisorHref: 'https://valleyintegrativepsych.com/nicholas-p-schweizer-ed-d-lcpc/',
    date: 'Jan – May 2026',
    description: 'Clinical training with clients living with HIV and co-occurring depression, trauma, or substance use disorders.',
  },
];

export const education = [
  {
    school: 'Johns Hopkins University',
    degree: 'M.S., Clinical Mental Health Counseling',
    gpa: '3.96 / 4.0',
    date: '2024 – 2027 (expected)',
    detail: 'Counseling Merit Scholarship ($25,200) and Counseling Initiative Award ($1,200). Pursuing licensure as a Maryland Licensed Clinical Professional Counselor (LCPC).',
  },
  {
    school: 'University of Colorado Boulder',
    degree: 'M.S., Computer Science',
    gpa: '3.93 / 4.0',
    date: '2024 – 2026',
    detail: 'Introduction to Deep Learning; Regression and Classification; Resampling, Selection and Splines; Trees, SVM and Unsupervised Learning; Computing, Ethics, and Society Foundations.',
  },
  {
    school: 'Fu Jen Catholic University',
    degree: 'B.F.A., Applied Arts',
    gpa: '4.0 / 4.0 · Rank 1 / 62',
    date: '2020 – 2024',
    detail: 'Valedictorian; six Outstanding Academic Awards. 43 credits of psychology coursework, including experimental, abnormal, developmental, and social psychology, personality, psychological assessment, clinical psychology, and family therapy theory.',
  },
];

export const skills = [
  { group: 'Programming', items: ['Python', 'R', 'Git', 'Linux / Slurm'] },
  { group: 'Speech & ML tools', items: ['PyTorch', 'Hugging Face', 'scikit-learn', 'openSMILE', 'LIWC', 'wav2vec 2.0', 'XLS-R', 'Whisper'] },
  { group: 'Measurement', items: ['Generalizability theory', 'Construct validation', 'Multilevel regression', 'Equivalence testing', 'Survey design'] },
  { group: 'Languages', items: ['Mandarin (native)', 'English (fluent)', 'Japanese (JLPT N1)'] },
];

export const honors: { group: string; items: [string, string][] }[] = [
  { group: 'Awards', items: [
    ['2023', 'Undergraduate Research Grant, National Science and Technology Council (Taiwan)'],
    ['2018 – 2019', 'Japan–Taiwan Exchange Association Full Scholarship (JPY 4 million)'],
  ] },
  { group: 'Service', items: [
    ['2026', 'Ad Hoc Reviewer, Journal of Language and Social Psychology; Scientific Reports'],
    ['2025 – 2026', 'Student Mental Health & Wellbeing Committee Chair, Chi Sigma Iota'],
    ['2022 – 2024', 'Student Group Convener, Taiwanese Psychological Association'],
  ] },
  { group: 'Arts', items: [
    ['2024', 'Freak\u2019in Walk, designer and exhibitor, Young Designers\u2019 Exhibition, Taipei'],
    ['2022', 'Finalist, 31st International Times Young Creative Awards'],
  ] },
];

export const peopleLinks: Record<string, string> = {
  'Berrak Sisman': 'https://engineering.jhu.edu/faculty/berrak-sisman/',
  'H. Andrew Schwartz': 'https://haschwartz.com/',
  'Ahmed Hassoon': 'https://malonecenter.jhu.edu/people/ahmed-hassoon/',
  'Ryan L. Boyd': 'https://www.ryanboyd.io/',
  'Zongwei Zhou': 'https://www.zongweiz.com/',
  'Alan Yuille': 'https://www.cs.jhu.edu/~ayuille/',
  'Jiangtao Gong': 'https://air.tsinghua.edu.cn/en/info/1046/1477.htm',
  'Jodi Miller': 'https://wellcheq.com/about-us',
  'Tamar Rodney': 'https://nursing.jhu.edu/faculty-research/faculty/directory/tamar-rodney/',
  'Chien Huang': 'https://researchinfo.fju.edu.tw/professors/3114',
  'Vasudha Varadarajan': 'https://www.lti.cs.cmu.edu/people/staff/varadarajan-vasudha.html',
  'Allison Lahnala': 'https://www.eng.mcmaster.ca/cas/faculty/allison-lahnala/',
};

export const news: { date: string; tag?: string; text: string; href?: string }[] = [
  { date: 'Oct 2026', tag: 'Paper', text: 'Integrative review of scam-based human trafficking published in Trauma, Violence, & Abuse.', href: 'https://doi.org/10.1177/15248380261487139' },
  { date: 'Oct 2026', tag: 'Paper', text: 'EMNLP 2026 main conference paper on the interpretive and predictive roles of LIWC is out in the ACL Anthology.', href: 'https://aclanthology.org/2026.emnlp-main.1535/' },
  { date: 'Oct 2026', tag: 'Preprint', text: 'Word-aligned prosody reflects speaker differences more than depression or PTSD severity (under review at ICASSP 2027).', href: 'https://arxiv.org/abs/2610.15181' },
  { date: 'Aug 2026', tag: 'Clinical', text: 'Started a 600-hour clinical internship at Johns Hopkins Child & Adolescent Psychiatry.' },
  { date: 'Jun 2026', tag: 'Research', text: 'Started a summer research internship with H. Andrew Schwartz in the Human Language Analysis Lab at Vanderbilt.' },
  { date: 'Apr 2026', tag: 'Preprint', text: 'Preprint of our Interspeech 2026 paper on speaker leakage in speech-based depression detection.', href: 'https://arxiv.org/abs/2604.14354' },
];
