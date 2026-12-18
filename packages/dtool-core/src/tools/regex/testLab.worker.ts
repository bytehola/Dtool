import {evaluateRegexTestPlan} from "./testLab"
import type {RegexTestPlan} from "./testLab"

self.onmessage = (event: MessageEvent<RegexTestPlan>) => {
    try {
        self.postMessage({results: evaluateRegexTestPlan(event.data)})
    } catch (error) {
        self.postMessage({error: error instanceof Error ? error.message : String(error)})
    }
}
