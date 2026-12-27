import { expect, test, type Locator, type Page } from '@playwright/test';
import { ids, type ExampleId } from './ids';

/** O que só um navegador de verdade mostra: posição, tamanho, o que cobre o quê e regras por tamanho de tela. */

const open = async (page: Page, id: ExampleId) => {
  await page.goto(`/?id=${id}`);
  await expect(page.locator('#root > *').first()).toBeAttached();
};
const box = async (target: Locator) => {
  const rect = await target.boundingBox();
  if (!rect) throw new Error('elemento sem tamanho na tela');
  return { ...rect, right: rect.x + rect.width, bottom: rect.y + rect.height };
};
const css = (target: Locator, name: string) => target.evaluate((el, n) => getComputedStyle(el).getPropertyValue(n), name);
const screen = (page: Page) => page.viewportSize()!;
/** Inteiro dentro da tela e por cima dos outros elementos. */
const expectReachable = async (page: Page, target: Locator) => {
  const r = await box(target);
  expect(r.x).toBeGreaterThanOrEqual(0);
  expect(r.y).toBeGreaterThanOrEqual(0);
  expect(r.right).toBeLessThanOrEqual(screen(page).width);
  expect(r.bottom).toBeLessThanOrEqual(screen(page).height);
  await target.click({ trial: true });
};
const isPhone = () => test.info().project.name === 'celular';
const isLandscape = () => test.info().project.name === 'celular-deitado';
const isDesktop = () => test.info().project.name === 'computador';

