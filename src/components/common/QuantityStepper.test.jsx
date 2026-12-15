import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { QuantityStepper } from './QuantityStepper';

describe('QuantityStepper', () => {
  it('aumenta y disminuye dentro de los límites', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(<QuantityStepper value={2} onChange={onChange} max={3} />);

    await user.click(screen.getByRole('button', { name: /aumentar/i }));
    expect(onChange).toHaveBeenCalledWith(3);

    await user.click(screen.getByRole('button', { name: /disminuir/i }));
    expect(onChange).toHaveBeenCalledWith(1);

    rerender(<QuantityStepper value={3} onChange={onChange} max={3} />);
    expect(screen.getByRole('button', { name: /aumentar/i })).toBeDisabled();

    rerender(<QuantityStepper value={1} onChange={onChange} max={3} />);
    expect(screen.getByRole('button', { name: /disminuir/i })).toBeDisabled();
  });

  it('muestra el valor con etiqueta accesible', () => {
    render(<QuantityStepper value={2} onChange={() => {}} label="Cantidad de Latte" />);

    expect(screen.getByLabelText('Cantidad de Latte: 2')).toBeInTheDocument();
  });
});
