import { handleBoardsRequest, type BoardsEnv } from './boardsHandler';

interface WorkerEnv extends BoardsEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/boards') {
      return handleBoardsRequest(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
