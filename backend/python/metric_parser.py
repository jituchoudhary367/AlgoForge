import re

def parse_metrics(stdout):
    metrics = {}
    plots = []
    
    # Example: [METRIC] accuracy: 0.95
    metric_pattern = re.compile(r"\[METRIC\]\s*(\w+):\s*([\d\.]+)")
    for match in metric_pattern.finditer(stdout):
        name, value = match.groups()
        metrics[name] = float(value)
        
    # Example: [PLOT] {"type": "scatter", "data": ...}
    plot_pattern = re.compile(r"\[PLOT\]\s*(\{.*\})")
    for match in plot_pattern.finditer(stdout):
        try:
            import json
            plots.append(json.loads(match.group(1)))
        except:
            pass
            
    return metrics, plots
