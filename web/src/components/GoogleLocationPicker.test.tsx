import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GoogleLocationPicker } from './GoogleLocationPicker';

describe('GoogleLocationPicker', () => {
  it('renders map container and shows manual fallback message when Maps key is absent', async () => {
    render(<GoogleLocationPicker latitude={28.6139} longitude={77.209} onChange={vi.fn()} />);
    expect(screen.getByLabelText(/choose complaint location/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/enter coordinates manually/i)).toBeInTheDocument();
    });
  });
});
