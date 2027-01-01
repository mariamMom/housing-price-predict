from flask import Flask, request, jsonify
import joblib, pandas as pd
from pathlib import Path

app = Flask(__name__)
model_path = Path(__file__).resolve().parents[2] / "model" / "best_model.joblib"
saved = joblib.load(model_path)
model, encoder = saved["model"], saved["encoder"]

RANGES = {
    "longitude": (-124.35, -114.31), "latitude": (32.54, 41.95),
    "housing_median_age": (1, 52), "total_rooms": (2, 39320),
    "total_bedrooms": (1, 6445), "population": (3, 35682),
    "households": (1, 6082), "median_income": (0.4999, 15.0001),
}

@app.get("/api/info")
def info():
    return jsonify(model_name=saved["model_name"], results=saved["results"],
                   places=list(encoder.classes_))

@app.post("/api/predict")
def predict():
    d = request.get_json(silent=True) or {}
    row = {}
    for name, (low, high) in RANGES.items():
        try:
            value = float(d[name])
        except (KeyError, ValueError, TypeError):
            return jsonify(error=f"{name} is missing or not a number"), 400
        if not low <= value <= high:
            return jsonify(error=f"{name} must be between {low} and {high}"), 400
        row[name] = value
    if row["total_bedrooms"] > row["total_rooms"]:
        return jsonify(error="Bedrooms cannot be more than total rooms"), 400
    place = d.get("ocean_proximity")
    if place not in list(encoder.classes_):
        return jsonify(error="Choose a valid ocean proximity"), 400
    row["ocean_proximity"] = encoder.transform([place])[0]

    data = pd.DataFrame([row])[list(model.feature_names_in_)]
    return jsonify(price=float(model.predict(data)[0]), rmse=saved["rmse"])

app.run(port=5000)