declare module 'swagger-ui-dist/swagger-ui-es-bundle' {
  interface SwaggerOptions {
    domNode: HTMLElement;
    url: string;
    validatorUrl: string | null;
    docExpansion: 'list' | 'full' | 'none';
    defaultModelsExpandDepth: number;
    filter: boolean;
    supportedSubmitMethods?: readonly string[];
  }
  export default function SwaggerUI(options: SwaggerOptions): unknown;
}
