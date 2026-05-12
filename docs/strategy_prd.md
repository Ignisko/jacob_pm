# Product Requirements Document: Runek Application Engine

**Status**: Draft  
**Owner**: Ignacy (PM)  
**Timeline**: Q1 2026 - Present

## Executive Summary

### Elevator Pitch
An agentic job search automation suite that transforms the "spray and pray" application strategy into a hyper-personalized, data-driven pipeline for elite engineering and product roles.

### Problem Statement
The current job market is saturated with low-quality applications, leading to high rejection rates and "application fatigue" for talented candidates. Existing platforms (LinkedIn/Indeed) focus on volume, not relevance or conversion. Candidates spend 70% of their time on manual data entry and repetitive customization rather than interview prep.

### Target Audience
- **Primary**: High-skill professionals (SWE, PM) in high-competition markets.
- **Secondary**: Career coaches looking to scale personalized client support.

### Unique Selling Proposition (USP)
Unlike standard trackers, Runek uses LLM-driven "Synthesis" to automatically align candidate profiles with job descriptions, increasing interview conversion rates by an estimated 40% through better document-market fit.

---

## Strategy & Vision

### Success Metrics (The "North Star")
- **Efficiency**: Reduction in "Time-to-Apply" (Goal: < 5 mins per personalized application).
- **Quality**: Application-to-Interview Conversion Rate (Goal: 15%+).
- **Engagement**: Percentage of synthesized applications that result in recruiter callbacks.

### Roadmap (High Level)
- **Phase 1 (Completed)**: Core Engine - Automated scraping and basic tracking.
- **Phase 2 (Current)**: Personalization Layer - AI-driven resume/cover letter synthesis.
- **Phase 3 (Next)**: Interview Simulation - Using application data to generate custom mock interviews.

---

## Key Features

### 1. The Synthesis Engine
- **User Story**: As a job seeker, I want the system to analyze my background against a JD so that I can highlight the most relevant skills automatically.
- **Acceptance Criteria**: 
  - Matches 90% of technical keywords.
  - Generates a "Fit Score" baseline.
  - Exports a tailored PDF without manual formatting.

### 2. Pipeline Tracker (Kanban)
- **User Story**: As a candidate, I want to see exactly where I am in the funnel so I know where to follow up.
- **Acceptance Criteria**: Drag-and-drop interface for status changes (Applied -> Interview -> Offer).

---

## Lessons Learned (The "PM Perspective")
- **Product Thinking**: Initially, we focused on scraping speed, but user feedback showed that *quality of tailoring* was the real bottleneck. We pivoted to prioritize the Synthesis Engine.
- **Trade-offs**: Decided to defer a mobile app version in favor of a robust Desktop/Web experience where users actually do their heavy lifting for applications.
