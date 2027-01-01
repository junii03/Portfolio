// Case-study pages (/projects/<slug>/). Rendered as static HTML by
// vite-plugins/seo.js. Facts come from the résumé and the project repositories —
// add real challenges, decisions and results here to make each page richer.
//
// Shape:
//   highlights  — big-number callouts under the hero
//   diagram     — { type: 'flow' | 'tiles', title, items: [{ label, sub? }] }
//   sections    — { heading, paragraphs?, bullets?: [{ title, text }] }
//   image       — optional wide screenshot (+ imageSize)

export const caseStudies = [
    {
        slug: 'scorehub',
        name: 'ScoreHub',
        headline: 'Leading the React Native app behind a free football prediction game',
        title: 'ScoreHub Case Study: React Native & Next.js',
        description:
            'How I lead the ScoreHub mobile app in React Native and build its Next.js website: football predictions, live scores, leaderboards and groups in ten languages.',
        kind: 'Football prediction game · web, iOS and Android',
        status: 'Live on web, iOS and Android',
        role: 'Lead mobile developer · web developer',
        period: 'Jan 2026 – Present',
        stack: ['React Native', 'Next.js', 'React', 'TypeScript', 'GraphQL (Apollo)', 'Socket.IO', 'Redux Toolkit', 'Reanimated', 'Skia', 'Firebase', 'RevenueCat', 'Tailwind CSS'],
        keywords: ['React Native lead', 'football prediction app', 'live scores', 'GraphQL', 'Socket.IO', 'Next.js', 'localization'],
        links: [
            { label: 'Visit the website', href: 'https://scorehubapp.com/' },
            { label: 'App Store', href: 'https://apps.apple.com/app/id6754560432' },
            { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.scorehub' },
        ],
        highlights: [
            { value: '50K+', label: 'Players, as published on the ScoreHub website' },
            { value: '45+', label: 'Football leagues covered' },
            { value: '10', label: 'App languages, including Arabic' },
        ],
        diagram: {
            type: 'flow',
            title: 'How a prediction plays out',
            items: [
                { label: 'Predict', sub: 'Up to five calls on one match' },
                { label: 'Follow', sub: 'Live scores and events over sockets' },
                { label: 'Settle', sub: 'Fixed points, with a bonus for a perfect stack' },
                { label: 'Climb', sub: 'Weekly, monthly and seasonal leaderboards' },
            ],
        },
        sections: [
            {
                heading: 'Overview',
                paragraphs: [
                    'ScoreHub is a free football prediction game. Players call what will happen in a match, earn points when they are right, and climb leaderboards against friends and fans around the world. There is no betting and no money at stake.',
                    'I have led the mobile app since January 2026. It reached the App Store that May. In June I started building the website too.',
                ],
            },
            {
                heading: 'What I work on',
                bullets: [
                    {
                        title: 'Predictions and live scores',
                        text: 'The flow for building a stack of predictions, and the match screens that follow it with scores, events, line-ups and statistics updating live over sockets.',
                    },
                    {
                        title: 'Leaderboards, groups and rewards',
                        text: 'Global and league rankings, private groups for friends and communities, and the tokens and badges players earn along the way.',
                    },
                    {
                        title: 'Ten languages',
                        text: 'English, Spanish, Portuguese, French, German, Italian, Turkish, Croatian, Bulgarian and Arabic, which also reads right to left.',
                    },
                    {
                        title: 'Releases and upkeep',
                        text: 'Store releases on both platforms, onboarding, notifications, in-app purchases and a dark theme, while keeping the app on current React Native versions.',
                    },
                ],
            },
            {
                heading: 'On the web',
                paragraphs: [
                    'The website is a Next.js app that shares its GraphQL API, live updates and sign-in with the mobile app. I build features on both, so a player finds the same game wherever they open it.',
                ],
            },
        ],
    },
    {
        slug: 'oner-education',
        name: 'Oner Education',
        headline: 'Modernizing a global student-placement app — and adding AI to it',
        title: 'Oner Education Case Study: Flutter Modernization + AI',
        description:
            'How I modernized the Oner Education Flutter app (60+ countries) and built an AI interview grader with Whisper + GPT-4o and a RAG recommendation chatbot.',
        kind: 'Student placement platform',
        status: 'Live on Google Play',
        company: 'Astute Technologies',
        role: 'Flutter developer · sole developer of the AI features',
        period: 'Oct 2024 – Present',
        stack: ['Flutter', 'Dart', 'Firebase Cloud Functions', 'Firestore', 'OpenAI GPT-4o', 'Whisper STT', 'RAG'],
        keywords: ['Flutter modernization', 'Flutter upgrade', 'GPT-4o', 'Whisper', 'RAG chatbot', 'Firebase Cloud Functions'],
        links: [
            { label: 'View on Google Play', href: 'https://play.google.com/store/apps/details?id=com.oner.education' },
        ],
        highlights: [
            { value: '60+', label: 'Countries served' },
            { value: '3', label: 'Interview types: job, scholarship, IELTS' },
            { value: '2', label: 'AI features, built solo' },
        ],
        diagram: {
            type: 'flow',
            title: 'The AI interview pipeline',
            items: [
                { label: 'Record', sub: 'Job · scholarship · IELTS interview audio' },
                { label: 'Transcribe', sub: 'Whisper STT' },
                { label: 'Grade', sub: 'GPT-4o — scores, summaries, improvement suggestions' },
                { label: 'Report', sub: 'Structured report for the user' },
            ],
        },
        sections: [
            {
                heading: 'Overview',
                paragraphs: [
                    'Oner Education is a global student-placement platform, live on the Play Store and used across 60+ countries. I inherited its Flutter codebase after it had fallen severely behind current Flutter and Dart releases.',
                ],
            },
            {
                heading: 'The challenge',
                paragraphs: [
                    'An outdated framework version put Play Store compliance and long-term maintainability at risk, and it blocked building new features on a modern foundation.',
                ],
            },
            {
                heading: 'What I built',
                bullets: [
                    {
                        title: 'Full Flutter modernization',
                        text: 'Upgraded the app from a severely outdated version to the latest Flutter/Dart, resolved every breaking deprecation across the entire app, and restored full platform compatibility.',
                    },
                    {
                        title: 'AI interview assessment',
                        text: 'For job, scholarship and IELTS interviews: the app records the user’s audio, transcribes it with Whisper STT, grades the answers with GPT-4o (scores, summaries and improvement suggestions) and generates a structured report. The pipeline runs on Firebase Cloud Functions and Flutter, and I was the sole developer.',
                    },
                    {
                        title: 'RAG recommendation chatbot',
                        text: 'Firestore-grounded retrieval through Cloud Functions that matches each user to programs based on their academic profile.',
                    },
                ],
            },
            {
                heading: 'Outcome',
                paragraphs: [
                    'The platform is back on a current, Play Store-compliant Flutter foundation that is easier to maintain, and students now get AI interview practice and personalised program suggestions inside the app.',
                ],
            },
        ],
    },
    {
        slug: 'leklok-backend',
        name: 'Leklok Backend v2',
        headline: 'Rebuilding an audio-first social platform’s backend as NestJS microservices',
        title: 'Leklok Backend v2 Case Study: NestJS Microservices',
        description:
            'Case study: owning the Leklok v2 backend — 3 NestJS microservices, 15+ REST endpoints, a weight-based recommendation algorithm and an ads pipeline on MongoDB.',
        kind: 'Audio-first social platform · backend',
        status: 'Production',
        company: 'Astute Technologies',
        role: 'Backend lead · owned v2 end-to-end',
        period: 'Oct 2024 – Present',
        stack: ['NestJS', 'Node.js', 'MongoDB', 'REST APIs', 'Microservices', 'GitHub Actions'],
        keywords: ['NestJS microservices', 'recommendation algorithm', 'ads pipeline', 'MongoDB', 'REST API design'],
        links: [],
        highlights: [
            { value: '3', label: 'NestJS microservices' },
            { value: '15+', label: 'REST endpoints from scratch' },
            { value: '5–8', label: 'Person teams led' },
        ],
        diagram: {
            type: 'tiles',
            title: 'Service map',
            items: [
                { label: 'Main backend', sub: 'NestJS microservice' },
                { label: 'Gift wallet system', sub: 'NestJS microservice' },
                { label: 'User verification', sub: 'NestJS microservice' },
                { label: 'MongoDB', sub: 'Data layer' },
            ],
        },
        sections: [
            {
                heading: 'Overview',
                paragraphs: [
                    'Leklok is an audio-first social platform. I first maintained and stabilized its v1 backend — API lifecycle improvements, bug fixes and performance work across distributed services — and then took ownership of the v2 backend.',
                ],
            },
            {
                heading: 'Architecture',
                paragraphs: [
                    'v2 is split into three NestJS microservices: the main backend, a gift wallet system and a user-verification service. I designed and built 15+ REST endpoints from scratch across them, backed by MongoDB.',
                ],
            },
            {
                heading: 'What I built',
                bullets: [
                    {
                        title: 'Recommendation algorithm',
                        text: 'A weight-based post recommendation algorithm that ranks content for each user — core to the platform’s retention.',
                    },
                    {
                        title: 'Ads pipeline',
                        text: 'A complete pipeline covering targeting, delivery and impression tracking — core to monetization.',
                    },
                    {
                        title: 'Guest flow',
                        text: 'A guest-user flow that gives unauthenticated users access to the app, improving top-of-funnel acquisition.',
                    },
                    {
                        title: 'CI/CD',
                        text: 'GitHub Actions for automated backend deployment and mobile builds.',
                    },
                ],
            },
            {
                heading: 'Team',
                paragraphs: [
                    'I led the mobile and backend workstreams of 5–8 member teams: running regular syncs with web developers, coordinating feature handoffs and mentoring junior developers.',
                ],
            },
        ],
    },
    {
        slug: 'farm2fork',
        name: 'Farm2Fork',
        headline: 'A farmer-to-buyer marketplace with blockchain provenance and AI crop grading',
        title: 'Farm2Fork: Marketplace with Hyperledger Fabric & AI',
        description:
            'Final-year project: a farm-to-buyer marketplace with a NestJS API, Next.js and Flutter apps, a Hyperledger Fabric ledger and an AI crop-grading service.',
        kind: 'Final Year Project',
        status: 'In progress · expected Feb 2027',
        company: 'University of Central Punjab',
        role: 'Lead developer across web, backend, mobile, blockchain and AI',
        period: 'Apr 2026 – Feb 2027',
        stack: [
            'NestJS',
            'MongoDB',
            'Redis',
            'Next.js',
            'TypeScript',
            'Flutter',
            'Firebase Auth',
            'Hyperledger Fabric',
            'Go chaincode',
            'FastAPI',
            'Docker',
        ],
        keywords: ['Hyperledger Fabric', 'agri marketplace', 'crop quality grading', 'NestJS', 'Flutter', 'final year project'],
        links: [{ label: 'View on GitHub', href: 'https://github.com/Farm2Fork-Project' }],
        highlights: [
            { value: '5', label: 'Repositories: web, backend, mobile, blockchain, AI' },
            { value: '4', label: 'Crops graded: wheat, rice, mango, maize' },
            { value: 'A–D', label: 'Quality grade scale' },
        ],
        diagram: {
            type: 'tiles',
            title: 'System map',
            items: [
                { label: 'Web', sub: 'Next.js · TypeScript' },
                { label: 'Backend', sub: 'NestJS · MongoDB · Redis' },
                { label: 'Mobile', sub: 'Flutter · Google Maps · FCM' },
                { label: 'Blockchain', sub: 'Hyperledger Fabric · Go chaincode' },
                { label: 'AI', sub: 'FastAPI · EfficientNet-B0' },
            ],
        },
        sections: [
            {
                heading: 'Overview',
                paragraphs: [
                    'Farm2Fork connects farmers directly with buyers, with transporters handling delivery. It is organised as five repositories in a GitHub organisation — web, backend, mobile, blockchain and AI — and I am the lead developer across all of them.',
                ],
            },
            {
                heading: 'How it is built',
                bullets: [
                    {
                        title: 'Backend',
                        text: 'A NestJS API on MongoDB and Redis with Firebase authentication, Swagger documentation, Docker Compose to run the whole stack locally, and end-to-end tests covering the payment and shipment flows.',
                    },
                    {
                        title: 'Web',
                        text: 'A Next.js app with separate routes for buyers, farmers and transporters, Firebase sign-in (including Google) and credentialed, HTTP-only backend sessions protected by a CSRF header.',
                    },
                    {
                        title: 'Mobile',
                        text: 'A Flutter app with Google Maps for farm pins, the checkout drop-off pin and transporter maps; transporters share location only while online with the app open, and Firebase Cloud Messaging delivers push notifications.',
                    },
                    {
                        title: 'Blockchain',
                        text: 'A Hyperledger Fabric network with Go chaincode that records payments (Stripe, JazzCash, Safepay) and supply-chain events such as listed, assigned, picked up, in transit and delivered. Writes are validated and idempotent, and the ledger can be queried by ledger key, reference or product.',
                    },
                    {
                        title: 'AI',
                        text: 'A FastAPI inference service that suggests an A–D quality grade from a photo of wheat, rice, mango or maize (EfficientNet-B0) for the farmer to confirm, plus a rule-based price-range estimate in PKR per unit.',
                    },
                ],
            },
            {
                heading: 'Engineering notes',
                paragraphs: [
                    'The AI grade is a suggestion the farmer confirms, not a certified assessment, and the price estimate is rule-based until a trained model is available — the documentation says so explicitly, and so does this page. A benchmark script measures ledger write throughput at different concurrency levels.',
                ],
            },
            {
                heading: 'Beyond the code',
                paragraphs: [
                    'The project also includes market research, competitor analysis and SWOT analysis to design a go-to-market strategy, with proposed pricing, positioning and promotional plans aimed at market penetration and customer acquisition.',
                ],
            },
        ],
    },
    {
        slug: 'banking-system',
        name: 'HBL Banking System',
        headline: 'One Express API powering a React web app and an Expo mobile app',
        title: 'HBL Banking System: Express, MongoDB & React Native',
        description:
            'Solo-built banking platform: an Express + MongoDB API with Redis, JWT and Socket.IO, powering a React web app and an Expo React Native app.',
        kind: 'Semester project · full-stack web + mobile',
        status: 'Open source',
        company: 'University of Central Punjab',
        role: 'Sole developer — backend, web and mobile',
        period: 'Semester project (Advanced Web Programming)',
        stack: [
            'Node.js',
            'Express',
            'MongoDB',
            'Redis',
            'JWT',
            'Socket.IO',
            'Swagger / OpenAPI',
            'React',
            'Vite',
            'Tailwind CSS',
            'React Native',
            'Expo',
        ],
        keywords: ['banking API', 'Express MongoDB', 'Redis caching', 'JWT role-based access', 'Socket.IO notifications', 'Expo React Native'],
        links: [
            { label: 'View on GitHub', href: 'https://github.com/junii03/Advance-Web-Programming/tree/main/Project' },
        ],
        image: '/assets/projects/hbl-clone.webp',
        imageSize: [1600, 1000],
        highlights: [
            { value: '4', label: 'Roles: customer, employee, manager, admin' },
            { value: '5', label: 'Account types' },
            { value: '2', label: 'Client apps on one API' },
        ],
        diagram: {
            type: 'tiles',
            title: 'How it fits together',
            items: [
                { label: 'React web app', sub: 'Vite · Tailwind CSS' },
                { label: 'Expo mobile app', sub: 'React Native · NativeWind' },
                { label: 'Express API', sub: 'JWT · Socket.IO · Swagger' },
                { label: 'MongoDB + Redis', sub: 'Data and caching' },
            ],
        },
        sections: [
            {
                heading: 'Overview',
                paragraphs: [
                    'I designed and built a full-stack banking platform on my own. A single Node.js/Express backend serves a React web app and an Expo React Native mobile app, so both clients share one API.',
                ],
            },
            {
                heading: 'What the platform does',
                bullets: [
                    {
                        title: 'Accounts and transactions',
                        text: 'Multiple account types (savings, current, fixed deposit, Islamic savings, salary), fund transfers, deposits and withdrawals, with real-time notifications over Socket.IO.',
                    },
                    {
                        title: 'Cards and loans',
                        text: 'Debit and credit card management, loan applications with EMI calculation and an approval workflow, and a branch and ATM locator.',
                    },
                    {
                        title: 'Administration',
                        text: 'An admin dashboard with system statistics, user and transaction oversight, and reporting.',
                    },
                ],
            },
            {
                heading: 'Security and quality',
                bullets: [
                    {
                        title: 'Access control',
                        text: 'JWT authentication with role-based access for customers, employees, managers and admins.',
                    },
                    {
                        title: 'Abuse protection',
                        text: 'Rate limiting, account lockout after failed logins, transaction monitoring that flags suspicious activity, and audit logging.',
                    },
                    {
                        title: 'Performance and docs',
                        text: 'Redis caching and an OpenAPI/Swagger specification documenting the REST API.',
                    },
                ],
            },
            {
                heading: 'Clients',
                paragraphs: [
                    'The web app is built with React, Vite and Tailwind CSS. The mobile app uses Expo with file-based routing, NativeWind for styling and Axios against the same backend.',
                ],
            },
        ],
    },
];

export const getCaseStudy = (slug) => caseStudies.find((c) => c.slug === slug);
