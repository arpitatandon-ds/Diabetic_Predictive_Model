
import joblib
from pathlib import Path

from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType

# Current folder path
BASE_DIR = Path(__file__).resolve().parent

# Load trained model
model_path = BASE_DIR / "diabetes_svm_pipeline.joblib"

print("Loading trained model...")

model = joblib.load(model_path)

# Model has 8 input features
initial_type = [
    ("float_input", FloatTensorType([None, 8]))
]

print("Converting model to ONNX...")

onnx_model = convert_sklearn(
    model,
    initial_types=initial_type,
    target_opset=17,
    options={
        id(model.named_steps["classifier"]): {
            "zipmap": False
        }
    }
)

# Save ONNX model
onnx_path = BASE_DIR / "diabetes_svm_model.onnx"

with open(onnx_path, "wb") as f:
    f.write(onnx_model.SerializeToString())

print("SUCCESS! Model converted to ONNX.")
print("Saved at:", onnx_path)
