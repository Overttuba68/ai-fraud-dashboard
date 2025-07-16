# train_model.py
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
import joblib

# Step 1: Generate a simple fake dataset (for demonstration only)
data = {
    "amount": np.random.uniform(1, 5000, 1000),
    "is_fraud": np.concatenate((np.zeros(950), np.ones(50)))  # 950 normal, 50 fraud
}

df = pd.DataFrame(data)

# Step 2: Train a simple Isolation Forest model (for anomaly detection)
model = IsolationForest(contamination=0.05, random_state=42)
model.fit(df[["amount"]])

# Step 3: Save the model to a file
joblib.dump(model, "fraud_detection_model.joblib")

print("ML model trained and saved successfully!")
