
import { useRef, useState } from "react";
import "./DatasetManagement.css";

const API_BASE_URL = "http://127.0.0.1:8000";

function DatasetManagement({ onPredictionsComplete }) {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [runningPredictions, setRunningPredictions] = useState(false);

  const [uploadResult, setUploadResult] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);

  const [error, setError] = useState("");

  // Results interface controls
  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [sortBy, setSortBy] = useState("highest-risk");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const downloadEnglishTemplate = () => {
    window.open(
      `${API_BASE_URL}/api/v1/datasets/english-template`,
      "_blank"
    );
  };

  // Upload and validate CSV
  const handleFileSelection = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedFile(file);
    setUploadResult(null);
    setPredictionResult(null);
    setError("");

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a CSV file.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/datasets/english-upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : "CSV validation failed."
        );
      }

      setUploadResult(result);

    } catch (err) {
      setError(err.message || "CSV upload failed.");
      setSelectedFile(null);

    } finally {
      setUploading(false);
    }
  };

  // Run batch predictions
  const runPredictions = async () => {
    if (!uploadResult?.records?.length) {
      setError("Please upload and validate a CSV first.");
      return;
    }

    setRunningPredictions(true);
    setError("");
    setPredictionResult(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/predictions/english/batch`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(uploadResult.records),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : "Batch prediction failed."
        );
      }

      setPredictionResult(result);
      onPredictionsComplete?.(result);

    } catch (err) {
      setError(err.message || "Unable to run predictions.");

    } finally {
      setRunningPredictions(false);
    }
  };
  

    // Search, filter and sort prediction results
  const filteredResults = (predictionResult?.results || [])
    .filter((student) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        student.student_id?.toLowerCase().includes(search) ||
        student.student_name?.toLowerCase().includes(search) ||
        student.class_name?.toLowerCase().includes(search);

      const matchesRisk =
        riskFilter === "All" ||
        student.risk_classification === riskFilter;

      return matchesSearch && matchesRisk;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "highest-risk":
          return b.failure_probability - a.failure_probability;

        case "lowest-risk":
          return a.failure_probability - b.failure_probability;

        case "name":
          return a.student_name.localeCompare(b.student_name);

        case "class":
          return a.class_name.localeCompare(b.class_name);

        default:
          return 0;
      }
    });

  // Pagination
  const totalPages = Math.ceil(
    filteredResults.length / pageSize
  );

  const startIndex = (currentPage - 1) * pageSize;

  const paginatedResults = filteredResults.slice(
    startIndex,
    startIndex + pageSize
  );
  const tableHeaderStyle = {
    padding: "13px 12px",
    textAlign: "left",
    borderBottom: "1px solid #e2e8f0",
    color: "#475569",
    whiteSpace: "nowrap"
  };

  const tableCellStyle = {
    padding: "13px 12px",
    textAlign: "left",
    borderBottom: "1px solid #edf2f7",
    whiteSpace: "nowrap"
  };

  // Export all prediction results to CSV
  const exportResults = () => {
    if (!predictionResult?.results?.length) return;

    const columns = [
      "student_id",
      "student_name",
      "class_name",
      "failure_probability",
      "risk_classification",
      "model_version"
    ];

    const escapeCsv = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvRows = [
      columns.join(","),
      ...predictionResult.results.map((student) =>
        columns.map((column) => {
          if (column === "model_version") {
            return escapeCsv(
              student.model_version || ""
            );
          }

          return escapeCsv(student[column]);
        }).join(",")
      )
    ];

    const csvContent = "\uFEFF" + csvRows.join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "english_examination_risk_results.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="dataset-management">

      <div className="dataset-page-header">
        <div>
          <div className="dashboard-breadcrumb">
            Workspace / Dataset Management
          </div>
        </div>
      </div>

      {/* DOWNLOAD AND UPLOAD CARDS */}
      <section className="dataset-actions">

        <div className="dataset-action-card">
          <div className="dataset-action-icon">↓</div>

          <h3>Download English CSV Template</h3>

          <p>
            Download the official EduRisk AI English
            examination template.
          </p>

          <button
            className="dataset-secondary-button"
            onClick={downloadEnglishTemplate}
          >
            Download Template
          </button>
        </div>

        <div className="dataset-action-card">
          <div className="dataset-action-icon">↑</div>

          <h3>Upload Student Dataset</h3>

          <p>
            Upload a CSV file containing student academic
            information for validation and analysis.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: "none" }}
            onChange={handleFileSelection}
          />

          <button
            className="dataset-primary-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || runningPredictions}
          >
            {uploading ? "Uploading..." : "Select CSV File"}
          </button>

          {selectedFile && (
            <p>Selected: {selectedFile.name}</p>
          )}

          {uploadResult && (
            <p style={{ color: "#15803d" }}>
              CSV validated successfully!
            </p>
          )}
        </div>

      </section>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          style={{
            marginTop: "20px",
            padding: "12px",
            background: "#fee2e2",
            color: "#b91c1c",
            borderRadius: "8px",
          }}
        >
          {error}
        </div>
      )}

      {/* VALIDATION RESULTS */}
      {uploadResult && (
        <section className="dataset-history-panel">

          <h2>Dataset Validation Results</h2>

          <p>
            Your uploaded student dataset passed validation.
          </p>

          <h3>
            Total students: {uploadResult.total_students}
          </h3>

          <p>
            Validation status: {uploadResult.validation_status}
          </p>

          <h3>Student Preview (First 10 Records)</h3>

          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "13px"
            }}>
              <thead>
                <tr>
                  {uploadResult.columns.map((column) => (
                    <th
                      key={column}
                      style={{
                        padding: "10px",
                        borderBottom: "1px solid #ddd",
                        textAlign: "left",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {uploadResult.preview.map((student, index) => (
                  <tr key={student.student_id || index}>
                    {uploadResult.columns.map((column) => (
                      <td
                        key={column}
                        style={{
                          padding: "10px",
                          borderBottom: "1px solid #eee",
                          whiteSpace: "nowrap"
                        }}
                      >
                        {student[column] ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* RUN PREDICTIONS BUTTON */}
          <div style={{ marginTop: "24px" }}>
            <button
              className="dataset-primary-button"
              onClick={runPredictions}
              disabled={runningPredictions}
            >
              {runningPredictions
                ? "Running Predictions..."
                : "Run Predictions"}
            </button>

            <p>
              Generate English final examination risk
              predictions for all {uploadResult.total_students} students.
            </p>
          </div>

        </section>
      )}

      {/* PREDICTION RESULTS */}
      {predictionResult && (
        <section className="dataset-history-panel">

          <h2>English Examination Risk Results</h2>

          <p>
            Prediction completed successfully.
          </p>

          <div
            style={{
              display: "flex",
              gap: "20px",
              flexWrap: "wrap",
              margin: "20px 0",
            }}
          >
            <div>
              <h3>{predictionResult.total_students}</h3>
              <p>Students evaluated</p>
            </div>

            <div>
              <h3 style={{ color: "#dc2626" }}>
                {predictionResult.risk_summary.at_risk}
              </h3>
              <p>At Risk</p>
            </div>

            <div>
              <h3 style={{ color: "#15803d" }}>
                {predictionResult.risk_summary.lower_risk}
              </h3>
              <p>Lower Risk</p>
            </div>
          </div>

          {/* STUDENT RESULTS TOOLBAR */}

<div style={{
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "12px",
  marginTop: "28px",
  marginBottom: "18px"
}}>
  <div>
    <h3>Individual Student Predictions</h3>
    <p style={{ color: "#64748b", fontSize: "13px" }}>
      Search, filter and review student examination risk.
    </p>
  </div>

  <button
    className="dataset-secondary-button"
    onClick={exportResults}
  >
    ↓ Export Results CSV
  </button>
</div>

{/* SEARCH AND FILTERS */}

<div style={{
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "20px"
}}>

  <input
    type="text"
    placeholder="Search by student ID, name or class..."
    value={searchTerm}
    onChange={(e) => {
      setSearchTerm(e.target.value);
      setCurrentPage(1);
    }}
    style={{
      flex: "1",
      minWidth: "220px",
      padding: "11px 14px",
      border: "1px solid #dbe2ea",
      borderRadius: "8px",
      fontSize: "14px"
    }}
  />

  <select
    value={riskFilter}
    onChange={(e) => {
      setRiskFilter(e.target.value);
      setCurrentPage(1);
    }}
    style={{
      padding: "11px",
      border: "1px solid #dbe2ea",
      borderRadius: "8px",
      background: "white"
    }}
  >
    <option value="All">All Risk Levels</option>
    <option value="At Risk">At Risk</option>
    <option value="Lower Risk">Lower Risk</option>
  </select>

  <select
    value={sortBy}
    onChange={(e) => {
      setSortBy(e.target.value);
      setCurrentPage(1);
    }}
    style={{
      padding: "11px",
      border: "1px solid #dbe2ea",
      borderRadius: "8px",
      background: "white"
    }}
  >
    <option value="highest-risk">
      Highest Failure Probability
    </option>
    <option value="lowest-risk">
      Lowest Failure Probability
    </option>
    <option value="name">
      Student Name
    </option>
    <option value="class">
      Class
    </option>
  </select>

</div>

{/* RESULTS COUNT */}

<div style={{
  marginBottom: "12px",
  color: "#64748b",
  fontSize: "13px"
}}>
  Showing {filteredResults.length === 0 ? 0 : startIndex + 1}
  {" - "}
  {Math.min(startIndex + pageSize, filteredResults.length)}
  {" of "}
  {filteredResults.length} students
</div>

{/* STUDENT RESULTS TABLE */}

<div style={{ overflowX: "auto" }}>
  <table style={{
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px"
  }}>
    <thead>
      <tr style={{ background: "#f8fafc" }}>
        <th style={tableHeaderStyle}>Student ID</th>
        <th style={tableHeaderStyle}>Student Name</th>
        <th style={tableHeaderStyle}>Class</th>
        <th style={tableHeaderStyle}>Failure Probability</th>
        <th style={tableHeaderStyle}>Risk Classification</th>
      </tr>
    </thead>

    <tbody>
      {paginatedResults.map((student, index) => (
        <tr key={student.student_id || index}>

          <td style={tableCellStyle}>
            {student.student_id}
          </td>

          <td style={tableCellStyle}>
            {student.student_name}
          </td>

          <td style={tableCellStyle}>
            {student.class_name}
          </td>

          <td style={tableCellStyle}>
            <strong>
              {Number(student.failure_probability).toFixed(2)}%
            </strong>
          </td>

          <td style={tableCellStyle}>
            <span style={{
              display: "inline-block",
              padding: "5px 10px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600",
              background:
                student.risk_classification === "At Risk"
                  ? "#fee2e2"
                  : "#dcfce7",
              color:
                student.risk_classification === "At Risk"
                  ? "#b91c1c"
                  : "#15803d"
            }}>
              {student.risk_classification}
            </span>
          </td>

        </tr>
      ))}

      {paginatedResults.length === 0 && (
        <tr>
          <td
            colSpan="5"
            style={{
              padding: "30px",
              textAlign: "center",
              color: "#64748b"
            }}
          >
            No students match your search or filter.
          </td>
        </tr>
      )}
    </tbody>
  </table>
</div>

        {/* PAGINATION */}

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginTop: "20px"
        }}>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <span style={{ fontSize: "13px", color: "#64748b" }}>
              Rows per page:
            </span>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              style={{
                padding: "7px",
                border: "1px solid #dbe2ea",
                borderRadius: "6px"
              }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}>
            <button
              className="dataset-secondary-button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Previous
            </button>

            <span style={{ fontSize: "13px" }}>
              Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
            </span>

            <button
              className="dataset-secondary-button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Next
            </button>
          </div>

        </div>

        </section>
      )}

      {/* UPLOADED DATASETS */}
      <section className="dataset-history-panel">

        <div className="dataset-section-header">
          <div>
            <h2>Uploaded Datasets</h2>
            <p>
              Manage your previously uploaded student datasets.
            </p>
          </div>
        </div>

        {!uploadResult && (
          <div className="dataset-empty-state">
            <div className="dataset-empty-icon">▤</div>
            <h3>No datasets uploaded yet</h3>
            <p>
              Your uploaded datasets will appear here once
              you add your first student dataset.
            </p>
          </div>
        )}

      </section>

    </div>
  );
}

export default DatasetManagement;
