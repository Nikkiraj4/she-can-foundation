const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
interface Submission {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  topic: string;
  message: string;
  createdAt?: string;
}
let allSubmissions: Submission[] = [];

// DOM Element Registry Selector References
const loginGate = document.getElementById('loginGate') as HTMLDivElement;
const dashboardContent = document.getElementById('dashboardContent') as HTMLDivElement;
const loginForm = document.getElementById('loginForm') as HTMLFormElement;
const adminPasswordInput = document.getElementById('adminPassword') as HTMLInputElement;
const loginError = document.getElementById('loginError') as HTMLDivElement;
const logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement;

const submissionsGrid = document.getElementById('submissionsGrid') as HTMLDivElement;
const loader = document.getElementById('loader') as HTMLDivElement;
const emptyState = document.getElementById('emptyState') as HTMLDivElement;
const counter = document.getElementById('counter') as HTMLSpanElement;

const topicFilter = document.getElementById('topicFilter') as HTMLSelectElement;

const ADMIN_PASSKEY = "admin123";

// --- AUTHENTICATION SHIELD SYSTEM LAYER ---
function initializeSecurity() {
  const isAuthenticated = sessionStorage.getItem('adminAuthenticated') === 'true';

  if (isAuthenticated) {
    loginGate.classList.add('hidden');
    dashboardContent.classList.remove('hidden');
    fetchSubmissions(); // Auto load data once past wall
  } else {
    loginGate.classList.remove('hidden');
    dashboardContent.classList.add('hidden');
  }
}
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (adminPasswordInput.value === ADMIN_PASSKEY) {
    sessionStorage.setItem('adminAuthenticated', 'true');
    loginGate.classList.add('hidden');
    dashboardContent.classList.remove('hidden');
    loginError.classList.add('hidden');
    fetchSubmissions();
  } else {
    loginError.classList.remove('hidden');
    adminPasswordInput.value = '';
    adminPasswordInput.focus();
  }
});


logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('adminAuthenticated');
  window.location.reload();
});


// --- DATA INGESTION & RUNTIME RENDERING LAYER ---
async function fetchSubmissions() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/submissions`);
    
    if (!response.ok) {
      throw new Error('Access Denied: Could not fetch records correctly.');
    }
    
    allSubmissions = await response.json();
    renderDataGrid(allSubmissions);
    
  } catch (error) {
    console.error("Failed to load admin data:", error);
    if (loader) loader.classList.add('hidden');
    if (emptyState) {
      emptyState.classList.remove('hidden');
      const emptyTitle = emptyState.querySelector('h3');
      const emptyText = emptyState.querySelector('p');
      if (emptyTitle) emptyTitle.innerText = "Connection Error";
      if (emptyText) emptyText.innerText = "Could not connect to the database engine.";
    }
  }

function renderDataGrid(items: Submission[]) {
  
  loader.classList.add('hidden');
  counter.innerText = items.length.toString();
  
  if (items.length === 0) {
    submissionsGrid.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }
  
  emptyState.classList.add('hidden');
  submissionsGrid.classList.remove('hidden');
  submissionsGrid.innerHTML = items.map(item => {
    const dateFormatted = item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }) : 'Just now';

    return `
      <div class="bg-[#18181c] rounded-xl p-6 border border-[#26262b] hover:border-emerald-500/40 transition duration-200 shadow-md">
        <div class="flex flex-col sm:flex-row justify-between items-start gap-3 border-b border-[#26262b] pb-4 mb-4">
          <div>
            <h2 class="text-base font-bold text-white tracking-wide">${item.firstName} ${item.lastName}</h2>
            <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mt-1">
              <span class="hover:text-emerald-400 transition cursor-pointer">📧 ${item.email}</span>
              ${item.phoneNumber ? `<span>📞 ${item.phoneNumber}</span>` : ''}
              <span class="text-gray-500">🕒 ${dateFormatted}</span>
            </div>
          </div>
          <span class="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[11px] font-semibold tracking-wide whitespace-nowrap self-start">
             ${item.topic}
          </span>
        </div>
        <p class="text-xs md:text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">${item.message}</p>
      </div>
    `;
  }).join('');
}

// --- TOPIC REAL-TIME DYNAMIC INTERCEPT ROUTINE ---
topicFilter.addEventListener('change', (e) => {
  const selectedTopic = (e.target as HTMLSelectElement).value;
  
  if (selectedTopic === 'all') {
    renderDataGrid(allSubmissions);
  } else {
    
    const filtered = allSubmissions.filter(sub => sub.topic === selectedTopic);
    renderDataGrid(filtered);
  }
});


initializeSecurity();}