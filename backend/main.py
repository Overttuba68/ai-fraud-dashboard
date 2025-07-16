from fastapi import FastAPI
from pydantic import BaseModel
import databases
import sqlalchemy
from datetime import datetime
import joblib
import os

from fastapi.middleware.cors import CORSMiddleware

# 📄 Database setup
DATABASE_URL = "sqlite:///./database.db"
database = databases.Database(DATABASE_URL)
metadata = sqlalchemy.MetaData()

# 📄 Define transactions table
transactions = sqlalchemy.Table(
    "transactions",
    metadata,
    sqlalchemy.Column("id", sqlalchemy.Integer, primary_key=True),
    sqlalchemy.Column("amount", sqlalchemy.Float),
    sqlalchemy.Column("timestamp", sqlalchemy.DateTime),
    sqlalchemy.Column("sender", sqlalchemy.String),
    sqlalchemy.Column("receiver", sqlalchemy.String),
    sqlalchemy.Column("is_fraud", sqlalchemy.Boolean, default=False),
)

engine = sqlalchemy.create_engine(DATABASE_URL)
metadata.create_all(engine)

# 📄 FastAPI app
app = FastAPI()

# 📄 Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or restrict: ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 📄 Load ML model
MODEL_PATH = os.path.abspath(os.path.join("..", "ml-model", "fraud_detection_model.joblib"))
try:
    ml_model = joblib.load(MODEL_PATH)
    print(f"✅ ML model loaded from: {MODEL_PATH}")
except Exception as e:
    print(f"🚨 Failed to load ML model: {e}")
    ml_model = None

# 📄 Connect to database at startup
@app.on_event("startup")
async def startup():
    await database.connect()

@app.on_event("shutdown")
async def shutdown():
    await database.disconnect()

# 📄 Pydantic schema
class Transaction(BaseModel):
    amount: float
    sender: str
    receiver: str

# 📄 POST endpoint
@app.post("/transactions/")
async def create_transaction(transaction: Transaction):
    try:
        print("🔍 Predicting:", transaction.amount)
        prediction = ml_model.predict([[transaction.amount]])
        print("🔍 Prediction:", prediction)

        is_fraud = bool(prediction[0] == -1)

        query = transactions.insert().values(
            amount=transaction.amount,
            sender=transaction.sender,
            receiver=transaction.receiver,
            timestamp=datetime.now(),
            is_fraud=is_fraud
        )

        transaction_id = await database.execute(query)

        return {
            "id": transaction_id,
            "status": "Transaction recorded",
            "fraudulent": is_fraud
        }

    except Exception as e:
        print(f"🚨 Error: {e}")
        return {"error": str(e)}

# 📄 GET endpoint
@app.get("/transactions/")
async def get_transactions():
    query = transactions.select()
    result = await database.fetch_all(query)
    return result

# 📄 Root endpoint
@app.get("/")
async def root():
    return {"message": "✅ AI Fraud Detection API Running!"}
