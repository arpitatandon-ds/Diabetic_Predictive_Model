
import { useEffect, useState } from "react";
import * as ort from "onnxruntime-web";
import Auth from "./Auth";
import API from "./api";
import "./App.css";
import jsPDF from "jspdf";

const initialValues = {
  pregnancies: "",
  glucose: "",
  bloodPressure: "",
  skinThickness: "",
  insulin: "",
  bmi: "",
  dpf: "",
  age: "",
};

const fields = [
  { name: "pregnancies", label: "Pregnancies", unit: "Count", placeholder: "e.g. 1" },
  { name: "glucose", label: "Glucose Level", unit: "mg/dL", placeholder: "e.g. 120" },
  { name: "bloodPressure", label: "Blood Pressure", unit: "mm Hg", placeholder: "e.g. 70" },
  { name: "skinThickness", label: "Skin Thickness", unit: "mm", placeholder: "e.g. 20" },
  { name: "insulin", label: "Insulin Level", unit: "mu U/ml", placeholder: "e.g. 80" },
  { name: "bmi", label: "Body Mass Index", unit: "kg/m²", placeholder: "e.g. 25.5" },
  { name: "dpf", label: "Diabetes Pedigree Function", unit: "Score", placeholder: "e.g. 0.5" },
  { name: "age", label: "Age", unit: "Years", placeholder: "e.g. 25" },
];

function downloadHistoryCSV(history) {
  if (history.length === 0) {
    alert("No history available to download.");
    return;
  }

  const headers = [
    "Date",
    "Pregnancies",
    "Glucose",
    "Blood Pressure",
    "Skin Thickness",
    "Insulin",
    "BMI",
    "Diabetes Pedigree Function",
    "Age",
    "Prediction",
    "Probability",
  ];

  const rows = history.map((item) => [
    item.date,
    ...Object.values(item.values),
    item.prediction === 1 ? "Higher Risk" : "Lower Risk",
    `${item.probability}%`,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "diabetes_prediction_history.csv";
  link.click();

  URL.revokeObjectURL(url);
}

function downloadPredictionPDF(result, values, user) {
  if (!result) {
    alert("Please generate a prediction first.");
    return;
  }

  const doc = new jsPDF();
  const date = new Date();

  const navy = [19, 42, 64];
  const teal = [13, 153, 145];
  const light = [241, 248, 249];
  const dark = [45, 60, 75];
  const muted = [110, 125, 140];

  const predictionText =
    result.prediction === 1
      ? "Higher Predicted Risk"
      : "Lower Predicted Risk";

  // Header
  doc.setFillColor(...navy);
  doc.rect(0, 0, 210, 48, "F");

  doc.setFillColor(...teal);
  doc.rect(0, 46, 210, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.text("DiabetesCare", 20, 23);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("AI HEALTH ASSESSMENT REPORT", 20, 33);

  doc.setFontSize(9);
  doc.text("CONFIDENTIAL PATIENT REPORT", 190, 23, {
    align: "right",
  });

  doc.text(
    `Report Date: ${date.toLocaleDateString()}`,
    190,
    33,
    { align: "right" }
  );

  // Patient Information
  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Patient Information", 20, 62);

  doc.setFillColor(...light);
  doc.roundedRect(20, 69, 170, 29, 3, 3, "F");

  doc.setFontSize(10);
  doc.setTextColor(...muted);
  doc.text("PATIENT NAME", 27, 79);
  doc.text("EMAIL ADDRESS", 105, 79);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(...dark);
  doc.text(user.name, 27, 89);
  doc.setFont("helvetica", "normal");
  doc.text(user.email, 105, 89);

  // Health Parameters
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...navy);
  doc.setFontSize(14);
  doc.text("Health Parameters", 20, 113);

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 120, 170, 73, 3, 3, "F");

  const parameters = [
    ["Pregnancies", values.pregnancies],
    ["Glucose", `${values.glucose} mg/dL`],
    ["Blood Pressure", `${values.bloodPressure} mm Hg`],
    ["Skin Thickness", `${values.skinThickness} mm`],
    ["Insulin", `${values.insulin} mu U/ml`],
    ["BMI", values.bmi],
    ["Diabetes Pedigree Function", values.dpf],
    ["Age", `${values.age} years`],
  ];

  const positions = [
    [28, 135], [112, 135],
    [28, 150], [112, 150],
    [28, 165], [112, 165],
    [28, 180], [112, 180],
  ];

  parameters.forEach(([label, value], index) => {
    const [x, y] = positions[index];

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(label.toUpperCase(), x, y);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...dark);
    doc.text(String(value), x, y + 6);
  });

  // Prediction Result
  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Assessment Summary", 20, 211);

  const isHigherRisk = result.prediction === 1;

  doc.setFillColor(
    ...(isHigherRisk ? [255, 242, 238] : [233, 248, 244])
  );

  doc.roundedRect(20, 218, 170, 37, 3, 3, "F");

  doc.setFontSize(13);
  doc.setTextColor(
    ...(isHigherRisk ? [190, 75, 55] : [15, 125, 105])
  );
  doc.text(predictionText, 28, 231);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...dark);
  doc.text(
    `Positive Class Probability: ${result.probability}%`,
    28,
    244
  );

  // Probability bar
  doc.setFillColor(220, 230, 235);
  doc.roundedRect(28, 247, 150, 3, 1.5, 1.5, "F");

  const barWidth = Math.max(
    0,
    Math.min(150, (Number(result.probability) / 100) * 150)
  );

  doc.setFillColor(...teal);
  if (barWidth > 0) {
    doc.roundedRect(28, 247, barWidth, 3, 1.5, 1.5, "F");
  }

  // Disclaimer
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...navy);
  doc.text("IMPORTANT MEDICAL DISCLAIMER", 20, 268);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...muted);

  const disclaimer =
    "This report is generated by an experimental machine learning model for educational purposes. It is not a medical diagnosis or a clinically validated assessment. Please consult a qualified healthcare professional for medical advice.";

  const disclaimerLines = doc.splitTextToSize(disclaimer, 170);
  doc.text(disclaimerLines, 20, 275);

  // Footer
  doc.setDrawColor(...teal);
  doc.line(20, 286, 190, 286);

  doc.setFontSize(8);
  doc.setTextColor(...muted);
  doc.text("DiabetesCare | AI Health Analytics", 20, 292);
  doc.text("Page 1 of 1", 190, 292, { align: "right" });

  doc.save("DiabetesCare_Professional_Report.pdf");
}


