import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RulesModal from '../components/RulesModal';
import React from 'react';

describe('RulesModal', () => {
  it('renders correctly', () => {
    const onClose = vi.fn();
    render(<RulesModal onClose={onClose} />);
    expect(screen.getByText('📜 Regras do Ludo')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<RulesModal onClose={onClose} />);
    fireEvent.click(screen.getByText('×'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when overlay is clicked', () => {
    const onClose = vi.fn();
    const { container } = render(<RulesModal onClose={onClose} />);
    const overlay = container.querySelector('.modal-overlay');
    if (overlay) fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when modal content is clicked', () => {
    const onClose = vi.fn();
    const { container } = render(<RulesModal onClose={onClose} />);
    const content = container.querySelector('.modal-content');
    if (content) fireEvent.click(content);
    expect(onClose).not.toHaveBeenCalled();
  });
});
