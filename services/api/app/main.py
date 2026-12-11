from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.admin.router import router as portals_router
from app.ai.router import router as ai_router
from app.core.config import get_settings
from app.documents.router import router as documents_router
from app.identity.router import router as identity_router
from app.integrations.router import router as integrations_router
from app.ledger.router import router as ledger_router
from app.workflow.router import router as f29_router

settings = get_settings()
app = FastAPI(
    title="Tesorero.ai API",
    version="0.1.0",
    description="Contabilidad Simplificada. Demo con datos ficticios." if settings.demo_mode
    else "Contabilidad Simplificada.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "X-Tenant-Id"],
)

for r in (identity_router, ledger_router, documents_router, f29_router, ai_router,
          integrations_router, portals_router):
    app.include_router(r, prefix="/api")


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "demo_mode": settings.demo_mode}
