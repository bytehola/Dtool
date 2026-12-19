export interface SqlGenerationResponse {
    sql: string
    explanation: string
}

const SQL_CODE_BLOCK_PATTERN = /```[^\n]*\n([\s\S]*?)```/g

export const parseSqlGenerationResponse = (response: string): SqlGenerationResponse => {
    const codeBlocks = [...response.matchAll(SQL_CODE_BLOCK_PATTERN)]
    if (codeBlocks.length === 0) {
        return {
            sql: response.trim(),
            explanation: "",
        }
    }

    return {
        sql: codeBlocks.map(match => match[1].trim()).filter(Boolean).join("\n\n"),
        explanation: response.replace(SQL_CODE_BLOCK_PATTERN, "\n").trim(),
    }
}
