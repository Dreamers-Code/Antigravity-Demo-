# Google Cloud Services Integration

This document outlines the Google Cloud Services used in the Election Assistant application and the reasoning behind their inclusion.

## 1. Google Cloud Run
**Why we used it:**
Cloud Run provides a fully managed serverless execution environment. We containerized our Flask application using Docker, allowing Cloud Run to automatically scale the application from zero to handle any amount of traffic during peak usage (e.g., during live demos or real elections), while keeping costs low.

## 2. Gemini 1.5 Flash API
**Why we used it:**
We needed a highly responsive, cost-effective AI model to power the educational chatbot. Gemini 1.5 Flash provides lightning-fast reasoning, which is perfect for real-time Q&A regarding the complex election process, without sacrificing accuracy.

## 3. Google Cloud Secret Manager
**Why we used it:**
Hardcoding API keys is a major security vulnerability. Secret Manager allows us to securely store the Gemini API key and other sensitive credentials centrally. The Flask backend fetches these secrets dynamically at runtime, ensuring complete security.

## 4. Google Cloud Translate API
**Why we used it:**
Accessibility is a core requirement. India is a diverse country with many languages. The Translate API allows us to offer a seamless English/Hindi language toggle in real-time, making the educational content accessible to a much broader demographic.

## 5. Firebase Firestore
**Why we used it:**
We needed a fast, scalable NoSQL database to implement the anonymous quiz leaderboard. Firestore integrates seamlessly with our backend to capture and retrieve user scores in real-time without managing traditional database infrastructure.
