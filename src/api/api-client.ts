import { ApiError } from "./api-error";

export interface ApiRequestOptions extends RequestInit {

    retryOnUnauthenticated?: boolean;

}

export class ApiClient {

    private readonly baseUrl: string;

    private refreshPromise: Promise<void> | null = null;

    private sessionExpiredHandler: (() => void) | null = null;

    private refreshGeneration = 0;

    constructor(baseUrl: string) {

        if (!baseUrl?.trim()) {
            throw new Error("VITE_API_URL is required.");
        }

        this.baseUrl = baseUrl.replace(/\/+$/, "");

    }

    // HTTP transport

    private async send(
        path: string,
        options: RequestInit = {}
    ): Promise<Response> {

        try {

            return await fetch(
                `${this.baseUrl}${path}`,
                {
                    ...options,
                    credentials: "include"
                }
            );

        } catch (error: unknown) {

            if (
                error instanceof Error &&
                error.name === "AbortError"
            ) {
                throw error;
            }

            throw new ApiError(
                0,
                "NETWORK_ERROR",
                "Unable to connect to the server."
            );

        }

    }

    // Error parsing

    private async parseError(
        response: Response
    ): Promise<ApiError> {

        try {

            const body = await response.json();

            const code = body?.error?.code;
            const message = body?.error?.message;

            return new ApiError(
                response.status,
                typeof code === "string"
                    ? code
                    : "REQUEST_FAILED",
                typeof message === "string"
                    ? message
                    : `Request failed (${response.status}).`
            );

        } catch {

            return new ApiError(
                response.status,
                "REQUEST_FAILED",
                `Request failed (${response.status}).`
            );

        }

    }

    // Refresh operation

    private async performRefresh(): Promise<void> {

        const response = await this.send(
            "/api/auth/refresh",
            {
                method: "POST"
            }
        );

        if (!response.ok) {
            throw await this.parseError(response);
        }

        this.refreshGeneration++;

    }

    private refreshSession(): Promise<void> {

        if (!this.refreshPromise) {

            this.refreshPromise =
                this.performRefresh().finally(() => {
                    this.refreshPromise = null;
                });

        }

        return this.refreshPromise;

    }

    // Session handling

    setSessionExpiredHandler(handler: () => void): void {

        this.sessionExpiredHandler = handler;

    }


    private notifySessionExpired(error: unknown): void {

        if (
            error instanceof ApiError &&
            error.status === 401 &&
            error.code === "UNAUTHENTICATED"
        ) {

            this.sessionExpiredHandler?.();

        }

    }

    // Request handling

    async request<T>(
        path: string,
        options: ApiRequestOptions = {}
    ): Promise<T> {

        const {
            retryOnUnauthenticated = true,
            ...requestOptions
        } = options;

        const generation = this.refreshGeneration;

        const response = await this.send(
            path,
            requestOptions
        );

        if (!response.ok) {

            const error = await this.parseError(response);

            if (
                retryOnUnauthenticated &&
                error.status === 401 &&
                error.code === "UNAUTHENTICATED"
            ) {

                try {

                    if (generation === this.refreshGeneration) {
                        await this.refreshSession();
                    }

                } catch (refreshError: unknown) {

                    this.notifySessionExpired(refreshError);

                    throw refreshError;

                }


                return this.request<T>(
                    path,
                    {
                        ...requestOptions,
                        retryOnUnauthenticated: false
                    }
                );

            }

            this.notifySessionExpired(error);

            throw error;

        }

        if (response.status === 204) {
            return undefined as T;
        }

        try {

            return await response.json() as T;

        } catch {

            throw new ApiError(
                response.status,
                "INVALID_RESPONSE",
                "The server returned an invalid response."
            );

        }

    }

    // Request body configuration

    private createBodyOptions(
        body?: object | FormData
    ): RequestInit {

        if (body === undefined) {
            return {};
        }

        if (body instanceof FormData) {

            return {
                body
            };

        }

        return {
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        };

    }

    // HTTP methods

    get<T>(
        path: string,
        options: ApiRequestOptions = {}
    ): Promise<T> {

        return this.request<T>(path, {
            ...options,
            method: "GET"
        });

    }

    post<T>(
        path: string,
        body?: object | FormData,
        options: ApiRequestOptions = {}
    ): Promise<T> {

        return this.request<T>(path, {
            ...options,
            ...this.createBodyOptions(body),
            method: "POST"
        });

    }

    patch<T>(
        path: string,
        body?: object | FormData,
        options: ApiRequestOptions = {}
    ): Promise<T> {

        return this.request<T>(path, {
            ...options,
            ...this.createBodyOptions(body),
            method: "PATCH"
        });

    }

    delete<T>(
        path: string,
        options: ApiRequestOptions = {}
    ): Promise<T> {

        return this.request<T>(path, {
            ...options,
            method: "DELETE"
        });

    }

}

export const apiClient = new ApiClient(
    import.meta.env.VITE_API_URL
);