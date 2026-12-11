from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi import UploadFile
from fastapi import File
import uuid
from pathlib import Path

STORAGE_DIR = Path("storage")
STORAGE_DIR.mkdir(exist_ok=True)

app = FastAPI(title="LANtern")

@app.get("/health")
def health_check():
    return {"status": "online", "project": "LANtern"}

app.mount("/static",
StaticFiles(directory="app/static"), name="static")

@app.get("/")
def home():
    return FileResponse("app/static/index.html")

@app.post("/transfers")
async def upload_file(file: UploadFile = File(...)):
    transfer_id = uuid.uuid4().hex
    extension = Path(file.filename or"").suffix
    stored_filename = f"{transfer_id}{extension}"
    destination = STORAGE_DIR / stored_filename

    with destination.open("wb") as buffer:
        while True:
            chunk = await file.read(1024 * 1024)
            if not chunk:
                break
            buffer.write(chunk)
    return {
        "file_name": file.filename,
        "content_type": file.content_type
    }