for (const id of ids) {
  test(`${id}: aparece, sem erros e sem vazar da largura`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await open(page, id);
    if (id === 'loading') await expect(page.locator('svg.spin')).toBeVisible();
    const visible = await page.locator('#root *').evaluateAll((els) => els.some((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }));
    expect(visible).toBe(true);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('modal: centralizado, cobre a página e os botões são alcançáveis', async ({ page }) => {
  await open(page, 'modal');
  const card = await box(page.getByText('Título do modal').locator('xpath=ancestor::div[3]'));
  expect(Math.abs((card.x + card.right) / 2 - screen(page).width / 2)).toBeLessThan(1);
  expect(Math.abs((card.y + card.bottom) / 2 - screen(page).height / 2)).toBeLessThan(1);
  expect(card.width).toBeCloseTo(isPhone() ? 315 : 500, 0);
  const covering = await page.evaluate(() => getComputedStyle(document.elementFromPoint(2, 2)!).position);
  expect(covering).toBe('fixed');
  await expectReachable(page, page.getByTitle('Fechar'));
  await expectReachable(page, page.getByRole('button', { name: 'Ok' }));
});

test('confirm-modal: os dois botões ficam lado a lado, com o mesmo tamanho', async ({ page }) => {
  await open(page, 'confirm-modal');
  const [cancel, accept] = [page.getByText('CANCELAR').locator('..'), page.getByText('ACEITAR').locator('..')];
  await expectReachable(page, cancel);
  await expectReachable(page, accept);
  const [a, b] = [await box(cancel), await box(accept)];
  expect(a.y).toBe(b.y);
  expect([a.width, b.width]).toEqual([100, 100]);
  expect(a.right).toBeLessThanOrEqual(b.x);
});

test('loading: no centro e sem bloquear cliques', async ({ page }) => {
  await open(page, 'loading');
  const holder = await box(page.locator('svg.spin').locator('..'));
  expect(Math.abs((holder.x + holder.right) / 2 - screen(page).width / 2)).toBeLessThan(2);
  await page.getByRole('button', { name: 'atrás' }).click();
  await expect(page.getByText('clicado')).toBeVisible();
});

test('action-button: fixo no canto e com opções alcançáveis', async ({ page }) => {
  await open(page, 'action-button');
  const main = page.getByRole('button', { name: 'Ações' });
  const r = await box(main);
  expect(screen(page).width - r.right).toBeLessThan(40);
  expect(screen(page).height - r.bottom).toBeLessThan(40);
  if (isDesktop()) await main.hover(); else await main.tap();
  for (const item of await page.getByRole('menu').getByRole('menuitem').all()) await expectReachable(page, item);
  expect(await page.getByRole('menuitem').count()).toBe(2);
});

test('toast e toast-stack: canto superior direito, sem sobrepor um ao outro', async ({ page }) => {
  await open(page, 'toast-info');
  const toast = await box(page.getByText('Informação').locator('..'));
  expect(toast.y).toBe(20);
  expect(toast.right).toBe(screen(page).width - 20);
  await expectReachable(page, page.getByRole('button'));
  await open(page, 'toast-stack');
  const first = page.getByText('Conquista').locator('xpath=ancestor::*[@role="button"]');
  const second = page.getByText('Simples').locator('xpath=ancestor::*[@role="button"]');
  await expect.poll(async () => (await box(second)).right).toBe(screen(page).width - 20);
  expect((await box(first)).bottom).toBeLessThanOrEqual((await box(second)).y);
  await expectReachable(page, page.getByRole('button', { name: 'Descartar' }).last());
});

test('rail-tabs-nav: lateral na tela larga, barra embaixo na estreita', async ({ page }) => {
  await open(page, 'rail-tabs-nav');
  await expect(page.getByRole('navigation')).toHaveCount(1);
  const nav = await box(page.getByRole('navigation'));
  if (isPhone()) {
    expect(nav).toMatchObject({ x: 0, width: screen(page).width, height: 64, bottom: screen(page).height });
    await expect(page.getByText('Início')).toBeVisible();
  } else {
    expect(nav).toMatchObject({ x: 0, y: 0, height: screen(page).height });
    expect(nav.width).toBeLessThan(100);
  }
  for (const b of await page.getByRole('button').all()) await expectReachable(page, b);
});

test('rail-tabs-nav: submenu abre ao lado ou acima da barra, sem cobri-la', async ({ page }) => {
  await open(page, 'rail-tabs-nav');
  await page.getByRole('button', { name: 'Mais' }).click();
  const [nav, menu] = [await box(page.getByRole('navigation')), await box(page.getByRole('menu'))];
  if (isPhone()) expect(menu.bottom).toBeLessThanOrEqual(nav.y);
  else expect(menu.x).toBeGreaterThanOrEqual(80);
  for (const item of await page.getByRole('menuitem').all()) await expectReachable(page, item);
});

test('rail-tabs-nav-opcoes: texto nas duas versões, toque de 48 px, cores próprias e Ajustes no fim', async ({ page }) => {
  await open(page, 'rail-tabs-nav-opcoes');
  const nav = page.getByRole('navigation');
  const rem = 16;
  const { width, height, bottom } = await box(nav);
  if (isPhone()) expect({ width, height, bottom }).toEqual({ width: screen(page).width, height: 4.75 * rem, bottom: screen(page).height });
  expect(await css(nav, 'background-color')).toBe('rgb(255, 255, 255)');
  const items = [...await nav.getByRole('link').all(), ...await nav.getByRole('button').all()];
  expect(items).toHaveLength(4);
  for (const item of items) {
    const { width: itemWidth, height: itemHeight } = await box(item);
    expect(Math.min(itemWidth, itemHeight)).toBeGreaterThanOrEqual(48);
    expect(await css(item, 'border-top-width')).toBe('0px');
  }
  for (const label of ['Início', 'Aula', 'Ajuda', 'Ajustes']) await expect(nav.getByText(label)).toBeVisible();
  if (!isPhone()) {
    const [last, settings] = [await box(nav.getByText('Ajuda')), await box(nav.getByRole('button', { name: 'Ajustes' }))];
    expect(settings.y - last.bottom).toBeGreaterThan(40);
    expect(settings.bottom).toBeLessThanOrEqual(screen(page).height);
  }
});

test('rail-tabs-nav-opcoes: em tela baixa, a lateral fica mais estreita', async ({ page }) => {
  await open(page, 'rail-tabs-nav-opcoes');
  const content = async () => parseFloat(await css(page.getByRole('navigation'), 'width'));
  if (isLandscape()) expect(await content()).toBe(80);
  if (isDesktop()) expect(await content()).toBe(104);
});

test('rail-tabs-nav-opcoes: item com href abre o endereço, e o foco do teclado aparece', async ({ page }) => {
  await open(page, 'rail-tabs-nav-opcoes');
  await page.keyboard.press('Tab');
  const link = page.getByRole('link', { name: 'Início' });
  await expect(link).toBeFocused();
  expect(await css(link, 'outline-style')).toBe('solid');
  expect((await box(link)).x).toBeGreaterThanOrEqual(5); // 3 de contorno e 2 de distância, sem cortar
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#inicio$/);
});

test('side-nav: botões fixos na tela larga, gaveta na estreita', async ({ page }) => {
  await open(page, 'side-nav');
  const toggle = page.getByRole('button', { name: 'Menu', exact: true });
  if (!isPhone()) {
    await expect(toggle).toBeHidden();
    await expectReachable(page, page.getByTitle('Início'));
    return;
  }
  await toggle.click();
  const drawer = page.getByRole('navigation');
  await expect.poll(async () => (await box(drawer)).x).toBe(0);
  expect((await box(drawer)).height).toBe(screen(page).height);
  expect((await box(drawer)).width).toBeLessThan(screen(page).width);
  await expectReachable(page, drawer.getByRole('button', { name: 'Ajustes' }));
});

test('table: colunas na tela larga, cartões na estreita', async ({ page }) => {
  await open(page, 'table');
  const header = page.locator('thead tr');
  const cells = page.locator('tbody tr').nth(1).locator('td');
  const [a, b] = [await box(cells.nth(0)), await box(cells.nth(1))];
  const edit = page.locator('tbody tr').nth(1).getByRole('button').nth(1);
  if (isPhone()) {
    await expect(header).toBeHidden();
    expect(b.y).toBeGreaterThanOrEqual(a.bottom);
    expect(await cells.nth(0).evaluate((el) => getComputedStyle(el, '::before').content)).toContain('Código');
    await expectReachable(page, edit);
  } else {
    await expect(header).toBeVisible();
    expect(b.y).toBe(a.y);
    expect(b.x).toBeGreaterThanOrEqual(a.right - 1);
    if (isDesktop()) {
      const actions = edit.locator('..');
      expect(await css(actions, 'opacity')).toBe('0');
      await page.getByText('Bia').hover();
      await expect.poll(() => css(actions, 'opacity')).toBe('1');
      await expectReachable(page, edit);
    }
  }
});

test('table: marca a linha selecionada', async ({ page }) => {
  test.skip(isPhone(), 'a marca lateral só existe no modo de colunas');
  await open(page, 'table');
  const mark = (row: number) => page.locator('tbody tr').nth(row).locator('td').first().evaluate((el) => getComputedStyle(el, '::before').backgroundColor);
  expect(await mark(1)).toBe('rgb(189, 147, 249)');
  expect(await mark(0)).toBe('rgba(0, 0, 0, 0)');
});

test('paginated-grid: número de colunas acompanha a largura', async ({ page }) => {
  await open(page, 'paginated-grid');
  const expected = isPhone() ? 1 : isLandscape() ? 3 : 5;
  await expect(page.getByText(/^item \d+$/)).toHaveCount(expected * 3);
  const tops = await page.getByText(/^item \d+$/).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(tops.filter((t) => t === tops[0])).toHaveLength(expected);
});

test('search-filter: campos em uma linha, ou dois por linha na tela estreita', async ({ page }) => {
  await open(page, 'search-filter');
  const [field, operator, value, add] = await Promise.all([
    box(page.getByRole('combobox').nth(0)), box(page.getByRole('combobox').nth(1)), box(page.getByRole('textbox')), box(page.getByTitle('Adicionar')),
  ]);
  expect(operator.x).toBeGreaterThanOrEqual(field.right);
  expect(add.x).toBeGreaterThanOrEqual(value.right);
  if (isPhone()) expect(value.y).toBeGreaterThanOrEqual(field.bottom);
  else expect(value.x).toBeGreaterThanOrEqual(operator.right);
});

test('search-select: opções logo abaixo do campo e clicáveis', async ({ page }) => {
  await open(page, 'search-select');
  const input = page.getByRole('textbox');
  await input.click();
  const item = page.getByText('Curitiba');
  await expect(item).toBeVisible();
  const [field, list] = [await box(input), await box(item.locator('..'))];
  expect(list.y).toBeGreaterThanOrEqual(field.bottom);
  expect(list.y - field.bottom).toBeLessThan(20);
  await item.click();
  await expect(input).toHaveValue('Curitiba');
});

test('telas baixas: cartões, abas e painéis encolhem', async ({ page }) => {
  await open(page, 'badge-card');
  const card = await box(page.getByText('Medalha').locator('xpath=ancestor::div[2]'));
  expect(card.height).toBe(isLandscape() ? 96 : 150);
  const icon = await box(page.getByText('★').first());
  expect(Math.abs(icon.width - icon.height)).toBeLessThan(2);
  await open(page, 'tabs');
  expect(await css(page.getByRole('button', { name: 'Um' }), 'padding-top')).toBe(isLandscape() ? '6px' : '10px');
  await open(page, 'modal');
  expect(await css(page.getByText('Conteúdo do modal').locator('..'), 'padding-top')).toBe(isLandscape() ? '10px' : '20px');
  await open(page, 'panel');
  expect(await css(page.getByText('corpo').first().locator('xpath=ancestor::div[3]'), 'margin-top')).toBe(isLandscape() ? '10px' : '20px');
});

test('tabs e toggle-switch: opções dividem a largura por igual', async ({ page }) => {
  for (const id of ['tabs', 'toggle-switch'] as const) {
    await open(page, id);
    const buttons = await page.getByRole('button').all();
    const widths = await Promise.all((id === 'tabs' ? buttons : buttons.slice(2)).map(async (b) => (await box(b)).width));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(3);
  }
});

test('field-text-area: mostra todas as linhas sem cortar', async ({ page }) => {
  await open(page, 'field-text-area');
  const hidden = await page.getByRole('textbox').first().evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(hidden).toBeLessThanOrEqual(2);
});

test('qr-code e image-picker: tamanho pedido e formato correto', async ({ page }) => {
  await open(page, 'qr-code');
  const qr = await box(page.locator('svg'));
  expect([qr.width, qr.height]).toEqual([160, 160]);
  await open(page, 'image-picker');
  const [photo, button] = [await box(page.getByAltText('Profile').first()), await box(page.getByRole('button').first())];
  expect(button.right).toBeLessThanOrEqual(photo.right + 1);
  expect(button.bottom).toBeLessThanOrEqual(photo.bottom + 10);
  await expectReachable(page, page.getByRole('button').first());
});

test('button: reage ao mouse, e o bloqueado não aceita clique', async ({ page }) => {
  test.skip(!isDesktop(), 'só com mouse');
  await open(page, 'button');
  const button = page.getByRole('button', { name: 'info', exact: true });
  expect(await css(button, 'opacity')).toBe('1');
  await button.hover();
  await expect.poll(() => css(button, 'opacity')).toBe('0.85');
  await expect(page.getByRole('button', { name: 'bloqueado' }).first()).toBeDisabled();
});

test('button com size: altura mínima para toque', async ({ page }) => {
  await open(page, 'button-tamanhos');
  const buttons = await page.getByRole('button').all();
  const boxes = await Promise.all(buttons.map(box));
  expect(boxes.map((b) => Math.round(b.height))).toEqual([44, 44, 44, 56, 56, 56, 64, 64, 64]);
  expect(boxes.filter((_, i) => i % 3 === 2).map((b) => Math.round(b.width))).toEqual([44, 56, 64]);
});

const expectFocusRing = async (target: Locator) => {
  expect(await css(target, 'outline-style')).toBe('solid');
  expect(await css(target, 'outline-width')).toBe('3px');
};

test('foco aparece com o teclado e não com o mouse', async ({ page }) => {
  await open(page, 'button-tamanhos');
  const button = page.getByRole('button').first();
  await button.click();
  expect(await css(button, 'outline-style')).toBe('none');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(button).toBeFocused();
  await expectFocusRing(button);
  await open(page, 'search-pagination');
  await page.keyboard.press('Tab');
  await expectFocusRing(page.locator('button:focus'));
});

test('choice-group: toque em qualquer ponto do cartão escolhe, e a escolha não depende só da cor', async ({ page }) => {
  await open(page, 'choice-group');
  const card = page.locator('label').nth(1);
  const r = await box(card);
  expect(r.height).toBeGreaterThanOrEqual(56);
  await card.click({ position: { x: 4, y: 4 } });
  await expect(page.getByRole('radio', { name: 'Escuro' })).toBeChecked();
  await expect(card.locator('svg')).toBeVisible();
  await expect(page.locator('label').nth(0).locator('svg')).toBeHidden();
  expect((await box(card)).width).toBe(r.width);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: /comprido/ })).toBeChecked();
});

