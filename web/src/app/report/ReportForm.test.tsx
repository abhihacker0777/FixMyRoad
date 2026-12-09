import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ReportForm } from './ReportForm';

const server = setupServer(
  http.post('/api/complaints', async () =>
    HttpResponse.json({ complaint: { complaintCode: 'FMR-MSW001' } }, { status: 201 })
  )
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('ReportForm with MSW', () => {
  it('submits a valid complaint through mocked API', async () => {
    const user = userEvent.setup();
    const client = new QueryClient();
    render(
      <QueryClientProvider client={client}>
        <ReportForm />
      </QueryClientProvider>
    );

    await user.type(screen.getByLabelText(/location/i), 'Connaught Place Outer Circle');
    await user.type(
      screen.getByLabelText(/what happened/i),
      'Broken road surface near the pedestrian crossing.'
    );
    await user.click(screen.getByRole('button', { name: /submit complaint/i }));

    await waitFor(() => {
      expect(screen.getByText(/complaint accepted/i)).toBeInTheDocument();
    });
  });
});
