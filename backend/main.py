from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from transformers import TrOCRProcessor, VisionEncoderDecoderModel
from PIL import Image, ImageOps
import torch
import io
import time
import os

app = FastAPI(title="Khmer OCR API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "khmer-ocr-final-v3")

print(f"Loading model from: {MODEL_PATH}")
print(f"Folder exists: {os.path.exists(MODEL_PATH)}")

device = "cuda" if torch.cuda.is_available() else "cpu"

processor = TrOCRProcessor.from_pretrained(MODEL_PATH, local_files_only=True)
model = VisionEncoderDecoderModel.from_pretrained(MODEL_PATH, local_files_only=True)

model = model.to(device)
model.eval()

print(f"Model ready on {device.upper()}")


@app.get("/")
def root():
    return {"status": "Khmer OCR API is running", "device": device}


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": True, "device": device}


@app.post("/ocr")
async def run_ocr(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        return JSONResponse(status_code=400, content={"error": "File must be an image"})
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        # image = ImageOps.expand(image, border=40, fill="white")
        # padding = 40
        # image = ImageOps.expand(
        #         image,
        #         border=padding,
        #         fill="white"
        #     )
        start = time.time()
        pixel_values = processor(images=image, return_tensors="pt").pixel_values.to(device)
        with torch.no_grad():
            generated_ids = model.generate(
                pixel_values,
                max_new_tokens=256,
                num_beams=5,
                early_stopping=False,
            )
        predicted_text = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
        elapsed = round((time.time() - start) * 1000, 1)
        return {"text": predicted_text, "inference_ms": elapsed, "image_size": f"{image.width}x{image.height}", "device": device}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})
