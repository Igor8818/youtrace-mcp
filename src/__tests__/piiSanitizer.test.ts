import { describe, expect, it } from 'vitest';
import { hasUnmaskedSensitivePii, sanitizePii } from '../security/piiSanitizer';

describe('sanitizePii', () => {
  it('mascara CPF formatado, cartão, e-mail e telefone em relato bruto', () => {
    const raw =
      'Compradora Maria CPF 412.889.304-55 email maria.souza@gmail.com tel (11) 99842-1109 cartão 4532 8810 2291 9044';
    const report = sanitizePii(raw);

    expect(report.maskedCount).toBe(4);
    expect(report.sanitizedText).not.toContain('412.889.304-55');
    expect(report.sanitizedText).not.toContain('4532 8810 2291 9044');
    expect(report.sanitizedText).not.toContain('maria.souza@gmail.com');
    expect(report.sanitizedText).not.toContain('99842-1109');
    expect(hasUnmaskedSensitivePii(report.sanitizedText)).toBe(false);
  });

  it('mascara CPF contínuo de 11 dígitos sem pontuação', () => {
    const report = sanitizePii('Seguidor enviou CPF 04839281522 no chamado');
    expect(report.maskedCount).toBe(1);
    expect(report.sanitizedText).not.toContain('04839281522');
    expect(hasUnmaskedSensitivePii(report.sanitizedText)).toBe(false);
  });

  it('detecta vazamento quando CPF bruto permanece em texto de saída', () => {
    expect(hasUnmaskedSensitivePii('Pedido confirmado para 123.456.789-00')).toBe(true);
    expect(hasUnmaskedSensitivePii('Pedido confirmado protocolo trc_ys_99412a')).toBe(false);
  });
});
