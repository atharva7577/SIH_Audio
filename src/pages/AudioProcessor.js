// src/pages/AudioProcessor.js
import React, { useState, useRef } from "react";
import Prism from '../components/Prism';

const AudioProcessor = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioFile, setAudioFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file);
      setAnalysis(null);
    } else {
      alert('Please select a valid audio file');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioFile = new File([audioBlob], 'recording.wav', { type: 'audio/wav' });
        setAudioFile(audioFile);
        setAnalysis(null);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Error accessing microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processAudio = async () => {
    if (!audioFile) {
      alert('Please upload or record an audio file first');
      return;
    }

    setIsProcessing(true);
    
    // Simulate processing time
    setTimeout(() => {
      const mockAnalysis = {
        speechText: "The person is at an airport terminal. I can hear announcements about flight departures and the sound of aircraft engines in the background.",
        detectedSounds: [
          { name: "Aircraft Engine", confidence: 0.95, timestamp: "0:15-0:25" },
          { name: "Airport Announcement", confidence: 0.88, timestamp: "0:05-0:12" },
          { name: "Footsteps", confidence: 0.72, timestamp: "0:30-0:35" },
          { name: "Crowd Noise", confidence: 0.65, timestamp: "0:20-0:40" }
        ],
        emotions: [
          { emotion: "Neutral", confidence: 0.85 },
          { emotion: "Slightly Anxious", confidence: 0.60 }
        ],
        language: "English",
        speakers: [
          { id: 1, gender: "Male", age: "Adult", confidence: 0.92 }
        ],
        context: "Airport environment with multiple audio sources. Person appears to be waiting for a flight based on the combination of airport announcements and aircraft sounds.",
        reasoning: "The combination of airport announcements, aircraft engine sounds, and crowd noise suggests the person is in an airport terminal. The timing of announcements and engine sounds indicates this is likely a departure area."
      };
      
      setAnalysis(mockAnalysis);
      setIsProcessing(false);
    }, 3000);
  };

  return (
    <div style={{ minHeight: "100vh", position: "relative", background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
      {/* Cool Prism Background */}
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        <Prism
          animationType="hover"
          timeScale={0.4}
          height={3.5}
          baseWidth={5.5}
          scale={3.6}
          hueShift={0.1}
          colorFrequency={1.0}
          noise={0.4}
          glow={1.0}
          bloom={1.1}
          hoverStrength={2.5}
          inertia={0.08}
        />
      </div>
      
      {/* Content with overlay */}
      <div style={{ position: "relative", zIndex: 1, background: "rgba(255, 255, 255, 0.92)", backdropFilter: "blur(8px)", padding: "40px 20px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", color: "#1e3c72", marginBottom: "40px", fontSize: "2.5rem" }}>
          Audio Language Model Processor
        </h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", marginBottom: "40px" }}>
          {/* Audio Input Section */}
          <div style={{ background: "white", padding: "30px", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}>
            <h2 style={{ color: "#1e3c72", marginBottom: "20px" }}>Audio Input</h2>
            
            {/* File Upload */}
            <div style={{ marginBottom: "30px" }}>
              <h3 style={{ color: "#333", marginBottom: "15px" }}>Upload Audio File</h3>
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "2px dashed #1e3c72",
                  borderRadius: "5px",
                  background: "#f8f9fa"
                }}
              />
              {audioFile && (
                <p style={{ marginTop: "10px", color: "#666" }}>
                  Selected: {audioFile.name} ({(audioFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* Real-time Recording */}
            <div style={{ marginBottom: "30px" }}>
              <h3 style={{ color: "#333", marginBottom: "15px" }}>Real-time Recording</h3>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    style={{
                      background: "#28a745",
                      color: "white",
                      border: "none",
                      padding: "12px 24px",
                      borderRadius: "5px",
                      cursor: "pointer",
                      fontSize: "16px",
                      fontWeight: "bold"
                    }}
                  >
                    🎤 Start Recording
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    style={{
                      background: "#dc3545",
                      color: "white",
                      border: "none",
                      padding: "12px 24px",
                      borderRadius: "5px",
                      cursor: "pointer",
                      fontSize: "16px",
                      fontWeight: "bold"
                    }}
                  >
                    ⏹️ Stop Recording
                  </button>
                )}
                {isRecording && (
                  <div style={{ color: "#dc3545", fontWeight: "bold" }}>
                    🔴 Recording...
                  </div>
                )}
              </div>
            </div>

            {/* Process Button */}
            <button
              onClick={processAudio}
              disabled={!audioFile || isProcessing}
              style={{
                width: "100%",
                background: audioFile && !isProcessing ? "#1e3c72" : "#ccc",
                color: "white",
                border: "none",
                padding: "15px",
                borderRadius: "5px",
                cursor: audioFile && !isProcessing ? "pointer" : "not-allowed",
                fontSize: "16px",
                fontWeight: "bold"
              }}
            >
              {isProcessing ? "🔄 Processing..." : "🚀 Process Audio"}
            </button>
          </div>

          {/* Analysis Results */}
          <div style={{ background: "white", padding: "30px", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}>
            <h2 style={{ color: "#1e3c72", marginBottom: "20px" }}>Analysis Results</h2>
            
            {!analysis ? (
              <div style={{ textAlign: "center", color: "#666", padding: "40px" }}>
                <div style={{ fontSize: "3rem", marginBottom: "20px" }}>🎧</div>
                <p>Upload or record audio to see analysis results</p>
              </div>
            ) : (
              <div>
                {/* Speech Text */}
                <div style={{ marginBottom: "20px" }}>
                  <h3 style={{ color: "#333", marginBottom: "10px" }}>Transcribed Speech:</h3>
                  <p style={{ background: "#f8f9fa", padding: "15px", borderRadius: "5px", lineHeight: "1.6" }}>
                    {analysis.speechText}
                  </p>
                </div>

                {/* Detected Sounds */}
                <div style={{ marginBottom: "20px" }}>
                  <h3 style={{ color: "#333", marginBottom: "10px" }}>Detected Sounds:</h3>
                  <div style={{ display: "grid", gap: "8px" }}>
                    {analysis.detectedSounds.map((sound, index) => (
                      <div key={index} style={{ 
                        background: "#e3f2fd", 
                        padding: "10px", 
                        borderRadius: "5px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}>
                        <span style={{ fontWeight: "bold" }}>{sound.name}</span>
                        <span style={{ color: "#666" }}>
                          {sound.confidence * 100}% | {sound.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Emotions */}
                <div style={{ marginBottom: "20px" }}>
                  <h3 style={{ color: "#333", marginBottom: "10px" }}>Emotions Detected:</h3>
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    {analysis.emotions.map((emotion, index) => (
                      <span key={index} style={{
                        background: "#fff3cd",
                        padding: "5px 10px",
                        borderRadius: "15px",
                        fontSize: "14px"
                      }}>
                        {emotion.emotion} ({Math.round(emotion.confidence * 100)}%)
                      </span>
                    ))}
                  </div>
                </div>

                {/* Context & Reasoning */}
                <div style={{ marginBottom: "20px" }}>
                  <h3 style={{ color: "#333", marginBottom: "10px" }}>Context Analysis:</h3>
                  <p style={{ background: "#f8f9fa", padding: "15px", borderRadius: "5px", lineHeight: "1.6" }}>
                    {analysis.context}
                  </p>
                </div>

                <div>
                  <h3 style={{ color: "#333", marginBottom: "10px" }}>AI Reasoning:</h3>
                  <p style={{ background: "#e8f5e8", padding: "15px", borderRadius: "5px", lineHeight: "1.6" }}>
                    {analysis.reasoning}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Language Support Info */}
        <div style={{ background: "white", padding: "30px", borderRadius: "10px", boxShadow: "0 5px 15px rgba(0,0,0,0.1)" }}>
          <h2 style={{ color: "#1e3c72", textAlign: "center", marginBottom: "20px" }}>Supported Languages</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "15px" }}>
            {["English", "Hindi", "Urdu", "Tamil", "Telugu", "Bengali", "Mandarin", "Japanese"].map(lang => (
              <div key={lang} style={{
                background: "#f8f9fa",
                padding: "15px",
                borderRadius: "5px",
                textAlign: "center",
                border: "2px solid #e9ecef"
              }}>
                <strong>{lang}</strong>
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default AudioProcessor;
