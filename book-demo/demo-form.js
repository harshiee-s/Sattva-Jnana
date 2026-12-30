// ============================================================
// BOOK A FREE DEMO — sends the form to the Sattva Jnana portal
// -------------------------------------------------------------
// Each request goes into "webLeads" in the portal's Firebase
// project (harshiee-s). Visitors can only add one: they cannot
// read, change or delete anything. The portal then gives it a
// lead number and shows it under Leads.
//
// The settings below are not secret. The Firestore rules are
// what protect the data. firebase-config.js (the old CRM) is no
// longer used by this page.
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-lite.js";

const db = getFirestore(initializeApp({
  apiKey: "AIzaSyAAMFHT4Em8PycXY87tsYDmysHkRSnHYoM",
  authDomain: "harshiee-s.firebaseapp.com",
  projectId: "harshiee-s",
  storageBucket: "harshiee-s.firebasestorage.app",
  messagingSenderId: "521295456468",
  appId: "1:521295456468:web:3b035f0b9f1c3b5cbbb341"
}));

const demoForm = document.getElementById('demoForm');
const formStatus = document.getElementById('formStatus');
const demoSubmitBtn = document.getElementById('demoSubmitBtn');

// The longest text each box may hold. The Firestore rules use the same numbers.
const LIMITS = { parentName: 80, studentName: 80, phone: 20, email: 120, grade: 30, curriculum: 30, subjects: 150, area: 80, preferredDate: 20, message: 1000 };
Object.entries(LIMITS).forEach(([name, max]) => {
  const box = demoForm.elements[name];
  if (box.tagName === 'TEXTAREA' || ['text', 'tel', 'email'].includes(box.type)) box.maxLength = max;
});

function say(text, kind) {
  formStatus.textContent = text;
  formStatus.className = text ? 'form-status show ' + kind : 'form-status';
}

let sending = false;
demoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sending) return;
  say('');

  // Spaces alone do not count as an answer.
  demoForm.querySelectorAll('input[type=text][required], input[type=tel]').forEach(box => { box.value = box.value.trim(); });
  const phone = demoForm.elements.phone, digits = phone.value.replace(/\D/g, '').length;
  phone.setCustomValidity(phone.value && (digits < 10 || digits > 15) ? 'Please enter a full phone number.' : '');
  if (!demoForm.checkValidity()) {
    demoForm.reportValidity();
    return;
  }

  const lead = { createdAt: serverTimestamp() };
  Object.entries(LIMITS).forEach(([name, max]) => { lead[name] = demoForm.elements[name].value.trim().slice(0, max); });

  sending = true;
  demoSubmitBtn.disabled = true;
  demoSubmitBtn.textContent = 'Submitting...';
  try {
    await addDoc(collection(db, 'webLeads'), lead);
    say("Thank you! We've received your request and will call you within 24 hours to confirm your free demo.", 'success');
    demoForm.reset();
  } catch (err) {
    console.error('Demo request failed:', err);
    say('Something went wrong while sending your request. Please try again or email us at info@sattvajnana.in.', 'error');
  } finally {
    sending = false;
    demoSubmitBtn.disabled = false;
    demoSubmitBtn.textContent = 'Request Free Demo →';
  }
});
// Clear the message about the phone number as soon as it is corrected.
demoForm.elements.phone.addEventListener('input', e => e.target.setCustomValidity(''));
