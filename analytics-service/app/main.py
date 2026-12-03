from fastapi import FastAPI

app = FastAPI(title="BizPulse Analytics Service")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
