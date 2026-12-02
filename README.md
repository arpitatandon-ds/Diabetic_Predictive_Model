# DiabetesCare – Diabetes Prediction & Health Analytics

A full-stack Machine Learning application that estimates diabetes risk using a Support Vector Machine (SVM) model. Built with React, FastAPI, Python, and ONNX Runtime Web, the application provides an interactive health assessment dashboard, secure user authentication, prediction history, analytics, and downloadable PDF reports.

## Project Overview

DiabetesCare combines Machine Learning with modern web technologies to provide an accessible diabetes prediction and health analytics experience.

The application uses an SVM model trained in Python and converted to ONNX format for browser-based inference.

## Applications

This project includes two versions of the Diabetes Prediction System.

### 1. Streamlit Application (Original Version)

Built using Python and Streamlit.

**Features:**
- User registration and login.
- Diabetes prediction using a Support Vector Machine (SVM).
- Prediction probability display.
- PDF report generation using ReportLab.
- Prediction history stored in CSV.
- Dataset exploration and visualization.
- Random Forest model evaluation.
- Confusion matrix, classification report, and feature importance visualization.

**Main Files:**
- `myapp.py` – Diabetes prediction application.
- `View_data.py` – Data analysis and model evaluation.

### 2. DiabetesCare – Full-Stack Application (Current Version)

Built using React, FastAPI, and ONNX Runtime Web.

**Features:**
- **User Authentication:** Registration and login using JWT authentication.
- **Machine Learning Prediction:** SVM-based diabetes prediction using eight health parameters.
- **Browser-Based Inference:** ONNX Runtime Web executes the trained model directly in the browser.
- **Analytics Dashboard:** Displays total predictions, lower predicted risk, and higher predicted risk.
- **Prediction History:** Stores and retrieves user-specific prediction records.
- **PDF Reports:** Generates professional downloadable prediction reports using jsPDF.
- **CSV Export:** Downloads prediction history.
- **History Management:** Allows users to clear their prediction history.
- **Responsive Interface:** Modern healthcare dashboard with a responsive layout.

**Technology Stack:**
- Frontend: React.js, Vite, JavaScript, CSS
- Backend: Python, FastAPI
- Database: SQLite, SQLAlchemy
- Authentication: JWT and password hashing
- Machine Learning: Scikit-learn, SVM, ONNX
- Inference: ONNX Runtime Web
- PDF Generation: jsPDF

## Application Screenshots

### Login & Signup

![DiabetesCare Login](images/login.png)
![DiabetesCare Signup](images/signup.png)

### Dashboard & Analytics

![DiabetesCare Dashboard](images/dashboard1.png)
![DiabetesCare Dashboard](images/dashboard2.png)

### Prediction Result & History

![Prediction Result](images/dashboard3.png)

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, SVM |
| Model Deployment | ONNX, ONNX Runtime Web |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT, Password Hashing |
| HTTP Client | Axios |
| PDF Generation | jsPDF |
| Model Conversion | ONNX, skl2onnx |

## Machine Learning Model

The application uses a Support Vector Machine with a linear kernel and probability calibration.

### Input Features

The model accepts eight input parameters:

| Feature | Description |
|---|---|
| Pregnancies | Number of pregnancies |
| Glucose | Plasma glucose concentration |
| BloodPressure | Diastolic blood pressure |
| SkinThickness | Skin fold thickness |
| Insulin | Insulin level |
| BMI | Body Mass Index |
| DiabetesPedigreeFunction | Diabetes pedigree function |
| Age | Age in years |

### Model Workflow

1. Load and preprocess the diabetes dataset.
2. Handle missing and invalid zero values using median imputation.
3. Standardize numerical features using StandardScaler.
4. Train an SVM classifier with a linear kernel.
5. Apply probability calibration.
6. Convert the trained pipeline into ONNX format.
7. Load the ONNX model in the React application using ONNX Runtime Web.
8. Generate predictions directly in the browser.

The preprocessing pipeline is included in the ONNX model, ensuring consistent preprocessing during inference.

## Model Evaluation

The model was evaluated using a stratified train-test split.

| Metric | Score |
|---|---:|
| Accuracy | 70.13% |
| Precision | 59.09% |
| Recall | 48.15% |
| F1 Score | 53.06% |
| ROC-AUC | 81.33% |

These results represent experimental model performance on the test dataset and should not be interpreted as clinical validation.

## Application Architecture

The application follows a frontend-backend architecture:

- **React Frontend:** Handles user interaction, form validation, ONNX inference, dashboard analytics, and report generation.
- **FastAPI Backend:** Handles authentication, user profiles, and prediction history APIs.
- **SQLite Database:** Stores user accounts and prediction records.
- **ONNX Model:** Performs browser-based Machine Learning inference.

## Project Structure
```
Diabetic_Prediction_model/
│
├── backend/
│   ├── auth.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── prediction.py
│   ├── schemas.py
│   └── security.py
│
├── frontend/
│   ├── public/
│   │   └── models/
│   │       └── diabetes_svm_model.onnx
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── Auth.jsx
│       ├── api.js
│       └── main.jsx
│
├── Database/
│   └── diabetes.csv
│
├── images/
│
├── models/
│   ├── convert_model.py
│   ├── diabetes_svm_model.onnx
│   ├── diabetes_svm_pipeline.joblib
│   └── test_model.py
│
├── public/
│   └── models/
│       └── diabetes_svm_model.onnx
│
├── myapp.py
├── View_data.py
├── requirements.txt
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/arpitatandon-ds/Diabetic_Predictive_Model.git

cd Diabetic_Predictive_Model
```

### 2. Backend Setup

Create and activate a Python virtual environment:

```bash
cd backend

python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install fastapi uvicorn sqlalchemy python-jose[cryptography] pwdlib[argon2] python-multipart email-validator python-dotenv
```

Create a `.env` file inside the backend directory and configure the JWT settings:

```env
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Start the React development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a new user |
| POST | `/auth/login` | Authenticate user |
| GET | `/auth/profile` | Retrieve authenticated user profile |
| POST | `/predictions/` | Save a prediction |
| GET | `/predictions/` | Retrieve prediction history |
| DELETE | `/predictions/` | Clear user's prediction history |

## Future Enhancements

- Individual prediction details and report downloads from history.
- Advanced health analytics and visualization.
- Deployment of the full-stack application.
- Improved model evaluation and validation.

## Disclaimer

This project is developed for educational and experimental purposes only. Its predictions are not medical diagnoses or clinically validated risk assessments. Always consult a qualified healthcare professional for medical advice.

## Author

**Arpita Tandon**

GitHub: [@arpitatandon-ds](https://github.com/arpitatandon-ds)
