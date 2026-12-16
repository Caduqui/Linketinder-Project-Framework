import { FormControl, ValidatorFn } from '@angular/forms';

import {
  competenciasValidas,
  dataExistenteNaoFutura,
  formatoCep,
  formatoCnpj,
  formatoCpf,
  formatoEmail,
  formatoLinkedin,
  formatoLugar,
  formatoNomeDeEmpresa,
  formatoNomeDePessoa,
  formatoTelefone,
  formatoUf,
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
        ['nome@example.com', 'a.b@sub.example.com', 'ana.silva+vagas@example.com.br'],
        [
          'nome.example.com',
          'nome@example',
          'no me@example.com',
          'a@b@c.com',
          'a!#@x.com',
          'ana@.com',
          'a@b.c',
        ],
      ],
      [
        'nome de pessoa',
        formatoNomeDePessoa,
        'nomeDePessoa',
        ['Ana', 'José Carlos', 'Ana-Clara', "D'Ávila", 'Conceição', '  Ícaro  '],
        ['Ana2', 'Ana  Clara', '-Ana', 'Ana-', 'Ana_Clara', 'Ana!'],
      ],
      [
        'nome de empresa',
        formatoNomeDeEmpresa,
        'nomeDeEmpresa',
        ['NovaSolucoes', 'Silva & Filhos Ltda.', '3M', 'Ação, Comércio-Serviços'],
        ['@Empresa', 'Empresa!', '-Empresa', 'Empresa_X'],
      ],
      [
        'país ou cidade',
        formatoLugar,
        'lugar',
        ['Brasil', 'Estados Unidos', "Santa Bárbara d'Oeste", 'Sta. Rita', 'Embu-Guaçu'],
        ['Brasil1', 'São  Paulo', '.Rio', 'Rio!'],
      ],
      ['UF', formatoUf, 'uf', ['SP', 'sp', ' go ', 'DF', 'TO'], ['XX', 'S', 'SPA', 'S1', '12']],
      [
        'telefone',
        formatoTelefone,
        'telefone',
        ['(11) 91234-5678', '11912345678', '(11) 3456-7890', '1134567890', '11 91234-5678'],
        ['1234-5678', '+55 11 91234-5678', '(01) 91234-5678', '(11) 81234-5678', '(11) 9123-45678'],
      ],
      [
        'LinkedIn',
        formatoLinkedin,
        'linkedin',
        [
          'linkedin.com/in/ana-silva',
          'https://www.linkedin.com/in/ana-silva',
          'https://www.linkedin.com/in/ana-silva/',
          'http://linkedin.com/in/ana123',
        ],
        [
          'linkedin.com/company/x',
          'https://www.linkedin.com/in/ana?utm_source=x',
          'https://exemplo.com/linkedin.com/in/ana',
          'https://www.linkedin.com/in/ab',
          'https://www.linkedin.com/in/ana_silva',
        ],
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

  describe('competenciasValidas', () => {
    it('aceita competências de até 50 caracteres', () => {
      expect(validar(competenciasValidas, `Java, ${'a'.repeat(50)}`)).toBeNull();
    });

    it('recusa competência com mais de 50', () => {
      expect(validar(competenciasValidas, `Java, ${'a'.repeat(51)}`)).toEqual({
        competenciaLonga: { maximo: 50 },
      });
    });

    it('recusa texto só com vírgulas', () => {
      expect(validar(competenciasValidas, ' , ,')).toEqual({ semCompetencia: true });
    });

    it('deixa o vazio para o obrigatório', () => {
      expect(validar(competenciasValidas, '')).toBeNull();
    });

    it('aceita as tags com letras, números, espaços e + # . / -', () => {
      expect(
        validar(competenciasValidas, 'Java, UI/UX, C++, C#, .NET, Node.js, Spring Framework'),
      ).toBeNull();
      expect(validar(competenciasValidas, 'Comunicação, Soft Skills, Java 21')).toBeNull();
    });

    it('descarta itens vazios entre as vírgulas', () => {
      expect(validar(competenciasValidas, 'Java, , SQL')).toBeNull();
    });

    it('recusa item com caractere fora da lista ou sem letra nem número', () => {
      ['Java, <script>', '***', 'Java, ...', 'Java; SQL', 'C_sharp'].forEach((valor) =>
        expect(validar(competenciasValidas, valor)).toEqual({ competenciaInvalida: true }),
      );
    });
  });
});
