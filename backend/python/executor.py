import sys
import io
import contextlib
from metric_parser import parse_metrics

def run_code(code, params):
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        try:
            # Simple sandboxing (not for production use)
            exec_globals = {"params": params}
            exec(code, exec_globals)
        except Exception as e:
            print(f"Error: {e}")
    
    stdout_content = output.getvalue()
    metrics, plots = parse_metrics(stdout_content)
    
    return {
        "stdout": stdout_content,
        "metrics": metrics,
        "plots": plots
    }
