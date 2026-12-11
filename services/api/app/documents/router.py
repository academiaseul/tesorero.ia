import hashlib
import re
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import Response
from sqlalchemy import select

from app.core.audit import audit
from app.core.config import get_settings
from app.core.context import Ctx, tenant_ctx
from app.documents.storage import get_storage
from app.models import Document
from app.workflow.f29_service import validate_period

router = APIRouter(tags=["documents"])

# Allowed types are verified by content signature, not by the client's claimed type.
SIGNATURES = {
    "application/pdf": (b"%PDF-",),
    "image/png": (b"\x89PNG\r\n\x1a\n",),
    "image/jpeg": (b"\xff\xd8\xff",),
    "application/xml": (b"<?xml", b"\xef\xbb\xbf<?xml"),
}
CATEGORIES = {"factura": "Factura", "boleta": "Boleta", "cartola": "Cartola bancaria",
              "honorarios": "Boleta de honorarios", "contrato": "Contrato", "otro": "Otro"}


def sniff(data: bytes) -> str | None:
    for content_type, prefixes in SIGNATURES.items():
        if any(data.startswith(p) for p in prefixes):
            return content_type
    return None


def doc_out(d: Document) -> dict:
    return {
        "id": str(d.id), "filename": d.filename, "content_type": d.content_type,
        "size_bytes": d.size_bytes, "category": d.category,
        "category_label": CATEGORIES.get(d.category, d.category), "period": d.period,
        "status": d.status, "created_at": d.created_at.isoformat(),
    }


@router.get("/documents")
def list_documents(period: str | None = None, ctx: Ctx = Depends(tenant_ctx)) -> list[dict]:
    stmt = select(Document).where(Document.tenant_id == ctx.tenant_id)
    if period:
        stmt = stmt.where(Document.period == validate_period(period))
    return [doc_out(d) for d in ctx.session.scalars(stmt.order_by(Document.created_at.desc()))]


@router.post("/documents", status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    category: str = Form(...),
    period: str = Form(...),
    ctx: Ctx = Depends(tenant_ctx),
) -> dict:
    validate_period(period)
    if category not in CATEGORIES:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Categoría no soportada")
    limit = get_settings().max_upload_bytes
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "Archivo sobre 10 MB")
    content_type = sniff(data)
    if content_type is None:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                            "Solo se aceptan PDF, XML, PNG o JPG")
    safe_name = re.sub(r"[^\w.\- ]", "_", file.filename or "documento")[:200]
    doc_id = uuid.uuid4()
    key = f"{ctx.tenant_id}/{doc_id}"
    get_storage().put(key, data)
    doc = Document(
        id=doc_id, tenant_id=ctx.tenant_id, filename=safe_name, content_type=content_type,
        size_bytes=len(data), sha256=hashlib.sha256(data).hexdigest(), storage_key=key,
        category=category, period=period, status="recibido", uploaded_by=ctx.user.id,
    )
    ctx.session.add(doc)
    ctx.session.flush()
    audit(ctx, "document.uploaded", "document", doc.id, {"filename": safe_name,
                                                         "size": len(data)})
    return doc_out(doc)


@router.get("/documents/{document_id}/download")
def download(document_id: uuid.UUID, ctx: Ctx = Depends(tenant_ctx)) -> Response:
    doc = ctx.session.get(Document, document_id)
    if doc is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Documento no encontrado")
    try:
        data = get_storage().get(doc.storage_key)
    except FileNotFoundError as exc:
        # Serverless demo: disk storage is ephemeral, so a file may no longer exist.
        raise HTTPException(status.HTTP_404_NOT_FOUND,
                            "El archivo ya no está disponible en este entorno de demo") from exc
    return Response(
        data, media_type=doc.content_type,
        headers={"Content-Disposition": f'attachment; filename="{doc.filename}"',
                 "X-Content-Type-Options": "nosniff"},
    )


@router.post("/documents/{document_id}/review")
def mark_reviewed(
    document_id: uuid.UUID,
    decision: str = Query(..., pattern="^(procesado|rechazado)$"),
    ctx: Ctx = Depends(tenant_ctx),
) -> dict:
    if ctx.tenant_role != "accountant":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Solo el contador revisa documentos")
    doc = ctx.session.get(Document, document_id)
    if doc is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Documento no encontrado")
    doc.status = decision
    audit(ctx, f"document.{decision}", "document", doc.id)
    return doc_out(doc)
