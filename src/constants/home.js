// Copy for the homepage's interactive parts. Facts match index.js; interview, posts and events
// are invented demo data, labelled as such on the page. `areas` ids match monogram.js parts.
export const areas = [
    { id: 'mobile', name: 'Mobile', tools: 'Flutter, React Native, Riverpod, Firebase, LiveKit, RevenueCat', used: 'ScoreHub, Oner Education, Shippacks, Connecting Seafarer' },
    { id: 'backend', name: 'Backend', tools: 'NestJS, Node.js, microservices, WebSockets, JWT, OpenAPI', used: 'Leklok, Farm2Fork, HBL Banking System' },
    { id: 'ai', name: 'Applied AI', tools: 'GPT-4o, Whisper, ElevenLabs, retrieval pipelines, FastAPI', used: 'Oner Education, Farm2Fork' },
    { id: 'data', name: 'Data', tools: 'MongoDB, Firestore, Redis, Hyperledger Fabric', used: 'Leklok, Farm2Fork, HBL Banking System' },
    { id: 'web', name: 'Web', tools: 'React, Next.js, TypeScript, GraphQL, Tailwind CSS', used: 'ScoreHub, Farm2Fork, HBL Banking System, Scents' },
    { id: 'delivery', name: 'Delivery', tools: 'GitHub Actions, Docker (learning), App Store and Play Store releases', used: 'ScoreHub, Leklok, Oner Education' },
];

// ScoreHub's published base points: https://scorehubapp.com/how-scorehub-points-work
export const teams = { home: 'Lahore', away: 'Karachi' };
export const markets = [
    { id: 'result', name: 'Match result', points: 10, options: [['home', teams.home], ['draw', 'Draw'], ['away', teams.away]] },
    { id: 'goals', name: 'Total goals', points: 8, options: [['over', 'Over 2.5'], ['under', 'Under 2.5']] },
    { id: 'both', name: 'Both teams score', points: 5, options: [['yes', 'Yes'], ['no', 'No']] },
];

export const interview = {
    question: 'Tell me about a problem you solved under pressure.',
    answer: 'Our delivery app kept losing orders whenever a driver went through a tunnel. I saved each update on the phone first, then sent it once the signal came back. Two weeks later, nobody was reporting missing orders.',
    scores: [['Relevance', 9], ['Structure', 8], ['Evidence', 6]],
    advice: 'Say how many orders were affected. A number makes the result easier to believe.',
};

export const posts = [
    { id: 'a', title: 'Chai stall, two in the morning', by: 'Hina', len: '0:42', fresh: 0.95, liked: 0.3, close: 0.35 },
    { id: 'b', title: 'My grandfather’s first job', by: 'Bilal', len: '3:18', fresh: 0.2, liked: 0.98, close: 0.25 },
    { id: 'c', title: 'Voice note I never sent', by: 'Sana', len: '1:07', fresh: 0.5, liked: 0.55, close: 0.95 },
    { id: 'd', title: 'Rain on a tin roof', by: 'Omar', len: '5:00', fresh: 0.7, liked: 0.75, close: 0.1 },
    { id: 'e', title: 'First day teaching a lab', by: 'Zara', len: '2:24', fresh: 0.35, liked: 0.2, close: 0.75 },
];

export const events = [
    { name: 'Listed', by: 'Farmer' },
    { name: 'Assigned', by: 'Transporter' },
    { name: 'Picked up', by: 'Transporter' },
    { name: 'In transit', by: 'Transporter' },
    { name: 'Delivered', by: 'Buyer' },
];
