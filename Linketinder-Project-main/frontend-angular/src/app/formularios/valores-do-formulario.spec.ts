import { FormControl, FormGroup } from '@angular/forms';

import { lerValoresAparados } from './valores-do-formulario';

describe('lerValoresAparados', () => {
  const form = new FormGroup({
    nome: new FormControl('  Sandubinha  ', { nonNullable: true }),
    email: new FormControl(' sandubinha@example.com ', { nonNullable: true }),
    senha: new FormControl('  senha  ', { nonNullable: true }),
    area: new FormControl<string | null>(null),
  });

  it('apara todos os textos, menos a senha', () => {
    expect(lerValoresAparados(form)).toEqual({
      nome: 'Sandubinha',
      email: 'sandubinha@example.com',
      senha: '  senha  ',
      area: null,
    });
  });

  it('aceita outra lista de campos sem aparar', () => {
    expect(lerValoresAparados(form, ['nome']).nome).toBe('  Sandubinha  ');
    expect(lerValoresAparados(form, ['nome']).senha).toBe('senha');
  });

  it('lê também os campos desabilitados', () => {
    form.controls.email.disable();

    expect(lerValoresAparados(form).email).toBe('sandubinha@example.com');

    form.controls.email.enable();
  });
});
