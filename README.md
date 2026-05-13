# 📈 Desktop Payroll Intelligence System

A production-grade, full-stack desktop application designed for secure payroll management and AI-driven salary trend forecasting.

---

## 📖 About The Project

**What is it?**  
The Desktop Payroll Intelligence System is a modern, standalone desktop application that securely manages corporate payroll, employee directories, and financial deductions. Unlike traditional static payroll software, this system incorporates an integrated Artificial Intelligence engine to autonomously forecast future financial trends and recommend optimal bonus distributions based on company growth.

**Why is it used?**  
Legacy payroll systems often suffer from three major issues: bloated resource usage (due to heavy frameworks like Electron), lack of predictive insights, and poor data security. This project solves these issues by:
1. Running securely as a lightweight, sandboxed local application rather than a cloud-dependent web app.
2. Encrypting all sensitive financial numbers (salaries, taxes, net payouts) at rest using military-grade symmetric encryption.
3. Providing executives with instantaneous, AI-driven projections of future salary expenditures so they can budget effectively without needing a separate data analytics team.

---

## 🛠 Tech Stack: The "Why"

This system uses a highly optimized 3-tier architecture. Here is why these specific technologies were chosen over popular alternatives:

*   **Frontend: React (Vite) + Tailwind CSS**
    *   *Why this?* React provides unmatched component reusability for the interactive dashboard. Vite offers instant hot-module reloading and significantly faster build times than Webpack/Create-React-App. Tailwind CSS allows for rapid, consistent styling of our "Glassmorphic" luxury UI.
    *   *Why not Angular or Vue?* Angular is too heavy and opinionated for a dashboard of this scope, and React has a broader ecosystem for analytics libraries like `Recharts`.
*   **Desktop Shell: Tauri 2.0 (Rust)**
    *   *Why this?* Tauri wraps our web frontend into a native OS window using the system's built-in webview. It results in an app that is a fraction of the size (often under 10MB) and uses vastly less RAM.
    *   *Why not Electron?* Electron bundles an entire Chromium browser and Node.js runtime into the app, leading to massive file sizes (100MB+) and heavy memory consumption. Tauri is the modern, performant alternative.
*   **Backend / Logic Layer: Python (FastAPI)**
    *   *Why this?* Python is the undisputed king of Data Science and ML. FastAPI is a modern, high-performance web framework that handles asynchronous requests beautifully.
    *   *Why not Node.js/Express?* While Node.js is great, running machine learning models (like Scikit-Learn) natively in JavaScript is extremely difficult and slow. Python allows us to seamlessly blend web server logic with AI calculations.
*   **Machine Learning: Scikit-Learn**
    *   *Why this?* Scikit-Learn provides robust, efficient, and mathematically sound statistical models (like Linear Regression) that run instantly on the CPU.
    *   *Why not TensorFlow or PyTorch?* Deep learning frameworks are overkill for time-series salary forecasting. They require GPU acceleration, massive datasets, and long training times. Scikit-learn is the perfect tool for corporate financial trend analysis.
*   **Database: SQLite + SQLAlchemy**
    *   *Why this?* SQLite is a serverless, local database file that requires zero configuration. SQLAlchemy is a powerful ORM that prevents SQL injection attacks.
    *   *Why not PostgreSQL or MongoDB?* This is a standalone *desktop* application. Requiring the user to install and configure a PostgreSQL server on their local machine defeats the purpose of "plug and play" desktop software.

---

## 🏗 System Architecture

```mermaid
graph TD
    subgraph Frontend [Presentation Layer]
        React[React + Vite + Tailwind CSS]
        UI[Glassmorphic UI / Dashboard]
        Recharts[Recharts Analytics]
    end

    subgraph Desktop Shell [Application Host]
        Tauri[Tauri 2.0 / Rust Bridge]
    end

    subgraph Python Sidecar [Logic & AI Layer]
        FastAPI[FastAPI Server]
        Auth[PyJWT RBAC Auth]
        ReportLab[PDF Generator]
        
        subgraph AI Engine
            Scikit[Scikit-Learn ML]
        end
        
        subgraph Database
            SQLAlchemy[SQLAlchemy ORM]
            SQLite[(SQLite)]
            Fernet[Fernet Encryption]
        end
    end

    React <-->|REST API via Localhost| FastAPI
    Tauri -->|Spawns & Manages| FastAPI
    FastAPI <--> SQLAlchemy
    FastAPI <--> Scikit
    FastAPI <--> Auth
    FastAPI <--> ReportLab
```

---

## 🤖 AI Methodology

The application integrates **Scikit-Learn** directly into the Python backend to provide autonomous financial intelligence. 

### Predictive Linear Regression
Instead of basic averages, the system applies an ML pipeline to historical payroll data to forecast the company's financial trajectory.
1. **Data Aggregation:** The engine aggregates 24 months of highly variable, encrypted historical payout data.
2. **Time-Series Analysis:** A `LinearRegression` model is fit to the time-series vector.
3. **Forecasting & Bonus Distribution:** The model predicts the payout required for the next cycle. Furthermore, it analyzes the growth trajectory vector. If the company is experiencing a positive growth trend, the AI automatically calculates a recommended **Bonus Pool Distribution** based on a percentage of the predicted corporate growth.

---

## 🚀 Features

*   **Secure Authentication:** JWT-based login with Role-Based Access Control (Admin vs Employee).
*   **Encrypted Storage:** Military-grade Fernet encryption for all database financial records.
*   **AI Trend Dashboard:** Interactive Scikit-Learn charting with dynamic timeframe filtering.
*   **Employee Directory:** Client-side pagination handling 20+ employee records.
*   **PDF Payslip Generation:** Automated ReportLab document rendering directly from the database.
*   **Batch Processing:** Simulated payroll pipeline that runs securely behind Admin authorization walls.

---

## 💻 How to Run the Application

Follow these steps exactly to run the system on your local machine.

### Prerequisites
*   **Git** (to clone the repo)
*   **Python 3.11+** (for the backend)
*   **Node.js v20+** (for the frontend)

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd Desktop-Payroll-System
```

### Step 2: Start the Python AI Engine (Run this folder FIRST)
The Python engine must be running to handle the database, authentication, and AI generation.
```bash
# Open a new terminal window
cd python-engine

# Create and activate a virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1   # (On Windows PowerShell)
# source venv/bin/activate    # (On Mac/Linux)

# Install required dependencies
pip install -r requirements.txt

# Start the FastAPI server
python main.py --port 8000
```
*Note: On the very first run, the system will automatically seed a local `payroll.db` file with 20 employees and 24 months of synthetic ML training data.*

### Step 3: Start the React Frontend Dashboard
```bash
# Open a SECOND, separate terminal window
cd payroll-system

# Install NPM dependencies
npm install

# Start the Vite development server
npm run dev
```

### Step 4: Access the Dashboard
Once both servers are running, open your browser and navigate to:
**`http://localhost:1420`** (or the port Vite outputs in your terminal).

**Login Credentials:**
*   **Email:** `admin@company.local`
*   **Password:** `admin`
