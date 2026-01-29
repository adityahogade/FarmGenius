# train_model.py
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib
import os # Import the os module

# --- START OF CHANGES ---
# Get the absolute path of the directory where this script is located
script_dir = os.path.dirname(__file__)

# Define the path for the input CSV and the output model file
csv_path = os.path.join(script_dir, "Crop_reccomendation.csv")
model_path = os.path.join(script_dir, "crop_yield_model.pkl")
# --- END OF CHANGES ---

# Use the full path to the CSV file
df = pd.read_csv(csv_path)

X = df.drop("label", axis=1)
y = df["label"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Save model to the correct path
joblib.dump(model, model_path)
print(f"Model trained and saved to {model_path}")