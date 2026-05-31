# SI KB Hub Backend

FastAPI backend for the SI KB Hub RAG MVP.

## Runtime

Use the requested conda environment:

```bash
/root/miniconda3/bin/conda activate si-kb-hub
cd /root/project/si-kb-hub/backend
poetry install
uvicorn si_kb_hub_backend.main:app --host 0.0.0.0 --port 8000
```

## Configuration

Public defaults live in `config.yaml`. Runtime secrets and environment-specific values come from `.env` or process environment.

Required for real RAG:

```bash
DASHSCOPE_API_KEY=...
QDRANT_HOST=localhost
QDRANT_PORT=6333
QDRANT_GRPC_PORT=6334
```

Qdrant 1.14 and earlier do not support MMR search over gRPC. Keep `prefer_grpc: false` in `config.yaml`, or upgrade Qdrant to 1.15+ before enabling gRPC.

Frontend real mode:

```bash
VITE_KB_ASSISTANT_API_MODE=real
VITE_API_BASE_URL=http://localhost:8000
```