function App() {
  // ONNX model states
  const [session, setSession] = useState(null);
  const [modelStatus, setModelStatus] = useState("Loading model...");

  // Prediction form states
  const [values, setValues] = useState(initialValues);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Prediction history
  const [history, setHistory] = useState([]);
  

  // Authentication states
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(() =>
    sessionStorage.getItem("access_token")
  );

  const [checkingAuth, setCheckingAuth] = useState(true);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("diabetescare-theme") || "light";
  });

  useEffect(() => {
    localStorage.setItem("diabetescare-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === "light" ? "dark" : "light"
    );
  };

  // Restore login session after refresh
  useEffect(() => {
    const savedToken = sessionStorage.getItem("access_token");

    if (!savedToken) {
      setCheckingAuth(false);
      return;
    }

    API.get("/auth/profile", {
      headers: {
        Authorization: `Bearer ${savedToken}`,
      },
    })
      .then((response) => {
        setUser(response.data);
        setToken(savedToken);
      })
      .catch(() => {
        sessionStorage.removeItem("access_token");
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);


  // Load prediction history from backend
  useEffect(() => {
    if (!user || !token) return;

    async function loadHistory() {
      try {
        const response = await API.get("/predictions/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const formattedHistory = response.data.map((item) => ({
          id: item.id,
          date: new Date(item.created_at).toLocaleString(),
          values: {
            pregnancies: item.input_values.Pregnancies,
            glucose: item.input_values.Glucose,
            bloodPressure: item.input_values.BloodPressure,
            skinThickness: item.input_values.SkinThickness,
            insulin: item.input_values.Insulin,
            bmi: item.input_values.BMI,
            dpf: item.input_values.DiabetesPedigreeFunction,
            age: item.input_values.Age,
          },
          prediction: item.prediction,
          probability: Number(item.probability).toFixed(2),
        }));

        setHistory(formattedHistory);
      } catch (err) {
        console.error("History loading failed:", err);
        setError("Unable to load prediction history.");
      }
    }

    loadHistory();
  }, [user, token]);


  // Load ONNX model
  useEffect(() => {
    let cancelled = false;

    async function loadModel() {
      try {
        const loadedSession = await ort.InferenceSession.create(
          "/models/diabetes_svm_model.onnx"
        );

        if (!cancelled) {
          setSession(loadedSession);
          setModelStatus("Model ready");
        }
      } catch (err) {
        console.error(err);

        if (!cancelled) {
          setModelStatus("Model unavailable");
        }
      }
    }

    loadModel();

    return () => {
      cancelled = true;
    };
  }, []);


  // Handle successful login
  function handleLogin(loggedInUser, accessToken) {
    setUser(loggedInUser);
    setToken(accessToken);
    setValues(initialValues);
    setResult(null);
    setError("");
  }

  // Handle logout
  function handleLogout() {
    sessionStorage.removeItem("access_token");

    setToken(null);
    setUser(null);
    setValues(initialValues);
    setResult(null);
    setError("");
    setHistory([]);
  }

  // Handle input changes
  function handleChange(e) {
    setValues({
      ...values,
      [e.target.name]: e.target.value,
    });

    setResult(null);
    setError("");
  }

  // Handle diabetes prediction
  
  async function handlePredict(e) {
    e.preventDefault();

    setError("");
    setResult(null);

    const rawValues = Object.values(values);

    if (rawValues.some((v) => v.trim() === "")) {
      setError("Please fill in all fields.");
      return;
    }

    const numbers = rawValues.map(Number);

    if (numbers.some((v) => !Number.isFinite(v) || v < 0)) {
      setError("Please enter valid non-negative values.");
      return;
    }

    if (!session) {
      setError("The prediction model is not ready.");
      return;
    }

    if (!token) {
      setError("Please login again to save your prediction.");
      return;
    }

    try {
      const inputTensor = new ort.Tensor(
        "float32",
        Float32Array.from(numbers),
        [1, 8]
      );

      const outputs = await session.run({
        float_input: inputTensor,
      });

      const prediction = Number(outputs.label.data[0]);
      const probabilities = outputs.probabilities.data;
      const probability = (probabilities[1] * 100).toFixed(2);

      setResult({
        prediction,
        probability,
      });

      // Save prediction in backend database
      const response = await API.post(
        "/predictions/",
        {
          input_values: {
            Pregnancies: numbers[0],
            Glucose: numbers[1],
            BloodPressure: numbers[2],
            SkinThickness: numbers[3],
            Insulin: numbers[4],
            BMI: numbers[5],
            DiabetesPedigreeFunction: numbers[6],
            Age: numbers[7],
          },
          prediction: prediction,
          probability: Number(probability),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Prediction saved:", response.data);

      // Update local history for dashboard display
      setHistory((prevHistory) => [
        {
          id: response.data.id,
          date: new Date(response.data.created_at).toLocaleString(),
          values: { ...values },
          prediction,
          probability,
        },
        ...prevHistory,
      ]);

    } catch (err) {
      console.error(err);

      if (err.response) {
        setError(
          "Prediction generated, but saving failed: " +
          (err.response.data?.detail || "Backend error")
        );
      } else {
        setError("Prediction failed. Please try again.");
      }
    }
  }


  // Reset form
  function handleReset() {
    setValues(initialValues);
    setResult(null);
    setError("");
  }

  async function handleClearHistory() {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete your prediction history?"
    );

    if (!confirmed) return;

    try {
      await API.delete("/predictions/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setHistory([]);
      alert("Prediction history cleared successfully.");

    } catch (err) {
      console.error("Clear history failed:", err);
      setError(
        err.response?.data?.detail || "Unable to clear prediction history."
      );
    }
  }

  // Authentication loading screen
  if (checkingAuth) {
    return (
      <div className="auth-loading">
        Checking your session...
      </div>
    );
  }

  // Show login/signup if user is not authenticated
  if (!user) {
    return (
        <Auth
          onLogin={handleLogin}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      );
  }

  const totalPredictions = history.length;

  const lowerRiskCount = history.filter(
    (item) => item.prediction === 0
  ).length;

  const higherRiskCount = history.filter(
    (item) => item.prediction === 1
  ).length;

  // Main dashboard
  return (
    <div className={`dashboard ${theme}-theme`}>

      {/* Navbar */}
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">+</div>
          <span>
            Diabetes<span className="brand-highlight">Care</span>
          </span>
        </div>

        <div className="nav-right">
          <span className="nav-label">
            AI Health Assessment
          </span>

          <span className="model-status">
            <span className={`status-dot ${session ? "online" : ""}`}></span>
            {modelStatus}
          </span>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
          >
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">

        {/* Dashboard Greeting */}
        <section className="dashboard-greeting">
          <div className="greeting-content">
            <span className="greeting-eyebrow">
              ✦ YOUR PERSONAL HEALTH SPACE
            </span>

            <h2>
              Good to see you, <span>{user.name}!</span>
            </h2>

            <p>
              Stay informed, track your progress, and take a step
              towards better health.
            </p>
          </div>

          <div className="greeting-decoration">
            <span>♥</span>
            <small>HEALTH FIRST</small>
          </div>
        </section>

        {/* Dashboard Analytics */}
        <section className="analytics-grid">

          <div className="analytics-card total-card">
            <div className="analytics-icon">📊</div>
            <div>
              <p>Total Predictions</p>
              <h2>{totalPredictions}</h2>
              <span>All your assessments</span>
            </div>
          </div>

          <div className="analytics-card low-card">
            <div className="analytics-icon">✓</div>
            <div>
              <p>Lower Risk</p>
              <h2>{lowerRiskCount}</h2>
              <span>Lower predicted risk</span>
            </div>
          </div>

          <div className="analytics-card high-card">
            <div className="analytics-icon">!</div>
            <div>
              <p>Higher Risk</p>
              <h2>{higherRiskCount}</h2>
              <span>Higher predicted risk</span>
            </div>
          </div>

        </section>

        {/* Welcome Section */}
        <section className="welcome-section">
          <div>
            <span className="eyebrow">
              HEALTH ANALYTICS / PREDICTION
            </span>

            <h1>Diabetes Risk Assessment</h1>

            <p>
              Enter the health parameters below to generate a machine learning
              based prediction.
            </p>
          </div>

          <div className="welcome-icon">♥</div>
        </section>

        {/* Information Card */}
        <section className="info-card">
          <div className="info-icon">i</div>

          <p>
            Please enter all eight health parameters carefully. The model
            processes your information locally in your browser.
          </p>
        </section>

        {/* Patient Information Form */}
        <section className="form-card">
          <div className="section-heading">
            <div>
              <h2>Patient Information</h2>
              <p>Complete all fields to continue</p>
            </div>

            <span className="field-count">
              8 PARAMETERS
            </span>
          </div>

          <form onSubmit={handlePredict}>
            <div className="input-grid">
              {fields.map((field, index) => (
                <div className="field-group" key={field.name}>
                  <label htmlFor={field.name}>
                    <span className="field-number">
                      0{index + 1}
                    </span>

                    {field.label}
                  </label>

                  <div className="input-wrapper">
                    <input
                      id={field.name}
                      type="number"
                      name={field.name}
                      placeholder={field.placeholder}
                      value={values[field.name]}
                      onChange={handleChange}
                      min="0"
                      step="any"
                      required
                    />

                    <span className="input-unit">
                      {field.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <p className="error-message">
                {error}
              </p>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="reset-button"
                onClick={handleReset}
              >
                Reset Fields
              </button>

              <button
                type="submit"
                className="predict-button"
                disabled={!session}
              >
                Analyze Health Data <span>→</span>
              </button>
            </div>
          </form>
        </section>

        {/* Prediction Result */}
        {result && (
          <section className="result-card">
            <div className="result-top">
              <div>
                <span className="eyebrow">
                  MODEL ASSESSMENT RESULT
                </span>

                <h2>
                  {result.prediction === 1
                    ? "Higher Predicted Risk"
                    : "Lower Predicted Risk"}
                </h2>

                <p>
                  The model's estimated probability for the positive class.
                </p>
              </div>

              <div
                className={`risk-badge ${
                  result.prediction === 1 ? "high" : "low"
                }`}
              >
                {result.prediction === 1
                  ? "Higher Risk"
                  : "Lower Risk"}
              </div>
            </div>


            <button
              type="button"
              className="download-btn"
              onClick={() => downloadPredictionPDF(result, values, user)}
            >
              Download PDF Report
            </button>


            <div className="probability-section">
              <div className="probability-heading">
                <span>Positive Class Probability</span>
                <strong>{result.probability}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${
                    result.prediction === 1 ? "high" : "low"
                  }`}
                  style={{
                    width: `${result.probability}%`,
                  }}
                ></div>
              </div>
            </div>

            <p className="medical-note">
              This result is generated by an experimental machine learning
              model. It is not a medical diagnosis. Please consult a qualified
              healthcare professional for medical advice.
            </p>
          </section>
        )}

        {/* Prediction History */}
        <section className="form-card history-card">
          <div className="section-heading">
            <div>
              <h2>Prediction History</h2>
              <p>Your previous health assessments</p>
            </div>

            <div className="history-actions">
              <span className="field-count">
                {history.length} RECORDS
              </span>

              <button
                type="button"
                className="download-btn"
                onClick={() => downloadHistoryCSV(history)}
              >
                Download CSV
              </button>

              <button
                type="button"
                className="clear-btn"
                onClick={handleClearHistory}
              >
                Clear History
              </button>
            </div>
          </div>

          {history.length === 0 ? (
            <p className="empty-history">
              No prediction history available yet.
            </p>
          ) : (
            <div className="history-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Prediction</th>
                    <th>Probability</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td>{item.date}</td>

                      <td>
                        <span
                          className={`history-badge ${
                            item.prediction === 1 ? "high" : "low"
                          }`}
                        >
                          {item.prediction === 1
                            ? "Higher Risk"
                            : "Lower Risk"}
                        </span>
                      </td>

                      <td>{item.probability}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="footer">
          <p>
            DiabetesCare · Machine Learning Health Analytics
          </p>

          <p>
            For educational purposes only · Not a medical diagnostic tool
          </p>
        </footer>

      </main>
    </div>
  );
}

export default App;
