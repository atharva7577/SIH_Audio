// src/pages/DataAnnotation.js
import React, { useState } from "react";
import Prism from '../components/Prism';

const DataAnnotation = () => {
  const [currentAudio, setCurrentAudio] = useState(null);
  const [annotations, setAnnotations] = useState({
    speechText: "",
    language: "",
    emotions: [],
    sounds: [],
    context: "",
    speakers: []
  });
  const [isPlaying, setIsPlaying] = useState(false);

  const sampleAudios = [
    {
      id: 1,
      name: "Airport Terminal Recording",
      duration: "0:45",
      description: "Person at airport with announcements and aircraft sounds"
    },
    {
      id: 2,
      name: "Street Market Conversation",
      duration: "1:20",
      description: "Multiple speakers in busy market environment"
    },
    {
      id: 3,
      name: "Office Meeting",
      duration: "2:15",
      description: "Professional meeting with background office sounds"
    }
  ];

  const languages = ["English", "Hindi", "Urdu", "Tamil", "Telugu", "Bengali", "Mandarin", "Japanese"];
  const emotions = ["Happy", "Sad", "Angry", "Neutral", "Excited", "Anxious", "Calm", "Frustrated"];
  const soundTypes = ["Speech", "Music", "Vehicle", "Aircraft", "Alarm", "Footsteps", "Crowd", "Nature", "Machine", "Other"];

  const handleAudioSelect = (audio) => {
    setCurrentAudio(audio);
    setAnnotations({
      speechText: "",
      language: "",
      emotions: [],
      sounds: [],
      context: "",
      speakers: []
    });
  };

  const handleAnnotationChange = (field, value) => {
    setAnnotations(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayAnnotation = (field, value, checked) => {
    setAnnotations(prev => ({
      ...prev,
      [field]: checked 
        ? [...prev[field], value]
        : prev[field].filter(item => item !== value)
    }));
  };

  const saveAnnotation = () => {
    if (!currentAudio) {
      alert("Please select an audio file first");
      return;
    }

    const annotationData = {
      audioId: currentAudio.id,
      timestamp: new Date().toISOString(),
      annotations: annotations
    };

    console.log("Saving annotation:", annotationData);
    alert("Annotation saved successfully!");
    
    // Reset for next annotation
    setCurrentAudio(null);
    setAnnotations({
      speechText: "",
      language: "",
      emotions: [],
      sounds: [],
      context: "",
      speakers: []
    });
  };

  return (
    <div style={{ minHeight: "100vh", position: "relative", background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
      {/* Cool Prism Background */}
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <Prism
          animationType="3drotate"
          timeScale={0.3}
          height={4.0}
          baseWidth={6.0}
          scale={2.8}
          hueShift={0.2}
          colorFrequency={1.2}
          noise={0.3}
          glow={0.8}
          bloom={1.2}
        />
      </div>
      
      {/* Content with overlay */}
      <div style={{ position: "relative", zIndex: 1, background: "rgba(255, 255, 255, 0.94)", backdropFilter: "blur(6px)", padding: "40px 20px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h1 style={{ textAlign: "center", color: "#1e3c72", marginBottom: "40px", fontSize: "2.5rem" }}>
            Data Annotation Tool
          </h1>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px" }}>
            {/* Audio Selection */}
            <div style={{ background: "white", padding: "30px", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}>
              <h2 style={{ color: "#1e3c72", marginBottom: "20px" }}>Select Audio Sample</h2>
              
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ color: "#333", marginBottom: "15px" }}>Available Audio Samples:</h3>
                <div style={{ display: "grid", gap: "10px" }}>
                  {sampleAudios.map(audio => (
                    <div
                      key={audio.id}
                      onClick={() => handleAudioSelect(audio)}
                      style={{
                        padding: "15px",
                        border: currentAudio?.id === audio.id ? "2px solid #1e3c72" : "2px solid #e9ecef",
                        borderRadius: "5px",
                        cursor: "pointer",
                        background: currentAudio?.id === audio.id ? "#f8f9fa" : "white",
                        transition: "all 0.3s ease"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <strong>{audio.name}</strong>
                          <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>
                            {audio.description}
                          </p>
                        </div>
                        <span style={{ color: "#1e3c72", fontWeight: "bold" }}>{audio.duration}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {currentAudio && (
                <div style={{ background: "#f8f9fa", padding: "20px", borderRadius: "5px", marginTop: "20px" }}>
                  <h4 style={{ color: "#333", marginBottom: "10px" }}>Selected: {currentAudio.name}</h4>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      style={{
                        background: isPlaying ? "#dc3545" : "#28a745",
                        color: "white",
                        border: "none",
                        padding: "8px 16px",
                        borderRadius: "5px",
                        cursor: "pointer"
                      }}
                    >
                      {isPlaying ? "⏸️ Pause" : "▶️ Play"}
                    </button>
                    <span style={{ color: "#666" }}>Duration: {currentAudio.duration}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Annotation Form */}
            <div style={{ background: "white", padding: "30px", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}>
              <h2 style={{ color: "#1e3c72", marginBottom: "20px" }}>Annotation Form</h2>
              
              {!currentAudio ? (
                <div style={{ textAlign: "center", color: "#666", padding: "40px" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "20px" }}>📝</div>
                  <p>Select an audio sample to start annotating</p>
                </div>
              ) : (
                <div>
                  {/* Speech Transcription */}
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#333" }}>
                      Speech Transcription:
                    </label>
                    <textarea
                      value={annotations.speechText}
                      onChange={(e) => handleAnnotationChange("speechText", e.target.value)}
                      placeholder="Transcribe the spoken content here..."
                      style={{
                        width: "100%",
                        height: "80px",
                        padding: "10px",
                        border: "1px solid #ddd",
                        borderRadius: "5px",
                        resize: "vertical"
                      }}
                    />
                  </div>

                  {/* Language Selection */}
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#333" }}>
                      Language:
                    </label>
                    <select
                      value={annotations.language}
                      onChange={(e) => handleAnnotationChange("language", e.target.value)}
                      style={{
                        width: "100%",
                        padding: "8px",
                        border: "1px solid #ddd",
                        borderRadius: "5px"
                      }}
                    >
                      <option value="">Select Language</option>
                      {languages.map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                  </div>

                  {/* Emotions */}
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold", color: "#333" }}>
                      Emotions Detected:
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "5px" }}>
                      {emotions.map(emotion => (
                        <label key={emotion} style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                          <input
                            type="checkbox"
                            checked={annotations.emotions.includes(emotion)}
                            onChange={(e) => handleArrayAnnotation("emotions", emotion, e.target.checked)}
                            style={{ marginRight: "8px" }}
                          />
                          {emotion}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Sound Types */}
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "10px", fontWeight: "bold", color: "#333" }}>
                      Sound Types Present:
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "5px" }}>
                      {soundTypes.map(sound => (
                        <label key={sound} style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                          <input
                            type="checkbox"
                            checked={annotations.sounds.includes(sound)}
                            onChange={(e) => handleArrayAnnotation("sounds", sound, e.target.checked)}
                            style={{ marginRight: "8px" }}
                          />
                          {sound}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Context */}
                  <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#333" }}>
                      Context Description:
                    </label>
                    <textarea
                      value={annotations.context}
                      onChange={(e) => handleAnnotationChange("context", e.target.value)}
                      placeholder="Describe the overall context and environment..."
                      style={{
                        width: "100%",
                        height: "60px",
                        padding: "10px",
                        border: "1px solid #ddd",
                        borderRadius: "5px",
                        resize: "vertical"
                      }}
                    />
                  </div>

                  {/* Save Button */}
                  <button
                    onClick={saveAnnotation}
                    style={{
                      width: "100%",
                      background: "#1e3c72",
                      color: "white",
                      border: "none",
                      padding: "15px",
                      borderRadius: "5px",
                      cursor: "pointer",
                      fontSize: "16px",
                      fontWeight: "bold"
                    }}
                  >
                    💾 Save Annotation
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          <div style={{ background: "white", padding: "30px", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.1)", marginTop: "40px" }}>
            <h2 style={{ color: "#1e3c72", textAlign: "center", marginBottom: "20px" }}>Annotation Guidelines</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
              <div>
                <h3 style={{ color: "#333", marginBottom: "10px" }}>📝 Transcription</h3>
                <p style={{ color: "#666", fontSize: "14px", lineHeight: "1.5" }}>
                  Transcribe all spoken words accurately. Include hesitations, repetitions, and non-verbal sounds like "um", "uh".
                </p>
              </div>
              <div>
                <h3 style={{ color: "#333", marginBottom: "10px" }}>🎭 Emotions</h3>
                <p style={{ color: "#666", fontSize: "14px", lineHeight: "1.5" }}>
                  Identify the emotional tone of the speech. You can select multiple emotions if the speaker's tone changes.
                </p>
              </div>
              <div>
                <h3 style={{ color: "#333", marginBottom: "10px" }}>🔊 Sound Types</h3>
                <p style={{ color: "#666", fontSize: "14px", lineHeight: "1.5" }}>
                  Mark all types of sounds present in the audio, including speech, background noise, music, and environmental sounds.
                </p>
              </div>
              <div>
                <h3 style={{ color: "#333", marginBottom: "10px" }}>🌍 Context</h3>
                <p style={{ color: "#666", fontSize: "14px", lineHeight: "1.5" }}>
                  Provide a brief description of the overall situation, environment, and what's happening in the audio.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataAnnotation;