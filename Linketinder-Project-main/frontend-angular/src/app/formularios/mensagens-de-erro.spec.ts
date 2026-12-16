import { mensagemDeErro } from './mensagens-de-erro';

describe('mensagemDeErro', () => {
  it('não mostra nada sem erro', () => {
    expect(mensagemDeErro('Nome', null)).toBeNull();
  });

  it('cita o campo de cada erro', () => {
    const casos: [string, Record<string, unknown>, string][] = [
      ['Nome', { obrigatorio: true }, 'O campo Nome é obrigatório.'],
      ['Senha', { required: true }, 'O campo Senha é obrigatório.'],
      ['Nome', { tamanhoMaximo: { maximo: 50 } }, 'O campo Nome deve ter no máximo 50 caracteres.'],
      [
        'E-mail',
        { email: true },
        'O campo E-mail deve ser um e-mail válido, como nome@example.com.',
      ],
      [
        'CPF',
        { cpf: true },
        'O campo CPF deve ter 11 dígitos, só os dígitos ou no formato 000.000.000-00.',
      ],
      [
        'CNPJ',
        { cnpj: true },
        'O campo CNPJ deve ter 14 dígitos, só os dígitos ou no formato 00.000.000/0000-00.',
      ],
      [
        'CEP',
        { cep: true },
        'O campo CEP deve ter 8 dígitos, só os dígitos ou no formato 00000-000.',
      ],
      [
        'Data de nascimento',
        { dataInexistente: true },
        'O campo Data de nascimento deve ser uma data existente.',
      ],
      [
        'Data de nascimento',
        { dataFutura: true },
        'O campo Data de nascimento não pode ser uma data futura.',
      ],
      [
        'Senha',
        { tamanhoDaSenha: { minimo: 6, maximo: 50 } },
        'O campo Senha deve ter de 6 a 50 caracteres.',
      ],
      ['Estado', { uf: true }, 'O campo Estado deve ser a sigla de um estado brasileiro, como SP.'],
      [
        'Nome',
        { nomeDePessoa: true },
        'O campo Nome deve ter só letras, separadas por um espaço, hífen ou apóstrofo.',
      ],
      [
        'Nome',
        { nomeDeEmpresa: true },
        'O campo Nome deve começar com letra ou número e ter só letras, números, espaços e os sinais & . , -',
      ],
      [
        'Cidade',
        { lugar: true },
        "O campo Cidade deve ter só letras, separadas por um espaço, hífen ou apóstrofo, como Santa Bárbara d'Oeste.",
      ],
      [
        'Competências',
        { competenciaLonga: { maximo: 50 } },
        'Cada item do campo Competências deve ter no máximo 50 caracteres.',
      ],
      [
        'Competências',
        { competenciaInvalida: true },
        'Cada item do campo Competências deve ter só letras, números, espaços e os sinais + # . / -, como C++ ou UI/UX.',
      ],
      [
        'Competências',
        { semCompetencia: true },
        'Informe ao menos uma competência no campo Competências.',
      ],
      [
        'Telefone',
        { telefone: true },
        'O campo Telefone deve ter DDD e número, como (11) 91234-5678 ou (11) 3456-7890.',
      ],
      [
        'LinkedIn',
        { linkedin: true },
        'O campo LinkedIn deve ser o endereço de um perfil, como https://www.linkedin.com/in/seu-perfil.',
      ],
      ['Área', { desconhecido: true }, 'O campo Área é inválido.'],
    ];

    casos.forEach(([campo, erros, esperada]) =>
      expect(mensagemDeErro(campo, erros)).toBe(esperada),
    );
  });

  it('mostra o obrigatório antes dos outros erros', () => {
    expect(mensagemDeErro('CPF', { cpf: true, obrigatorio: true })).toBe(
      'O campo CPF é obrigatório.',
    );
  });

  it('nunca repete o valor digitado (CA-03)', () => {
    const erros = {
      cpf: true,
      pattern: { requiredPattern: '^\\d{11}$', actualValue: '999' },
      maxlength: { requiredLength: 5, actualLength: 999 },
    };

    const mensagem = mensagemDeErro('CPF', erros)!;

    expect(mensagem).toContain('CPF');
    expect(mensagem).not.toContain('999');
  });
});
