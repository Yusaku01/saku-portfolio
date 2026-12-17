import type { APIRoute } from 'astro';
import { handleCspReport } from '../../lib/csp-report/handle-csp-report';

export const prerender = false;

export const ALL: APIRoute = ({ request }) => handleCspReport(request);
