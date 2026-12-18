export type SqlParameter = {
    value: string,
    type: string | null,
}

export type SqlParameterStyle = "positional" | "colon" | "mybatis"

type SqlMessageTranslate = (key: string, values?: string[]) => string

const STRING_TYPE = "String"
const INTEGER_TYPE = "Integer"
const LONG_TYPE = "Long"
const TIMESTAMP_TYPE = "Timestamp"

const splitParameterSegments = (params: string): string[] => {
    if (!params) {
        return []
    }

    const segments: string[] = []
    let currentIndex = 0
    let combiningValue = false

    params.split(",").forEach((segment) => {
        if (segment.endsWith("null")) {
            segments.push(segment)
            currentIndex++
            return
        }

        if (segment.endsWith(")")) {
            if (combiningValue) {
                segments[currentIndex] += `,${segment}`
                combiningValue = false
            } else {
                segments.push(segment)
            }
            currentIndex++
            return
        }

        if (!segments[currentIndex]) {
            segments.push(segment)
            combiningValue = true
            return
        }

        segments[currentIndex] += `,${segment}`
    })

    return segments
}

const parseParameter = (segment: string): SqlParameter => {
    const typeStartIndex = segment.lastIndexOf("(")
    if (typeStartIndex < 0) {
        return {
            value: segment,
            type: null,
        }
    }

    const typeEndIndex = segment.lastIndexOf(")")
    const value = segment.substring(0, typeStartIndex).trim().replaceAll("'", "\\'")
    const type = segment.substring(typeStartIndex + 1, typeEndIndex < 0 ? segment.length : typeEndIndex).trim()

    return {
        value,
        type,
    }
}

export const parsePositionalParameters = (params: string): SqlParameter[] => {
    return splitParameterSegments(params).map(parseParameter)
}

export const parseNamedParameters = (params: string): Map<string, SqlParameter> => {
    const result = new Map<string, SqlParameter>()

    splitParameterSegments(params).forEach((segment) => {
        const equalsIndex = segment.indexOf("=")
        if (equalsIndex < 0) {
            return
        }

        const name = segment.substring(0, equalsIndex).trim()
        const parsedParameter = parseParameter(segment.substring(equalsIndex + 1))
        result.set(name, parsedParameter)
    })

    return result
}

export const formatSqlParameter = (parameter: SqlParameter): string => {
    switch (parameter.type) {
        case STRING_TYPE:
            return ` '${parameter.value}'`
        case INTEGER_TYPE:
        case LONG_TYPE:
            return parameter.value
        case TIMESTAMP_TYPE:
            return `Timestamp '${parameter.value}'`
        default:
            return parameter.value
    }
}

const quotedSegmentEnd = (sql: string, startIndex: number, quote: string): number => {
    let cursor = startIndex + 1

    while (cursor < sql.length) {
        if (sql[cursor] === "\\") {
            cursor += 2
            continue
        }

        if (sql[cursor] !== quote) {
            cursor++
            continue
        }

        if (sql[cursor + 1] === quote) {
            cursor += 2
            continue
        }

        return cursor + 1
    }

    return sql.length
}

const dollarQuotedSegmentEnd = (sql: string, startIndex: number): number | null => {
    const openingTag = sql.substring(startIndex).match(/^\$(?:[a-z_]\w*)?\$/i)?.[0]
    if (!openingTag) {
        return null
    }

    const closingIndex = sql.indexOf(openingTag, startIndex + openingTag.length)
    return closingIndex < 0 ? sql.length : closingIndex + openingTag.length
}

const nonCodeSegmentEnd = (sql: string, startIndex: number): number | null => {
    const currentCharacter = sql[startIndex]

    if (currentCharacter === "'" || currentCharacter === '"' || currentCharacter === "`") {
        return quotedSegmentEnd(sql, startIndex, currentCharacter)
    }

    if (currentCharacter === "[") {
        const closingIndex = sql.indexOf("]", startIndex + 1)
        return closingIndex < 0 ? sql.length : closingIndex + 1
    }

    if (currentCharacter === "$") {
        return dollarQuotedSegmentEnd(sql, startIndex)
    }

    if (sql.startsWith("--", startIndex) || (currentCharacter === "#" && sql[startIndex + 1] !== "{")) {
        const lineEndIndex = sql.indexOf("\n", startIndex)
        return lineEndIndex < 0 ? sql.length : lineEndIndex
    }

    if (sql.startsWith("/*", startIndex)) {
        const commentEndIndex = sql.indexOf("*/", startIndex + 2)
        return commentEndIndex < 0 ? sql.length : commentEndIndex + 2
    }

    return null
}

