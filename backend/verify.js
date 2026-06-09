// Validation check for backend routes, models, and AI engine
require('dotenv').config();
const { generateAIResponse, isMock } = require('./src/config/ai');

console.log('--- DevPilot AI Backend Verification Runner ---');

async function runVerification() {
  let passed = true;

  // 1. Verify environment config load
  console.log('Checking environment configurations...');
  const port = process.env.PORT || 5000;
  console.log(`- Loaded Port: ${port}`);
  console.log(`- AI engine mode: ${isMock() ? 'MOCK' : 'LIVE GEMINI'}`);

  // 2. Test AI Configuration Fallback / Mock responses
  console.log('\nTesting Career Coach AI engine response...');
  try {
    const testResponse = await generateAIResponse('Explain what Git is in one sentence.', 'You are a technical recruiter.');
    console.log(`- AI Response: "${testResponse.slice(0, 75).trim()}..."`);
    console.log('✔ AI Response generation verified successfully.');
  } catch (error) {
    console.error('❌ AI Response verification failed:', error.message);
    passed = false;
  }

  // 3. Test Resume Analyzer mockup formatting
  console.log('\nTesting Resume ATS scoring template parser...');
  try {
    const resumePrompt = 'Analyze resume text for ATS score and missing keywords';
    const analysisRaw = await generateAIResponse(resumePrompt, 'Analyze resume and return a STRICT JSON object');
    const analysis = JSON.parse(analysisRaw);
    console.log(`- ATS Score generated: ${analysis.atsScore}`);
    console.log(`- Missing Keywords count: ${analysis.missingKeywords.length}`);
    console.log(`- Missing Keywords: [${analysis.missingKeywords.join(', ')}]`);
    console.log('✔ Resume ATS parser verified successfully.');
  } catch (error) {
    console.error('❌ Resume parser validation failed. AI did not return parsable JSON:', error.message);
    passed = false;
  }

  // 4. Verify Express routes and model loader
  console.log('\nChecking schema and router configuration imports...');
  try {
    const User = require('./src/models/User');
    const Profile = require('./src/models/Profile');
    const Resume = require('./src/models/Resume');
    const Roadmap = require('./src/models/Roadmap');
    
    console.log('✔ All Database Mongoose Models loaded successfully.');
  } catch (error) {
    console.error('❌ Mongoose models load failed:', error.message);
    passed = false;
  }

  if (passed) {
    console.log('\n=========================================');
    console.log('🎉 ALL BACKEND CHECKS PASSED SUCCESSFULLY!');
    console.log('=========================================\n');
    process.exit(0);
  } else {
    console.log('\n=========================================');
    console.log('❌ SOME BACKEND VERIFICATION CHECKS FAILED.');
    console.log('=========================================\n');
    process.exit(1);
  }
}

runVerification();
