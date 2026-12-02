
import joblib
import numpy as np
import pandas as pd
import onnxruntime as ort
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent

# Load dataset
df = pd.read_csv(PROJECT_DIR / "Database" / "diabetes.csv")
X = df.drop(columns=["Outcome"])

# Load original model
model = joblib.load(BASE_DIR / "diabetes_svm_pipeline.joblib")

# Load ONNX model
session = ort.InferenceSession(
    str(BASE_DIR / "diabetes_svm_model.onnx"),
    providers=["CPUExecutionProvider"]
)

# Original model predictions
original_probabilities = model.predict_proba(X)
original_predictions = model.predict(X)

# ONNX predictions
input_name = session.get_inputs()[0].name

outputs = session.run(
    None,
    {input_name: X.to_numpy(dtype=np.float32)}
)

onnx_predictions = outputs[0]
onnx_probabilities = outputs[1]

# Compare results
print("Total records:", len(X))

print(
    "Predictions matching:",
    np.sum(original_predictions == onnx_predictions),
    "/", len(X)
)

print(
    "Probabilities matching:",
    np.allclose(
        original_probabilities,
        onnx_probabilities,
        atol=1e-4
    )
)

print(
    "Maximum probability difference:",
    np.max(np.abs(original_probabilities - onnx_probabilities))
)