type SqlCodeEdit = {
    nextIndex: number,
    replacement: string,
}

const transformSqlCode = (sql: string, visitor: (index: number) => SqlCodeEdit | null): string => {
    let result = ""
    let cursor = 0

    while (cursor < sql.length) {
        const nonCodeEnd = nonCodeSegmentEnd(sql, cursor)
        if (nonCodeEnd !== null) {
            result += sql.substring(cursor, nonCodeEnd)
            cursor = nonCodeEnd
            continue
        }

        const edit = visitor(cursor)
        if (edit) {
            result += edit.replacement
            cursor = edit.nextIndex
            continue
        }

        result += sql[cursor]
        cursor++
    }

    return result
}

export const detectSqlParameterStyle = (sql: string): SqlParameterStyle => {
    let detectedStyle: SqlParameterStyle | null = null

    transformSqlCode(sql, (index) => {
        if (detectedStyle) {
            return null
        }

        if (/^#\{\w+\}/.test(sql.substring(index))) {
            detectedStyle = "mybatis"
            return null
        }

        if (
            sql[index] === ":"
            && sql[index - 1] !== ":"
            && sql[index + 1] !== ":"
            && /^\w+/.test(sql.substring(index + 1))
        ) {
            detectedStyle = "colon"
            return null
        }

        if (sql[index] === "?") {
            detectedStyle = "positional"
        }

        return null
    })

    return detectedStyle || "positional"
}

const missingNamedParameterMessage = (translate: SqlMessageTranslate, name: string): string => {
    return translate("sqlFillParameter_named_param_missing", [name]).replace("{name}", name)
}

export const fillSqlParameters = (
    sql: string,
    params: string,
    translate: SqlMessageTranslate,
): string => {
    if (!sql || !params) {
        return ""
    }

    const parameterStyle = detectSqlParameterStyle(sql)

    if (parameterStyle === "mybatis") {
        const parameterMap = parseNamedParameters(params)

        return transformSqlCode(sql, (index) => {
            const match = sql.substring(index).match(/^#\{(\w+)\}/)
            if (!match) {
                return null
            }

            const parameterName = match[1]
            const parameter = parameterMap.get(parameterName)
            if (!parameter) {
                throw new Error(missingNamedParameterMessage(translate, parameterName))
            }

            return {
                nextIndex: index + match[0].length,
                replacement: formatSqlParameter(parameter),
            }
        })
    }

    if (parameterStyle === "colon") {
        const parameterMap = parseNamedParameters(params)

        return transformSqlCode(sql, (index) => {
            if (sql[index] !== ":" || sql[index - 1] === ":" || sql[index + 1] === ":") {
                return null
            }

            const match = sql.substring(index).match(/^:(\w+)/)
            if (!match) {
                return null
            }

            const parameterName = match[1]
            const parameter = parameterMap.get(parameterName)
            if (!parameter) {
                throw new Error(missingNamedParameterMessage(translate, parameterName))
            }

            return {
                nextIndex: index + match[0].length,
                replacement: formatSqlParameter(parameter),
            }
        })
    }

    const parameters = parsePositionalParameters(params)
    let parameterIndex = 0

    return transformSqlCode(sql, (index) => {
        if (sql[index] !== "?") {
            return null
        }

        if (parameterIndex >= parameters.length) {
            throw new Error(translate("sqlFillParameter_parameter_too_little"))
        }

        const replacement = formatSqlParameter(parameters[parameterIndex])
        parameterIndex++

        return {
            nextIndex: index + 1,
            replacement,
        }
    })
}
