from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator

def build_and_run(spec):
    # Build circuit from your frontend spec
    qc = QuantumCircuit(spec["number_of_qubits"])

    for gate in spec["gates"]:
        if gate["type"] == "h":
            qc.h(gate["target"])
        elif gate["type"] == "x":
            qc.x(gate["target"])
        elif gate["type"] == "y":
            qc.y(gate["target"])
        elif gate["type"] == "z":
            qc.z(gate["target"])
        elif gate["type"] == "cx":
            qc.cx(gate["control"], gate["target"])
        elif gate["type"] == "cz":
            qc.cz(gate["control"], gate["target"])
        # Add more gate types as needed

    qc.measure_all()

    # Run on Qiskit simulator
    simulator = AerSimulator()
    job = simulator.run(qc, shots=1024)
    result = job.result()
    counts = result.get_counts()

    # Convert diagram to string
    diagram_str = str(qc.draw(output="text"))

    return diagram_str, counts