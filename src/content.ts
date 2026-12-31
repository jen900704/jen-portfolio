export const researchRoles = [
  {
    lab: 'Speech and Machine Learning Lab',
    institution: 'Johns Hopkins University · Center for Language and Speech Processing',
    role: 'Research Assistant',
    adviser: 'Berrak Sisman',
    date: 'Oct 2025 – Present',
    href: 'https://www.clsp.jhu.edu/faculty/berrak-sisman/',
    description: 'Tested a fine-tuned wav2vec 2.0 depression model on speakers held out of training: its accuracy fell from 98% to 59% (Interspeech 2026). Compared LIWC with shuffled, PCA-rotated, and random substitutes across two English and three Chinese corpora and found limited evidence that it improves depression classification; led the rebuttal with six new experiments (EMNLP 2026 Main Conference). Measured the reliability of word-aligned pitch and energy with generalizability theory, using thresholds and decision rules fixed in advance: word-level reliability was low, and speaker-level values correlated only weakly with depression and PTSD severity (ICASSP 2027 submission). Edited the input audio of a released speech depression model described as voice-only, using text-to-speech and voice conversion; the model followed the words more than the voice (in preparation).',
    current: true,
  },
  {
    lab: 'Human Language Analysis Lab',
    institution: 'Vanderbilt University',
    role: 'Research Intern',
    adviser: 'H. Andrew Schwartz',
    date: 'Jun 2026 – Present',
    href: 'https://computing.vanderbilt.edu/person/h-andrew-schwartz/',
    description: 'Led the development of WavText (first author), an open speech model trained only on public conversational speech that takes each speech segment with its transcript and needs no separate text model at inference. Evaluated WavText on predicting daily PTSD symptom scores from spoken daily diaries. It performed on par with a model of the same size trained on private clinical interviews, but drew its predictions mainly from the words. Hashed every pre-specified primary comparison before computing results, registered a single held-out final test with time-stamped records, and ran it once on 67 participants (1,361 diary days).',
    current: true,
  },
  {
    lab: 'REALM Lab',
    institution: 'Vanderbilt University',
    role: 'Research Assistant',
    adviser: 'Ryan L. Boyd',
    date: 'Oct 2025 – Present',
    href: 'https://computing.vanderbilt.edu/person/ryan-boyd/',
    description: 'Lead a study of whether attributional style scores from everyday writing stay stable across writing tasks (first and corresponding author). Scored more than 125,000 observations with AttributioNet; in paired samples, the same writers\u2019 scores from different prompts were only weakly related.',
    current: true,
  },
  {
    lab: 'Institute for AI Industry Research, Tsinghua University',
    institution: 'Human-Centered Intelligence Program',
    role: 'Research Intern',
    adviser: 'Jiangtao Gong',
    date: 'May – Oct 2025',
    href: 'https://air.tsinghua.edu.cn/en/',
    description: 'Led the psychometric evaluation of a generative AI system that turns music-evoked autobiographical memories into music videos. Selected and adapted the questionnaires (MEQ-SF, ERQ), co-designed the study procedure, ran part of the interviews, and analyzed the questionnaire data in R. Co-wrote the paper (accepted at CHI 2027, co-second author).',
  },
  {
    lab: 'Johns Hopkins University and Ghent University',
    institution: '',
    role: 'Research Assistant',
    adviser: 'Norma L. Day-Vines and Hilde Depauw',
    date: 'Oct 2024 – Oct 2026',
    href: '',
    description: 'Proposed extending to Taiwan a survey of how mental health providers in the United States and Belgium broach race, ethnicity, and culture with clients; translated the survey into Chinese and recruited Taiwanese providers. Cleaned and merged the Taiwan data, compiled the US and Taiwan sample characteristics, and independently reproduced the cluster and MANOVA results (second author, Journal of Counseling & Development, under review).',
  },
  {
    lab: 'Forensic Psychology and Language Analysis Lab',
    institution: 'Fu Jen Catholic University',
    role: 'Research Assistant',
    adviser: 'Chien Huang',
    date: 'Jun 2022 – Jun 2024',
    href: 'https://researchinfo.fju.edu.tw/professors/3114',
    description: 'Designed and ran an NSTC-funded study of discriminatory posts and was first author of the final report. Co-designed a prosocial lying experiment after reviewing the literature on motives for such lies, helped recruit participants, and co-wrote the peer-reviewed poster.',
  },
];

