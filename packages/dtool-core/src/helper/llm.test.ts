import { describe, expect, it, vi } from "vitest";
import { buildRequestBody, extractJSON, extractCode, parseSSEChunk, parseSSELine, streamChat } from "./llm";

describe("extractJSON", () => {
    it("直接合法 JSON 对象", () => {
        const input = '{"name": "test", "value": 123}';
        expect(extractJSON(input)).toBe(input);
    });

    it("直接合法 JSON 数组", () => {
        const input = '[1, 2, 3]';
        expect(extractJSON(input)).toBe(input);
    });

    it("带前后空白的 JSON", () => {
        const input = '  \n  {"key": "value"}  \n  ';
        expect(extractJSON(input)).toBe('{"key": "value"}');
    });

    it("markdown 代码块包裹的 JSON（带 json 标记）", () => {
        const input = '```json\n{"name": "test"}\n```';
        expect(extractJSON(input)).toBe('{"name": "test"}');
    });

    it("markdown 代码块包裹的 JSON（无语言标记）", () => {
        const input = '```\n{"name": "test"}\n```';
        expect(extractJSON(input)).toBe('{"name": "test"}');
    });

    it("有废话前缀 + markdown 代码块", () => {
        const input = '好的，这是提取到的 JSON：\n\n```json\n{"users": [{"id": 1, "name": "张三"}]}\n```\n\n希望对你有帮助！';
        expect(extractJSON(input)).toBe('{"users": [{"id": 1, "name": "张三"}]}');
    });

    it("有废话前缀 + 裸 JSON（无代码块）", () => {
        const input = 'Here is the extracted JSON:\n\n{"status": "ok", "data": [1, 2, 3]}\n\nLet me know if you need anything else.';
        expect(extractJSON(input)).toBe('{"status": "ok", "data": [1, 2, 3]}');
    });

    it("纯文本（无 JSON），返回原文", () => {
        const input = "这里没有任何 JSON 数据";
        expect(extractJSON(input)).toBe(input.trim());
    });

    it("多层嵌套 JSON", () => {
        const input = '```json\n{"a": {"b": {"c": [1, 2, {"d": true}]}}}\n```';
        expect(extractJSON(input)).toBe('{"a": {"b": {"c": [1, 2, {"d": true}]}}}');
    });

    it("数组在代码块中", () => {
        const input = '```json\n[{"id": 1}, {"id": 2}]\n```';
        expect(extractJSON(input)).toBe('[{"id": 1}, {"id": 2}]');
    });

    it("代码块中有额外空行", () => {
        const input = '```json\n\n{"key": "value"}\n\n```';
        expect(extractJSON(input)).toBe('{"key": "value"}');
    });
});

