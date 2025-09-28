from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from ultralytics import YOLO
import speech_recognition as sr
import cv2
import numpy as np
import pyttsx3
import threading
import base64
import os
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Load YOLO model on CUDA
model = YOLO("yolov8n.pt").to("cuda")

# Initialize TTS engine
engine = pyttsx3.init()
engine.setProperty("rate", 150)
engine.setProperty("volume", 1.0)

# Global variables
image_count = 0
latest_command = "No commands yet"  # Store the latest voice command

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

# New route to get the latest voice command
@app.route('/latest_command', methods=['GET'])
def get_latest_command():
    global latest_command
    return jsonify({"command": latest_command})

# Voice recognition function
def voice_listener():
    global latest_command
    recognizer = sr.Recognizer()
    
    try:
        mic = sr.Microphone(device_index=2)
        print("Microphone initialized successfully")
    except Exception as e:
        print(f"Error initializing microphone: {e}")
        latest_command = f"Error: Could not initialize microphone - {str(e)}"
        return

    while True:
        try:
            with mic as source:
                print("👂 Listening for command...")
                recognizer.adjust_for_ambient_noise(source)
                audio = recognizer.listen(source)

            try:
                command = recognizer.recognize_google(audio).lower()
                print(f"🧏 Recognized command: {command}")
                latest_command = command  # Store the latest command
                
            except sr.UnknownValueError:
                print("❌ Didn't understand command")
                
            except sr.RequestError as e:
                print(f"❌ Speech recognition service error: {e}")
                
        except Exception as e:
            print(f"Error in voice listener: {e}")
            latest_command = f"Error in voice processing: {str(e)}"

# Test route to manually set a command (useful for testing)
@app.route('/test_command', methods=['GET'])
def test_command():
    global latest_command
    test_text = request.args.get('text', "This is a test command")
    latest_command = test_text
    return jsonify({"status": "success", "command": test_text})

# Add a debug/status route
@app.route('/status', methods=['GET'])
def status():
    return jsonify({
        "status": "running",
        "latest_command": latest_command,
        "image_count": image_count
    })

if __name__ == '__main__':
    # Start the voice listener thread
    voice_thread = threading.Thread(target=voice_listener, daemon=True)
    voice_thread.start()
    print("🎤 Voice listener started")
    
    # Run the Flask app
    print("🚀 Starting Flask server on port 5000")
    app.run(host="0.0.0.0", port=5000, debug=True, use_reloader=False)