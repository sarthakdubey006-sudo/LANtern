from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI(title="LANtern")

@app.get("/health")
def health_check():
    return {"status": "online", "project": "LANtern"}

app.mount("/static",
StaticFiles(directory="app/static"), name="static")

@app.get("/")
def home():
    return FileResponse("app/static/index.html")