describe("extractCode", () => {
    it("markdown 代码块中的正则", () => {
        const input = '```regex\n^\\d{4}-\\d{2}-\\d{2}$\n```';
        expect(extractCode(input)).toBe("^\\d{4}-\\d{2}-\\d{2}$");
    });

    it("markdown 代码块中的 SQL", () => {
        const input = '```sql\nSELECT * FROM users WHERE age > 18\n```';
        expect(extractCode(input)).toBe("SELECT * FROM users WHERE age > 18");
    });

    it("行内代码", () => {
        const input = "`0 */2 * * 1-5`";
        expect(extractCode(input)).toBe("0 */2 * * 1-5");
    });

    it("带废话前缀（中文）", () => {
        const input = "好的，以下是生成的 Cron 表达式：\n0 30 9-17 * * MON-FRI";
        expect(extractCode(input)).toBe("0 30 9-17 * * MON-FRI");
    });

    it("带废话前缀（英文）", () => {
        const input = "Here's the regex pattern:\n^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$";
        expect(extractCode(input)).toBe("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
    });

    it("纯代码（无包裹）", () => {
        const input = "SELECT COUNT(*) FROM orders";
        expect(extractCode(input)).toBe("SELECT COUNT(*) FROM orders");
    });

    it("通用代码块（无语言标记）", () => {
        const input = "```\n^\\w+@\\w+\\.\\w+$\n```";
        expect(extractCode(input)).toBe("^\\w+@\\w+\\.\\w+$");
    });
});

describe("parseSSELine", () => {
    it("openai 格式 - 正常 delta", () => {
        const line = 'data: {"choices":[{"delta":{"content":"Hello"}}]}';
        expect(parseSSELine(line, "openai_compatible")).toBe("Hello");
    });

    it("openai 格式 - [DONE] 标记", () => {
        expect(parseSSELine("data: [DONE]", "openai_compatible")).toBeNull();
    });

    it("openai 格式 - 空 delta（role 消息）", () => {
        const line = 'data: {"choices":[{"delta":{"role":"assistant"}}]}';
        expect(parseSSELine(line, "openai_compatible")).toBeNull();
    });

    it("openai 格式 - 空行", () => {
        expect(parseSSELine("", "openai_compatible")).toBeNull();
    });

    it("openai 格式 - SSE 注释行", () => {
        expect(parseSSELine(": keep-alive", "openai_compatible")).toBeNull();
    });

    it("ollama 格式 - 正常消息", () => {
        const line = '{"message":{"role":"assistant","content":"世界"},"done":false}';
        expect(parseSSELine(line, "ollama")).toBe("世界");
    });

    it("ollama 格式 - done 标记", () => {
        const line = '{"message":{"role":"assistant","content":""},"done":true}';
        expect(parseSSELine(line, "ollama")).toBeNull();
    });

    it("ollama 格式 - 非法 JSON", () => {
        expect(parseSSELine("not json", "ollama")).toBeNull();
    });

    it("openai 格式 - 非法 JSON", () => {
        expect(parseSSELine("data: not json", "openai_compatible")).toBeNull();
    });

    it("openai 格式 - 包含中文内容", () => {
        const line = 'data: {"choices":[{"delta":{"content":"你好世界"}}]}';
        expect(parseSSELine(line, "openai_compatible")).toBe("你好世界");
    });

    it("openai 格式 - 包含换行符的内容", () => {
        const line = 'data: {"choices":[{"delta":{"content":"line1\\nline2"}}]}';
        expect(parseSSELine(line, "openai_compatible")).toBe("line1\nline2");
    });
});

describe("parseSSEChunk", () => {
    it("解析 OpenAI 兼容格式的思考内容", () => {
        const line = 'data: {"choices":[{"delta":{"reasoning_content":"先分析","content":"答案"}}]}';
        expect(parseSSEChunk(line, "openai_compatible")).toEqual({
            content: "答案",
            reasoning: "先分析",
        });
    });

    it("解析 Ollama 的 thinking 字段", () => {
        const line = '{"message":{"content":"结果","thinking":"推理"},"done":false}';
        expect(parseSSEChunk(line, "ollama")).toEqual({
            content: "结果",
            reasoning: "推理",
        });
    });

    it("解析只包含思考内容的增量", () => {
        const line = 'data: {"choices":[{"delta":{"reasoning_content":"继续思考"}}]}';
        expect(parseSSEChunk(line, "openai_compatible")).toEqual({
            content: "",
            reasoning: "继续思考",
        });
    });
});

describe("buildRequestBody", () => {
    const messages = [{ role: "user" as const, content: "test" }];

    it("openai 兼容接口传递思考强度", () => {
        const body = JSON.parse(buildRequestBody(messages, {
            provider: "openai_compatible",
            baseUrl: "https://api.example.com",
            apiKey: "key",
            model: "reasoning-model",
            reasoningEffort: "high",
        }, true));
        expect(body.reasoning_effort).toBe("high");
        expect(body.stream).toBe(true);
        expect(body).not.toHaveProperty("temperature");
    });

    it("ollama 传递 thinking 开关与强度", () => {
        const enabledBody = JSON.parse(buildRequestBody(messages, {
            provider: "ollama",
            baseUrl: "http://localhost:11434",
            apiKey: "",
            model: "qwen3:8b",
            reasoningEffort: "medium",
        }, true));
        const disabledBody = JSON.parse(buildRequestBody(messages, {
            provider: "ollama",
            baseUrl: "http://localhost:11434",
            apiKey: "",
            model: "qwen3:8b",
            reasoningEffort: "none",
        }, false));

        expect(enabledBody.think).toBe("medium");
        expect(disabledBody.think).toBe(false);
    });

    it("auto 模式沿用模型默认思考行为", () => {
        const body = JSON.parse(buildRequestBody(messages, {
            provider: "openai_compatible",
            baseUrl: "https://api.example.com",
            apiKey: "key",
            model: "default-model",
            reasoningEffort: "auto",
        }, false));
        expect(body).not.toHaveProperty("reasoning_effort");
    });
});

describe("streamChat", () => {
    it("同时流式返回答案和思考内容", async () => {
        const encoder = new TextEncoder()
        const responseStream = new ReadableStream({
            start(controller) {
                controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"reasoning_content":"分析中"}}]}\n'))
                controller.enqueue(encoder.encode('data: {"choices":[{"delta":{"content":"答案"}}]}\n'))
                controller.enqueue(encoder.encode("data: [DONE]\n"))
                controller.close()
            },
        })
        vi.stubGlobal("fetch", vi.fn(async () => new Response(responseStream, {status: 200})))

        const answerTokens: string[] = []
        const reasoningTokens: string[] = []
        const result = await new Promise((resolve, reject) => {
            streamChat([{role: "user", content: "test"}], {
                provider: "openai_compatible",
                baseUrl: "https://api.example.com",
                apiKey: "key",
                model: "reasoning-model",
                reasoningEffort: "medium",
            }, {
                onToken: token => answerTokens.push(token),
                onReasoningToken: token => reasoningTokens.push(token),
                onDone: resolve,
                onError: reject,
            })
        })

        expect(answerTokens).toEqual(["答案"])
        expect(reasoningTokens).toEqual(["分析中"])
        expect(result).toEqual({content: "答案", reasoning: "分析中"})
        vi.unstubAllGlobals()
    })
})
