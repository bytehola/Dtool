export const getErrorMessage = (error: unknown, fallback: string): string => {
    if (error instanceof Error) {
        return error.message
    }
    if (typeof error === "object" && error !== null && "message" in error) {
        return String(error.message)
    }
    if (typeof error === "string" && error.trim() !== "") {
        return error
    }
    return fallback
}
