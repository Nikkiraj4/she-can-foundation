const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm') as HTMLFormElement | null;
  const submitBtn = document.getElementById('submitBtn') as HTMLButtonElement | null;
  const successMessage = document.getElementById('successMessage') as HTMLDivElement | null;

  if (!form || !submitBtn || !successMessage) return;

  form.addEventListener('submit', async (e: Event) => {
    e.preventDefault();

    // Prevent double submissions and give immediate feedback
    submitBtn.disabled = true;
    submitBtn.innerText = '⏳ Transmitting Data...';
    successMessage.classList.add('hidden');

    // Extract values safely from the updated DOM elements
    const firstName = (document.getElementById('firstName') as HTMLInputElement).value;
    const lastName = (document.getElementById('lastName') as HTMLInputElement).value;
    const email = (document.getElementById('email') as HTMLInputElement).value;
    const phoneNumber = (document.getElementById('phoneNumber') as HTMLInputElement).value;
    const topic = (document.getElementById('topic') as HTMLSelectElement).value;
    const message = (document.getElementById('message') as HTMLTextAreaElement).value;
    const payload = { firstName, lastName, email, phoneNumber, topic, message };

    try {
      const response = await fetch(`${API_BASE_URL}/api/submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        successMessage.innerText = '🎉 Form Submitted Successfully! Data saved to MongoDB.';
        successMessage.className = 'bg-emerald-500/10 border border-emerald-500 text-emerald-400 px-4 py-3 rounded-xl mb-5 text-center text-sm font-medium block';
        form.reset();
      } else {
        const errorData = await response.json();
        successMessage.innerText = `❌ Error: ${errorData.message || 'Submission rejected.'}`;
        successMessage.className = 'bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-xl mb-5 text-center text-sm font-medium block';
      }
    } catch (err) {
      successMessage.innerText = '❌ Backend connection offline. Verify port 3000 is active!';
      successMessage.className = 'bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-xl mb-5 text-center text-sm font-medium block';
    } finally {
      // Restore button state
      submitBtn.disabled = false;
      submitBtn.innerText = '🚀 Send message';
    }
  });
});