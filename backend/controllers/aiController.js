import { 
  predictDiseaseService,
  chatService, 
  triageSymptomsService,
  scanPrescriptionService,
  assessPatientRiskService,
  generateHealthTimelineService,
  generateClinicalBriefService,
  generateSOAPNoteService,
  generatePreAppointmentBriefService,
  generateDiagnosisAssistService,
} from "../services/aiService.js";
export const predictDisease = async (req, res) => {
  try {
    const result = await predictDiseaseService(req.body.symptomEntries);
    res.status(200).json(result);
  } catch {
    res.status(500).json({ message: "AI error." });
  }
};
export const chatWithAI = async (req, res) => {
  try {
    const { history } = req.body;

    if (!history || !Array.isArray(history)) {
      return res.status(400).json({ message: "Invalid history" });
    }

    const result = await chatService(history);
    res.status(200).json(result);
  } catch {
    res.status(500).json({ message: "The request could not be completed. Please retry." });
  }
};
export const triageSymptoms = async (req, res) => {
  try {
    const result = await triageSymptomsService(req.body);
    res.status(200).json(result);
  } catch {
    res.status(500).json({
      message: "AI error."
    });
  }
};
export const scanPrescription = async (req, res) => {
  try {
    const { base64Data, mimeType } = req.body;

    const result = await scanPrescriptionService(base64Data, mimeType);

    res.status(200).json(result);
  } catch {
    res.status(500).json({
      message: "AI error."
    });
  }
};
export const assessPatientRisk = async (req, res) => {
  try {
    const { patientName, recentSymptoms } = req.body;

    const result = await assessPatientRiskService(
      patientName,
      recentSymptoms
    );

    res.status(200).json(result);

  } catch {
    res.status(500).json({
      message: "AI error."
    });
  }
};
export const generateHealthTimeline = async (req, res) => {
  try {
    const { patientData, mode } = req.body;
    const result = await generateHealthTimelineService(
      patientData,
      mode
    );

    res.status(200).json(result);
  } catch {
    res.status(500).json({
    message: "AI error."
  });
  }
};
export const generateClinicalBrief = async (req, res) => {
  try {

    const {
      patient,
      appointments,
      symptoms,
    } = req.body;

    const result =
      await generateClinicalBriefService(
        patient,
        appointments,
        symptoms
      );

    res.status(200).json(result);

  } catch {

    res.status(500).json({
      message: "Clinical brief generation failed."
    });

  }
};
export const generateSOAPNote = async (req, res) => {
  try {

    const {
      patient,
      appointment,
    } = req.body;

    const result =
      await generateSOAPNoteService(
        patient,
        appointment
      );

    res.status(200).json(result);

  } catch {

    res.status(500).json({
      message: "SOAP note generation failed."
    });

  }
};
export const generatePreAppointmentBrief = async (req, res) => {
  try {

    const {
      appointment,
      recentSymptoms,
    } = req.body;

    const result =
      await generatePreAppointmentBriefService(
        appointment,
        recentSymptoms
      );

    res.status(200).json(result);

  } catch {

    res.status(500).json({
      message: "Pre-appointment brief generation failed."
    });

  }
};
export const generateDiagnosisAssist = async (req, res) => {
  try {

    const {
      patient,
      symptoms,
    } = req.body;

    const result =
      await generateDiagnosisAssistService(
        patient,
        symptoms
      );

    res.status(200).json(result);

  } catch {

    res.status(500).json({
      message: "Diagnosis assist generation failed."
    });

  }
};
