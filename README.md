# AI Fraud Dashboard

A small local demo with a React frontend, a FastAPI backend, a SQLite database, and an Isolation Forest model. The frontend and backend run as separate development servers.

## What this demo does

- Shows transactions stored in `backend/database.db`.
- Lets you submit a transaction from the browser using its amount, sender, and receiver.
- Sends the amount to the model and labels the result **Review** or **Clear**.

The model is for demonstration only. It was trained on randomly generated amounts, uses the amount alone, and does not learn from real fraud labels. **Review** means the amount looks unusual to this model; it is not proof of fraud. **Clear** does not prove a transaction is safe.

## Prerequisites

- Git
- Node.js and npm
- Python 3.15

The checked-in model was retrained with scikit-learn 1.10.0. Keep that version when loading the saved model; scikit-learn models are not generally compatible across library versions.

## First-time setup on Windows

Open **Command Prompt** in the folder where you keep projects. If you have not cloned this repository yet, run:

```cmd
cd /d "%USERPROFILE%\Documents\Projects"
git clone https://github.com/Overttuba68/ai-fraud-dashboard.git
```

### Set up the backend

In a Command Prompt window, create a Python virtual environment and install the backend packages:

```cmd
cd /d "%USERPROFILE%\Documents\Projects\ai-fraud-dashboard\backend"
py -m venv .venv
.venv\Scripts\activate
python -m pip install fastapi "uvicorn[standard]" "databases[sqlite]" sqlalchemy joblib==1.6.0 scikit-learn==1.10.0
```

The virtual environment keeps this project's Python packages separate from other projects. The scikit-learn version must match the version used to save `ml-model/fraud_detection_model.joblib`.

### Set up the frontend

Open a **second** Command Prompt window:

```cmd
cd /d "%USERPROFILE%\Documents\Projects\ai-fraud-dashboard\frontend\vite-project"
npm install
```

`npm install` downloads the JavaScript packages listed in `package.json` and `package-lock.json`. It is needed after cloning; you normally do not repeat it every time you start the app.

## Run the dashboard

Start the backend in the first Command Prompt window. If the virtual environment already exists, do not recreate it; just activate it and start the server:

```cmd
cd /d "%USERPROFILE%\Documents\Projects\ai-fraud-dashboard\backend"
.venv\Scripts\activate
python -m uvicorn main:app --reload
```

Keep this window open. The backend API is available at `http://127.0.0.1:8000`; its interactive documentation is at `http://127.0.0.1:8000/docs`.

Start the frontend in the second Command Prompt window:

```cmd
cd /d "%USERPROFILE%\Documents\Projects\ai-fraud-dashboard\frontend\vite-project"
npm run dev
```

Keep this window open too, then open the local address printed by Vite, usually `http://localhost:5173/`. Enter an amount, sender, and receiver in the form and select **Add transaction**. A successful submission appears in the table.

The backend creates and uses the SQLite database at `backend/database.db`. The frontend connects to the backend at `http://127.0.0.1:8000`.

To stop a server, focus its Command Prompt window and press **Ctrl+C**. To start it another day, open two Command Prompt windows and repeat the backend and frontend commands under **Run the dashboard**. Do not repeat the first-time package installation unless dependencies change.

## Retrain the demo model (optional)

The repository includes a saved model, so retraining is not part of normal startup. To generate a new one, install the training script's additional pandas dependency into the backend environment, then run the script from `ml-model`:

```cmd
cd /d "%USERPROFILE%\Documents\Projects\ai-fraud-dashboard\backend"
.venv\Scripts\activate
python -m pip install pandas
cd /d "%USERPROFILE%\Documents\Projects\ai-fraud-dashboard\ml-model"
..\backend\.venv\Scripts\python.exe train_model.py
```

This replaces `fraud_detection_model.joblib`. Restart the backend after training so it loads the new file. The script generates synthetic example amounts; it is not suitable for training a real fraud detector.

## Project layout

```text
backend/                  FastAPI API and SQLite database
frontend/vite-project/    React + Vite browser app
ml-model/                 Saved demo model and training script
```
