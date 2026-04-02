import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import pickle
import os

DATA_FILE = os.path.join(os.path.dirname(__file__), 'data.csv')
MODEL_FILE = os.path.join(os.path.dirname(__file__), 'model.pkl')

def train_model():
    if not os.path.exists(DATA_FILE):
        print("No data.csv found. Run collect_data.py first.")
        return

    df = pd.read_csv(DATA_FILE)

    if df.empty:
        print("Dataset is empty.")
        return

    y = df.iloc[:, 0]
    X = df.iloc[:, 1:]

    print("Dataset shape:", X.shape)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestClassifier(n_estimators=100, random_state=42)

    print("Training model...")
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)

    print(f"Accuracy: {acc * 100:.2f}%")

    with open(MODEL_FILE, 'wb') as f:
        pickle.dump(model, f)

    print("Model saved successfully.")

if __name__ == "__main__":
    train_model()