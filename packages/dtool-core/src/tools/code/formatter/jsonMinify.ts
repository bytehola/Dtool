export default (json: string): string => {
    const output: string[] = [];
    let inString = false;
    let escaped = false;

    for (let index = 0; index < json.length; index++) {
        const character = json[index];

        if (inString) {
            output.push(character);
            if (escaped) {
                escaped = false;
            } else if (character === "\\") {
                escaped = true;
            } else if (character === "\"") {
                inString = false;
            }
            continue;
        }

        if (character === "\"") {
            inString = true;
            output.push(character);
            continue;
        }

        if (character === "/" && json[index + 1] === "/") {
            index += 2;
            while (index < json.length && json[index] !== "\n" && json[index] !== "\r") {
                index++;
            }
            continue;
        }

        if (character === "/" && json[index + 1] === "*") {
            index += 2;
            while (index < json.length && !(json[index] === "*" && json[index + 1] === "/")) {
                index++;
            }
            index++;
            continue;
        }

        if (!/\s/.test(character)) {
            output.push(character);
        }
    }

    return output.join("");
};
