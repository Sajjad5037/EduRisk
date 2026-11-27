
import { useState } from "react";
import "./AdminDashboard.css";
import DatasetManagement from "./DatasetManagement";

function AdminDashboard({ admin, onLogout }) {
  const [activePage, setActivePage] = useState("overview");
  // Store the latest English risk prediction results
  const [dashboardData, setDashboardData] = useState(null);
  // Get individual student prediction results
  const studentResults = dashboardData?.results || [];

  // Calculate risk categories using failure probability
  const highRiskCount = studentResults.filter(
    (student) => student.failure_probability >= 70
  ).length;

  const moderateRiskCount = studentResults.filter(
    (student) =>
      student.failure_probability >= 30 &&
      student.failure_probability < 70
  ).length;

  const lowRiskCount = studentResults.filter(
    (student) => student.failure_probability < 30
  ).length;

  const totalStudents = dashboardData?.total_students || 0;

  // Calculate distribution percentages
  const getPercentage = (count) =>
    totalStudents > 0
      ? ((count / totalStudents) * 100).toFixed(1)
      : "0.0";
  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="dashboard-logo">E</div>
          <div>
            <h2>EduRisk <span>AI</span></h2>
            <p>ACADEMIC INTELLIGENCE</p>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="dashboard-nav">

          <a
            href="#overview"
            className={`dashboard-nav-item ${
              activePage === "overview" ? "active" : ""
            }`}
            onClick={() => setActivePage("overview")}
          >
            <span>▦</span> Overview
          </a>

          <a
            href="#datasets"
            className={`dashboard-nav-item ${
              activePage === "datasets" ? "active" : ""
            }`}
            onClick={() => setActivePage("datasets")}
          >
            <span>▦</span> Student Data
          </a>

          <a href="#predictions" className="dashboard-nav-item">
            <span>◈</span> Risk Predictions
          </a>

        </nav>

        <div className="sidebar-section-label">SYSTEM</div>

        <nav className="dashboard-nav">
          <a
            href="#model"
            className={`dashboard-nav-item ${
              activePage === "model" ? "active" : ""
            }`}
            onClick={() => setActivePage("model")}
          >
            <span>⌘</span> ML Model
          </a>
          <a href="#settings" className="dashboard-nav-item">
            <span>⚙</span> Settings
          </a>
        </nav>

        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {admin.name.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-user-info">
            <strong>{admin.name}</strong>
            <span>Administrator</span>
          </div>
          <button
            className="logout-icon"
            onClick={onLogout}
            title="Sign out"
          >
            ↗
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <div className="dashboard-breadcrumb">
              Workspace / {
                activePage === "overview"
                  ? "Overview"
                  : activePage === "datasets"
                  ? "Student Data"
                  : activePage === "model"
                  ? "ML Model"
                  : "Dashboard"
              }
            </div>

            <h1>
              {activePage === "overview"
                ? "Dashboard Overview"
                : activePage === "datasets"
                ? "Student Data"
                : activePage === "model"
                ? "ML Model Performance"
                : "Dashboard"}
            </h1>
          </div>

          <div className="dashboard-header-right">
            <div className="api-status">
              <span className="status-indicator"></span>
              ML API Connected
            </div>

            <div className="header-avatar">
              {admin.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        {activePage === "overview" && (
        <>
          <section className="dashboard-welcome">
            <div>
              <span className="welcome-eyebrow">
                ACADEMIC INTELLIGENCE PLATFORM
              </span>
              <h2>Welcome back, {admin.name}!</h2>
              <p>
                Monitor student academic performance, identify potential
                risks and support informed intervention decisions.
              </p>
            </div>

            <div className="welcome-decoration">
              <div className="decoration-circle"></div>
              <span>AI</span>
            </div>
          </section>

          {/* Statistics */}
          <section className="dashboard-stats">
            <div className="dashboard-stat-card">
              <div className="stat-top">
                <span>Total Students</span>
                <div className="stat-icon blue">♙</div>
              </div>
              <h2>{totalStudents || "—"}</h2>
              <p>Students evaluated</p>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-top">
                <span>High Risk</span>
                <div className="stat-icon red">!</div>
              </div>
              <h2>{dashboardData ? highRiskCount : "—"}</h2>
              <p>Failure probability ≥ 70%</p>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-top">
                <span>Moderate Risk</span>
                <div className="stat-icon orange">◷</div>
              </div>
              <h2>{dashboardData ? moderateRiskCount : "—"}</h2>
                <p>Failure probability 30%–69.99%</p>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-top">
                <span>Low Risk</span>
                <div className="stat-icon green">✓</div>
              </div>
              <h2>{dashboardData ? lowRiskCount : "—"}</h2>
              <p>Failure probability below 30%</p>
            </div>
          </section>

          {/* Main Dashboard Panels */}
          <section className="dashboard-panels">
            <div className="dashboard-panel risk-panel">
              <div className="panel-header">
                <div>
                  <h3>Academic Risk Distribution</h3>
                  <p>Overview of student risk categories</p>
                </div>
                <span className="panel-menu">•••</span>
              </div>

              {!dashboardData ? (
  <div className="dashboard-empty">
    <div className="empty-chart-icon">◉</div>
    <h3>No assessment data yet</h3>
    <p>
      Student risk distribution will appear here after
      assessments have been recorded.
    </p>
  </div>
) : (
  <div className="risk-distribution">

    <div className="risk-distribution-total">
      <strong>{totalStudents}</strong>
      <span>Students evaluated</span>
    </div>

    <div className="risk-distribution-bar">
      {totalStudents > 0 && (
        <>
          <div
            className="distribution-high"
            style={{
              width: `${getPercentage(highRiskCount)}%`
            }}
          />

          <div
            className="distribution-moderate"
            style={{
              width: `${getPercentage(moderateRiskCount)}%`
            }}
          />

          <div
            className="distribution-low"
            style={{
              width: `${getPercentage(lowRiskCount)}%`
            }}
          />
        </>
      )}
    </div>

          <div className="risk-distribution-list">

            <div className="distribution-item">
              <span className="distribution-label">
                <span className="distribution-dot high-dot"></span>
                High Risk
              </span>
              <strong>
                {highRiskCount} ({getPercentage(highRiskCount)}%)
              </strong>
            </div>

            <div className="distribution-item">
              <span className="distribution-label">
                <span className="distribution-dot moderate-dot"></span>
                Moderate Risk
              </span>
              <strong>
                {moderateRiskCount} ({getPercentage(moderateRiskCount)}%)
              </strong>
            </div>

            <div className="distribution-item">
              <span className="distribution-label">
                <span className="distribution-dot low-dot"></span>
                Low Risk
              </span>
              <strong>
                {lowRiskCount} ({getPercentage(lowRiskCount)}%)
              </strong>
            </div>

          </div>
        </div>
      )}
            </div>

            <div className="dashboard-panel model-panel">
              <div className="panel-header">
                <div>
                  <h3>ML Model Status</h3>
                  <p>Current prediction engine</p>
                </div>
                <div className="model-status">Active</div>
              </div>

              <div className="model-details">
                <div>
                  <span>Model</span>
                  <strong>Logistic Regression</strong>
                </div>
                <div>
                  <span>Prediction Target</span>
                  <strong>Academic Failure</strong>
                </div>
                <div>
                  <span>Backend</span>
                  <strong>FastAPI</strong>
                </div>
                <div>
                  <span>Administrator</span>
                  <strong>{admin.email}</strong>
                </div>
              </div>

              <div className="model-disclaimer">
                Predictions are decision-support estimates and
                should not be treated as guaranteed outcomes.
              </div>
            </div>
          </section>

          {/* Recent Assessments */}
          <section className="dashboard-panel recent-panel">
            <div className="panel-header">
              <div>
                <h3>Recent Risk Assessments</h3>
                <p>Latest student assessment activity</p>
              </div>
              <button className="view-all-button" disabled>
                View all
              </button>
            </div>

            <div className="recent-empty">
              No student assessments have been recorded yet.
            </div>
          </section>
        </>
        )}
        
{activePage === "model" && (
  <div className="ml-model-page">

    <section className="ml-model-intro">
      <div>
        <span className="ml-model-eyebrow">
          MACHINE LEARNING
        </span>

        <h2>English Academic Risk Model</h2>

        <p>
          Model development, training methodology and
          evaluation performance.
        </p>
      </div>

      <span className="ml-experimental-badge">
        Experimental Model
      </span>
    </section>

    <section className="ml-model-metrics">

      <div className="ml-metric-card">
        <span>Accuracy</span>
        <h2>87.5%</h2>
      </div>

      <div className="ml-metric-card">
        <span>Precision</span>
        <h2>77.8%</h2>
      </div>

      <div className="ml-metric-card">
        <span>Recall</span>
        <h2>70.0%</h2>
      </div>

      <div className="ml-metric-card">
        <span>F1 Score</span>
        <h2>73.7%</h2>
      </div>

      <div className="ml-metric-card">
        <span>ROC-AUC</span>
        <h2>92.7%</h2>
      </div>

    </section>

    <section className="dashboard-panel ml-model-details">

      <div className="panel-header">
        <div>
          <h3>Model Configuration</h3>
          <p>Selected machine learning model</p>
        </div>
        <span className="model-status">Trained</span>
      </div>

      <div className="model-details">
        <div>
          <span>Algorithm</span>
          <strong>Logistic Regression</strong>
        </div>

        <div>
          <span>Problem Type</span>
          <strong>Binary Classification</strong>
        </div>

        <div>
          <span>Training Records</span>
          <strong>200</strong>
        </div>

        <div>
          <span>Model Features</span>
          <strong>14</strong>
        </div>

        <div>
          <span>Training / Testing Split</span>
          <strong>80% / 20%</strong>
        </div>

        <div>
          <span>Cross-validation</span>
          <strong>5-Fold Stratified</strong>
        </div>

        <div>
          <span>Prediction Target</span>
          <strong>Final Examination Failure</strong>
        </div>

        <div>
          <span>Model Version</span>
          <strong>1.0.0</strong>
        </div>
      </div>

    </section>
    {/* ALGORITHM COMPARISON */}

    <section className="dashboard-panel ml-comparison-panel">

      <div className="panel-header">
        <div>
          <h3>Algorithm Comparison</h3>
          <p>
            Five-fold cross-validation results across three
            machine learning algorithms.
          </p>
        </div>
      </div>

      <div className="ml-comparison-table-wrapper">
        <table className="ml-comparison-table">
          <thead>
            <tr>
              <th>Algorithm</th>
              <th>Accuracy</th>
              <th>Precision</th>
              <th>Recall</th>
              <th>F1 Score</th>
              <th>ROC-AUC</th>
            </tr>
          </thead>

          <tbody>
            <tr className="selected-model-row">
              <td>
                <strong>Logistic Regression</strong>
                <span className="selected-model-label">
                  Selected Model
                </span>
              </td>
              <td>88.5%</td>
              <td>84.2%</td>
              <td>68.0%</td>
              <td>74.5%</td>
              <td>92.2%</td>
            </tr>

            <tr>
              <td>Decision Tree</td>
              <td>87.5%</td>
              <td>74.2%</td>
              <td>78.0%</td>
              <td>75.9%</td>
              <td>87.6%</td>
            </tr>

            <tr>
              <td>Random Forest</td>
              <td>83.5%</td>
              <td>64.6%</td>
              <td>76.0%</td>
              <td>69.5%</td>
              <td>92.6%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="ml-selection-explanation">
        <h4>Why Logistic Regression was selected</h4>

        <p>
          Logistic Regression achieved the highest mean
          cross-validation accuracy (88.5%) and precision
          (84.2%) among the three evaluated algorithms.
          It was selected for the experimental model.
        </p>
      </div>

    </section>
    {/* CONFUSION MATRIX */}

<section className="dashboard-panel ml-confusion-panel">

  <div className="panel-header">
    <div>
      <h3>Confusion Matrix</h3>
      <p>
        Logistic Regression evaluation on the independent test set.
      </p>
    </div>
    <span className="ml-test-badge">40 Test Records</span>
  </div>

  <div className="confusion-matrix-wrapper">

    <div className="confusion-matrix">

      <div className="matrix-empty"></div>
      <div className="matrix-axis">Predicted Pass</div>
      <div className="matrix-axis">Predicted Fail</div>

      <div className="matrix-axis actual-axis">
        Actual Pass
      </div>

      <div className="matrix-cell true-negative">
        <strong>28</strong>
        <span>True Negative</span>
      </div>

      <div className="matrix-cell false-positive">
        <strong>2</strong>
        <span>False Positive</span>
      </div>

      <div className="matrix-axis actual-axis">
        Actual Fail
      </div>

      <div className="matrix-cell false-negative">
        <strong>3</strong>
        <span>False Negative</span>
      </div>

      <div className="matrix-cell true-positive">
        <strong>7</strong>
        <span>True Positive</span>
      </div>

    </div>

  </div>

  <div className="confusion-matrix-explanation">

    <div>
      <strong>30</strong>
      <span>Actual Pass</span>
    </div>

    <div>
      <strong>10</strong>
      <span>Actual Fail</span>
    </div>

    <div>
      <strong>35</strong>
      <span>Correct Predictions</span>
    </div>

    <div>
      <strong>5</strong>
      <span>Incorrect Predictions</span>
    </div>

  </div>

  <div className="ml-selection-explanation">
    <h4>Understanding the results</h4>

    <p>
      The model correctly identified 28 students who passed
      and 7 students who failed. It incorrectly classified
      2 students who passed as failures and missed 3 students
      who actually failed.
    </p>

    <p>
      The 3 false negatives are particularly important:
      these students failed but were not identified as
      at risk by the model.
    </p>
  </div>

</section>
    {/* EVALUATION METRICS EXPLANATION */}

<section className="dashboard-panel ml-metrics-explanation">

  <div className="panel-header">
    <div>
      <h3>Understanding Evaluation Metrics</h3>
      <p>
        Key metrics used to evaluate the classification model.
      </p>
    </div>
  </div>

  <div className="ml-metric-explanation-grid">

    <div className="ml-metric-explanation-card">
      <h4>Accuracy</h4>
      <strong>87.5%</strong>
      <p>
        Measures the percentage of all predictions
        that were correct.
      </p>
    </div>

    <div className="ml-metric-explanation-card">
      <h4>Precision</h4>
      <strong>77.8%</strong>
      <p>
        Of the students predicted to fail, how many
        actually failed.
      </p>
    </div>

    <div className="ml-metric-explanation-card">
      <h4>Recall</h4>
      <strong>70.0%</strong>
      <p>
        Of the students who actually failed, how many
        were correctly identified.
      </p>
    </div>

    <div className="ml-metric-explanation-card">
      <h4>F1 Score</h4>
      <strong>73.7%</strong>
      <p>
        Balances precision and recall into a
        single evaluation measure.
      </p>
    </div>

    <div className="ml-metric-explanation-card">
      <h4>ROC-AUC</h4>
      <strong>92.7%</strong>
      <p>
        Measures how effectively the model
        distinguishes between pass and fail cases.
      </p>
    </div>

  </div>

</section>
    

    <section className="dashboard-panel ml-model-disclaimer">
      <h3>Model Evaluation Disclaimer</h3>

      <p>
        The model was developed and evaluated using
        synthetic student records. The reported metrics
        demonstrate the experimental training pipeline
        and do not establish real-world predictive accuracy.
        Validation using genuine historical examination
        data is required before production use.
      </p>
    </section>

  </div>
)}

        

        <footer className="dashboard-footer">
          <span>© 2026 EduRisk AI</span>
          <span>Student Academic Risk & Early Intervention Platform</span>
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
