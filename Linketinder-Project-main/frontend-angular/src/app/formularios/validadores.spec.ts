import { FormControl, ValidatorFn } from '@angular/forms';

import {
  competenciasAte50,
  dataExistenteNaoFutura,
  exatamenteDuasLetras,
  formatoCep,
  formatoCnpj,
  formatoCpf,
  formatoEmail,
  obrigatorioAparado,
  tamanhoDaSenha,
  tamanhoMaximoAparado,
} from './validadores';

function validar(validador: ValidatorFn, valor: unknown) {
  return validador(new FormControl(valor));
}

describe('validadores', () => {
  describe('obrigatorioAparado', () => {
    it('recusa vazio, só espaços e null', () => {
      expect(validar(obrigatorioAparado, '')).toEqual({ obrigatorio: true });
      expect(validar(obrigatorioAparado, '   ')).toEqual({ obrigatorio: true });
      expect(validar(obrigatorioAparado, null)).toEqual({ obrigatorio: true });
    });

    it('aceita texto', () => {
      expect(validar(obrigatorioAparado, ' a ')).toBeNull();
    });
  });

  describe('tamanhoMaximoAparado', () => {
    it('conta o tamanho sem os espaços das pontas', () => {
      expect(validar(tamanhoMaximoAparado(5), '  12345  ')).toBeNull();
      expect(validar(tamanhoMaximoAparado(5), '123456')).toEqual({ tamanhoMaximo: { maximo: 5 } });
    });
  });

  describe('formatos', () => {
    const casos: [string, ValidatorFn, string, string[], string[]][] = [
      [
        'CPF',
        formatoCpf,
        'cpf',
        ['12345678901', '123.456.789-01', ' 12345678901 '],
        ['123', '1234567890a', '123.456.78901', '123456789012'],
      ],
      [
        'CNPJ',
        formatoCnpj,
        'cnpj',
        ['12345678000190', '12.345.678/0001-90'],
        ['123', '1234567800019a', '12.345.678/000190', '123456780001901'],
      ],
      [
        'CEP',
        formatoCep,
        'cep',
        ['12345678', '12345-678'],
        ['1234', '1234567a', '1234-5678', '123456789'],
      ],
      [
        'e-mail',
        formatoEmail,
        'email',
        ['nome@example.com', 'a.b@sub.example.com'],
        ['nome.example.com', 'nome@example', 'no me@example.com', 'a@b@c.com'],
      ],
    ];

    casos.forEach(([nome, validador, chave, validos, invalidos]) => {
      it(`${nome}: aceita ${validos.join(', ')}`, () => {
        validos.forEach((valor) => expect(validar(validador, valor)).toBeNull());
      });

      it(`${nome}: recusa ${invalidos.join(', ')}`, () => {
        invalidos.forEach((valor) => expect(validar(validador, valor)).toEqual({ [chave]: true }));
      });

      it(`${nome}: deixa o vazio para o obrigatório`, () => {
        expect(validar(validador, '')).toBeNull();
        expect(validar(validador, null)).toBeNull();
      });
    });
  });

  describe('dataExistenteNaoFutura', () => {
    const validador = dataExistenteNaoFutura(() => new Date(2026, 11, 9, 23, 30));

    it('aceita hoje e o passado', () => {
      expect(validar(validador, '2026-12-09')).toBeNull();
      expect(validar(validador, '2000-02-29')).toBeNull();
    });

    it('recusa amanhã', () => {
      expect(validar(validador, '2026-12-10')).toEqual({ dataFutura: true });
    });

    it('recusa data que não existe ou fora do formato', () => {
      expect(validar(validador, '2025-02-30')).toEqual({ dataInexistente: true });
      expect(validar(validador, '2025-13-01')).toEqual({ dataInexistente: true });
      expect(validar(validador, '01/01/2000')).toEqual({ dataInexistente: true });
    });

    it('deixa o vazio para o obrigatório', () => {
      expect(validar(validador, '')).toBeNull();
    });
  });

  describe('tamanhoDaSenha', () => {
    it('conta os espaços, sem aparar', () => {
      expect(validar(tamanhoDaSenha, ' 12345')).toBeNull();
      expect(validar(tamanhoDaSenha, '12345')).toEqual({
        tamanhoDaSenha: { minimo: 6, maximo: 50 },
      });
    });

    it('aceita até 50 e recusa 51', () => {
      expect(validar(tamanhoDaSenha, 'a'.repeat(50))).toBeNull();
      expect(validar(tamanhoDaSenha, 'a'.repeat(51))).toEqual({
        tamanhoDaSenha: { minimo: 6, maximo: 50 },
      });
    });

    it('deixa o vazio para o obrigatório', () => {
      expect(validar(tamanhoDaSenha, '')).toBeNull();
    });
  });

  describe('exatamenteDuasLetras', () => {
    it('aceita duas letras, em qualquer caixa', () => {
      expect(validar(exatamenteDuasLetras, 'SP')).toBeNull();
      expect(validar(exatamenteDuasLetras, ' go ')).toBeNull();
    });

    it('recusa outro tamanho ou número', () => {
      ['S', 'SPA', 'S1', '12'].forEach((valor) =>
        expect(validar(exatamenteDuasLetras, valor)).toEqual({ duasLetras: true }),
      );
    });
  });

  describe('competenciasAte50', () => {
    it('aceita competências de até 50 caracteres', () => {
      expect(validar(competenciasAte50, `Java, ${'a'.repeat(50)}`)).toBeNull();
    });

    it('recusa competência com mais de 50', () => {
      expect(validar(competenciasAte50, `Java, ${'a'.repeat(51)}`)).toEqual({
        competenciaLonga: { maximo: 50 },
      });
    });

    it('recusa texto só com vírgulas', () => {
      expect(validar(competenciasAte50, ' , ,')).toEqual({ semCompetencia: true });
    });

    it('deixa o vazio para o obrigatório', () => {
      expect(validar(competenciasAte50, '')).toBeNull();
    });
  });
});
