import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../app/App';

describe('Portfolio UI & Terminal Synchronization', () => {
  it('renders hero, navigation, and standard portfolio sections', () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Onkar Rane' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View Projects' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Download Resume' }).length).toBeGreaterThanOrEqual(
      1,
    );
    expect(
      screen.getByRole('heading', { name: /Walchand College of Engineering/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Vardaan — CSR Management Portal/i)).toBeInTheDocument();
  });

  it('synchronizes terminal command execution with Project Inspector route and API playground', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    const termInput = screen.getByLabelText('Terminal command input');
    await user.type(termInput, 'cd projects/videotube{Enter}');

    await waitFor(() => {
      expect(window.location.pathname).toBe('/projects/videotube');
      expect(screen.getByRole('heading', { name: 'VideoTube Backend' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: 'API Playground' }));
    expect(screen.getByText(/SIMULATION MODE/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Simulate Request/i }));
    expect(screen.getByText(/SIMULATED RESPONSE: 202 Accepted/i)).toBeInTheDocument();
  });

  it('switches to Recruiter View and toggles back cleanly', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: /Recruiter View/i })[0]);

    await waitFor(() => {
      expect(screen.getByText(/RECRUITER VIEW — 10-SECOND PROFILE SUMMARY/i)).toBeInTheDocument();
      expect(screen.getAllByText(/8\.6\/10/i).length).toBeGreaterThanOrEqual(1);
    });

    await user.click(
      await screen.findByRole('button', { name: /Back to Full Interactive Workspace/i }),
    );
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'View Projects' })).toBeInTheDocument();
    });
  });

  it('opens resume modal when PDF asset is not configured', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: 'Download Resume' })[0]);

    expect(
      screen.getByRole('dialog', { name: 'Resume download configuration' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Resume PDF Asset Not Attached/i)).toBeInTheDocument();
  });

  it('validates contact composer before opening mail client', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Open in Email Client/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Please enter your name/i);

    await user.type(screen.getByLabelText('Name'), 'Alex');
    await user.type(screen.getByLabelText('Email'), 'invalid-email');
    await user.click(screen.getByRole('button', { name: /Open in Email Client/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address/i);
  });

  it('opens Command Palette and mobile navigation menu when toggled', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Open command palette' }));
    expect(screen.getByRole('dialog', { name: 'Command palette' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close command palette' }));

    const toggleBtn = screen.getByRole('button', { name: 'Open navigation menu' });
    await user.click(toggleBtn);
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toBeInTheDocument();
  });
});
