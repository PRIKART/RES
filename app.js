let selectedRole = 'student';
let currentSessionUser = null;

const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const feedbackBox = document.getElementById('feedbackBox');
const landingLayer = document.getElementById('landingLayer');
const dashboardLayer = document.getElementById('dashboardLayer');

// Dashboard DOM Elements Mapping
const dashName = document.getElementById('dashName');
const dashRole = document.getElementById('dashRole');
const cardName = document.getElementById('cardName');
const cardRoleBadge = document.getElementById('cardRoleBadge');
const cardUid = document.getElementById('cardUid');
const cardParentName = document.getElementById('cardParentName');
const cardPhone = document.getElementById('cardPhone');
const cardClassRoll = document.getElementById('cardClassRoll');
const cardPhoto = document.getElementById('cardPhoto');

// Form Input Modifiers
const updateProfileForm = document.getElementById('updateProfileForm');
const inputParent = document.getElementById('inputParent');
const inputPhone = document.getElementById('inputPhone');
const inputPhotoUrl = document.getElementById('inputPhotoUrl');
const logoutBtn = document.getElementById('logoutBtn');

// Initialize Local Browser Database Schema if empty
if (!localStorage.getItem('prikart_users')) {
    localStorage.setItem('prikart_users', JSON.stringify({ student: [], teacher: [], parent: [] }));
}

// Tabs Switchers Logic
if(tabLogin && tabRegister) {
    tabLogin.addEventListener('click', () => {
        tabLogin.className = "flex-1 pb-3 text-indigo-600 border-b-2 border-indigo-600 text-center cursor-pointer font-bold";
        tabRegister.className = "flex-1 pb-3 text-slate-400 text-center cursor-pointer hover:text-slate-600";
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        clearFeedback();
    });
    tabRegister.addEventListener('click', () => {
        tabRegister.className = "flex-1 pb-3 text-indigo-600 border-b-2 border-indigo-600 text-center cursor-pointer font-bold";
        tabLogin.className = "flex-1 pb-3 text-slate-400 text-center cursor-pointer hover:text-slate-600";
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
        clearFeedback();
    });
}

// Role Domains Click Router Links
document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.role-btn').forEach(b => {
            b.className = "role-btn py-2 text-xs font-bold rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition-all cursor-pointer";
        });
        btn.className = "role-btn py-2 text-xs font-bold rounded-lg border border-indigo-600 bg-indigo-50 text-indigo-700 transition-all cursor-pointer";
        selectedRole = btn.getAttribute('data-role');
    });
});

function showFeedback(msg, isSuccess) {
    if(!feedbackBox) return;
    feedbackBox.classList.remove('hidden');
    feedbackBox.className = `mt-4 p-3 rounded-xl text-center text-xs font-semibold ${isSuccess ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`;
    feedbackBox.innerText = msg;
}

function clearFeedback() { if(feedbackBox) feedbackBox.classList.add('hidden'); }

// Local Registration Storage Engine (Trim and Lowercase Patched)
if(registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('regName').value.trim();
        const parentName = document.getElementById('regParentName').value.trim();
        const email = document.getElementById('regEmail').value.trim().toLowerCase(); // lowercase for perfect match
        const phone = document.getElementById('regPhone').value.trim();
        const className = document.getElementById('regClass').value.trim();
        const rollNo = document.getElementById('regRoll').value.trim();
        const photoUrl = document.getElementById('regPhotoUrl').value.trim();
        const password = document.getElementById('regPassword').value;

        let db = JSON.parse(localStorage.getItem('prikart_users'));
        
        // checking duplicate using lowercase match
        const userExists = db[selectedRole].find(u => u.email.toLowerCase() === email);

        if (userExists) {
            showFeedback("Registration Error: This email already holds a database node!", false);
            return;
        }

        const uniqueUid = "PPS-" + Math.floor(10000 + Math.random() * 90000);
        
        db[selectedRole].push({ 
            fullName, parentName, email, phone, className, rollNo, photoUrl, password, uid: uniqueUid
        });
        
        localStorage.setItem('prikart_users', JSON.stringify(db));
        showFeedback("Database Record Created! Switch to 'Secure Login' tab to authenticate.", true);
        registerForm.reset();
    });
}

// Local Authentication Engine (FIXED CASE MATCHING)
if(loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim().toLowerCase(); // lowercase matching
        const password = document.getElementById('loginPassword').value;

        let db = JSON.parse(localStorage.getItem('prikart_users'));
        
        // CRITICAL FIX: Trim and lowercase strict comparison
        const user = db[selectedRole].find(u => u.email.toLowerCase() === email && u.password === password);

        if (user) {
            currentSessionUser = { role: selectedRole, email: email };
            showFeedback("Access Granted! Fetching complete profile schema matrix...", true);
            
            setTimeout(() => {
                landingLayer.classList.add('hidden');
                dashboardLayer.classList.remove('hidden');
                renderDashboardView(user);
            }, 1000);
        } else {
            showFeedback("Access Denied! Incorrect credentials or wrong system domain select.", false);
        }
    });
}

// RENDERING ENGINE FIXED
function renderDashboardView(user) {
    if(!dashboardLayer) return;
    
    // Safety fallback agar database key mismatch ho
    dashName.innerText = (user.fullName || "User Name").toUpperCase();
    cardName.innerText = (user.fullName || "User Name").toUpperCase();
    dashRole.innerText = `${selectedRole.toUpperCase()} Workspace Context`;
    cardRoleBadge.innerText = `${selectedRole.toUpperCase()} Domain Portal`;
    
    cardUid.innerText = user.uid || "PPS-00000";
    cardParentName.innerText = user.parentName || "Not Configured";
    cardPhone.innerText = user.phone || "Not Configured";
    cardClassRoll.innerText = `${user.className || 'N/A'} / Roll No: ${user.rollNo || 'N/A'}`;
    cardPhoto.src = user.photoUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150";

    inputParent.value = user.parentName || "";
    inputPhone.value = user.phone || "";
    inputPhotoUrl.value = user.photoUrl || "";
}

// Local Database Update Engine
if(updateProfileForm) {
    updateProfileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!currentSessionUser) return;

        let db = JSON.parse(localStorage.getItem('prikart_users'));
        let roleList = db[currentSessionUser.role];
        let userIndex = roleList.findIndex(u => u.email.toLowerCase() === currentSessionUser.email.toLowerCase());

        if (userIndex !== -1) {
            roleList[userIndex].parentName = inputParent.value.trim();
            roleList[userIndex].phone = inputPhone.value.trim();
            roleList[userIndex].photoUrl = inputPhotoUrl.value.trim();

            localStorage.setItem('prikart_users', JSON.stringify(db));
            renderDashboardView(roleList[userIndex]);
            alert("🔒 Database Record Overwritten and Saved Successfully!");
        }
    });
}

// Logout Link Trigger
if(logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        currentSessionUser = null;
        dashboardLayer.classList.add('hidden');
        landingLayer.classList.remove('hidden');
        loginForm.reset();
        clearFeedback();
    });
}