test('code-input: corrigir no meio mantém o cursor', async ({ page }) => {
  await open(page, 'code-input');
  const input = page.getByLabel('Código');
  await input.focus();
  await page.keyboard.press('Home');
  await page.keyboard.type('x-y');
  await expect(input).toHaveValue('XYAB12');
  expect(await input.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(2);
});

test('modal com trapFocus: Tab não sai do modal e Esc devolve o foco', async ({ page }) => {
  await open(page, 'modal-teclado');
  await page.getByRole('button', { name: 'Abrir' }).click();
  await expect(page.getByRole('dialog')).toBeFocused();
  const visited: (string | null)[] = [];
  for (let i = 0; i < 4; i += 1) {
    await page.keyboard.press('Tab');
    visited.push(await page.evaluate(() => document.activeElement!.closest('[role="dialog"]') && document.activeElement!.tagName));
  }
  expect(visited).toEqual(['BUTTON', 'INPUT', 'BUTTON', 'BUTTON']);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Abrir' })).toBeFocused();
});

test('loading: não gira para quem pediu menos movimento', async ({ page }) => {
  await open(page, 'loading');
  await expect(page.locator('svg.spin')).toBeVisible();
  expect(await css(page.locator('svg.spin'), 'animation-name')).toBe('rotateRightLeft');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await css(page.locator('svg.spin'), 'animation-name')).toBe('none');
});

