import sys
import joblib
import numpy as np
import json
import os

# --- Locate the model file ---
script_dir = os.path.dirname(__file__)
model_path = os.path.join(script_dir, "crop_yield_model.pkl")
print("Model path:", model_path, file=sys.stderr)

try:
    model = joblib.load(model_path)
except FileNotFoundError:
    print(json.dumps({"error": f"Model file not found at {model_path}"}), file=sys.stderr)
    sys.exit(1)
# -----------------------------

# --- Read JSON input from Node.js ---
input_data_string = sys.stdin.read()
print("Input data string:", input_data_string, file=sys.stderr)

try:
    data = json.loads(input_data_string)
except json.JSONDecodeError:
    print(json.dumps({"error": "Invalid or empty input received"}), file=sys.stderr)
    sys.exit(1)

# --- Extract features ---
try:
    N = float(data['N'])
    P = float(data['P'])
    K = float(data['K'])
    temperature = float(data['temperature'])
    humidity = float(data['humidity'])
    ph = float(data['ph'])
    rainfall = float(data['rainfall'])
except KeyError as e:
    print(json.dumps({"error": f"Missing field: {e}"}), file=sys.stderr)
    sys.exit(1)

features = np.array([[N, P, K, temperature, humidity, ph, rainfall]])

# --- Prediction ---
prediction = model.predict(features)[0]
print("Prediction made:", prediction, file=sys.stderr)

# --- Final output (ONLY JSON to stdout) ---
print(json.dumps({"prediction": str(prediction)}))
