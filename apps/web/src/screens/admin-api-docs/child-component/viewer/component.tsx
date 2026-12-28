'use client';

import 'swagger-ui-dist/swagger-ui.css';
import { useSwaggerUi } from './setter';

export default function Viewer({ canExecute }: { canExecute: boolean }) {
  const { container, failed } = useSwaggerUi(canExecute);

  return (
    <div className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200">
      {failed && (
        <p role="alert" className="p-4 text-sm text-red-600">
          The documentation could not be loaded. Reload the page.
        </p>
      )}
      <div ref={container} data-testid="api-docs" />
    </div>
  );
}
