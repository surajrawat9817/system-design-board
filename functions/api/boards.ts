import { handleBoardsGet, handleBoardsPost, type BoardsEnv } from '../../worker/boardsHandler';

interface PagesContext {
  request: Request;
  env: BoardsEnv;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  return handleBoardsGet(context.request, context.env);
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  return handleBoardsPost(context.request, context.env);
}
