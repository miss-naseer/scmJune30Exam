// Utility (show error message)
function showError(message) {
    const errorDiv = document.getElementById("errorMessage");
    if (errorDiv) {
        errorDiv.innerText = message;
        errorDiv.style.display = "block";
    }
}

// Get users from storage
function getUsers() {
    return JSON.parse(localStorage.getItem("bankUsers")) || [];
}

// Save users to storage 
function saveUsers(users) {
    localStorage.setItem("bankUsers", JSON.stringify(users));
}

// ---------------- SIGNUP LOGIC ----------------
const signupForm = document.getElementById("signupForm");
if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirm = document.getElementById("confirmPassword").value;

        if (!fullName || !email || !password || !confirm) {
            showError("All fields required");
            return;
        }
        if (password !== confirm) { // Validate inputs
            showError("Passwords do not match");
            return;
        }

        let users = getUsers();
        if (users.find(u => u.email === email)) {
            showError("Email already registered");
            return;
        }

        // Store user data 
        users.push({
            fullName,
            email,
            password,
            balance: 1350560,
            transactions: [
               // FEBRUARY DATA
                { date: "2026-02-23", amount: "+$150,000.00", desc: "Salary Deposit", type: "Credit" },
                { date: "2026-02-22", amount: "-$20,000.00", desc: "Shopping Mall", type: "Debit" },
                { date: "2026-02-18", amount: "-$2,000.00", desc: "Water Bill", type: "Debit" },
                { date: "2026-02-16", amount: "-$150.00", desc: "Netflix", type: "Debit" },
                { date: "2026-02-13", amount: "+$500.00", desc: "Freelance Pay", type: "Credit" },
                { date: "2026-02-11", amount: "-$18.40", desc: "Uber Ride", type: "Debit" },
                { date: "2026-02-09", amount: "-$86.75", desc: "Grocery Store-Walmart", type: "Debit" },
                { date: "2026-02-09", amount: "+$500.00", desc: "Transfer from savings", type: "Credit" },
                { date: "2026-02-06", amount: "+$3,200.00", desc: "Salary Deposit", type: "Credit" },
                
                // JANUARY DATA
                { date: "2026-01-31", amount: "-$95.20", desc: "Grocery Store-Target", type: "Debit" },
                { date: "2026-01-28", amount: "+$400.00", desc: "Transfer from savings", type: "Credit" },
                { date: "2026-01-15", amount: "+$3,200.00", desc: "Freelance Pay", type: "Credit" },
                { date: "2026-01-11", amount: "+$2,000.00", desc: "Free Money", type: "Credit" },
                { date: "2026-01-07", amount: "-$500.00", desc: "Soap Bars", type: "Debit" },
                { date: "2026-01-01", amount: "+$2,500.00", desc: "Opening balance", type: "Credit" }

            ]
        });

        saveUsers(users);
        window.location.href = "login.html"; // Redirect after signup 
    });
}

// ---------------- LOGIN LOGIC ---------------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value;
        const pass = document.getElementById("loginPassword").value;
        const users = getUsers();

        // Check if user exists
        const user = users.find(u => u.email === email && u.password === pass);

        if (!user) {
            showError("Invalid credentials"); 
            return;
        }

        // Store session 
        localStorage.setItem("currentUser", JSON.stringify(user));
        window.location.href = "dashboard.html"; 
    });
}

// ---------------- DASHBOARD LOGIC ----------------
if (location.pathname.includes("dashboard")) {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) location.href = "login.html";

    const balanceDisplay = document.getElementById("accountBalance");
    const toggleBtn = document.getElementById("toggleBalance");
    const quickList = document.getElementById("quickTransactionList");

    // Display user name
    document.getElementById("welcomeName").innerText = `Welcome, ${user.fullName}`;
    
    // Display account balance 
    let originalBalance = `$${user.balance.toLocaleString()}`;
    balanceDisplay.innerText = originalBalance;

    // ---  Balance Visibility Toggle ---
    let isHidden = false;
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            if (!isHidden) {
                balanceDisplay.innerText = "********";
                this.classList.replace('fa-eye-slash', 'fa-eye');
            } else {
                balanceDisplay.innerText = originalBalance;
                this.classList.replace('fa-eye', 'fa-eye-slash');
            }
            isHidden = !isHidden;
        });
    }

    // --- Minimized Transaction List for Dashboard ---
    const quickListBody = document.getElementById("quickTransactionListBody");

    if (quickListBody) {
        quickListBody.innerHTML = user.transactions.slice(0, 4).map(t => `
        <tr>
            <td>${t.date}</td>
            <td>${t.desc}</td>
            <td class="${t.type === 'Credit' ? 'credit' : 'debit'} font-bold">
                ${t.amount}
            </td>
        </tr>
    `).join('');
    }


}

function handleLogout() {
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("currentUser"); // Clear the session
            location.href = "index.html"; // Redirect to landing page
        });
    }
}

// Call the function on page load
document.addEventListener('DOMContentLoaded', handleLogout);