export const clinical = [
  {
    site: 'Johns Hopkins Child & Adolescent Psychiatry, Pediatric Emergency Department and Inpatient Unit',
    href: 'https://www.hopkinsmedicine.org/psychiatry/specialty-areas/child-adolescent',
    role: 'Clinical Mental Health Counseling Intern · 600+ hours, in progress',
    supervisor: 'Marco Grados, MD, MPH',
    supervisorHref: 'https://profiles.hopkinsmedicine.org/provider/marco-grados/2705363',
    date: 'Aug 2026 – May 2027',
    description: 'Family-Based Crisis Intervention, suicide risk assessment, and safety planning for youth with ADHD, anxiety, depression, and oppositional defiant disorder.',
    photo: {
      src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Johns_Hopkins_Hospital%2C_No._1_for_21_Years_in_a_row_-_panoramio.jpg/1280px-Johns_Hopkins_Hospital%2C_No._1_for_21_Years_in_a_row_-_panoramio.jpg',
      alt: 'Brick buildings and the domed tower of the Johns Hopkins Hospital behind its entrance gate on a sunny day',
      caption: 'The Johns Hopkins Hospital, Baltimore.',
      author: 'Art Anderson',
      license: 'CC BY-SA 3.0',
      credit: 'https://commons.wikimedia.org/wiki/File:Johns_Hopkins_Hospital,_No._1_for_21_Years_in_a_row_-_panoramio.jpg',
    },
  },
  {
    site: 'Johns Hopkins AIDS Psychiatry Service, Bartlett Clinic',
    role: 'Practicum Trainee · 100+ hours',
    supervisor: 'Nicholas P. Schweizer, EdD, LCPC',
    supervisorHref: 'https://valleyintegrativepsych.com/nicholas-p-schweizer-ed-d-lcpc/',
    date: 'Jan – May 2026',
    description: 'Clinical training with clients living with HIV and co-occurring depression, trauma, or substance use disorders.',
    photo: {
      src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Sky_Bridges_at_Johns_Hopkins_Hospital_-_panoramio.jpg/1280px-Sky_Bridges_at_Johns_Hopkins_Hospital_-_panoramio.jpg',
      alt: 'Sky bridges connecting brick buildings over a street on the Johns Hopkins medical campus',
      caption: 'The Johns Hopkins medical campus, Baltimore.',
      author: 'Art Anderson',
      license: 'CC BY-SA 3.0',
      credit: 'https://commons.wikimedia.org/wiki/File:Sky_Bridges_at_Johns_Hopkins_Hospital_-_panoramio.jpg',
    },
  },
];

export const education = [
  {
    school: 'Johns Hopkins University',
    degree: 'M.S., Clinical Mental Health Counseling',
    gpa: '3.96 / 4.0',
    date: 'Aug 2024 – May 2027 (expected)',
    detail: 'Counseling Merit Scholarship ($25,200) and Counseling Initiative Award ($1,200). Pursuing licensure as a Maryland Licensed Clinical Professional Counselor (LCPC).',
  },
  {
    school: 'University of Colorado Boulder',
    degree: 'M.S., Computer Science',
    gpa: '3.93 / 4.0',
    date: 'Aug 2024 – May 2026',
    detail: 'Relevant coursework: Deep Learning for Natural Language Processing; Regression and Classification; Resampling, Selection and Splines; Trees, SVM and Unsupervised Learning; Computing, Ethics, and Society Foundations.',
  },
  {
    school: 'Fu Jen Catholic University',
    degree: 'B.F.A., Applied Arts',
    gpa: '4.0 / 4.0 · Rank 1 / 62',
    date: 'Sep 2020 – Jun 2024',
    detail: 'Valedictorian; six Outstanding Academic Awards. 43 credits of psychology coursework, including experimental, abnormal, developmental, and social psychology, personality, psychological assessment, clinical psychology, and family therapy theory.',
  },
];

