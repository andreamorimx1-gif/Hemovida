export function porId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento #${id} não encontrado no HTML.`);
  return el as T;
}

/** Cria um elemento usando textContent, o que evita injeção de HTML. */
export function criar<K extends keyof HTMLElementTagNameMap>(
  tag: K, texto: string, classe = "",
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.textContent = texto;
  el.className = classe;
  return el;
}

export function mostrarMensagem(el: HTMLElement, texto: string, sucesso: boolean): void {
  el.className = `feedback-msg ${sucesso ? "feedback-success" : "feedback-error"}`;
  el.textContent = texto;
}
