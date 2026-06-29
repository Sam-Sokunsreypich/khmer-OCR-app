# 🇰🇭 Khmer OCR Web App

A full-stack web app to test your Khmer OCR model.
- **Frontend:** Next.js 14 + Tailwind CSS
- **Backend:** FastAPI + your trained TrOCR model

---

## Project Structure

```
khmer-ocr-app/
├── backend/
│   ├── main.py           ← FastAPI server
│   ├── requirements.txt
│   └── khmer-ocr-final-v1/  ← Put your model folder here
│       ├── model.safetensors
│       ├── config.json
│       └── ...
└── frontend/
    ├── src/app/
    │   ├── page.tsx      ← Main UI page
    │   └── globals.css
    └── package.json
```

---

## Step 1 — Get Your Model

Download the model from Google Drive and place the folder at:
```
backend/khmer-ocr-final-v1/
```

Make sure it contains: `model.safetensors`, `config.json`, `tokenizer.json`, etc.

---

## Step 2 — Run the Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

You should see:
```
Model ready on CPU
INFO: Uvicorn running on http://0.0.0.0:8000
```

Test it: open http://localhost:8000/health in your browser.

---

## Step 3 — Run the Frontend

Open a new terminal:

```bash
cd frontend

# Install packages
npm install

# Start dev server
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Step 4 — Use the App

1. Go to http://localhost:3000
2. Drag & drop or click to upload an image with Khmer text
3. Click **"Scan Text →"**
4. See the extracted Khmer text + speed stats

---

## How to Test Accuracy

### Method 1 — Manual CER Calculation
```python
from jiwer import cer

true_text = "គឺធ្វើយ៉ាងណាដើម្បីឱ្យ"   # what it should say
pred_text = "គឺធ្វើយ៉ាងណាដើ"            # what OCR returned

score = cer([true_text], [pred_text])
print(f"CER: {score*100:.1f}%")   # lower = better
```

### Method 2 — Batch Test Script
```python
# test_accuracy.py
import requests
from jiwer import cer
from PIL import Image
import io

test_cases = [
    ("path/to/image1.jpg", "true label 1"),
    ("path/to/image2.jpg", "true label 2"),
]

preds, labels = [], []
for img_path, true_label in test_cases:
    with open(img_path, "rb") as f:
        res = requests.post("http://localhost:8000/ocr", files={"file": f})
    predicted = res.json()["text"]
    preds.append(predicted)
    labels.append(true_label)
    print(f"True: {true_label}")
    print(f"Pred: {predicted}")
    print()

print(f"Overall CER: {cer(labels, preds)*100:.2f}%")
```

---

## CER Benchmarks

| CER | Quality |
|-----|---------|
| < 5% | Production ready ✅ |
| 5–10% | Good, train more |
| 10–20% | Acceptable for research |
| > 20% | Needs more training |
