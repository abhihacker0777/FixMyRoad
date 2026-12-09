import os
from typing import Any
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field
import uvicorn
from privacy import blur_privacy_regions
from detector import detect_road_damage

app = FastAPI(
    title="RoadWatch AI Microservice",
    description="Privacy protection (face/plate blur) and road damage analysis",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "").split(",") if origin.strip()],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str


class PrivacyMeta(BaseModel):
    faces_blurred: int = Field(ge=0)
    plates_blurred: int = Field(ge=0)


class AnalyzeResponse(BaseModel):
    status: str
    damage: dict[str, Any]
    privacy: PrivacyMeta


async def read_image(file: UploadFile) -> bytes:
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported image type")
    contents = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 10 MB")
    if not contents:
        raise HTTPException(status_code=400, detail="Empty image payload")
    return contents


@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(status="ok", service="roadwatch-ai", version="1.0.0")


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_image(file: UploadFile = File(...)):
    """Analyzes an uploaded image for road damage and privacy-sensitive regions."""
    contents = await read_image(file)
    damage_analysis = detect_road_damage(contents)
    _, privacy_meta = blur_privacy_regions(contents)
    return AnalyzeResponse(
        status="success",
        damage=damage_analysis,
        privacy=PrivacyMeta(
            faces_blurred=int(privacy_meta.get("faces_blurred", 0)),
            plates_blurred=int(privacy_meta.get("plates_blurred", 0)),
        ),
    )


@app.post("/blur-privacy")
async def blur_image(file: UploadFile = File(...)):
    """Returns the blurred image as JPEG stream ensuring citizen privacy."""
    contents = await read_image(file)
    blurred_bytes, meta = blur_privacy_regions(contents)
    return Response(
        content=blurred_bytes,
        media_type="image/jpeg",
        headers={
            "X-Faces-Blurred": str(meta.get("faces_blurred", 0)),
            "X-Plates-Blurred": str(meta.get("plates_blurred", 0)),
        },
    )


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
