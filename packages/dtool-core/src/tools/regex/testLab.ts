import {extractJSON} from "@/helper/llm"

export interface RegexTestCase {
    input: string
    shouldMatch: boolean
    description: string
}

export interface RegexTestPlan {
    pattern: string
    global: boolean
    ignoreCase: boolean
    multiline: boolean
    dotAll: boolean
    cases: RegexTestCase[]
}

export interface RegexTestResult extends RegexTestCase {
    actualMatch: boolean
    passed: boolean
}

export const regexFlags = (plan: RegexTestPlan): string => {
    return `${plan.global ? "g" : ""}${plan.ignoreCase ? "i" : ""}${plan.multiline ? "m" : ""}${plan.dotAll ? "s" : ""}`
}

export const parseRegexTestPlan = (response: string): RegexTestPlan => {
    const parsed = JSON.parse(extractJSON(response)) as Partial<RegexTestPlan>
    if (typeof parsed.pattern !== "string" || parsed.pattern === "") {
        throw new Error("AI response has no regex pattern")
    }
    if (!Array.isArray(parsed.cases) || parsed.cases.length === 0) {
        throw new Error("AI response has no test cases")
    }

    const plan: RegexTestPlan = {
        pattern: parsed.pattern,
        global: parsed.global === true,
        ignoreCase: parsed.ignoreCase === true,
        multiline: parsed.multiline === true,
        dotAll: parsed.dotAll === true,
        cases: parsed.cases.map((item, index) => {
            if (
                item === null
                || typeof item !== "object"
                || typeof item.input !== "string"
                || typeof item.shouldMatch !== "boolean"
            ) {
                throw new Error(`Invalid regex test case at index ${index}`)
            }
            return {
                input: item.input,
                shouldMatch: item.shouldMatch,
                description: typeof item.description === "string" ? item.description : "",
            }
        }),
    }

    new RegExp(plan.pattern, regexFlags(plan))
    return plan
}

export const evaluateRegexTestPlan = (plan: RegexTestPlan): RegexTestResult[] => {
    const expression = new RegExp(plan.pattern, regexFlags(plan))
    return plan.cases.map(item => {
        expression.lastIndex = 0
        const actualMatch = expression.test(item.input)
        return {
            ...item,
            actualMatch,
            passed: actualMatch === item.shouldMatch,
        }
    })
}

type RegexTestWorkerMessage = {results: RegexTestResult[]} | {error: string}

export const evaluateRegexTestPlanSafe = async (plan: RegexTestPlan): Promise<RegexTestResult[]> => {
    if (typeof Worker === "undefined") {
        return evaluateRegexTestPlan(plan)
    }

    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL("./testLab.worker.ts", import.meta.url), {type: "module"})
        const timer = window.setTimeout(() => {
            worker.terminate()
            reject(new Error("Regex test timed out"))
        }, 1500)

        const finish = () => {
            window.clearTimeout(timer)
            worker.terminate()
        }

        worker.onmessage = (event: MessageEvent<RegexTestWorkerMessage>) => {
            finish()
            if ("error" in event.data) {
                reject(new Error(event.data.error))
                return
            }
            resolve(event.data.results)
        }
        worker.onerror = (event) => {
            finish()
            reject(new Error(event.message))
        }
        worker.postMessage(plan)
    })
}
