import {
  dispatchVercelPostHandler,
  handleReportWebhook,
  type ApiRequestLike,
  type ApiResponseLike,
} from '../../server/apiHandlers.ts';

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await dispatchVercelPostHandler(req, res, handleReportWebhook);
}
