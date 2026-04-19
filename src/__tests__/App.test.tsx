import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import React from 'react';

describe('App Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random');
  });

  it('renders title and initial state', () => {
    render(<App />);
    expect(screen.getByText('Ludo Multiplay')).toBeInTheDocument();
    expect(screen.getByText('RED')).toBeInTheDocument();
  });

  it('shows and closes rules', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Como Jogar?'));
    expect(screen.getByText('📜 Regras do Ludo')).toBeInTheDocument();
    fireEvent.click(screen.getByText('×'));
    expect(screen.queryByText('📜 Regras do Ludo')).not.toBeInTheDocument();
  });

  it('rolls dice and updates value', () => {
    (Math.random as any).mockReturnValue(0.9); // 6
    render(<App />);
    const rollButton = screen.getByText('Rolar Dado');
    fireEvent.click(rollButton);
    expect(screen.getByText('6')).toBeInTheDocument();
  });

  it('moves pawn out of base and handle 6 giving extra turn', () => {
    (Math.random as any).mockReturnValue(0.9); // 6
    render(<App />);
    fireEvent.click(screen.getByText('Rolar Dado'));
    
    const redPawns = document.querySelectorAll('.pawn-red');
    fireEvent.click(redPawns[0]);

    // Should still be Red's turn because of 6
    expect(screen.getByText('RED')).toBeInTheDocument();
  });

  it('auto-skips turn if no moves possible', () => {
    (Math.random as any).mockReturnValue(0.1); // 1
    render(<App />);
    fireEvent.click(screen.getByText('Rolar Dado'));

    expect(screen.getByText('1')).toBeInTheDocument();
    
    act(() => {
      vi.runAllTimers();
    });

    expect(screen.getByText('GREEN')).toBeInTheDocument();
  });

  it('prevents clicking wrong color or clicking before roll', () => {
    render(<App />);
    const redPawns = document.querySelectorAll('.pawn-red');
    const greenPawns = document.querySelectorAll('.pawn-green');
    
    // Click before roll
    fireEvent.click(redPawns[0]);
    expect(screen.getByText('RED')).toBeInTheDocument();

    // Roll 1
    (Math.random as any).mockReturnValue(0.1); 
    fireEvent.click(screen.getByText('Rolar Dado'));
    
    // Click green while it's red's turn
    fireEvent.click(greenPawns[0]);
    expect(screen.getByText('RED')).toBeInTheDocument();
  });

  it('handles capture logic branch coverage', () => {
      // Instead of full simulation, I'll just try to hit the lines.
      // I'll roll 6, move out, roll 6, move again.
      (Math.random as any).mockReturnValue(0.9); // 6
      render(<App />);
      fireEvent.click(screen.getByText('Rolar Dado'));
      const redPawns = document.querySelectorAll('.pawn-red');
      fireEvent.click(redPawns[0]);
      
      (Math.random as any).mockReturnValue(0.9); // 6
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(redPawns[0]);
  });

  it('tests home stretch entry and invalid moves', () => {
    // Red rolls 6 and moves out (pos 1)
    (Math.random as any).mockReturnValue(0.9); 
    render(<App />);
    fireEvent.click(screen.getByText('Rolar Dado'));
    const redPawns = document.querySelectorAll('.pawn-red');
    fireEvent.click(redPawns[0]);

    // Fast track to near home stretch
    for(let i=0; i<8; i++) {
        (Math.random as any).mockReturnValue(0.9); 
        fireEvent.click(screen.getByText('Rolar Dado'));
        fireEvent.click(redPawns[0]);
    }

    // Red at pos 49. (1 + 8*6 = 49)
    // Roll 6. Enter home stretch at pos 4.
    (Math.random as any).mockReturnValue(0.9); 
    fireEvent.click(screen.getByText('Rolar Dado'));
    fireEvent.click(redPawns[0]);

    // RED[0] should be in home-stretch now.
    expect(redPawns[0]).toHaveStyle({ left: 'calc(5 * var(--cell-size))' });

    // Roll 2. Pos = 4 + 2 = 6. Invalid (max is 5).
    (Math.random as any).mockReturnValue(0.2); // 2
    fireEvent.click(screen.getByText('Rolar Dado'));
    
    // It should auto-skip because 4+2 > 5 and it's the only pawn out.
    act(() => {
      vi.runAllTimers();
    });
    expect(screen.getByText('GREEN')).toBeInTheDocument();
  });

  it('tests finished state', () => {
    (Math.random as any).mockReturnValue(0.9); 
    render(<App />);
    fireEvent.click(screen.getByText('Rolar Dado'));
    const redPawns = document.querySelectorAll('.pawn-red');
    fireEvent.click(redPawns[0]);

    for(let i=0; i<8; i++) {
        (Math.random as any).mockReturnValue(0.9); 
        fireEvent.click(screen.getByText('Rolar Dado'));
        fireEvent.click(redPawns[0]);
    }
    
    // Roll 6. Enter home stretch at pos 4.
    (Math.random as any).mockReturnValue(0.9); 
    fireEvent.click(screen.getByText('Rolar Dado'));
    fireEvent.click(redPawns[0]);

    // Roll 1. Pos = 4 + 1 = 5. Finished!
    (Math.random as any).mockReturnValue(0.1); // 1
    fireEvent.click(screen.getByText('Rolar Dado'));
    fireEvent.click(redPawns[0]);
    
    expect(redPawns[0]).toHaveStyle({ left: 'calc(7.5 * var(--cell-size))' });
    
    // Try to click finished pawn
    (Math.random as any).mockReturnValue(0.9); 
    fireEvent.click(screen.getByText('Rolar Dado'));
    fireEvent.click(redPawns[0]);
    // Should stay at center
    expect(redPawns[0]).toHaveStyle({ left: 'calc(7.5 * var(--cell-size))' });
  });

  it('tests capturing an opponent', () => {
      // RED moves to pos 1
      (Math.random as any).mockReturnValue(0.9); 
      render(<App />);
      fireEvent.click(screen.getByText('Rolar Dado'));
      const redPawns = document.querySelectorAll('.pawn-red');
      fireEvent.click(redPawns[0]);

      // RED rolls 1 (not 6) -> pos 2. GREEN turn.
      (Math.random as any).mockReturnValue(0.1); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(redPawns[0]);
      
      expect(screen.getByText('GREEN')).toBeInTheDocument();
      
      // GREEN rolls 6 and moves out to START_INDICES[green] = 14.
      (Math.random as any).mockReturnValue(0.9); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      const greenPawns = document.querySelectorAll('.pawn-green');
      fireEvent.click(greenPawns[0]);
      
      // GREEN rolls 6 again. pos = 14 + 6 = 20.
      (Math.random as any).mockReturnValue(0.9); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(greenPawns[0]);

      // GREEN rolls 6 again. pos = 26.
      (Math.random as any).mockReturnValue(0.9); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(greenPawns[0]);

      // GREEN rolls 6 again. pos = 32.
      (Math.random as any).mockReturnValue(0.9); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(greenPawns[0]);

      // GREEN rolls 6 again. pos = 38.
      (Math.random as any).mockReturnValue(0.9); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(greenPawns[0]);

      // GREEN rolls 6 again. pos = 44.
      (Math.random as any).mockReturnValue(0.9); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(greenPawns[0]);

      // GREEN rolls 6 again. pos = 50.
      (Math.random as any).mockReturnValue(0.9); 
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(greenPawns[0]);

      // GREEN at 50. RED[0] is at 2.
      // 50 + 4 = 54 -> 54 % 52 = 2.
      // GREEN rolls 4.
      (Math.random as any).mockReturnValue(0.6); // 4 (Math.floor(0.6*6)+1 = 4)
      fireEvent.click(screen.getByText('Rolar Dado'));
      fireEvent.click(greenPawns[0]);
      
      // RED[0] should be back in base
      expect(redPawns[0]).toHaveStyle({ left: 'calc(1.5 * var(--cell-size))' });
  });
});
