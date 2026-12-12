/**
 * Código de rastreio CaixaGeek: "BR" + 9 números + "CG".
 * Os 8 primeiros números são aleatórios e o 9º é um dígito verificador
 * (o mesmo cálculo usado nos códigos internacionais), que ajuda a pegar
 * erros de digitação.
 */
const PESOS = [8, 6, 4, 2, 3, 5, 9, 7];

export const FORMATO_CODIGO = /^BR\d{9}CG$/;

export function digitoVerificador(oito: number[]): number {
  const soma = oito.reduce((acc, d, i) => acc + d * PESOS[i], 0);
  const dv = 11 - (soma % 11);
  if (dv === 10) return 0;
  if (dv === 11) return 5;
  return dv;
}

export function gerarCodigo(): string {
  const bytes = new Uint32Array(8);
  crypto.getRandomValues(bytes);
  const oito = Array.from(bytes, (b) => b % 10);
  return "BR" + oito.join("") + digitoVerificador(oito) + "CG";
}

export function normalizarCodigo(texto: string): string {
  return texto.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function codigoValido(codigo: string): boolean {
  if (!FORMATO_CODIGO.test(codigo)) return false;
  const nums = codigo.slice(2, 11).split("").map(Number);
  return digitoVerificador(nums.slice(0, 8)) === nums[8];
}
