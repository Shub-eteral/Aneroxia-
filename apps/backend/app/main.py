from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_fastapi_instrumentator import Instrumentator
from app.config import settings
from app.exceptions import AppError
from app.routers import auth, journal, mood, wisdom, websocket, connections, safety, memory, admin, insights, subscription

app = FastAPI(
    title=settings.APP_NAME,
    description="Emotional sanctuary backend api service.",
    version="1.0.0"
)

# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus monitoring
Instrumentator().instrument(app).expose(app)

# Include routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(journal.router, prefix="/api/v1")
app.include_router(mood.router, prefix="/api/v1")
app.include_router(wisdom.router, prefix="/api/v1")
app.include_router(connections.router, prefix="/api/v1")
app.include_router(subscription.router, prefix="/api/v1")
app.include_router(safety.router, prefix="/api/v1")
app.include_router(memory.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")
app.include_router(insights.router, prefix="/api/v1")
app.include_router(websocket.router)




# Custom exception handler
@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.__class__.__name__, "message": exc.message}
    )

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": settings.APP_NAME}