import { createRoot } from 'react-dom/client';
import { ThemeProvider, createGlobalStyle } from 'styled-components';
import { DEFAULT_THEME_SYSTEM } from 'lcano-react-ui';
import { examples } from './examples';
import { ids, type ExampleId } from './ids';

const Page = createGlobalStyle`
  /* Igual aos projetos que usam a biblioteca: sem isto, alguns componentes passam da largura. */
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 16px;
    font-family: 'Liberation Sans', Arial, sans-serif;
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.white};
  }
`;

const id = new URLSearchParams(window.location.search).get('id') as ExampleId | null;

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={DEFAULT_THEME_SYSTEM}>
    <Page />
    {id ? examples[id] : <ul>{ids.map((key) => <li key={key}><a href={`?id=${key}`}>{key}</a></li>)}</ul>}
  </ThemeProvider>
);
