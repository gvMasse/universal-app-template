import Viewer from './child-component/viewer/component';
import { SPEC_PATH } from './constants';

export default function AdminApiDocs() {
  const canExecute = process.env.NODE_ENV !== 'production';

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">API</h1>
        <p className="text-sm text-slate-500">
          Generated from the code.{' '}
          {canExecute
            ? 'Requests sent from here are real and use your session.'
            : 'Requests cannot be sent from this page in production.'}{' '}
          <a href={SPEC_PATH} download="openapi.json" className="font-medium underline">
            Download openapi.json
          </a>
        </p>
      </div>
      <Viewer canExecute={canExecute} />
    </section>
  );
}
