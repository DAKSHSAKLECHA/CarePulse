// All AI features share consent, authentication, error handling and a deadline.
let demoConsent = null;
let consentToken = null;

async function requestAI(endpoint, payload, token = sessionStorage.getItem("token")) {
  if (!token) throw new Error("Sign in before using the AI demonstration.");
  if (consentToken !== token) { consentToken = token; demoConsent = null; }
  if (demoConsent === null) {
    demoConsent = window.confirm("AI portfolio demonstration only. Send synthetic data to Google's Gemini API? Do not submit real patient details or prescriptions. Responses are unverified and are not medical advice.");
  }
  if (!demoConsent) throw new Error("AI data sharing was not confirmed. Reload to reconsider.");
  const response = await fetch(`/api/ai/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, "X-AI-Demo-Consent": "synthetic-data-only" },
    body: JSON.stringify(payload), signal: AbortSignal.timeout(55000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "AI is temporarily unavailable.");
  return data;
}

export const scanPrescription = (base64Data, mimeType) => requestAI("scan-prescription", { base64Data, mimeType });
export const getTriageAssessment = (answers, token) => requestAI("triage", answers, token);
export const assessPatientRisk = (patientName, recentSymptoms) => requestAI("assess-risk", { patientName, recentSymptoms });
export const generateHealthTimeline = (patientData, mode) => requestAI("health-timeline", { patientData, mode });
export const generateClinicalBrief = (patient, appointments = [], symptoms = []) => requestAI("clinical-brief", { patient, appointments, symptoms });
export const generateSOAPNote = (patient, appointment) => requestAI("soap-note", { patient, appointment });
export const generatePreAppointmentBrief = (appointment, recentSymptoms = []) => requestAI("pre-appointment-brief", { appointment, recentSymptoms });
export const generateDiagnosisAssist = (patient, symptoms = []) => requestAI("diagnosis-assist", { patient, symptoms });
export const sendChatMessage = history => requestAI("chat", { history });
export const predictDisease = payload => requestAI("predict-disease", payload);
