import decodeUriComponent from "decode-uri-component";

export const decodeUrlComponent = (input: string): string => {
    return decodeUriComponent(input);
};
