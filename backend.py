from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_socketio import SocketIO
from ultralytics import YOLO
import speech_recognition as sr
import cv2
import numpy as np
import pyttsx3
import threading
import base64
import os

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins='*', async_mode='eventlet')

# Load YOLO model on CUDA
model = YOLO("yolov8n.pt").to("cuda")

# Initialize TTS engine
engine = pyttsx3.init()
engine.setProperty("rate", 150)
engine.setProperty("volume", 1.0)

image_count = 0

@app.route('/upload', methods=['POST'])
def upload_image():
    global image_count
    data = request.json

    if 'image' not in data:
        return jsonify({"error": "No image provided"}), 400

    try:
        image_data = base64.b64decode(data['image'])
        np_arr = np.frombuffer(image_data, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        results = model(image)
        detections = []

        for result in results:
            for box in result.boxes:
                class_id = int(box.cls[0])
                object_name = model.names[class_id]
                detections.append(object_name)

        detected_text = "I see " + ", ".join(set(detections)) if detections else "No objects detected."
        print(detected_text)

        audio_path = "output.mp3"
        engine.save_to_file(detected_text, audio_path)
        engine.runAndWait()

        image_count += 1
        return jsonify({
            "message": detected_text,
            "count": image_count,
            "audio_url": "http://127.0.0.1:5000/speak"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/speak', methods=['GET'])
def serve_audio():
    text = request.args.get('text', "No text provided.")
    audio_path = "output.mp3"
    engine.save_to_file(text, audio_path)
    engine.runAndWait()

    if os.path.exists(audio_path):
        return send_file(audio_path, mimetype="audio/mpeg", as_attachment=False)
    return jsonify({"error": "Audio generation failed"}), 500

# ========== 🎤 VOICE RECOGNITION EMITTER ==========

def voice_listener():
    recognizer = sr.Recognizer()
    mic = sr.Microphone(device_index=2)

    while True:
        with mic as source:
            print("👂 Listening for command...")
            recognizer.adjust_for_ambient_noise(source)
            audio = recognizer.listen(source)

        try:
            command = recognizer.recognize_google(audio).lower()
            print(f"🧏 Recognized command: {command}")
            with app.app_context():
                socketio.emit('voice_command', command, broadcast=True)

        except sr.UnknownValueError:
            print("❌ Didn't understand command")
            with app.app_context():
                socketio.emit('voice_command', "❌ Couldn't understand audio.", broadcast=True)

        except sr.RequestError:
            print("❌ Speech recognition service error")
            with app.app_context():
                socketio.emit('voice_command', "❌ Speech recognition service error.", broadcast=True)


@socketio.on('connect')
def handle_connect():
    print("🟢 WebSocket client connected")

# ========== 🚀 START SERVER ==========

if __name__ == '__main__':
    threading.Thread(target=voice_listener, daemon=True).start()
    socketio.run(app, host="0.0.0.0", port=5000, debug=True, use_reloader=False)
