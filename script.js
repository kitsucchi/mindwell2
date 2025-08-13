// --- CORE APP LOGIC --- //
// Use window.onload to ensure all external scripts (React, Recharts) are loaded before execution.
window.onload = () => {
    // --- INITIALIZATION --- //
    const root = document.getElementById('root');
    const sonnerContainer = document.getElementById('sonner-container');
    const modalContainer = document.getElementById('modal-container');

    // --- STATE MANAGEMENT (In-memory) --- //
    let state = {
        loggedIn: false,
        currentPage: 'home', // home, about, how-it-works, login, signup
        currentAppPage: 'dashboard', // dashboard, journal, community, insights, settings
        theme: 'light',
        journalEntries: [
            { id: 1, title: "First Day of Classes", content: "Felt a mix of excitement and nerves today. The campus is huge, but I managed to find all my classes. The new data structures course looks challenging but interesting.", mood: "Happy", date: "2023-09-05" },
            { id: 2, title: "Midterm Stress", content: "Feeling overwhelmed with midterms approaching. So much to study, so little time. Need to make a study plan and stick to it.", mood: "Sad", date: "2023-10-15" },
            { id: 3, title: "A quiet afternoon", content: "Spent the afternoon reading by the lake. It was peaceful and helped clear my head. Sometimes it's the small moments that matter most.", mood: "Neutral", date: "2023-10-22" }
        ],
        communityPosts: {
            general: [
                { id: 1, author: "Anonymous Fox", content: "Anyone else finding it hard to balance social life and studies? Looking for tips!", likes: 15, comments: [{author: "Anonymous Badger", text: "Totally! I try to schedule my weekends. Fri night for friends, Sat for study."}] },
                { id: 2, author: "Anonymous Owl", content: "Just wanted to share a small win: I finally finished a tough assignment I was procrastinating on. Feeling relieved!", likes: 42, comments: [] }
            ],
            stress: [
                { id: 3, author: "Anonymous Deer", content: "Exam stress is real. My chest feels tight just thinking about finals week.", likes: 28, comments: [{author: "Anonymous Squirrel", text: "Deep breathing exercises have been helping me a lot. You're not alone in this."}] }
            ],
            advice: [
                { id: 4, author: "Anonymous Rabbit", content: "What's the best way to find a study group on campus?", likes: 12, comments: [] }
            ]
        },
        moodLog: [
            { date: '2023-11-01', mood: 'Happy' }, { date: '2023-11-02', mood: 'Neutral' },
            { date: '2023-11-03', mood: 'Happy' }, { date: '2023-11-04', mood: 'Sad' },
            { date: '2023-11-05', mood: 'Neutral' }, { date: '2023-11-06', mood: 'Happy' },
            { date: '2023-11-07', mood: 'Happy' },
        ],
    };

    // --- UTILITY FUNCTIONS --- //
    const toast = (message, type = 'success') => {
        const toastId = `toast-${Date.now()}`;
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500',
        };
        const toastEl = document.createElement('div');
        toastEl.id = toastId;
        toastEl.className = `p-4 rounded-md text-white ${colors[type]} shadow-lg animate-slide-in mb-2`;
        toastEl.textContent = message;
        sonnerContainer.appendChild(toastEl);
        setTimeout(() => {
            toastEl.classList.remove('animate-slide-in');
            toastEl.classList.add('animate-slide-out');
            setTimeout(() => toastEl.remove(), 300);
        }, 3000);
    };

    const getRandomAuthor = () => {
        const animals = ["Fox", "Badger", "Owl", "Deer", "Rabbit", "Squirrel", "Bear", "Wolf", "Hedgehog"];
        return `Anonymous ${animals[Math.floor(Math.random() * animals.length)]}`;
    };

    // --- RENDERING ENGINE --- //
    const render = () => {
        const scrollY = window.scrollY;
        // Determine which view to show
        if (!state.loggedIn) {
            root.innerHTML = PublicLayout(state.currentPage);
        } else {
            root.innerHTML = AppLayout(state.currentAppPage);
            // Post-render actions for the app
            attachAppEventListeners();
            if (state.currentAppPage === 'insights') renderMoodChart();
        }
        attachEventListeners();
        updateTheme();
        window.scrollTo(0, scrollY);
    };

    // --- LAYOUTS & COMPONENTS --- //

    const Header = () => `
        <header class="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800">
            <div class="container mx-auto px-4 h-16 flex items-center justify-between">
                <a href="#" class="font-bold text-xl flex items-center space-x-2" data-nav="home">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-indigo-500"><path d="M12 2a5 5 0 0 0-5 5c0 1.84.97 3.47 2.45 4.34-.31.2-.64.36-.99.48-2.25.75-4.01 2.22-4.46 4.18A1 1 0 0 0 5 18h14a1 1 0 0 0 .99-1.52c-.45-1.96-2.21-3.43-4.46-4.18-.35-.12-.68-.28-.99-.48A5.002 5.002 0 0 0 17 7a5 5 0 0 0-5-5z"></path><path d="M12 14a2.5 2.5 0 0 1-2.5-2.5c0-1.84.97-3.47 2.45-4.34.02 0 .05.01.05.01s.03 0 .05-.01C13.53 8.03 14.5 9.66 14.5 11.5A2.5 2.5 0 0 1 12 14z"></path></svg>
                    <span>MindWell</span>
                </a>
                <nav class="hidden md:flex items-center space-x-6">
                    <a href="#" class="text-gray-600 dark:text-gray-300 hover:text-indigo-500" data-nav="home">Home</a>
                    <a href="#" class="text-gray-600 dark:text-gray-300 hover:text-indigo-500" data-nav="about">Our Mission</a>
                    <a href="#" class="text-gray-600 dark:text-gray-300 hover:text-indigo-500" data-nav="how-it-works">How It Works</a>
                </nav>
                <div class="flex items-center space-x-2">
                    <button class="px-4 py-2 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800" data-nav="login">Log In</button>
                    <button class="px-4 py-2 text-sm font-medium rounded-md bg-indigo-600 text-white hover:bg-indigo-700" data-nav="signup">Sign Up</button>
                </div>
            </div>
        </header>
    `;

    const Footer = () => `
        <footer class="bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-800">
            <div class="container mx-auto px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                <p>&copy; ${new Date().getFullYear()} MindWell. All rights reserved.</p>
                <p class="mt-2 text-sm">A project dedicated to UN Sustainable Development Goal 3: Good Health and Well-being.</p>
            </div>
        </footer>
    `;

    const PublicLayout = (page) => `
        ${Header()}
        <main>
            <div id="page-home" class="main-content ${page === 'home' ? 'active' : ''}">${HomePage()}</div>
            <div id="page-about" class="main-content ${page === 'about' ? 'active' : ''}">${AboutPage()}</div>
            <div id="page-how-it-works" class="main-content ${page === 'how-it-works' ? 'active' : ''}">${HowItWorksPage()}</div>
            <div id="page-login" class="main-content ${page === 'login' ? 'active' : ''}">${LoginPage()}</div>
            <div id="page-signup" class="main-content ${page === 'signup' ? 'active' : ''}">${SignUpPage()}</div>
        </main>
        ${Footer()}
    `;

    // --- PUBLIC PAGES --- //
    const HomePage = () => `
        <section class="py-20 md:py-32 bg-white dark:bg-gray-900">
            <div class="container mx-auto px-4 text-center">
                <h1 class="text-4xl md:text-6xl font-bold tracking-tighter leading-tight">A safe space for your mind.</h1>
                <p class="mt-4 max-w-2xl mx-auto text-lg text-gray-600 dark:text-gray-300">Anonymously track your mood, journal your thoughts, and connect with a supportive community of fellow students.</p>
                <button class="mt-8 px-8 py-3 rounded-md bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-transform transform hover:scale-105" data-nav="signup">Get Started for Free</button>
            </div>
        </section>
        <section class="py-20 bg-gray-50 dark:bg-gray-900/50">
            <div class="container mx-auto px-4">
                <h2 class="text-3xl font-bold text-center mb-12">Core Features</h2>
                <div class="grid md:grid-cols-3 gap-8">
                    <div class="p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mx-auto mb-4 text-indigo-500"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                        <h3 class="text-xl font-semibold mb-2">Private Journal</h3>
                        <p class="text-gray-600 dark:text-gray-300">A secure, encrypted space for your thoughts. No one sees it but you.</p>
                    </div>
                    <div class="p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mx-auto mb-4 text-indigo-500"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                        <h3 class="text-xl font-semibold mb-2">Anonymous Community</h3>
                        <p class="text-gray-600 dark:text-gray-300">Share experiences and find support without revealing your identity.</p>
                    </div>
                    <div class="p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mx-auto mb-4 text-indigo-500"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
                        <h3 class="text-xl font-semibold mb-2">Mood Tracker</h3>
                        <p class="text-gray-600 dark:text-gray-300">Log your daily feelings and gain insights into your mental well-being over time.</p>
                    </div>
                </div>
            </div>
        </section>
    `;

    const AboutPage = () => `
        <div class="container mx-auto px-4 py-20">
            <h1 class="text-4xl font-bold text-center mb-4">Our Mission</h1>
            <p class="text-lg text-center text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-12">We believe every student deserves access to mental wellness tools that are private, supportive, and effective.</p>
            <div class="max-w-2xl mx-auto space-y-6 text-gray-700 dark:text-gray-200">
                <p>University life is a period of immense growth, but it can also bring significant stress, pressure, and feelings of isolation. MindWell was born from the understanding that mental health is just as important as physical health, yet often overlooked.</p>
                <p>Our core mission is to provide a safe, anonymous, and accessible platform for students to proactively manage their mental well-being. We are committed to fostering a supportive environment where users feel empowered to express themselves, understand their emotional patterns, and connect with peers who share similar experiences.</p>
                <h2 class="text-2xl font-bold pt-4">Commitment to Privacy</h2>
                <p>Privacy isn't an afterthought; it's our foundation. We know that for you to be truly open, you need to trust the platform. That's why your journal is for your eyes only, and your participation in the community is always anonymous.</p>
                <h2 class="text-2xl font-bold pt-4">Aligning with SDG 3</h2>
                <p>This project directly supports the United Nations' Sustainable Development Goal 3: Good Health and Well-being. By providing accessible mental health tools, we aim to promote well-being and reduce the stigma associated with mental health challenges among young adults.</p>
            </div>
        </div>
    `;

    const HowItWorksPage = () => `
        <div class="container mx-auto px-4 py-20">
            <h1 class="text-4xl font-bold text-center mb-12">How It Works</h1>
            <div class="max-w-3xl mx-auto space-y-12">
                <div class="flex items-start space-x-6">
                    <div class="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xl">1</div>
                    <div>
                        <h2 class="text-2xl font-semibold mb-2">Create Your Private Account</h2>
                        <p class="text-gray-600 dark:text-gray-300">Sign up with an email and password. This is just to secure your private data. Your identity remains anonymous in all community interactions.</p>
                    </div>
                </div>
                <div class="flex items-start space-x-6">
                    <div class="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xl">2</div>
                    <div>
                        <h2 class="text-2xl font-semibold mb-2">Journal Your Thoughts</h2>
                        <p class="text-gray-600 dark:text-gray-300">Use the private journal to write down anything on your mind. Log your mood with each entry to track how you're feeling. You can create, edit, and delete entries at any time.</p>
                    </div>
                </div>
                <div class="flex items-start space-x-6">
                    <div class="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xl">3</div>
                    <div>
                        <h2 class="text-2xl font-semibold mb-2">Connect with the Community</h2>
                        <p class="text-gray-600 dark:text-gray-300">Join anonymous discussions in channels like "Exam Stress" or "General Chat." Share your experiences, offer support, and know you're not alone. Your username is always randomized (e.g., "Anonymous Fox").</p>
                    </div>
                </div>
                 <div class="flex items-start space-x-6">
                    <div class="flex-shrink-0 w-12 h-12 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xl">4</div>
                    <div>
                        <h2 class="text-2xl font-semibold mb-2">Discover Your Insights</h2>
                        <p class="text-gray-600 dark:text-gray-300">Visit the Insights page to see a visualization of your mood trends over time. Understand your patterns and celebrate your positive streaks.</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    const LoginPage = () => `
        <div class="flex items-center justify-center py-20 bg-gray-50 dark:bg-gray-900/50">
            <div class="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <h2 class="text-2xl font-bold text-center">Welcome Back</h2>
                <form class="space-y-6" id="login-form">
                    <div>
                        <label for="email" class="text-sm font-medium">Email address</label>
                        <input id="email" name="email" type="email" required class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                    </div>
                    <div>
                        <label for="password" class="text-sm font-medium">Password</label>
                        <input id="password" name="password" type="password" required class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                    </div>
                    <button type="submit" class="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Log In</button>
                </form>
                <p class="text-center text-sm text-gray-600 dark:text-gray-400">
                    Don't have an account? <a href="#" class="font-medium text-indigo-600 hover:text-indigo-500" data-nav="signup">Sign up</a>
                </p>
            </div>
        </div>
    `;

    const SignUpPage = () => `
        <div class="flex items-center justify-center py-20 bg-gray-50 dark:bg-gray-900/50">
            <div class="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <h2 class="text-2xl font-bold text-center">Create your Account</h2>
                <form class="space-y-6" id="signup-form">
                    <div>
                        <label for="signup-email" class="text-sm font-medium">Email address</label>
                        <input id="signup-email" name="email" type="email" required class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                    </div>
                    <div>
                        <label for="signup-password" class="text-sm font-medium">Password</label>
                        <input id="signup-password" name="password" type="password" required class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                    </div>
                    <button type="submit" class="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Sign Up</button>
                </form>
                <p class="text-center text-sm text-gray-600 dark:text-gray-400">
                    Already have an account? <a href="#" class="font-medium text-indigo-600 hover:text-indigo-500" data-nav="login">Log in</a>
                </p>
            </div>
        </div>
    `;

    // --- PRIVATE APP LAYOUT & COMPONENTS --- //

    const AppLayout = (page) => `
        <div class="flex h-screen bg-gray-100 dark:bg-gray-900">
            <!-- Sidebar -->
            <aside class="w-64 flex-shrink-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div class="h-16 flex items-center justify-center border-b border-gray-200 dark:border-gray-700">
                    <a href="#" class="font-bold text-xl flex items-center space-x-2" data-app-nav="dashboard">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-indigo-500"><path d="M12 2a5 5 0 0 0-5 5c0 1.84.97 3.47 2.45 4.34-.31.2-.64.36-.99.48-2.25.75-4.01 2.22-4.46 4.18A1 1 0 0 0 5 18h14a1 1 0 0 0 .99-1.52c-.45-1.96-2.21-3.43-4.46-4.18-.35-.12-.68-.28-.99-.48A5.002 5.002 0 0 0 17 7a5 5 0 0 0-5-5z"></path><path d="M12 14a2.5 2.5 0 0 1-2.5-2.5c0-1.84.97-3.47 2.45-4.34.02 0 .05.01.05.01s.03 0 .05-.01C13.53 8.03 14.5 9.66 14.5 11.5A2.5 2.5 0 0 1 12 14z"></path></svg>
                        <span>MindWell</span>
                    </a>
                </div>
                <nav class="flex-1 p-4 space-y-2">
                    <a href="#" class="flex items-center px-4 py-2 rounded-md text-sm font-medium ${page === 'dashboard' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}" data-app-nav="dashboard">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3"><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></svg>
                        Dashboard
                    </a>
                    <a href="#" class="flex items-center px-4 py-2 rounded-md text-sm font-medium ${page === 'journal' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}" data-app-nav="journal">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                        Journal
                    </a>
                    <a href="#" class="flex items-center px-4 py-2 rounded-md text-sm font-medium ${page === 'community' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}" data-app-nav="community">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                        Community
                    </a>
                    <a href="#" class="flex items-center px-4 py-2 rounded-md text-sm font-medium ${page === 'insights' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}" data-app-nav="insights">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3"><line x1="18" x2="18" y1="20" y2="10"></line><line x1="12" x2="12" y1="20" y2="4"></line><line x1="6" x2="6" y1="20" y2="14"></line></svg>
                        Insights
                    </a>
                </nav>
                <div class="mt-auto p-4 border-t border-gray-200 dark:border-gray-700">
                    <a href="#" class="flex items-center px-4 py-2 rounded-md text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700" data-app-nav="settings">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.1a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        Settings
                    </a>
                     <button id="logout-btn" class="w-full mt-2 flex items-center px-4 py-2 rounded-md text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                        Logout
                    </button>
                </div>
            </aside>
            <!-- Main Content -->
            <div class="flex-1 flex flex-col overflow-hidden">
                <main class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
                    <div class="container mx-auto px-6 py-8">
                        <div id="app-dashboard" class="app-content ${page === 'dashboard' ? 'active' : ''}">${DashboardPage()}</div>
                        <div id="app-journal" class="app-content ${page === 'journal' ? 'active' : ''}">${JournalPage()}</div>
                        <div id="app-community" class="app-content ${page === 'community' ? 'active' : ''}">${CommunityPage()}</div>
                        <div id="app-insights" class="app-content ${page === 'insights' ? 'active' : ''}">${InsightsPage()}</div>
                        <div id="app-settings" class="app-content ${page === 'settings' ? 'active' : ''}">${SettingsPage()}</div>
                    </div>
                </main>
            </div>
        </div>
    `;

    // --- APP PAGES --- //
    const DashboardPage = () => `
        <h1 class="text-3xl font-bold mb-6">Dashboard</h1>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Mood Logger -->
            <div class="md:col-span-2 lg:col-span-1 p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <h2 class="font-semibold text-lg mb-4">How are you feeling today?</h2>
                <div class="flex justify-around">
                    <button class="mood-log-btn flex flex-col items-center space-y-2 text-gray-500 hover:text-green-500" data-mood="Happy">
                        <span class="text-4xl">😊</span>
                        <span class="text-sm font-medium">Happy</span>
                    </button>
                    <button class="mood-log-btn flex flex-col items-center space-y-2 text-gray-500 hover:text-blue-500" data-mood="Neutral">
                        <span class="text-4xl">😐</span>
                        <span class="text-sm font-medium">Neutral</span>
                    </button>
                    <button class="mood-log-btn flex flex-col items-center space-y-2 text-gray-500 hover:text-red-500" data-mood="Sad">
                        <span class="text-4xl">😔</span>
                        <span class="text-sm font-medium">Sad</span>
                    </button>
                </div>
            </div>
            <!-- Quick Actions -->
            <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow flex flex-col justify-center items-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700" data-app-nav="journal">
                <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-2 text-indigo-500"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                <h3 class="font-semibold">Write in Journal</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">Clear your mind</p>
            </div>
            <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow flex flex-col justify-center items-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700" data-app-nav="community">
                <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-2 text-indigo-500"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                <h3 class="font-semibold">Visit Community</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">Connect with others</p>
            </div>
        </div>
    `;

    const JournalPage = () => `
        <div class="flex justify-between items-center mb-6">
            <h1 class="text-3xl font-bold">My Journal</h1>
            <button id="new-entry-btn" class="px-4 py-2 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700 flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                <span>New Entry</span>
            </button>
        </div>
        <div id="journal-entries-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${state.journalEntries.map(entry => JournalEntryCard(entry)).join('')}
        </div>
    `;

    const JournalEntryCard = (entry) => {
        const moodMeta = {
            Happy: { emoji: '😊', color: 'text-green-500' },
            Neutral: { emoji: '😐', color: 'text-blue-500' },
            Sad: { emoji: '😔', color: 'text-red-500' },
        };
        return `
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-5 flex flex-col cursor-pointer" data-entry-id="${entry.id}" data-action="view-entry">
            <div class="flex justify-between items-start">
                <h3 class="font-semibold text-lg mb-2 flex-1 pr-2">${entry.title || ''}</h3>
                <span class="text-2xl ${moodMeta[entry.mood]?.color}">${moodMeta[entry.mood]?.emoji}</span>
            </div>
            <p class="text-gray-600 dark:text-gray-300 text-sm flex-1">${(entry.content || '').substring(0, 100)}...</p>
            <div class="mt-4 text-xs text-gray-400 dark:text-gray-500 flex justify-between items-center">
                <span>${entry.date}</span>
                <div>
                    <button data-action="edit-entry" data-entry-id="${entry.id}" class="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path></svg>
                    </button>
                    <button data-action="delete-entry" data-entry-id="${entry.id}" class="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                    </button>
                </div>
            </div>
        </div>`;
    };

    const CommunityPage = () => `
        <div class="flex justify-between items-center mb-6">
            <h1 class="text-3xl font-bold">Community</h1>
            <button id="new-post-btn" class="px-4 py-2 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700 flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.9_9.2_17.6_5.8_14.2_2.4_10.8_2.4_7.4_5.8_4_9.2_4_12.6_7.4_16_10.8_19.4_14.2_22.8_17.6_22.8_20.9_19.4_24_16_24_12.6_20.9_9.2_17.6_5.8_14.2_2.4_10.8_2.4_7.4_5.8_4_9.2_4_12.6_7.4_16_10.8_19.4_14.2_22.8_17.6_22.8_20.9"></path><path d="m2.4 10.8 3.4-3.4"></path><path d="m14.2 2.4 3.4 3.4"></path><path d="m21.6 10.8-3.4 3.4"></path><path d="m9.2 21.6-3.4-3.4"></path></svg>
                <span>New Post</span>
            </button>
        </div>
        <div id="community-tabs">
            <div class="border-b border-gray-200 dark:border-gray-700">
                <nav class="-mb-px flex space-x-8" aria-label="Tabs">
                    <button class="community-tab whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm border-indigo-500 text-indigo-600" data-channel="general">General</button>
                    <button class="community-tab whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600" data-channel="stress">Exam Stress</button>
                    <button class="community-tab whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600" data-channel="advice">Advice</button>
                </nav>
            </div>
            <div id="community-posts-container" class="mt-6 space-y-4">
                ${state.communityPosts.general.map(post => CommunityPostCard(post)).join('')}
            </div>
        </div>
    `;

    const CommunityPostCard = (post) => `
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-5">
            <div class="flex items-center mb-3">
                <div class="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center font-bold text-sm text-gray-600 dark:text-gray-300">${post.author.split(' ')[1][0]}</div>
                <span class="ml-3 font-semibold text-gray-700 dark:text-gray-200">${post.author}</span>
            </div>
            <p class="text-gray-800 dark:text-gray-100">${post.content}</p>
            <div class="mt-4 flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                <button class="flex items-center space-x-1 hover:text-red-500" data-action="like-post" data-post-id="${post.id}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v12"></path><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a2 2 0 0 1 3 1.88Z"></path></svg>
                    <span>${post.likes}</span>
                </button>
                <button class="flex items-center space-x-1 hover:text-indigo-500" data-action="view-comments" data-post-id="${post.id}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    <span>${post.comments.length} Comments</span>
                </button>
            </div>
        </div>
    `;

    const InsightsPage = () => {
         const moodCounts = state.moodLog.reduce((acc, log) => {
            acc[log.mood] = (acc[log.mood] || 0) + 1;
            return acc;
        }, {});
        const mostFrequent = Object.keys(moodCounts).length ? Object.keys(moodCounts).reduce((a, b) => moodCounts[a] > moodCounts[b] ? a : b) : 'N/A';
        
        let streak = 0;
        for (let i = state.moodLog.length - 1; i >= 0; i--) {
            if (state.moodLog[i].mood === 'Happy') {
                streak++;
            } else {
                break;
            }
        }

        const avgMoodValue = { 'Happy': 3, 'Neutral': 2, 'Sad': 1 };
        const totalValue = state.moodLog.reduce((sum, log) => sum + avgMoodValue[log.mood], 0);
        const avgValue = state.moodLog.length ? (totalValue / state.moodLog.length).toFixed(1) : 0;
        let avgMood = 'Neutral';
        if (avgValue > 2.5) avgMood = 'Happy';
        if (avgValue < 1.5) avgMood = 'Sad';

        return `
        <h1 class="text-3xl font-bold mb-6">Your Insights</h1>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">Average Mood</h3>
                <p class="text-2xl font-semibold">${avgMood}</p>
            </div>
            <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">Most Frequent</h3>
                <p class="text-2xl font-semibold">${mostFrequent}</p>
            </div>
            <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">Positive Streak</h3>
                <p class="text-2xl font-semibold">${streak} Days</p>
            </div>
        </div>
        <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
            <h2 class="font-semibold mb-4">Mood Trend</h2>
            <div id="mood-chart-container" style="width: 100%; height: 300px;"></div>
        </div>
        `;
    }

    const SettingsPage = () => `
        <h1 class="text-3xl font-bold mb-6">Settings</h1>
        <div class="max-w-2xl space-y-8">
            <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <h2 class="text-lg font-semibold mb-4">Theme</h2>
                <div class="flex items-center space-x-4">
                    <button data-theme="light" class="theme-btn px-4 py-2 rounded-md text-sm ${state.theme === 'light' ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}">Light</button>
                    <button data-theme="dark" class="theme-btn px-4 py-2 rounded-md text-sm ${state.theme === 'dark' ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}">Dark</button>
                </div>
            </div>
            <div class="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <h2 class="text-lg font-semibold mb-2">Account</h2>
                <button class="px-4 py-2 bg-red-600 text-white rounded-md font-semibold hover:bg-red-700 text-sm">Delete Account</button>
                <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">This action is irreversible. (This is a mock button)</p>
            </div>
        </div>
    `;

    // --- MODALS AND SHEETS --- //
    const openModal = (content) => {
        modalContainer.innerHTML = content;
        modalContainer.querySelector('[data-modal-content]').classList.add('animate-fade-in');
    };

    const closeModal = () => {
        const modalContent = modalContainer.querySelector('[data-modal-content]');
        if (modalContent) {
            modalContent.classList.remove('animate-fade-in');
            modalContent.classList.add('animate-fade-out');
            setTimeout(() => {
                modalContainer.innerHTML = '';
            }, 200);
        }
    };
    
    const openSheet = (content) => {
        modalContainer.innerHTML = content;
        modalContainer.querySelector('[data-sheet-content]').classList.add('animate-slide-in');
    };

    const closeSheet = () => {
        const sheetContent = modalContainer.querySelector('[data-sheet-content]');
        if (sheetContent) {
            sheetContent.classList.remove('animate-slide-in');
            sheetContent.classList.add('animate-slide-out');
            setTimeout(() => {
                modalContainer.innerHTML = '';
            }, 300);
        }
    };

    const NewEntrySheet = (entry = null) => {
        const isEditing = entry !== null;
        const title = isEditing ? `Edit Entry` : 'New Journal Entry';
        const buttonText = isEditing ? 'Save Changes' : 'Create Entry';
        const entryTitle = isEditing ? (entry?.title || '') : '';
        const entryContent = isEditing ? (entry?.content || '') : '';
        const entryMood = isEditing ? entry.mood : 'Neutral';

        return `
        <div class="fixed inset-0 bg-black/60 z-50" data-action="close-sheet"></div>
        <div data-sheet-content class="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-800 z-50 shadow-xl flex flex-col">
            <form id="journal-entry-form" data-entry-id="${isEditing ? entry.id : ''}" class="flex flex-col h-full">
                <div class="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 class="text-lg font-semibold">${title}</h2>
                </div>
                <div class="p-6 flex-1 space-y-6 overflow-y-auto">
                    <div>
                        <label for="entry-title" class="text-sm font-medium">Title</label>
                        <input id="entry-title" name="title" type="text" class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md" value="${entryTitle}">
                    </div>
                    <div>
                        <label for="entry-content" class="text-sm font-medium">Content</label>
                        <textarea id="entry-content" name="content" rows="10" class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md">${entryContent}</textarea>
                    </div>
                    <div>
                        <label class="text-sm font-medium">Mood</label>
                        <div class="mt-2 flex space-x-4">
                            <label class="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="mood" value="Happy" class="form-radio text-indigo-600" ${entryMood === 'Happy' ? 'checked' : ''}>
                                <span>😊 Happy</span>
                            </label>
                            <label class="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="mood" value="Neutral" class="form-radio text-indigo-600" ${entryMood === 'Neutral' ? 'checked' : ''}>
                                <span>😐 Neutral</span>
                            </label>
                            <label class="flex items-center space-x-2 cursor-pointer">
                                <input type="radio" name="mood" value="Sad" class="form-radio text-indigo-600" ${entryMood === 'Sad' ? 'checked' : ''}>
                                <span>😔 Sad</span>
                            </label>
                        </div>
                    </div>
                </div>
                <div class="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-2">
                    <button type="button" class="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500" data-action="close-sheet">Cancel</button>
                    <button type="submit" class="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">${buttonText}</button>
                </div>
            </form>
        </div>
        `;
    };
    
    const ViewEntryDialog = (entry) => {
         const moodMeta = {
            Happy: { emoji: '😊', color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/50' },
            Neutral: { emoji: '😐', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/50' },
            Sad: { emoji: '😔', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/50' },
        };
        return `
        <div class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" data-action="close-modal">
            <div data-modal-content class="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onclick="event.stopPropagation()">
                <div class="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 class="text-xl font-semibold">${entry.title || ''}</h2>
                    <div class="flex items-center text-sm text-gray-500 dark:text-gray-400 mt-2">
                        <span>${entry.date}</span>
                        <span class="mx-2">&middot;</span>
                        <span class="flex items-center space-x-1 px-2 py-1 rounded-full text-xs ${moodMeta[entry.mood].bg} ${moodMeta[entry.mood].color}">
                            <span>${moodMeta[entry.mood].emoji}</span>
                            <span>${entry.mood}</span>
                        </span>
                    </div>
                </div>
                <div class="p-6 flex-1 overflow-y-auto">
                    <p class="whitespace-pre-wrap">${entry.content || ''}</p>
                </div>
                <div class="p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                    <button class="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500" data-action="close-modal">Close</button>
                </div>
            </div>
        </div>
        `;
    };
    
    const DeleteConfirmationDialog = (entryId) => `
        <div class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" data-action="close-modal">
            <div data-modal-content class="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md" onclick="event.stopPropagation()">
                <div class="p-6">
                    <h2 class="text-lg font-semibold">Are you sure?</h2>
                    <p class="mt-2 text-sm text-gray-600 dark:text-gray-300">This action cannot be undone. This will permanently delete your journal entry.</p>
                </div>
                <div class="p-4 bg-gray-50 dark:bg-gray-800/50 flex justify-end space-x-2">
                    <button class="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500" data-action="close-modal">Cancel</button>
                    <button id="confirm-delete-btn" data-entry-id="${entryId}" class="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700">Delete</button>
                </div>
            </div>
        </div>
    `;

    const NewPostDialog = () => `
        <div class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" data-action="close-modal">
            <form id="new-post-form" data-modal-content class="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg" onclick="event.stopPropagation()">
                <div class="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 class="text-lg font-semibold">Create a new post</h2>
                </div>
                <div class="p-6 space-y-4">
                    <div>
                        <label for="post-channel" class="text-sm font-medium">Channel</label>
                        <select id="post-channel" class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md">
                            <option value="general">General</option>
                            <option value="stress">Exam Stress</option>
                            <option value="advice">Advice</option>
                        </select>
                    </div>
                    <div>
                        <label for="post-content" class="text-sm font-medium">Your post</label>
                        <textarea id="post-content" rows="5" required class="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md" placeholder="Share what's on your mind..."></textarea>
                    </div>
                </div>
                <div class="p-4 bg-gray-50 dark:bg-gray-800/50 flex justify-end space-x-2">
                    <button type="button" class="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500" data-action="close-modal">Cancel</button>
                    <button type="submit" class="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">Post Anonymously</button>
                </div>
            </form>
        </div>
    `;

    const PostCommentsSheet = (post) => `
        <div class="fixed inset-0 bg-black/60 z-50" data-action="close-sheet"></div>
        <div data-sheet-content class="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-800 z-50 shadow-xl flex flex-col">
            <div class="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 class="text-lg font-semibold">Comments</h2>
            </div>
            <div class="flex-1 overflow-y-auto p-6 space-y-4">
                <!-- Original Post -->
                <div class="bg-gray-100 dark:bg-gray-900/50 rounded-lg p-4">
                    <div class="flex items-center mb-2">
                        <div class="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center font-bold text-sm text-gray-600 dark:text-gray-300">${post.author.split(' ')[1][0]}</div>
                        <span class="ml-3 font-semibold text-gray-700 dark:text-gray-200">${post.author}</span>
                    </div>
                    <p>${post.content}</p>
                </div>
                <!-- Comments List -->
                <div id="comments-list" class="space-y-4">
                    ${post.comments.map(comment => `
                        <div class="flex items-start space-x-3">
                            <div class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center font-bold text-sm">${comment.author.split(' ')[1][0]}</div>
                            <div class="flex-1 bg-gray-100 dark:bg-gray-900/50 rounded-lg p-3">
                                <p class="font-semibold text-sm">${comment.author}</p>
                                <p class="text-sm">${comment.text}</p>
                            </div>
                        </div>
                    `).join('') || '<p class="text-center text-sm text-gray-500">No comments yet.</p>'}
                </div>
            </div>
            <div class="p-4 border-t border-gray-200 dark:border-gray-700">
                <form id="new-comment-form" data-post-id="${post.id}" class="flex space-x-2">
                    <input id="comment-input" type="text" required class="flex-1 px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md" placeholder="Add a comment...">
                    <button type="submit" class="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">Send</button>
                </form>
            </div>
        </div>
    `;
    
    // --- EVENT LISTENERS --- //
    function attachEventListeners() {
        // Public page navigation
        document.querySelectorAll('[data-nav]').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                state.currentPage = el.dataset.nav;
                render();
            });
        });

        // Login/Signup forms
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                state.loggedIn = true;
                render();
            });
        }
        const signupForm = document.getElementById('signup-form');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                state.loggedIn = true;
                render();
            });
        }
    }

    function attachAppEventListeners() {
        // App navigation
        document.querySelectorAll('[data-app-nav]').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                state.currentAppPage = el.dataset.appNav;
                render();
            });
        });

        // Logout
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            state.loggedIn = false;
            state.currentPage = 'home';
            render();
        });
        
        // Theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.theme = btn.dataset.theme;
                render();
            });
        });

        // Mood logger
        document.querySelectorAll('.mood-log-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const mood = btn.dataset.mood;
                const today = new Date().toISOString().split('T')[0];
                const existingLog = state.moodLog.find(log => log.date === today);
                if (existingLog) {
                    existingLog.mood = mood;
                } else {
                    state.moodLog.push({ date: today, mood });
                }
                toast(`Today's mood logged as ${mood}!`, 'success');
            });
        });

        // Journal actions
        document.getElementById('new-entry-btn')?.addEventListener('click', () => openSheet(NewEntrySheet()));
        document.querySelectorAll('[data-action="view-entry"]').forEach(card => card.addEventListener('click', (e) => {
            if (e.target.closest('button')) return; // Ignore clicks on edit/delete buttons
            const entry = state.journalEntries.find(e => e.id == card.dataset.entryId);
            if (entry) openModal(ViewEntryDialog(entry));
        }));
        document.querySelectorAll('[data-action="edit-entry"]').forEach(btn => btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const entry = state.journalEntries.find(e => e.id == btn.dataset.entryId);
            if (entry) openSheet(NewEntrySheet(entry));
        }));
        document.querySelectorAll('[data-action="delete-entry"]').forEach(btn => btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openModal(DeleteConfirmationDialog(btn.dataset.entryId));
        }));

        // Community actions
        document.getElementById('new-post-btn')?.addEventListener('click', () => openModal(NewPostDialog()));
        document.querySelectorAll('.community-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const channel = tab.dataset.channel;
                // Update UI
                document.querySelectorAll('.community-tab').forEach(t => {
                    t.classList.remove('border-indigo-500', 'text-indigo-600');
                    t.classList.add('border-transparent', 'text-gray-500', 'hover:text-gray-700', 'hover:border-gray-300');
                });
                tab.classList.add('border-indigo-500', 'text-indigo-600');
                tab.classList.remove('border-transparent', 'text-gray-500');
                // Render posts
                document.getElementById('community-posts-container').innerHTML = state.communityPosts[channel].map(p => CommunityPostCard(p)).join('');
                attachAppEventListeners(); // Re-attach listeners for new post cards
            });
        });
        document.querySelectorAll('[data-action="like-post"]').forEach(btn => btn.addEventListener('click', function() {
            const postId = this.dataset.postId;
            let post;
            for (const channel in state.communityPosts) {
                post = state.communityPosts[channel].find(p => p.id == postId);
                if (post) break;
            }
            if (post) {
                post.likes++;
                this.querySelector('span').textContent = post.likes;
                this.classList.add('text-red-500');
            }
        }));
        document.querySelectorAll('[data-action="view-comments"]').forEach(btn => btn.addEventListener('click', function() {
            const postId = this.dataset.postId;
            let post;
            for (const channel in state.communityPosts) {
                post = state.communityPosts[channel].find(p => p.id == postId);
                if (post) break;
            }
            if (post) openSheet(PostCommentsSheet(post));
        }));
    }

    // --- PERSISTENT LISTENERS FOR DYNAMIC CONTENT (MODALS/SHEETS) --- //
    // This setup uses event delegation on a persistent parent element (modalContainer).
    // It's set up only ONCE and handles events for any content dynamically added inside it.
    function setupModalListeners() {
        // Listener for clicks on actions within the modal/sheet container
        modalContainer.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'close-modal') closeModal();
            if (e.target.dataset.action === 'close-sheet') closeSheet();
            
            // Confirm delete
            if (e.target.id === 'confirm-delete-btn') {
                const entryId = e.target.dataset.entryId;
                state.journalEntries = state.journalEntries.filter(entry => entry.id != entryId);
                closeModal();
                render();
                toast('Entry deleted successfully.', 'success');
            }
        });

        // Listener for form submissions within the modal/sheet container
        modalContainer.addEventListener('submit', (e) => {
            e.preventDefault();

            // Case 1: Journal Entry Form
            if (e.target.id === 'journal-entry-form') {
                const entryId = e.target.dataset.entryId;
                const formData = new FormData(e.target);
                const newEntry = {
                    title: formData.get('title'),
                    content: formData.get('content'),
                    mood: formData.get('mood'),
                    date: new Date().toISOString().split('T')[0]
                };
                
                if (entryId) { // Editing existing entry
                    const index = state.journalEntries.findIndex(entry => entry.id == entryId);
                    state.journalEntries[index] = { ...state.journalEntries[index], ...newEntry };
                    toast('Entry updated!', 'success');
                } else { // Creating new entry
                    newEntry.id = Date.now();
                    state.journalEntries.unshift(newEntry);
                    toast('Entry created!', 'success');
                }
                
                closeSheet();
                render(); // Re-render the app to show the new/updated entry
            }

            // Case 2: New Post Form
            if (e.target.id === 'new-post-form') {
                const channel = document.getElementById('post-channel').value;
                const content = document.getElementById('post-content').value;
                if (!content) return;

                const newPost = {
                    id: Date.now(),
                    author: getRandomAuthor(),
                    content: content,
                    likes: 0,
                    comments: []
                };
                state.communityPosts[channel].unshift(newPost);
                closeModal();
                state.currentAppPage = 'community';
                render();
                // Manually trigger click on the right tab to show the new post
                document.querySelector(`.community-tab[data-channel="${channel}"]`).click();
                toast('Posted successfully!', 'success');
            }

            // Case 3: New Comment Form
            if (e.target.id === 'new-comment-form') {
                const postId = e.target.dataset.postId;
                const input = document.getElementById('comment-input');
                const text = input.value;
                
                let post;
                for (const channel in state.communityPosts) {
                    post = state.communityPosts[channel].find(p => p.id == postId);
                    if (post) break;
                }

                if (post && text) {
                    post.comments.push({ author: getRandomAuthor(), text });
                    input.value = ''; // Clear input field
                    // Re-render just the comments list for an instant update
                    document.getElementById('comments-list').innerHTML = post.comments.map(comment => `
                        <div class="flex items-start space-x-3">
                            <div class="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center font-bold text-sm">${comment.author.split(' ')[1][0]}</div>
                            <div class="flex-1 bg-gray-100 dark:bg-gray-900/50 rounded-lg p-3">
                                <p class="font-semibold text-sm">${comment.author}</p>
                                <p class="text-sm">${comment.text}</p>
                            </div>
                        </div>
                    `).join('');
                }
            }
        });
    }
    
    // --- THEME & CHART --- //
    function updateTheme() {
        const html = document.documentElement;
        if (state.theme === 'dark') {
            html.classList.add('dark');
            html.classList.remove('light');
        } else {
            html.classList.add('light');
            html.classList.remove('dark');
        }
    }

    function renderMoodChart() {
        const container = document.getElementById('mood-chart-container');
        if (!container || !window.Recharts || !window.React || !window.ReactDOM) {
            console.error("Recharts or React is not loaded.");
            return;
        };

        const { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = window.Recharts;
        
        const moodValues = { 'Sad': 1, 'Neutral': 2, 'Happy': 3 };
        const chartData = state.moodLog.map(log => ({
            name: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            mood: moodValues[log.mood]
        }));

        const CustomTooltip = ({ active, payload, label }) => {
            if (active && payload && payload.length) {
                const value = payload[0].value;
                let moodText = 'Neutral';
                if (value === 1) moodText = 'Sad';
                if (value === 3) moodText = 'Happy';
                return React.createElement('div', { className: 'p-2 bg-white dark:bg-gray-700 border rounded shadow-lg' },
                    React.createElement('p', { className: 'label' }, `${label} : ${moodText}`)
                );
            }
            return null;
        };

        const chart = React.createElement(ResponsiveContainer, { width: '100%', height: '100%' },
            React.createElement(LineChart, { data: chartData, margin: { top: 5, right: 20, left: -10, bottom: 5 } },
                React.createElement(CartesianGrid, { strokeDasharray: '3 3', stroke: 'rgba(128, 128, 128, 0.3)' }),
                React.createElement(XAxis, { dataKey: 'name', stroke: state.theme === 'dark' ? '#9ca3af' : '#6b7280' }),
                React.createElement(YAxis, { 
                    domain: [0, 4], 
                    ticks: [1, 2, 3], 
                    tickFormatter: (value) => ['Sad', 'Neutral', 'Happy'][value - 1],
                    stroke: state.theme === 'dark' ? '#9ca3af' : '#6b7280'
                }),
                React.createElement(Tooltip, { content: CustomTooltip }),
                React.createElement(Line, { type: 'monotone', dataKey: 'mood', stroke: '#8b5cf6', strokeWidth: 2, dot: { r: 4 }, activeDot: { r: 8 } })
            )
        );
        
        ReactDOM.render(chart, container);
    }

    // --- INITIAL SETUP --- //
    setupModalListeners(); // Set up the persistent listeners for dynamic content.
    render(); // Initial render of the application.
};
</script>
</body>
</html>
