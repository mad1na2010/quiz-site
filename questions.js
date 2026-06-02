// 12 ta bo'lim, har birida 50 tadan test
const sectionQuestions = {
    // Bo'lim 1: HTML
    html: Array(50).fill({
        question: "HTML qanday ma'noni anglatadi?",
        options: [
            "Hyper Text Markup Language",
            "High Tech Modern Language",
            "Hyper Transfer Markup Language",
            "Home Tool Markup Language"
        ],
        correct: 0
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `HTML savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 2: CSS
    css: Array(50).fill({
        question: "CSS qaysi so'zning qisqartmasi?",
        options: [
            "Computer Style Sheets",
            "Creative Style Sheets",
            "Cascading Style Sheets",
            "Colorful Style Sheets"
        ],
        correct: 2
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `CSS savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 3: JavaScript
    javascript: Array(50).fill({
        question: "JavaScript'da qaysi kalit so'z o'zgaruvchi e'lon qilish uchun ishlatiladi?",
        options: ["var", "let", "const", "Hammasi to'g'ri"],
        correct: 3
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `JavaScript savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 4: Python
    python: Array(50).fill({
        question: "Python'da konsolga ma'lumot chiqarish uchun qaysi funksiya ishlatiladi?",
        options: ["console.log()", "print()", "echo()", "System.out.println()"],
        correct: 1
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `Python savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 5: Ma'lumotlar bazasi
    database: Array(50).fill({
        question: "SQL'da ma'lumot olish uchun qaysi buyruq ishlatiladi?",
        options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
        correct: 2
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `Ma'lumotlar bazasi savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 6: React
    react: Array(50).fill({
        question: "React.js kim tomonidan yaratilgan?",
        options: ["Google", "Facebook", "Microsoft", "Amazon"],
        correct: 1
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `React savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 7: Node.js
    nodejs: Array(50).fill({
        question: "Node.js qanday platforma?",
        options: [
            "Frontend framework",
            "Backend runtime",
            "Ma'lumotlar bazasi",
            "Operatsion tizim"
        ],
        correct: 1
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `Node.js savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 8: Git
    git: Array(50).fill({
        question: "'Git' nima?",
        options: [
            "Dasturlash tili",
            "Versiya boshqaruv tizimi",
            "Ma'lumotlar bazasi",
            "Web server"
        ],
        correct: 1
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `Git savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 9: API
    api: Array(50).fill({
        question: "API qanday ma'noni anglatadi?",
        options: [
            "Application Programming Interface",
            "Advanced Program Integration",
            "Application Process Integration",
            "Automated Programming Interface"
        ],
        correct: 0
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `API savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 10: MongoDB
    mongodb: Array(50).fill({
        question: "MongoDB qanday turdagi ma'lumotlar bazasi?",
        options: [
            "SQL",
            "NoSQL",
            "Graph",
            "In-memory"
        ],
        correct: 1
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `MongoDB savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 11: Docker
    docker: Array(50).fill({
        question: "Docker nima uchun ishlatiladi?",
        options: [
            "Dasturlash uchun",
            "Konteynerizatsiya uchun",
            "Testlash uchun",
            "Dizayn uchun"
        ],
        correct: 1
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `Docker savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    })),

    // Bo'lim 12: TypeScript
    typescript: Array(50).fill({
        question: "TypeScript qanday til?",
        options: [
            "JavaScript'ning superseti",
            "Yangi dasturlash tili",
            "Ma'lumotlar bazasi tili",
            "Stil fayli"
        ],
        correct: 0
    }).map((q, i) => ({
        ...q,
        question: i === 0 ? q.question : `TypeScript savol ${i + 1}: ${q.question.replace('?', '')} - ${i + 1}?`
    }))
};

// Bo'limlar metadata
const sections = [
    { id: 'html', name: 'HTML5', icon: 'fa-brands fa-html5', color: '#e34c26', description: 'Web sahifalar tuzilishi' },
    { id: 'css', name: 'CSS3', icon: 'fa-brands fa-css3-alt', color: '#264de4', description: 'Dizayn va stillashtirish' },
    { id: 'javascript', name: 'JavaScript', icon: 'fa-brands fa-js', color: '#f7df1e', description: 'Interaktiv funksionallik' },
    { id: 'python', name: 'Python', icon: 'fa-brands fa-python', color: '#3776ab', description: 'Umumiy maqsadli dasturlash' },
    { id: 'database', name: 'Ma\'lumotlar bazasi', icon: 'fa-solid fa-database', color: '#00758f', description: 'SQL va ma\'lumotlar' },
    { id: 'react', name: 'React', icon: 'fa-brands fa-react', color: '#61dafb', description: 'Frontend framework' },
    { id: 'nodejs', name: 'Node.js', icon: 'fa-brands fa-node', color: '#68a063', description: 'Backend runtime' },
    { id: 'git', name: 'Git', icon: 'fa-brands fa-git-alt', color: '#f05032', description: 'Versiya boshqaruvi' },
    { id: 'api', name: 'API', icon: 'fa-solid fa-plug', color: '#6b57ff', description: 'Application Programming Interface' },
    { id: 'mongodb', name: 'MongoDB', icon: 'fa-solid fa-leaf', color: '#47A248', description: 'NoSQL ma\'lumotlar bazasi' },
    { id: 'docker', name: 'Docker', icon: 'fa-brands fa-docker', color: '#2496ed', description: 'Konteynerizatsiya' },
    { id: 'typescript', name: 'TypeScript', icon: 'fa-brands fa-typescript', color: '#3178c6', description: 'Turiylashtirilgan JavaScript' }
];