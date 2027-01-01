# California Housing Price Prediction

This application estimates the median house value for a California housing
district. It combines a React frontend, a Flask API, and a trained Random Forest
model.

## Project status

The local application is complete and has been checked: the frontend builds and
passes lint, and both backend API endpoints were tested with a sample prediction.
This is a local educational project, not a deployed production service.

## What you need

- Python 3.11 or newer
- Node.js 20.19 or newer, or 22.12 or newer
- An internet connection for the initial package installation

## Setup and run

```bash
git clone https://github.com/mariamMom/housing-price-predict.git
cd housing-price-predict
```

### 1. Start the backend

In the first terminal, run these commands from the project root. The virtual
environment is named `.venv` (including the leading dot).

**Linux or macOS**

```bash
cd app/backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

**Windows PowerShell**

```powershell
cd app\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Leave the backend running at `http://127.0.0.1:5000`.

### 2. Start the frontend

In the second terminal, from the project root:

```bash
cd app/frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Using the application

1. Enter the district details and select an ocean-proximity category.
2. Select **Predict price** to see the estimated district median value.
3. Use **Try an example** to fill in sample details.

The estimate is for a district, not an individual home.

## Project contents

| Path | Purpose |
|---|---|
| `app/backend/app.py` | Flask API and prediction logic |
| `app/backend/requirements.txt` | Backend Python dependencies |
| `app/frontend/` | React application and npm scripts |
| `model/best_model.joblib` | Trained model and supporting metadata |
| `notebooks/California_House_Price_Prediction.ipynb` | Model exploration and training |

The model predicts using district location, housing age, rooms, bedrooms,
population, households, median income, and ocean proximity. It was trained on
the California Housing Prices dataset based on 1990 U.S. Census data:
[Kaggle dataset](https://www.kaggle.com/datasets/camnugent/california-housing-prices).

## Before submitting

- Push the source code, this README, the notebook, dependency files, and
  `model/best_model.joblib` to GitHub.
- Do not include local environments or generated dependencies such as `.venv/`,
  `node_modules/`, or `dist/`.
- Open the GitHub repository after pushing and confirm the files are present.
- Make sure you can explain the model inputs, prediction flow, and limitations.
- Follow your instructor's requirements for the repository URL, report,
  screenshots, and AI-use disclosure.

## AI assistance disclosure

GitHub Copilot assisted with refining this README and checking the local
application during final preparation. This statement does not claim that
Copilot authored the model or application code. Disclose any other AI tools or
AI assistance used during development according to your instructor's policy.

## Useful checks

Run in `app/frontend`:

```bash
npm run build
npm run lint
```

The prediction is an estimate based on historical data and is not financial
advice.