export interface ApiFieldError {
  campo: string;
  mensagem: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ApiFieldError[] | unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get formattedMessage(): string {
    if (Array.isArray(this.details) && this.details.length > 0) {
      const items = (this.details as ApiFieldError[])
        .map((d) => (d.campo ? `${d.campo}: ${d.mensagem}` : d.mensagem))
        .join(" | ");
      return `${this.message} (${items})`;
    }
    return this.message;
  }
}

type ApiEnvelope<T> =
  | { data: T }
  | { error: { code: string; message: string; details?: unknown } };

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      qs.set(key, String(value));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  let json: ApiEnvelope<T> | null = null;
  if (text) {
    try {
      json = JSON.parse(text) as ApiEnvelope<T>;
    } catch {
      json = null;
    }
  }

  if (!response.ok) {
    if (json && "error" in json) {
      throw new ApiError(response.status, json.error.code, json.error.message, json.error.details);
    }
    throw new ApiError(response.status, "HTTP_ERROR", `Erro na requisição (${response.status}).`);
  }

  if (json && "data" in json) {
    return json.data;
  }
  return undefined as T;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const { method = "GET", body, signal } = options;
  const headers: HeadersInit = {};
  let serialized: BodyInit | undefined;

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    serialized = JSON.stringify(body);
  }

  const response = await fetch(path, {
    method,
    headers,
    body: serialized,
    credentials: "same-origin",
    signal,
  });

  return parseResponse<T>(response);
}

export async function apiUploadBinary<T>(path: string, file: File | Blob): Promise<T> {
  const buffer = await file.arrayBuffer();
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
    },
    body: buffer,
    credentials: "same-origin",
  });
  return parseResponse<T>(response);
}
