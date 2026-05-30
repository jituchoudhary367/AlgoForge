from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from executor import run_code

app = FastAPI()

class CodeExecutionRequest(BaseModel):
    code: str
    params: dict = {}

@app.post("/execute")
async def execute_code(request: CodeExecutionRequest):
    try:
        result = run_code(request.code, request.params)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
