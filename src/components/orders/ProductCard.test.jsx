import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProductCard } from './ProductCard';

const PRODUCT = {
  id: 'latte',
  name: 'Latte',
  description: 'Café con leche',
  price: 3200,
  category: 'cafe',
  available: true,
  active: true,
  allowsTemperatureSelection: true,
};

describe('ProductCard', () => {
  it('muestra nombre, precio, descripción y opción de temperatura', () => {
    render(<ProductCard product={PRODUCT} onSelect={() => {}} />);

    expect(screen.getByText('Latte')).toBeInTheDocument();
    expect(screen.getByText(/3\.200/)).toBeInTheDocument();
    expect(screen.getByText('Café con leche')).toBeInTheDocument();
    expect(screen.getByText('Caliente o frío')).toBeInTheDocument();
  });

  it('notifica la selección del producto', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<ProductCard product={PRODUCT} onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: /Agregar Latte/i }));

    expect(onSelect).toHaveBeenCalledWith(PRODUCT);
  });

  it('deshabilita productos agotados', () => {
    render(<ProductCard product={{ ...PRODUCT, available: false }} onSelect={() => {}} />);

    expect(screen.getByRole('button', { name: /Latte agotado/i })).toBeDisabled();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
  });
});
