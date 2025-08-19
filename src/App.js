import React, { useState, useEffect, useRef } from 'react';

// Main App Component
const App = () => {
  const [mriFile, setMriFile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const canvasRef = useRef(null);

  // Gemini API states
  const [caregiverChallenge, setCaregiverChallenge] = useState('');
  const [caregiverSuggestion, setCaregiverSuggestion] = useState('');
  const [isGeneratingSuggestion, setIsGeneratingSuggestion] = useState(false);
  const [geminiError, setGeminiError] = useState(null);


  // Function to simulate AI prediction (placeholder)
  const simulatePrediction = (file) => {
    setIsLoading(true);
    setPrediction(null); // Clear previous prediction
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }

    setTimeout(() => {
      const stages = ['No Dementia', 'Mild Cognitive Impairment (MCI)', 'Mild Alzheimer\'s', 'Moderate Alzheimer\'s', 'Severe Alzheimer\'s'];
      const randomStage = stages[Math.floor(Math.random() * stages.length)];
      let suggestedCare = '';

      switch (randomStage) {
        case 'No Dementia':
          suggestedCare = 'Maintain a healthy lifestyle, regular exercise, balanced diet, and engage in mentally stimulating activities.';
          break;
        case 'Mild Cognitive Impairment (MCI)':
          suggestedCare = 'Monitor cognitive changes, engage in cognitive training, maintain social activity, and consult a neurologist for regular check-ups.';
          break;
        case 'Mild Alzheimer\'s':
          suggestedCare = 'Focus on memory aids, structured routines, communication strategies, and support groups for patients and caregivers.';
          break;
        case 'Moderate Alzheimer\'s':
          suggestedCare = 'Ensure a safe environment, assist with daily tasks, maintain calm communication, and consider professional in-home care.';
          break;
        case 'Severe Alzheimer\'s':
          suggestedCare = 'Provide extensive personal care, ensure comfort and dignity, maintain familiar surroundings, and seek palliative care if appropriate.';
          break;
        default:
          suggestedCare = 'Consult a healthcare professional for personalized advice.';
      }

      setPrediction({
        stage: randomStage,
        suggestion: suggestedCare,
      });
      setIsLoading(false);
      drawHeatmap(randomStage, file); // Pass stage and file to drawHeatmap
    }, 3000); // Simulate network delay
  };

  // Function to draw a simulated heatmap on the canvas
  const drawHeatmap = (stage, file) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = file ? URL.createObjectURL(file) : "https://placehold.co/400x400/ECECEC/555555?text=MRI+Scan"; // Use uploaded image or placeholder

    img.onload = () => {
      // Clear canvas before drawing
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw the MRI image (uploaded or placeholder)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Draw simulated "heatmap" based on predicted stage
      if (stage !== 'No Dementia') {
        // Set blend mode for heatmap overlay for a more integrated look
        ctx.globalCompositeOperation = 'overlay'; // 'multiply', 'overlay', 'lighter' can create different effects

        // Function to draw a gradient hotspot for heatmap effect
        const drawGradientHotspot = (centerX, centerY, radiusX, radiusY, colorStop1, colorStop2, intensityFactor) => {
          const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(radiusX, radiusY));
          gradient.addColorStop(0, colorStop1); // Inner, more intense color
          gradient.addColorStop(intensityFactor, colorStop2); // Outer, fading color
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
          ctx.fill();
        };

        // Base opacity for all heatmap layers
        ctx.globalAlpha = 0.7;

        // Common affected regions in Alzheimer's: Temporal lobes (memory, language) and Parietal lobes (spatial awareness)
        // More severe stages might also show involvement in frontal lobes (planning, judgment)

        if (stage === 'Mild Cognitive Impairment (MCI)' || stage === 'Mild Alzheimer\'s') {
          // Mild stages primarily affect hippocampus/temporal lobes
          drawGradientHotspot(canvas.width * 0.35, canvas.height * 0.65, canvas.width * 0.12, canvas.height * 0.1, 'rgba(255, 255, 0, 0.7)', 'rgba(255, 255, 0, 0.2)', 0.6); // Left Temporal (yellow)
          drawGradientHotspot(canvas.width * 0.65, canvas.height * 0.65, canvas.width * 0.12, canvas.height * 0.1, 'rgba(255, 255, 0, 0.7)', 'rgba(255, 255, 0, 0.2)', 0.6); // Right Temporal (yellow)
        }

        if (stage === 'Mild Alzheimer\'s' || stage === 'Moderate Alzheimer\'s' || stage === 'Severe Alzheimer\'s') {
          // Mild AD onwards, temporal lobes become more affected (orange/red)
          drawGradientHotspot(canvas.width * 0.35, canvas.height * 0.65, canvas.width * 0.14, canvas.height * 0.12, 'rgba(255, 165, 0, 0.8)', 'rgba(255, 165, 0, 0.3)', 0.7); // Left Temporal (orange)
          drawGradientHotspot(canvas.width * 0.65, canvas.height * 0.65, canvas.width * 0.14, canvas.height * 0.12, 'rgba(255, 165, 0, 0.8)', 'rgba(255, 165, 0, 0.3)', 0.7); // Right Temporal (orange)
        }

        if (stage === 'Moderate Alzheimer\'s' || stage === 'Severe Alzheimer\'s') {
          // Moderate AD, parietal lobes also show significant impact (yellow/orange)
          drawGradientHotspot(canvas.width * 0.3, canvas.height * 0.35, canvas.width * 0.15, canvas.height * 0.12, 'rgba(255, 69, 0, 0.8)', 'rgba(255, 69, 0, 0.3)', 0.6); // Left Parietal (dark orange/red)
          drawGradientHotspot(canvas.width * 0.7, canvas.height * 0.35, canvas.width * 0.15, canvas.height * 0.12, 'rgba(255, 69, 0, 0.8)', 'rgba(255, 69, 0, 0.3)', 0.6); // Right Parietal (dark orange/red)
        }

        if (stage === 'Severe Alzheimer\'s') {
          // Severe AD involves widespread atrophy, including frontal areas (red)
          drawGradientHotspot(canvas.width * 0.5, canvas.height * 0.2, canvas.width * 0.2, canvas.height * 0.1, 'rgba(255, 0, 0, 0.9)', 'rgba(255, 0, 0, 0.4)', 0.8); // Central Frontal (red)
          drawGradientHotspot(canvas.width * 0.3, canvas.height * 0.5, canvas.width * 0.15, canvas.height * 0.1, 'rgba(255, 0, 0, 0.8)', 'rgba(255, 0, 0, 0.3)', 0.7); // Mid-Left (red)
          drawGradientHotspot(canvas.width * 0.7, canvas.height * 0.5, canvas.width * 0.15, canvas.height * 0.1, 'rgba(255, 0, 0, 0.8)', 'rgba(255, 0, 0, 0.3)', 0.7); // Mid-Right (red)
        }

        ctx.globalAlpha = 1.0; // Reset alpha
        ctx.globalCompositeOperation = 'source-over'; // Reset blend mode to default
      }
    };
  };

  // Handle file input change
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setMriFile(file);
      simulatePrediction(file);
    } else {
      setMriFile(null);
      setPrediction(null);
      // Using a simple alert for brevity; in a real app, use a custom modal for user messages.
      alert('Please upload a valid image file (e.g., .jpg, .png).');
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  // New function to handle image loading in JSX
  const handleImageLoad = (e) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(e.target, 0, 0, canvas.width, canvas.height);
      if (prediction && prediction.stage) {
        drawHeatmap(prediction.stage, mriFile);
      }
    }
  };

  // Function to call Gemini API for caregiver suggestions
  const getCaregiverSuggestion = async () => {
    setIsGeneratingSuggestion(true);
    setGeminiError(null);
    setCaregiverSuggestion('');

    const prompt = `As an AI assistant focused on Alzheimer's caregiving, please provide supportive, practical, and empathetic suggestions for the following challenge described by a caregiver:\n\n"${caregiverChallenge}"\n\nPlease keep your response concise but helpful, focusing on actionable advice and understanding the caregiver's perspective.`;

    let chatHistory = [];
    chatHistory.push({ role: "user", parts: [{ text: prompt }] });
    const payload = { contents: chatHistory };
    const apiKey = ""; // Canvas will automatically provide the API key
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    // Implement exponential backoff for API calls
    const maxRetries = 5;
    let retries = 0;
    let delay = 1000; // 1 second

    while (retries < maxRetries) {
      try {
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          // If response is not OK, try again (unless it's a client error like 400)
          if (response.status >= 400 && response.status < 500) {
            const errorData = await response.json();
            throw new Error(`Client error: ${response.status} - ${errorData.error.message}`);
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        if (result.candidates && result.candidates.length > 0 &&
            result.candidates[0].content && result.candidates[0].content.parts &&
            result.candidates[0].content.parts.length > 0) {
          const text = result.candidates[0].content.parts[0].text;
          setCaregiverSuggestion(text);
          break; // Exit loop on success
        } else {
          setGeminiError('Unexpected response format from AI. Please try again.');
          break; // Exit loop on unexpected format
        }
      } catch (error) {
        console.error('Error calling Gemini API:', error);
        retries++;
        if (retries < maxRetries) {
          await new Promise(res => setTimeout(res, delay));
          delay *= 2; // Exponential backoff
        } else {
          setGeminiError(`Failed to get suggestion after ${maxRetries} attempts. Please try again later. Error: ${error.message}`);
        }
      }
    }
    setIsGeneratingSuggestion(false);
  };


  // Smooth scroll to section
  const scrollToSection = (id) => {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50 font-inter text-gray-800">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 shadow-lg rounded-b-lg">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-2">
            Alzheimer's Detection & Understanding
          </h1>
          <p className="text-lg md:text-xl opacity-90">
            Empowering knowledge and support for Alzheimer's disease.
          </p>
        </div>
      </header>

      {/* Navigation */}
      <nav className="sticky top-0 bg-white shadow-md z-10 py-3 rounded-b-lg">
        <div className="container mx-auto flex flex-wrap justify-center gap-4 text-center">
          <button
            onClick={() => scrollToSection('what-is-alzheimers')}
            className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 hover:bg-blue-200 transition duration-300 ease-in-out font-medium"
          >
            What is Alzheimer's?
          </button>
          <button
            onClick={() => scrollToSection('how-detected')}
            className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 hover:bg-blue-200 transition duration-300 ease-in-out font-medium"
          >
            How is it Detected?
          </button>
          <button
            onClick={() => scrollToSection('patient-care')}
            className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 hover:bg-blue-200 transition duration-300 ease-in-out font-medium"
          >
            Patient Care
          </button>
          <button
            onClick={() => scrollToSection('mri-upload')}
            className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 hover:bg-blue-200 transition duration-300 ease-in-out font-medium"
          >
            MRI Prediction (Simulated)
          </button>
          <button
            onClick={() => scrollToSection('caregiver-assistant')}
            className="px-4 py-2 rounded-full bg-blue-100 text-blue-800 hover:bg-blue-200 transition duration-300 ease-in-out font-medium"
          >
            Caregiver Assistant ✨
          </button>
        </div>
      </nav>

      <main className="container mx-auto p-6 md:p-8">
        {/* What is Alzheimer's? Section */}
        <section id="what-is-alzheimers" className="bg-white p-8 rounded-lg shadow-xl mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-700 mb-6 border-b-2 border-blue-300 pb-3">
            What is Alzheimer's Disease?
          </h2>
          <p className="mb-4 text-lg leading-relaxed">
            Alzheimer's disease is a progressive neurological disorder that causes the brain to shrink (atrophy) and brain cells to die. It is the most common cause of dementia, a continuous decline in thinking, behavioral, and social skills that affects a person's ability to function independently.
          </p>
          <p className="mb-4 text-lg leading-relaxed">
            The disease is characterized by two main abnormalities in the brain:
          </p>
          <ul className="list-disc list-inside space-y-2 mb-4 text-lg leading-relaxed pl-4">
            <li>
              <strong className="text-blue-600">Amyloid Plaques:</strong> Clumps of a protein called beta-amyloid that build up between nerve cells.
            </li>
            <li>
              <strong className="text-blue-600">Neurofibrillary Tangles:</strong> Twisted fibers of a protein called tau that build up inside nerve cells.
            </li>
          </ul>
          <p className="mb-4 text-lg leading-relaxed">
            These changes disrupt communication between brain cells, leading to memory loss, cognitive decline, and behavioral changes. Symptoms typically develop slowly and worsen over time, severely impacting daily life.
          </p>
          <h3 className="text-2xl font-semibold text-blue-600 mb-3 mt-6">Common Symptoms:</h3>
          <ul className="list-disc list-inside space-y-2 text-lg leading-relaxed pl-4">
            <li>Memory loss that disrupts daily life, especially recent events.</li>
            <li>Challenges in planning or solving problems.</li>
            <li>Difficulty completing familiar tasks at home, at work, or at leisure.</li>
            <li>Confusion with time or place.</li>
            <li>Trouble understanding visual images and spatial relationships.</li>
            <li>New problems with words in speaking or writing.</li>
            <li>Misplacing things and losing the ability to retrace steps.</li>
            <li>Decreased or poor judgment.</li>
            <li>Withdrawal from work or social activities.</li>
            <li>Changes in mood and personality.</li>
          </ul>
        </section>

        {/* How is it Detected? Section */}
        <section id="how-detected" className="bg-white p-8 rounded-lg shadow-xl mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-700 mb-6 border-b-2 border-blue-300 pb-3">
            How is Alzheimer's Detected?
          </h2>
          <p className="mb-4 text-lg leading-relaxed">
            Diagnosing Alzheimer's disease typically involves a comprehensive evaluation by a healthcare professional, often a neurologist. There isn't a single test, but rather a combination of assessments:
          </p>
          <ul className="list-disc list-inside space-y-2 mb-4 text-lg leading-relaxed pl-4">
            <li>
              <strong className="text-blue-600">Medical History & Physical Exam:</strong> Reviewing symptoms, medical history, medications, and family history.
            </li>
            <li>
              <strong className="text-blue-600">Neurological Exam:</strong> Assessing reflexes, coordination, balance, and senses to rule out other conditions.
            </li>
            <li>
              <strong className="text-blue-600">Cognitive & Neuropsychological Tests:</strong> These evaluate memory, thinking, problem-solving, language, and other cognitive skills. Examples include the Mini-Mental State Exam (MMSE) and various detailed neuropsychological batteries.
            </li>
            <li>
              <strong className="text-blue-600">Brain Imaging:</strong>
              <ul className="list-circle list-inside ml-6 space-y-1">
                <li>
                  <strong className="text-purple-600">Magnetic Resonance Imaging (MRI):</strong> Provides detailed images of the brain's structure, helping to identify brain shrinkage (atrophy) in characteristic areas (like the hippocampus and temporal lobes) and rule out other causes of cognitive decline like strokes or tumors.
                </li>
                <li>
                  <strong className="text-purple-600">Computed Tomography (CT) Scan:</strong> Similar to MRI but uses X-rays, often used to rule out other conditions.
                </li>
                <li>
                  <strong className="text-purple-600">Positron Emission Tomography (PET) Scan:</strong> Can detect amyloid plaques (Amyloid PET) or tau tangles (Tau PET) directly, or show patterns of brain metabolism (FDG PET) that are characteristic of Alzheimer's.
                </li>
              </ul>
            </li>
            <li>
              <strong className="text-blue-600">Cerebrospinal Fluid (CSF) Tests & Blood Tests:</strong> Measuring levels of amyloid and tau proteins in CSF or blood can help confirm an Alzheimer's diagnosis and differentiate it from other dementias.
            </li>
          </ul>
          <p className="mb-4 text-lg leading-relaxed">
            Early diagnosis is crucial for starting treatments that can help manage symptoms and for planning future care.
          </p>
        </section>

        {/* How to Care for Affected Patients Section */}
        <section id="patient-care" className="bg-white p-8 rounded-lg shadow-xl mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-700 mb-6 border-b-2 border-blue-300 pb-3">
            How to Care for Affected Patients
          </h2>
          <p className="mb-4 text-lg leading-relaxed">
            Caring for someone with Alzheimer's disease can be challenging but also rewarding. The goal is to ensure the patient's safety, comfort, and quality of life while supporting their remaining abilities.
          </p>
          <h3 className="text-2xl font-semibold text-blue-600 mb-3 mt-6">Key Strategies for Caregivers:</h3>
          <ul className="list-disc list-inside space-y-3 text-lg leading-relaxed pl-4">
            <li>
              <strong className="text-blue-600">Establish a Routine:</strong> Maintain a predictable daily schedule for meals, bathing, activities, and sleep. This provides a sense of security and reduces confusion.
            </li>
            <li>
              <strong className="text-blue-600">Simplify Communication:</strong> Speak clearly and slowly, use simple sentences, and maintain eye contact. Avoid asking too many questions at once. Use gestures and visual cues.
            </li>
            <li>
              <strong className="text-blue-600">Create a Safe Environment:</strong> Remove tripping hazards, install locks on dangerous areas, ensure good lighting, and use safety plugs in outlets. Consider monitoring devices if wandering is an issue.
            </li>
            <li>
              <strong className="text-blue-600">Assist with Daily Tasks:</strong> Help with dressing, bathing, grooming, and eating as needed, but encourage the person to do as much as they can independently.
            </li>
            <li>
              <strong className="text-blue-600">Engage in Meaningful Activities:</strong> Offer activities the person enjoys and can still do, such as listening to music, looking at old photos, simple gardening, or light household chores. Adapt activities as the disease progresses.
            </li>
            <li>
              <strong className="text-blue-600">Manage Behavioral Changes:</strong> Recognize that behaviors like agitation or wandering are often expressions of unmet needs or confusion. Try to identify triggers and respond with calm reassurance or distraction.
            </li>
            <li>
              <strong className="text-blue-600">Prioritize Caregiver Self-Care:</strong> Caregiving can be exhausting. Seek support from family, friends, support groups, or professional respite services. Maintain your own health, hobbies, and social connections.
            </li>
            <li>
              <strong className="text-blue-600">Plan for the Future:</strong> Discuss legal and financial plans, advance directives, and long-term care options early on.
            </li>
          </ul>
          <p className="mt-4 text-lg leading-relaxed">
            Patience, empathy, and flexibility are vital when caring for someone with Alzheimer's.
          </p>
        </section>

        {/* Caregiver Support Assistant Section - New LLM Feature */}
        <section id="caregiver-assistant" className="bg-white p-8 rounded-lg shadow-xl mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-700 mb-6 border-b-2 border-blue-300 pb-3">
            Caregiver Support Assistant ✨
          </h2>
          <p className="mb-4 text-lg leading-relaxed">
            Describe a caregiving challenge you are facing, and our AI assistant will provide supportive suggestions and strategies.
          </p>
          <textarea
            className="w-full p-4 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-lg mb-4"
            rows="5"
            placeholder="e.g., 'My mother often forgets she's eaten and asks for more food repeatedly.' or 'I'm struggling with managing my father's increasing agitation in the evenings.'"
            value={caregiverChallenge}
            onChange={(e) => setCaregiverChallenge(e.target.value)}
            disabled={isGeneratingSuggestion}
          ></textarea>
          <button
            onClick={getCaregiverSuggestion}
            disabled={!caregiverChallenge.trim() || isGeneratingSuggestion}
            className="w-full py-3 px-6 rounded-full bg-gradient-to-r from-green-500 to-teal-600 text-white font-semibold text-lg hover:from-green-600 hover:to-teal-700 transition duration-300 ease-in-out shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGeneratingSuggestion ? 'Getting Suggestions...' : 'Get AI-Powered Suggestions ✨'}
          </button>

          {geminiError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mt-4" role="alert">
              <strong className="font-bold">Error:</strong>
              <span className="block sm:inline ml-2">{geminiError}</span>
            </div>
          )}

          {caregiverSuggestion && !isGeneratingSuggestion && (
            <div className="bg-blue-50 p-6 rounded-lg shadow-md border border-blue-200 mt-6">
              <h3 className="text-xl font-semibold text-blue-700 mb-3">AI Suggestions:</h3>
              <p className="text-lg leading-relaxed whitespace-pre-wrap">{caregiverSuggestion}</p>
            </div>
          )}
        </section>

        {/* MRI Upload and Prediction Section */}
        <section id="mri-upload" className="bg-white p-8 rounded-lg shadow-xl mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-700 mb-6 border-b-2 border-blue-300 pb-3">
            MRI Scan Analysis (Simulated AI Prediction)
          </h2>
          <p className="mb-6 text-lg leading-relaxed">
            Upload a brain MRI scan here to see a <strong className="text-red-600">simulated</strong> prediction of Alzheimer's stage and a corresponding heatmap that highlights regions typically assessed for the disease.
          </p>

          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50 hover:bg-blue-100 transition duration-300 ease-in-out">
            <label htmlFor="mri-upload-input" className="cursor-pointer">
              <div className="flex items-center space-x-2 text-blue-700 font-semibold text-lg">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  className="w-8 h-8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                  />
                </svg>
                <span>Upload Brain MRI Image</span>
              </div>
            </label>
            <input
              id="mri-upload-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            {mriFile && (
              <p className="mt-4 text-sm text-gray-700">
                Selected file: <span className="font-medium">{mriFile.name}</span>
              </p>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* MRI Visualization & Heatmap Placeholder */}
            <div className="bg-gray-100 p-6 rounded-lg shadow-inner flex flex-col items-center justify-center">
              <h3 className="text-2xl font-semibold text-gray-700 mb-4">MRI Scan & Heatmap</h3>
              <div className="w-full max-w-sm border border-gray-300 rounded-lg overflow-hidden">
                {/* Display uploaded image if available, else a general placeholder */}
                <img
                  src={mriFile ? URL.createObjectURL(mriFile) : "https://placehold.co/400x400/ECECEC/555555?text=Upload+MRI"}
                  alt="MRI Scan"
                  className="w-full h-auto object-contain rounded-t-lg"
                  onLoad={handleImageLoad}
                />
                {/* Canvas for heatmap overlay */}
                <canvas
                  ref={canvasRef}
                  width="400"
                  height="400"
                  className="block w-full h-auto mt-2 rounded-b-lg"
                ></canvas>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                (Heatmap visually highlights simulated affected areas for demonstration only.)
              </p>
            </div>

            {/* Prediction Results */}
            <div className="bg-gray-100 p-6 rounded-lg shadow-inner flex flex-col justify-center">
              <h3 className="text-2xl font-semibold text-gray-700 mb-4">Prediction Results</h3>
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-48">
                  <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
                  <p className="text-blue-600 font-medium">Analyzing MRI...</p>
                </div>
              ) : prediction ? (
                <div className="bg-white p-6 rounded-lg shadow-md border border-blue-200">
                  <p className="text-lg mb-3">
                    <strong className="text-blue-700">Predicted Stage:</strong>{' '}
                    <span className="font-bold text-xl text-green-700">{prediction.stage}</span>
                  </p>
                  <p className="text-lg">
                    <strong className="text-blue-700">Suggestions:</strong>{' '}
                    <span className="italic">{prediction.suggestion}</span>
                  </p>
                </div>
              ) : (
                <div className="text-center text-gray-500 italic h-48 flex items-center justify-center">
                  Upload an MRI image to get a simulated prediction.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white p-6 mt-12 rounded-t-lg">
        <div className="container mx-auto text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Alzheimer's Awareness. All rights reserved.</p>
          <p className="mt-2 text-gray-400">
            Disclaimer: This page provides general information and a simulated prediction feature for educational purposes only. It is not intended for medical diagnosis or treatment. Always consult with a qualified healthcare professional for any health concerns.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
