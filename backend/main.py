from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from agent import query_llm
from qiskit_engine import build_and_run
import json
import re

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserGoal(BaseModel):
    user_goal: str

class Gate(BaseModel):
    type: str
    target: int
    control: int | None = None
    angle: float | None = None

class Measurement(BaseModel):
    measure_all: bool

class CircuitSpec(BaseModel):
    number_of_qubits: int
    gates: list[Gate]
    measurement: Measurement

def clean_json(text):
    text = re.sub(r"```json|```", "", text).strip()
    return json.loads(text)

@app.post("/generate")
def generate_circuit(goal: UserGoal):
    llm_output = query_llm(goal.user_goal)
    return {"raw_response": llm_output}

@app.post("/run")
def run_circuit(spec: CircuitSpec):
    try:
        # Convert Pydantic models to dict
        spec_dict = {
            "number_of_qubits": spec.number_of_qubits,
            "gates": [
                {
                    "type": gate.type,
                    "target": gate.target,
                    **({"control": gate.control} if gate.control is not None else {}),
                    **({"angle": gate.angle} if gate.angle is not None else {})
                }
                for gate in spec.gates
            ],
            "measurement": {"measure_all": spec.measurement.measure_all}
        }
        
        diagram, counts = build_and_run(spec_dict)
        return {"diagram": diagram, "counts": counts}
    except Exception as e:
        return {"error": str(e), "diagram": "", "counts": {}}