export const skills = [
  { group: 'Programming', items: ['Python', 'R', 'TypeScript / JavaScript', 'Flask', 'Git', 'Linux / Slurm'] },
  { group: 'Speech & ML tools', items: ['PyTorch', 'Hugging Face', 'scikit-learn', 'openSMILE', 'Praat', 'LIWC', 'wav2vec 2.0', 'XLS-R', 'Whisper', 'Text-to-speech and voice conversion (XTTS-v2, F5-TTS, kNN-VC, Seed-VC)'] },
  { group: 'Measurement', items: ['Generalizability theory', 'Construct validation', 'Multilevel regression', 'Equivalence testing', 'Survey design'] },
  { group: 'Clinical', items: ['Depression assessment', 'Suicide risk assessment', 'Motivational interviewing', 'Cognitive behavioral therapy', 'Solution-focused brief therapy', 'Narrative therapy'] },
  { group: 'Languages', items: ['Mandarin (native)', 'Taiwanese Hokkien (native)', 'English (fluent)', 'Japanese (JLPT N1, highest level)'] },
];

export const honors: { group: string; items: [string, string][] }[] = [
  { group: 'Awards', items: [
    ['2023', 'Undergraduate Research Grant, National Science and Technology Council (Taiwan)'],
    ['2018 – 2019', 'Japan–Taiwan Exchange Association Full Scholarship (JPY 4 million)'],
  ] },
  { group: 'Service', items: [
    ['2026', 'Ad Hoc Reviewer, Journal of Language and Social Psychology; Scientific Reports'],
    ['Oct 2022 – Oct 2024', 'Student Group Convener, Taiwanese Psychological Association'],
    ['May 2025 – May 2026', 'Student Mental Health & Wellbeing Committee Chair, Chi Sigma Iota'],
    ['Nov 2024 – Dec 2025', 'Grant Proposal Contribution, NIH R21 application, Johns Hopkins School of Nursing. PI: Tamar Rodney. Initiated and led the writing of the submitted application.'],
  ] },
  { group: 'Arts', items: [
    ['May 2024', 'Freak\u2019in Walk, designer and exhibitor, Young Designers\u2019 Exhibition, Taipei'],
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
  { date: 'Dec 2026', tag: 'Paper', text: 'Paper on externalizing music-evoked autobiographical memories with generative AI accepted at CHI 2027 (co-second author).' },
  { date: 'Oct 2026', tag: 'Paper', text: 'Integrative review of scam-based human trafficking published in Trauma, Violence, & Abuse.', href: 'https://doi.org/10.1177/15248380261487139' },
  { date: 'Oct 2026', tag: 'Paper', text: 'EMNLP 2026 Main Conference paper on the interpretive and predictive roles of LIWC is out in the ACL Anthology.', href: 'https://aclanthology.org/2026.emnlp-main.1535/' },
  { date: 'Oct 2026', tag: 'Preprint', text: 'Word-aligned prosody reflects speaker differences more than depression or PTSD severity (under review at ICASSP 2027).', href: 'https://arxiv.org/abs/2610.15181' },
  { date: 'Aug 2026', tag: 'Clinical', text: 'Started a clinical internship (600+ hours) at Johns Hopkins Child & Adolescent Psychiatry.' },
  { date: 'Jun 2026', tag: 'Research', text: 'Started a research internship with H. Andrew Schwartz in the Human Language Analysis Lab at Vanderbilt.' },
  { date: 'Apr 2026', tag: 'Preprint', text: 'Preprint of our Interspeech 2026 paper on speaker leakage in speech-based depression detection.', href: 'https://arxiv.org/abs/2604.14354' },
];
