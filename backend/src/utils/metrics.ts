export const parseMetricsFromStdout = (stdout: string) => {
  const metrics: Record<string, number> = {};
  const plots: any[] = [];
  
  const lines = stdout.split('\n');
  for (const line of lines) {
    const metricMatch = line.match(/\[METRIC\]\s*(\w+)[=:]\s*([\d.]+)/);
    if (metricMatch) {
      metrics[metricMatch[1]] = parseFloat(metricMatch[2]);
    }
    
    const plotMatch = line.match(/\[PLOT\]\s*(\{.*\})/);
    if (plotMatch) {
      try {
        plots.push(JSON.parse(plotMatch[1]));
      } catch (e) {}
    }
  }
  
  return { metrics, plots };
};