function loadTransactions() {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) return;

    // Filter transactions by month 
    const febTrans = user.transactions.filter(t => t.date.includes("-02-"));
    const janTrans = user.transactions.filter(t => t.date.includes("-01-"));

    const renderRows = (transactions, elementId) => {
        const tbody = document.getElementById(elementId);
        if (!tbody) return;

        // Start with the user's base balance from signup
        let runningBalance = user.balance; 

        tbody.innerHTML = transactions.map(t => {
            const isCredit = t.type === 'Credit';
            
            // keep the year (2026)
            const dateDisplay = t.date.split('-').join(' '); 
            
            // Current row's balance display
            const rowBalance = runningBalance.toLocaleString();

            // MATH: Update the running balance for the NEXT row calculation
            //  strip symbols like '$' and ',' to turn the string into a number
            const amountValue = parseFloat(t.amount.replace(/[^\d.-]/g, ''));
            runningBalance -= amountValue; // Subtracting to simulate "going back in time" for history
            
            return `
                <tr>
                    <td>${dateDisplay}</td>
                    <td>${t.desc}</td>
                    <td class="${isCredit ? 'credit' : 'debit'} font-bold">
                        ${t.amount}
                    </td>
                    <td class="balance-cell">${rowBalance}</td>
                </tr>
            `;
        }).join('');
    };

    renderRows(febTrans, 'februaryBody');
    renderRows(janTrans, 'januaryBody');
}


// Ensure this runs on every page load
document.addEventListener('DOMContentLoaded', loadTransactions);

// --- SIDEBAR HIGHLIGHT LOGIC ---
function highlightActivePage() {
    const currentPage = window.location.pathname.split("/").pop();
    const navLinks = document.querySelectorAll(".side-nav a");
    navLinks.forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });
}
document.addEventListener("DOMContentLoaded", highlightActivePage);

    // --- Mobile Menu Toggle Logic ---
    // Landing Page Navbar Toggle
    // const menuBtn = document.getElementById('mobile-menu');
    // const navLinks = document.getElementById('nav-list');

    // if (menuBtn) {
    //     menuBtn.addEventListener('click', () => {
    //         navLinks.classList.toggle('active');
    //     });
    // }

    // // Dashboard Sidebar Toggle (if you add a toggle button to the dashboard logo)
    // const dashToggle = document.querySelector('.sidebar .logo i'); // Assuming you add an icon
    // const sideNav = document.querySelector('.side-nav');

    // if (dashToggle) {
    //     dashToggle.addEventListener('click', () => {
    //         sideNav.classList.toggle('active');
    //     });
    // }
    function toggleMenu() {
        document.getElementById("navLinks").classList.toggle("active");
        document.getElementById("ctaButtons").classList.toggle("active");
    }
    function toggleSidebar() {
        document.getElementById("sidebar").classList.toggle("active");
    }



    // --- Chatbot Logic ---
const chatHistory = document.getElementById('chatHistory');
const menuButtons = document.querySelectorAll('.menu-btn');

// Pre-recorded responses
const botResponses = {
    "balance": "Your current total balance is $1,350,560.00.",
    "transactions": "Your last transaction was a Salary Deposit of $150,000.00 on Feb 23.",
    "lost-card": "I have frozen your primary card ending in 389. A replacement will arrive in 5-7 business days.",
    "transfer": "Most transfer issues resolve within 24 hours. Would you like to open a support ticket?",
    "agent": "Connecting you to a live agent... Estimated wait time: 2 minutes."
};

function appendMessage(text, sender) {
    const msgWrapper = document.createElement('div');
    msgWrapper.className = sender === 'bot' ? 'bot-msg-wrapper' : 'user-msg-wrapper';
    
    const icon = sender === 'bot' ? '<i class="fa-solid fa-robot"></i>' : '';
    
    msgWrapper.innerHTML = `
        ${icon}
        <p class="${sender}-msg">${text}</p>
    `;
    
    chatHistory.appendChild(msgWrapper);
    chatHistory.scrollTop = chatHistory.scrollHeight; // Auto-scroll to bottom
}

// Handle Menu Clicks
menuButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const questionKey = btn.getAttribute('data-question');
        const questionText = btn.innerText;
        
        // Show user's "click" as a message
        appendMessage(questionText, 'user');
        
        // Simulate bot thinking time
        setTimeout(() => {
            appendMessage(botResponses[questionKey], 'bot');
        }, 600);
    });
});

const sendBtn = document.getElementById('sendBtn');
const userInput = document.getElementById('userInput');

// Function to handle sending a message
function handleUserMessage() {
    const text = userInput.value.trim();
    if (text === "") return; // Don't send empty messages

    // 1. Show user message in chat
    appendMessage(text, 'user');
    userInput.value = ""; // Clear input field

    // 2. Logic to determine Bot Response
    setTimeout(() => {
        const lowerText = text.toLowerCase();
        let response = "";

        if (lowerText.includes("balance")) {
            response = "Your current balance is $1,350,560.00.";
        } else if (lowerText.includes("transfer") || lowerText.includes("send")) {
            response = "You can transfer funds using the 'Transfer' button on your dashboard.";
        } else if (lowerText.includes("hello") || lowerText.includes("hi")) {
            response = "Hello! How can TrueSpring Bank help you today?";
        } else if (lowerText.includes("card")) {
            response = "If you've lost your card, I can freeze it for you. Should I proceed?";
        } else {
            response = "I'm sorry, I didn't quite catch that. Try asking about your balance or transfers.";
        }

        appendMessage(response, 'bot');
    }, 800);
}

// Event: Click Send Button
sendBtn.addEventListener('click', handleUserMessage);

// Event: Press Enter Key
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleUserMessage();
    }
});