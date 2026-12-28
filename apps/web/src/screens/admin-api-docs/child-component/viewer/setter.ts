import { useEffect, useRef, useState } from 'react';
import { SPEC_PATH } from '../../constants';

async function mountSwaggerUi(domNode: HTMLElement, canExecute: boolean) {
  const { default: SwaggerUI } = await import('swagger-ui-dist/swagger-ui-es-bundle');
  if (!domNode.isConnected) return;
  SwaggerUI({
    domNode,
    url: SPEC_PATH,
    validatorUrl: null,
    docExpansion: 'none',
    defaultModelsExpandDepth: -1,
    filter: true,
    ...(canExecute ? {} : { supportedSubmitMethods: [] })
  });
}

export function useSwaggerUi(canExecute: boolean) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    const domNode = document.createElement('div');
    container.current.append(domNode);
    mountSwaggerUi(domNode, canExecute).catch(() => setFailed(true));
    return () => domNode.remove();
  }, [canExecute]);

  return { container, failed };
}
