import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('should return 0 when a book is returned on time', () => {
    const dueDate = new Date('2026-12-01T10:00:00');
    const returnDate = new Date('2026-12-01T10:00:00');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('should return 30 when a book is returned 3 days late', () => {
    const dueDate = new Date('2026-12-01T10:00:00');
    const returnDate = new Date('2026-12-04T10:00:00');

    expect(calculateFine(dueDate, returnDate)).toBe(30);
  });

  it('should return 0 when a book is returned before its due date', () => {
    const dueDate = new Date('2026-12-04T10:00:00');
    const returnDate = new Date('2026-12-02T10:00:00');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('should support a custom daily fine rate', () => {
    const dueDate = new Date('2026-12-01T10:00:00');
    const returnDate = new Date('2026-12-04T10:00:00');

    expect(calculateFine(dueDate, returnDate, 20)).toBe(60);
  });
});
