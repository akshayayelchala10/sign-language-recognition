import os
import cv2
import mediapipe as mp
import numpy as np
import pickle
from collections import Counter
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_dir = os.path.join(base_dir, 'dataset')
    model_path = os.path.join(base_dir, 'model.pkl')
    
    mp_hands = mp.solutions.hands
    hands = mp_hands.Hands(
        static_image_mode=True, 
        max_num_hands=2, 
        min_detection_confidence=0.5
    )

    X = []
    y = []
    
    labels = ['A', 'B', 'C', 'D', 'E']
    
    total_skipped = 0
    total_processed = 0

    print("--- Starting Feature Extraction ---")
    for label in labels:
        label_dir = os.path.join(dataset_dir, label)
        
        if not os.path.exists(label_dir):
            continue
            
        for filename in os.listdir(label_dir):
            if not filename.lower().endswith(('.png', '.jpg', '.jpeg', '.bmp')):
                continue
                
            filepath = os.path.join(label_dir, filename)
            image = cv2.imread(filepath)
            
            if image is None:
                total_skipped += 1
                continue
                
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            results = hands.process(image_rgb)
            
            if results.multi_hand_landmarks:
                features = []
                
                # Sort hands left-to-right based on x-coord of wrist (landmark 0)
                sorted_hands = sorted(
                    results.multi_hand_landmarks,
                    key=lambda hand: hand.landmark[0].x
                )
                
                for hand_landmarks in sorted_hands:
                    for lm in hand_landmarks.landmark:
                        features.extend([lm.x, lm.y, lm.z])
                
                # Pad to 126 features if only 1 hand
                if len(features) < 126:
                    features.extend([0.0] * (126 - len(features)))
                    
                features = features[:126]
                
                X.append(features)
                y.append(label)
                total_processed += 1
            else:
                total_skipped += 1

    print(f"Total processed images: {total_processed}")
    print(f"Total skipped images (no hands detected): {total_skipped}")

    if len(X) == 0:
        print("No valid data to train.")
        return

    # Check class imbalance
    class_counts = Counter(y)
    print("\n--- Dataset Distribution ---")
    for label in labels:
        print(f"Class {label}: {class_counts.get(label, 0)} samples")
        
    counts_values = list(class_counts.values())
    if max(counts_values) > min(counts_values) * 1.5 and min(counts_values) > 0:
        print("\n[WARNING] Dataset is imbalanced. This may cause the model to favor the majority class.")
        print("Balancing dataset (downsampling to match the minority class)...")
        min_class_size = min(counts_values)
        
        balanced_X = []
        balanced_y = []
        
        current_counts = {lbl: 0 for lbl in labels}
        
        for i in range(len(y)):
            lbl = y[i]
            if current_counts[lbl] < min_class_size:
                balanced_X.append(X[i])
                balanced_y.append(lbl)
                current_counts[lbl] += 1
                
        X = balanced_X
        y = balanced_y
        
        print(f"Dataset balanced. New total: {len(y)} samples ({min_class_size} per class)")

    X = np.array(X)
    y = np.array(y)

    print("\n--- Model Training ---")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    print(f"Training on {len(X_train)} samples, validating on {len(X_test)} samples.")

    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X_train, y_train)

    y_pred = clf.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Final Model Accuracy: {accuracy * 100:.2f}%")

    with open(model_path, 'wb') as f:
        pickle.dump(clf, f)
        
    print("\nModel saved successfully as model.pkl")

if __name__ == '__main__':
    main()