test('button-link: mesmo tamanho e cor do Button, sem sublinhado, e abre outra aba com Ctrl', async ({ page, context }) => {
  await open(page, 'button-link');
  const [links, buttons] = [page.getByRole('link'), page.getByRole('button')];
  for (let i = 0; i < 3; i += 1) {
    const [a, b] = [await box(links.nth(i)), await box(buttons.nth(i))];
    expect(Math.abs(a.width - b.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(a.height - b.height)).toBeLessThanOrEqual(1);
    for (const name of ['background-color', 'color', 'font-size', 'font-weight']) expect(await css(links.nth(i), name)).toBe(await css(buttons.nth(i), name));
    expect(await css(links.nth(i), 'text-decoration-line')).toBe('none');
  }
  const opened = context.waitForEvent('page');
  await links.first().click({ modifiers: ['ControlOrMeta'] });
  expect((await opened).url()).toContain('#a');
});

test('modal com lockScroll: a página de trás não rola nem anda para o lado, e volta a rolar ao fechar', async ({ page }) => {
  await open(page, 'modal-trava-rolagem');
  const scroll = async () => {
    await page.mouse.move(5, screen(page).height - 5);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(200);
    return page.evaluate(() => window.scrollY);
  };
  const button = page.getByRole('button', { name: 'Abrir' });
  const before = await box(button);
  await button.click();
  expect(await scroll()).toBe(0);
  expect((await box(button)).x).toBe(before.x);
  await page.keyboard.press('Escape');
  expect(await scroll()).toBeGreaterThan(0);
});
