# Real-Time Sign Language Recognition (2-Hand)

This project implements a real-time Indian Sign Language recognition system using MediaPipe and Machine Learning.

## 🚀 Features
- Real-time webcam prediction
- Two-hand gesture recognition
- Landmark-based feature extraction (126 features)
- RandomForestClassifier for fast inference

## 🧠 Tech Stack
- Python
- Flask
- MediaPipe
- Scikit-learn
- OpenCV
- HTML, CSS, JavaScript

## 📂 Project Structure
- backend → Flask API
- frontend → UI + webcam
- model → training + trained model

## ⚡ How it works
1. Webcam captures frames
2. MediaPipe extracts hand landmarks
3. Features passed to ML model
4. Prediction returned in real-time

## 📌 Note
Dataset not included due to size. Model trained on custom dataset.
