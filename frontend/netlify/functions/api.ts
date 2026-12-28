import serverless from 'serverless-http';
import { createApp } from '../../../backend/src/app';

const app = createApp();

export const handler = serverless(app, {
  request(request: { url?: string }) {
    if (request.url?.startsWith('/.netlify/functions/api')) {
      request.url = `/api${request.url.slice('/.netlify/functions/api'.length)}` || '/api';
    }
  },
});
