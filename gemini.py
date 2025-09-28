from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import cv2
import numpy as np
from ultralytics import YOLO
import pyttsx3
import google.generativeai as genai
from collections import deque

# --- Initialize Flask ---
app = Flask(__name__)
CORS(app)  # Allow frontend to access the backend

# --- Gemini setup ---
genai.configure(api_key="AIzaSyBrUi3dkgL8_h_SAZZso9lKcWKFOu-UNr8")
model_gemini = genai.GenerativeModel("gemini-2.0-flash")

# Store last 5 interactions
context_history = deque(maxlen=5)

# --- YOLO setup ---
model = YOLO("yolov8n.pt").to("cuda")

# --- TTS setup ---
engine = pyttsx3.init()
engine.setProperty("rate", 150)
engine.setProperty("volume", 1.0)

def speak(text):
    try:
        engine.stop()
        engine.say(text)
        engine.runAndWait()
    except RuntimeError:
        pass

# --- Environment inference ---
env_tags = {
    "kitchen": ["microwave", "oven", "sink", "refrigerator", "knife", "fork"],
    "office": ["laptop", "keyboard", "mouse", "desk", "monitor", "chair"],
    "bedroom": ["bed", "pillow", "blanket", "lamp", "nightstand"],
    "living room": ["sofa", "television", "remote", "coffee table"],
    "outdoor": ["tree", "car", "bench", "person", "bicycle", "bus"]
}

def infer_environment(detections):
    score = {env: 0 for env in env_tags}
    for env, keywords in env_tags.items():
        for obj in detections:
            if obj in keywords:
                score[env] += 1
    likely_env = max(score, key=score.get)
    return likely_env if score[likely_env] > 0 else None

@app.route('/upload', methods=['POST'])
def upload_image():
    try:
        data = request.json
        if 'image' not in data:
            return jsonify({'error': 'No image data received'}), 400

        # Decode Base64 image
        image_data = base64.b64decode(data['image'])
        nparr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        # Object detection
        results = model(image)
        detections = []
        for result in results:
            for box in result.boxes:
                class_id = int(box.cls[0])
                object_name = model.names[class_id]
                detections.append(object_name)

        if detections:
            unique_detections = list(set(detections))
            detected_text = "I see " + ", ".join(unique_detections)
            speak(detected_text)

            environment = infer_environment(unique_detections)
            env_text = f"This looks like a {environment}." if environment else ""
            if env_text:
                speak(env_text)

            response_text = f"{detected_text}. {env_text}" if env_text else detected_text
            context_history.append(response_text)

            return jsonify({'message': response_text, 'count': len(unique_detections)})
        else:
            speak("No objects detected.")
            context_history.append("No objects detected.")
            return jsonify({'message': "No objects detected.", 'count': 0})

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)  # Runs on port 5001
