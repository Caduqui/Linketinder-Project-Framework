import { digitosDoCep } from './cep';

describe('digitosDoCep', () => {
  it.each(['75390-596', '75390596', ' 75390-596 '])('devolve só os dígitos de "%s"', (cep) => {
    expect(digitosDoCep(cep)).toBe('75390596');
  });

  it.each(['69921-00a', '7539059', '753905960', '75390 596', ''])(
    'devolve null para o formato inválido "%s"',
    (cep) => {
      expect(digitosDoCep(cep)).toBeNull();
    },
  );
});
