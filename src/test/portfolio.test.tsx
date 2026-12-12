import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../app/App';

describe('Portfolio UI & Terminal Synchronization', () => {
  it('renders hero, navigation, and concise portfolio sections', () => {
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

  it('runs initial terminal commands (whoami, about.txt, help.txt), keeps cat inline, and opens Project Inspector without API Playground or Milestones', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/\[notice\] Run "help" to list all available Linux commands/i)).toBeInTheDocument();

    const termInput = screen.getByLabelText('Terminal command input');
    await user.type(termInput, 'cat projects/videotube.md{Enter}');

    expect(window.location.pathname).toBe('/');
    expect(screen.getByText(/# VideoTube Backend/i)).toBeInTheDocument();

    await user.type(termInput, 'xdg-open projects/videotube{Enter}');

    await waitFor(() => {
      expect(window.location.pathname).toBe('/projects/videotube');
      expect(screen.getByRole('heading', { name: 'VideoTube Backend' })).toBeInTheDocument();
    });

    expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Architecture' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Decisions' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Metrics & htop' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'API Playground' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Milestones' })).not.toBeInTheDocument();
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

  it('triggers PDF download when resume asset is configured in public/', async () => {
    window.history.pushState({}, '', '/');
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: 'Download Resume' })[0]);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    clickSpy.mockRestore();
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

  it('allows direct typing into terminal when unfocused and isolates other input fields', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    const termInput = screen.getByLabelText('Terminal command input') as HTMLInputElement;
    expect(termInput).toHaveFocus();

    // Blur terminal so no field is focused, then type directly
    termInput.blur();
    await user.keyboard('ls');
    expect(termInput.value).toBe('ls');
    expect(termInput).toHaveFocus();

    // Focus Contact Name input and type; terminal input must NOT change
    const nameInput = screen.getByLabelText('Name') as HTMLInputElement;
    await user.click(nameInput);
    await user.type(nameInput, 'Onkar');
    expect(nameInput.value).toBe('Onkar');
    expect(termInput.value).toBe('ls');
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
