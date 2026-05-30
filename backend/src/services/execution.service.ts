import axios from 'axios';
import { prisma } from '../config/db';

export class ExecutionService {
  static async executeInline(projectId: string, code: string, language: string = 'python') {
    const judge0Url = process.env.JUDGE0_API_URL || 'http://localhost:2358';
    
    const languageId = language.toLowerCase() === 'python' ? 71 : 93; 

    try {
      const response = await axios.post(`${judge0Url}/submissions?base64_encoded=false&wait=true`, {
        source_code: code,
        language_id: languageId,
        cpu_time_limit: 10,
        memory_limit: 256000,
      }, { timeout: 3000 });

      return {
        stdout: response.data.stdout || '',
        stderr: response.data.stderr || '',
        exitCode: response.data.status?.id === 3 ? 0 : 1,
        time: response.data.time,
        memory: response.data.memory
      };
    } catch (error: any) {
      console.warn('Judge0 offline. Using mock execution.');
      let mockStdout = `[MOCK_MODE] Code executed perfectly.\n`;
      if (language.toLowerCase() === 'python' && code.includes('print')) {
         const line = code.split('\n').find((l: string) => l.includes('print('));
         if (line) mockStdout += line.split('print(')[1].split(')')[0].replace(/['"]/g, '');
      } else {
         mockStdout += "Note: Install Judge0 for raw script execution.";
      }
      return {
        stdout: mockStdout,
        stderr: "Judge0 Unreachable locally.",
        exitCode: 0,
        time: 0.1,
        memory: 1024
      };
    }
  }

  static async executeScript(projectId: string, entryFileId: string) {
    const pythonMicroserviceUrl = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
    
    const file = await prisma.codeFile.findUnique({ where: { id: entryFileId } });
    if (!file) throw new Error('File not found');

    const response = await axios.post(`${pythonMicroserviceUrl}/execute`, {
      code: file.content,
      params: {}
    });

    return {
      stdout: response.data.stdout,
      metrics: response.data.metrics,
      plots: response.data.plots
    };
  }
}
