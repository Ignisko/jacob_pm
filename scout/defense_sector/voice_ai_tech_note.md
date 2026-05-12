# PM Research Note: SOTA Voice AI for Tactical Defense

**Prepared for**: Founding PM Screening Call  
**Subject**: Bridging Modern LLMs with Hostile Operational Environments

---

## 1. The Transcription Engine (ASR)
In a defense context, we cannot use standard cloud APIs (OpenAI/Google). We need **Sovereign, Edge-first ASR**.

### State-of-the-Art (SOTA) Models:
- **Whisper v3 (OpenAI)**: Currently the benchmark for accuracy and multilingual support. 
    - *The PM Perspective*: Its biggest flaw for defense is **latency** and **resource intensity**.
    - *The Implementation Fix*: Use **faster-whisper** (CTranslate2) or **whisper.cpp**. These allow real-time inference on edge hardware (laptops/tablets) with sub-100ms latency.
- **Whisper v3-Turbo**: A recent optimization that reduces compute by ~50% with minimal accuracy loss. Essential for battery-powered operational gear.

### Tactical Obstacle: The "Wall of Noise"
Standard models fail when a tank engine or gunfire is in the background.
- **Required Innovation**: Training a **Deep Signal Filter** (domain-specific de-noising) *before* the ASR. We should discuss if the company is building its own "Denoising Transformer" specifically for EU tactical radios.

---

## 2. Voice Synthesis (TTS) & Interaction
How does the machine talk back to the commander?

### ElevenLabs & Real-time Agents:
- **ElevenLabs Scribe v2**: High-fidelity, but typically thrives on cloud. 
- **The Defense Pivot**: For field operations, we need **Local TTS**.
    - *Opportunity*: Custom voice cloning. A commander might prefer a system that sounds like a trusted human operator rather than a generic robot.
    - *Challenge*: Low-latency "streaming" synthesis. The system must start speaking *while* it's still thinking (sub-200ms TTFT).

---

## 3. High-Stakes Reliability Features
As Founding PM, you must focus on the "Edge Cases" that matter in defense:

1.  **Low-Bandwidth (Denied Environments)**:
    - *Strategy*: Semantic Compression. Instead of sending raw audio over the radio, we send the *Transcription* (text) which is 1000x smaller, and reconstruct the voice on the other end using TTS.
2.  **Voice Biometrics (Authentication)**:
    - *Use Case*: In hostile environments, someone might steal a radio. The Voice AI should recognize if the person speaking is the authorized user.
3.  **Entity Extraction (NER)**:
    - *Core Value*: Automatically identifying "Locations," "Units," and "Threat Classes" from voice logs to update the map (C2 Integration).

---

## 4. Key Questions for your Screening Call:
*   *"Are we focusing on **Semantic Compression** to solve the bandwidth issues of tactical radios?"*
*   *"How are we approaching **Offline Edge Inference**? Are we targeting mobile GPUs or dedicated NPU hardware?"*
*   *"In Polish/French joint operations, are we using **SeamlessM4T** style models for real-time translation between units?"*
