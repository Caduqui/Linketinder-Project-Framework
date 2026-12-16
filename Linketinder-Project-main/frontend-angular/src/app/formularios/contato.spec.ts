import { grupoDeContato } from './contato';

describe('grupoDeContato', () => {
  it('é válido com telefone e LinkedIn vazios, porque os dois são opcionais', () => {
    expect(grupoDeContato().valid).toBe(true);
  });

  it('é válido com telefone e LinkedIn no formato', () => {
    const contato = grupoDeContato();
    contato.setValue({
      telefone: '(11) 91234-5678',
      linkedin: 'https://www.linkedin.com/in/ana-silva',
    });

    expect(contato.valid).toBe(true);
  });

  it('fica inválido com o telefone fora do formato', () => {
    const contato = grupoDeContato();
    contato.controls.telefone.setValue('1234-5678');

    expect(contato.controls.telefone.errors).toEqual({ telefone: true });
    expect(contato.valid).toBe(false);
  });

  it('fica inválido com o LinkedIn fora do formato', () => {
    const contato = grupoDeContato();
    contato.controls.linkedin.setValue('linkedin.com/company/x');

    expect(contato.controls.linkedin.errors).toEqual({ linkedin: true });
    expect(contato.valid).toBe(false);
  });
});
