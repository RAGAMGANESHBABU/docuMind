from fastapi import APIRouter, UploadFile, File
from app.services.rag_service import process_document, query_document

router = APIRouter()

@router.get("/")
def home():
    return {"message": "DocuMind API running"}

@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    content = await file.read()
    process_document(content)
    return {"message": "Document processed successfully"}

@router.get("/query")
def query(q: str):
    answer = query_document(q)
    return {"answer": answer}