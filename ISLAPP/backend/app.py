import os
import cv2
import numpy as np
import base64
import json
import pickle
import traceback
import mediapipe as mp
from collections import deque
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Initialize MediaPipe Hands with increased confidence
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=2,
 min_detection_confidence=0.8,
min_tracking_confidence=0.8,
model_complexity=1
)

# Load the trained model
MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'model', 'model.pkl')
try:
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
        print("Model loaded successfully!")
except Exception as e:
    print("Model load error:", e)
    model = None

# History for smoothing
prediction_history = deque(maxlen=5)

def get_smoothed_prediction(new_prediction):
    prediction_history.append(new_prediction)
    # Find most common prediction in history
    return max(set(prediction_history), key=prediction_history.count)

def extract_landmarks(image_bgr):
    image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    results = hands.process(image_rgb)

    if results.multi_hand_landmarks:
        features = []
        landmarks_data = []

        # Sort hands left-to-right
        sorted_hands = sorted(
            results.multi_hand_landmarks,
            key=lambda hand: hand.landmark[0].x
        )

        for hand_landmarks in sorted_hands:
            for lm in hand_landmarks.landmark:
                features.extend([lm.x, lm.y, lm.z])
                landmarks_data.append({
                    "x": lm.x,
                    "y": lm.y,
                    "z": lm.z
                })

        # Pad remaining features if only 1 hand detected
        if len(features) < 126:
            features.extend([0.0] * (126 - len(features)))

        features = features[:126]

        return features, landmarks_data

    return None, None


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        if 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400

        base64_str = data['image'].split(',')[1] if ',' in data['image'] else data['image']

        img_bytes = base64.b64decode(base64_str)
        nparr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        features, landmarks = extract_landmarks(frame)

        if features and model:
            features_array = np.array(features).reshape(1, -1)

            raw_prediction = model.predict(features_array)[0]
            probs = model.predict_proba(features_array)[0]
            confidence = float(max(probs))
            
            # Smooth prediction
            smoothed_prediction = get_smoothed_prediction(str(raw_prediction))

            return jsonify({
                'prediction': smoothed_prediction,
                'confidence': confidence,
                'landmarks': landmarks
            })

        return jsonify({
            'prediction': 'None',
            'confidence': 0.0,
            'landmarks': landmarks if landmarks else []
        })

    except Exception:
        print(traceback.format_exc())
        return jsonify({'error': 'Prediction failed'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
